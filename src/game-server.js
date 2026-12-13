import {
  GAME_CONFIG,
  ORGANELLES,
  QUESTION_BANK,
  PLAYER_COLORS,
} from './constants.js';
import {
  handleZ3Message,
  tickZ3,
  getZ3SnapshotPlayers,
  onZ3PlayerJoined,
  onZ3PlayerLeft,
  onZ3SocketClosed,
  broadcastZ3,
} from './zona3-engine.js';

export class GameServer {
  constructor(state, env) {
    this.state = state;
    this.env = env;
    this.rooms = new Map();
    this.sessions = new Map();
    this.tickInterval = null;
    this.cleanupInterval = null;
    this.z3Ctx = {
      send: (ws, obj) => this.send(ws, obj),
      broadcastPlayers: (room, obj, skipWs) => this.broadcastToPlayers(room, obj, skipWs),
      sendHost: (room, obj) => this.sendToHost(room, obj),
      syncBoard: (room) => this.syncBoard(room),
      getRoom: (code) => this.rooms.get(code),
      bindSessionRoom: (session, room, role) => {
        session.room = room;
        session.role = role;
      },
    };
  }

  // Menangani permintaan HTTP & WebSocket upgrade
  async fetch(request) {
    if (request.headers.get('Upgrade') !== 'websocket') {
      return new Response('CELLBOUND Game Server (Durable Object) running.', {
        status: 200,
        headers: { 'Content-Type': 'text/plain' },
      });
    }

    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);

    this.handleSession(server);

    return new Response(null, {
      status: 101,
      webSocket: client,
    });
  }

  generateRoomCode() {
    const chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
    let code = '';
    do {
      code = Array.from({ length: 5 }, () => chars[(Math.random() * chars.length) | 0]).join('');
    } while (this.rooms.has(code));
    return code;
  }

  send(ws, obj) {
    if (ws && ws.readyState === 1) {
      try {
        ws.send(JSON.stringify(obj));
      } catch (err) {
        console.error('Send error:', err);
      }
    }
  }

  broadcastToPlayers(room, obj, skipWs = null) {
    const payload = JSON.stringify(obj);
    for (const player of room.players.values()) {
      if (player.ws !== skipWs && player.ws.readyState === 1) {
        try {
          player.ws.send(payload);
        } catch (err) {
          console.error('Broadcast to player error:', err);
        }
      }
    }
    if (room.spectators) {
      for (const sws of room.spectators) {
        if (sws !== skipWs && sws.readyState === 1) {
          try {
            sws.send(payload);
          } catch (err) {
            console.error('Broadcast to spectator error:', err);
          }
        }
      }
    }
  }

  sendToHost(room, obj) {
    if (room && room.host) {
      this.send(room.host, obj);
    }
  }

  recalcTotalScore(p) {
    const zs = p.zoneScores || { z1: 0, z2: 0, z3: 0, qf: 0 };
    const z3Best = Math.max(zs.z3 || 0, p.z3Score || 0);
    p.score = (zs.z1 || 0) + (zs.z2 || 0) + z3Best + (zs.qf || 0) + (p.quizScore || 0);
    return p.score;
  }

  getZoneStatus(room) {
    const players = [...room.players.values()];
    const tz = room.targetZone || 0;
    const readyCount = tz ? players.filter((p) => p.zone === tz).length : 0;
    const doneCount = tz ? players.filter((p) => p.doneZone === tz || (tz === 1 && p.found.size >= ORGANELLES.length)).length : 0;
    return { zone: tz, readyCount, doneCount, total: players.length, zoneReady: !!room.zoneReady };
  }

  getBoard(room) {
    return [...room.players.values()].map((p) => {
      const zs = p.zoneScores || { z1: 0, z2: 0, z3: 0 };
      const z3Best = Math.max(zs.z3 || 0, p.z3Score || 0);
      return {
        id: p.id,
        name: p.name,
        color: p.color,
        found: p.found.size,
        zone: p.zone || 0,
        done: !!p.done || p.found.size >= ORGANELLES.length || (room.targetZone && p.doneZone === room.targetZone),
        score: this.recalcTotalScore(p),
        z1: zs.z1 || 0,
        z2: zs.z2 || 0,
        z3: z3Best,
        qf: zs.qf || 0,
        quiz: p.quizScore || 0,
      };
    });
  }

  syncBoard(room) {
    const b = this.getBoard(room);
    this.broadcastToPlayers(room, { t: 'board', board: b });
    this.sendToHost(room, { t: 'board', board: b });
  }

  nextQuestion(room) {
    room.tn = null;
    room.qi++;

    if (room.qi >= room.order.length) {
      return this.finishQuiz(room);
    }

    const question = room.order[room.qi];
    room.qOpen = true;
    room.qStart = Date.now();
    room.res = new Map();
    room.firstRight = false;

    for (const player of room.players.values()) {
      player.answered = false;
    }

    const msg = {
      t: 'q',
      i: room.qi,
      n: room.order.length,
      text: question[0],
      dur: GAME_CONFIG.QUIZ_DURATION_SEC,
    };

    this.broadcastToPlayers(room, msg);
    this.sendToHost(room, { ...msg, a: question[1] });

    room.tm = setTimeout(
      () => this.closeQuestion(room),
      GAME_CONFIG.QUIZ_DURATION_SEC * 1000 + 500
    );
  }

  closeQuestion(room) {
    if (!room.qOpen) return;
    room.qOpen = false;
    clearTimeout(room.tm);

    const question = room.order[room.qi];
    let rightCount = 0;
    let answeredCount = 0;

    for (const player of room.players.values()) {
      if (player.answered) answeredCount++;
    }
    for (const scoreGain of room.res.values()) {
      if (scoreGain > 0) rightCount++;
    }

    const stat = {
      i: room.qi,
      text: question[0],
      a: question[1],
      right: rightCount,
      answered: answeredCount,
      total: room.players.size,
    };
    room.stats.push(stat);

    const msg = {
      t: 'qres',
      i: room.qi,
      correct: question[1],
      gain: Object.fromEntries(room.res),
      board: this.getBoard(room),
    };

    this.broadcastToPlayers(room, msg);
    this.sendToHost(room, { ...msg, stat });

    room.tn = setTimeout(() => this.nextQuestion(room), 4000);
  }

  finishQuiz(room) {
    clearTimeout(room.tm);
    clearTimeout(room.tn);
    room.mode = 'lobby';
    room.qOpen = false;

    const b = this.getBoard(room);
    this.broadcastToPlayers(room, { t: 'final', board: b });
    this.sendToHost(room, { t: 'final', board: b, stats: room.stats });
  }

  ensureTickTimer() {
    if (this.tickInterval) return;

    this.tickInterval = setInterval(() => {
      let activePlayersCount = 0;

      for (const room of this.rooms.values()) {
        const z3On = !!(room.z3 && room.z3.enabled);
        if (!room.players.size && !z3On) continue;
        if (z3On) tickZ3(room, this.z3Ctx);

        const snapPlayers = z3On ? getZ3SnapshotPlayers(room) : [...room.players.values()];
        activePlayersCount += snapPlayers.length + (z3On ? 1 : 0);

        if (room.dirty && snapPlayers.length > 0) {
          room.dirty = false;
          const snapMsg = {
            t: 'snap',
            p: snapPlayers.map((p) => [
              p.id,
              +p.x.toFixed(2),
              +p.z.toFixed(2),
            ]),
          };
          if (z3On) {
            broadcastZ3(room, this.z3Ctx, snapMsg);
          } else {
            this.broadcastToPlayers(room, snapMsg);
          }
        }
      }

      // Hentikan interval jika tidak ada pemain aktif untuk menghemat resource
      if (activePlayersCount === 0 && this.tickInterval) {
        clearInterval(this.tickInterval);
        this.tickInterval = null;
      }
    }, GAME_CONFIG.TICK_INTERVAL_MS);
  }

  ensureCleanupTimer() {
    if (this.cleanupInterval) return;

    this.cleanupInterval = setInterval(() => {
      const now = Date.now();
      for (const [code, room] of this.rooms.entries()) {
        const isHostDead = !room.host || room.host.readyState !== 1;
        const isEmpty = room.players.size === 0;

        if (isHostDead && isEmpty && now - room.t0 > GAME_CONFIG.ROOM_MAX_IDLE_MS) {
          clearTimeout(room.tm);
          clearTimeout(room.tn);
          this.rooms.delete(code);
        }
      }

      if (this.rooms.size === 0 && this.cleanupInterval) {
        clearInterval(this.cleanupInterval);
        this.cleanupInterval = null;
      }
    }, GAME_CONFIG.CLEANUP_INTERVAL_MS);
  }

  handleSession(ws) {
    ws.accept();

    const session = {
      ws,
      room: null,
      player: null,
      role: null,
      lastPos: 0,
    };
    this.sessions.set(ws, session);

    ws.addEventListener('message', (event) => {
      let msg;
      try {
        msg = JSON.parse(event.data);
      } catch {
        return;
      }

      if (!msg || typeof msg.t !== 'string') return;
      this.handleMessage(session, msg);
    });

    const onClose = () => {
      this.handleClose(session);
      this.sessions.delete(ws);
    };

    ws.addEventListener('close', onClose);
    ws.addEventListener('error', onClose);
  }

  handleMessage(session, msg) {
    const { ws } = session;
    const room = session.room;
    const player = session.player;

    if (msg.t.startsWith('z3_')) {
      handleZ3Message(session, room, msg, this.z3Ctx);
      this.ensureTickTimer();
      this.ensureCleanupTimer();
      return;
    }

    switch (msg.t) {
      case 'host': {
        const inputCode = String(msg.code || '').toUpperCase().trim();
        let targetRoom = this.rooms.get(inputCode);

        if (targetRoom && (!targetRoom.host || targetRoom.host.readyState !== 1)) {
          targetRoom.host = ws;
        } else {
          const code = this.generateRoomCode();
          targetRoom = {
            code,
            host: ws,
            players: new Map(),
            mode: 'lobby',
            order: [],
            stats: [],
            qi: -1,
            qOpen: false,
            qStart: 0,
            res: new Map(),
            firstRight: false,
            nid: 1,
            dirty: false,
            t0: Date.now(),
            tm: null,
            tn: null,
          };
          this.rooms.set(code, targetRoom);
        }

        session.room = targetRoom;
        session.role = 'host';

        this.send(ws, {
          t: 'hosted',
          code: targetRoom.code,
          board: this.getBoard(targetRoom),
          mode: targetRoom.mode,
          stats: targetRoom.stats,
        });

        this.ensureCleanupTimer();
        break;
      }

      case 'join': {
        const code = String(msg.code || '').toUpperCase().trim();
        const targetRoom = this.rooms.get(code);

        if (!targetRoom) {
          return this.send(ws, { t: 'err', m: 'Kode kelas tidak ditemukan.' });
        }
        if (targetRoom.players.size >= GAME_CONFIG.MAX_PLAYERS_PER_ROOM) {
          return this.send(ws, { t: 'err', m: 'Kelas penuh.' });
        }

        const rawName = String(msg.name || '').replace(/[<>&"'`]/g, '').trim();
        const name = rawName.slice(0, 16) || 'Siswa';
        const nameKey = name.toLowerCase();
        const isDup = [...targetRoom.players.values()].some(
          (q) => q.name.trim().toLowerCase() === nameKey
        );
        if (isDup) {
          return this.send(ws, {
            t: 'err',
            m: `Nama "${name}" sudah dipakai di kelas ini. Gunakan nama yang berbeda.`,
          });
        }
        const id = targetRoom.nid++;
        const color = PLAYER_COLORS[id % PLAYER_COLORS.length];

        const newPlayer = {
          id,
          name,
          color,
          x: -4,
          z: 10,
          expr: 'auto',
          charId: String(msg.charId || 'cellcy-default').slice(0, 48),
          found: new Set(),
          score: 0,
          quizScore: 0,
          z3Score: 0,
          zoneScores: { z1: 0, z2: 0, z3: 0 },
          answered: false,
          ws,
        };

        targetRoom.players.set(id, newPlayer);
        session.room = targetRoom;
        session.player = newPlayer;
        session.role = 'player';

        this.send(ws, {
          t: 'joined',
          id,
          color: newPlayer.color,
          code: targetRoom.code,
          mode: targetRoom.mode,
          players: [...targetRoom.players.values()]
            .filter((p) => p !== newPlayer)
            .map((p) => ({
              id: p.id,
              name: p.name,
              color: p.color,
              x: p.x,
              z: p.z,
              expr: p.expr || 'auto',
              charId: p.charId || 'cellcy-default',
            })),
          board: this.getBoard(targetRoom),
        });

        this.broadcastToPlayers(
          targetRoom,
          {
            t: 'peer',
            id,
            name,
            color: newPlayer.color,
            x: newPlayer.x,
            z: newPlayer.z,
            expr: newPlayer.expr,
            charId: newPlayer.charId,
          },
          ws
        );

        this.syncBoard(targetRoom);
        onZ3PlayerJoined(targetRoom, newPlayer, this.z3Ctx);
        this.ensureTickTimer();
        this.ensureCleanupTimer();
        break;
      }

      case 'spectate': {
        const code = String(msg.code || '').toUpperCase().trim();
        const targetRoom = this.rooms.get(code);
        if (!targetRoom) {
          return this.send(ws, { t: 'err', m: 'Kode kelas tidak ditemukan.' });
        }
        if (!targetRoom.spectators) targetRoom.spectators = new Set();
        targetRoom.spectators.add(ws);
        session.room = targetRoom;
        session.role = 'spectator';

        this.send(ws, {
          t: 'spectating',
          code: targetRoom.code,
          mode: targetRoom.mode,
          targetZone: targetRoom.targetZone || 0,
          zoneStatus: this.getZoneStatus(targetRoom),
          players: [...targetRoom.players.values()].map((p) => ({
            id: p.id,
            name: p.name,
            color: p.color,
            x: p.x,
            z: p.z,
            expr: p.expr || 'auto',
            charId: p.charId || 'cellcy-default',
          })),
          board: this.getBoard(targetRoom),
        });
        this.ensureTickTimer();
        this.ensureCleanupTimer();
        break;
      }

      case 'char': {
        if (!player || !room) return;
        const cid = String(msg.charId || '').trim().slice(0, 48);
        if (!cid) return;
        player.charId = cid;
        this.broadcastToPlayers(room, { t: 'char', id: player.id, charId: cid }, ws);
        break;
      }

      case 'pos': {
        if (!player || !room) return;
        const now = Date.now();
        if (now - session.lastPos < GAME_CONFIG.POSITION_THROTTLE_MS) return;
        session.lastPos = now;

        let x = +msg.x;
        let z = +msg.z;
        if (!isFinite(x) || !isFinite(z)) return;

        // Membatasi pergerakan pemain di dalam batas sel elips
        const ellipseVal =
          (x / GAME_CONFIG.BOUNDS.X_RADIUS) ** 2 +
          (z / GAME_CONFIG.BOUNDS.Z_RADIUS) ** 2;

        if (ellipseVal > 1) {
          const scale = 1 / Math.sqrt(ellipseVal);
          x *= scale;
          z *= scale;
        }

        player.x = x;
        player.z = z;
        room.dirty = true;
        break;
      }

      case 'found': {
        if (!player || !room) return;
        const organelleId = String(msg.id || '');
        if (!ORGANELLES.includes(organelleId) || player.found.has(organelleId)) return;

        player.found.add(organelleId);
        if (player.found.size >= ORGANELLES.length) player.done = true;
        this.recalcTotalScore(player);
        this.syncBoard(room);
        if (room.mode === 'explore' && room.players.size > 0) {
          const doneCount = [...room.players.values()].filter((x) => x.done || x.found.size >= ORGANELLES.length).length;
          if (doneCount >= room.players.size) {
            const payload = { t: 'all_done', doneCount, total: room.players.size };
            this.broadcastToPlayers(room, payload);
            this.sendToHost(room, payload);
          }
        }
        break;
      }

      case 'start_explore': {
        if ((session.role !== 'host' && session.role !== 'spectator') || !room) return;
        if (room.timer) { clearTimeout(room.timer); room.timer = null; }
        room.targetZone = 1;
        room.zoneReady = true;
        room.mode = 'explore';
        for (const p of room.players.values()) {
          p.zone = 1;
          p.found.clear();
          p.done = false;
          p.doneZone = 0;
          if (!p.zoneScores) p.zoneScores = { z1: 0, z2: 0, z3: 0 };
          p.zoneScores.z1 = 0;
          this.recalcTotalScore(p);
        }
        this.broadcastToPlayers(room, { t: 'zone_go', zone: 1 });
        this.sendToHost(room, { t: 'zone_go', zone: 1, ...this.getZoneStatus(room) });
        this.syncBoard(room);
        break;
      }

      case 'set_zone': {
        if ((session.role !== 'host' && session.role !== 'spectator') || !room) return;
        const z = Number(msg.zone) | 0;
        if (z < 1 || z > 3) return;
        room.targetZone = z;
        room.zoneReady = false;
        room.mode = 'zone_wait';
        for (const p of room.players.values()) {
          p.doneZone = 0;
          if (!p.zoneScores) p.zoneScores = { z1: 0, z2: 0, z3: 0 };
          if (z === 1) { p.found.clear(); p.done = false; p.zoneScores.z1 = 0; }
          else if (z === 2) { p.done = false; p.zoneScores.z2 = 0; }
          else if (z === 3) { p.done = false; p.zoneScores.z3 = 0; p.z3Score = 0; }
          this.recalcTotalScore(p);
        }
        const st = this.getZoneStatus(room);
        if (st.total > 0 && st.readyCount >= st.total) {
          room.zoneReady = true;
          room.mode = z === 1 ? 'explore' : z === 2 ? 'z2' : 'z3';
          this.broadcastToPlayers(room, { t: 'zone_go', zone: z });
          this.sendToHost(room, { t: 'zone_go', zone: z, ...this.getZoneStatus(room) });
        } else {
          this.broadcastToPlayers(room, { t: 'zone_wait', ...st });
          this.sendToHost(room, { t: 'zone_wait', ...st });
        }
        this.syncBoard(room);
        break;
      }

      case 'at_zone': {
        if (!player || !room) return;
        const z = Number(msg.zone) | 0;
        if (z < 1 || z > 3) return;
        player.zone = z;
        const st = this.getZoneStatus(room);
        if (room.mode === 'zone_wait' && room.targetZone === z) {
          if (st.total > 0 && st.readyCount >= st.total) {
            room.zoneReady = true;
            room.mode = z === 1 ? 'explore' : z === 2 ? 'z2' : 'z3';
            this.broadcastToPlayers(room, { t: 'zone_go', zone: z });
            this.sendToHost(room, { t: 'zone_go', zone: z, ...this.getZoneStatus(room) });
          } else {
            this.broadcastToPlayers(room, { t: 'zone_wait', ...st });
            this.sendToHost(room, { t: 'zone_wait', ...st });
          }
        }
        this.syncBoard(room);
        break;
      }

      case 'force_zone_go': {
        if ((session.role !== 'host' && session.role !== 'spectator') || !room || !room.targetZone) return;
        const z = room.targetZone;
        room.zoneReady = true;
        room.mode = z === 1 ? 'explore' : z === 2 ? 'z2' : 'z3';
        for (const p of room.players.values()) p.zone = z;
        this.broadcastToPlayers(room, { t: 'zone_go', zone: z });
        this.sendToHost(room, { t: 'zone_go', zone: z, ...this.getZoneStatus(room) });
        this.syncBoard(room);
        break;
      }

      case 'zone_done': {
        if (!player || !room) return;
        const z = Number(msg.zone) | 0;
        if (z < 1 || z > 4) return;
        player.doneZone = z === 4 ? 3 : z;
        player.done = true;
        const cleanSc = Math.max(0, Math.min(100, Math.round(Number(msg.score) || 0)));
        if (!player.zoneScores) player.zoneScores = { z1: 0, z2: 0, z3: 0, qf: 0 };
        if (z === 1) player.zoneScores.z1 = Math.max(player.zoneScores.z1 || 0, cleanSc);
        if (z === 2) player.zoneScores.z2 = Math.max(player.zoneScores.z2 || 0, cleanSc);
        if (z === 3) player.zoneScores.z3 = Math.max(player.zoneScores.z3 || 0, cleanSc);
        if (z === 4) player.zoneScores.qf = Math.max(player.zoneScores.qf || 0, cleanSc);
        this.recalcTotalScore(player);
        this.syncBoard(room);
        const st = this.getZoneStatus(room);
        if (st.total > 0 && st.doneCount >= st.total) {
          const payload = { t: 'all_done', zone: z === 4 ? 3 : z, doneCount: st.doneCount, total: st.total };
          this.broadcastToPlayers(room, payload);
          this.sendToHost(room, payload);
        }
        break;
      }

      case 'emo': {
        if (!player || !room) return;
        const emoteIdx = msg.i | 0;
        if (emoteIdx < 0 || emoteIdx > 3) return;

        this.broadcastToPlayers(room, {
          t: 'emote',
          id: player.id,
          i: emoteIdx,
        });
        break;
      }

      case 'expr': {
        if (!player || !room) return;
        const VALID = ['auto', 'happy', 'normal', 'calm', 'wink', 'surprised', 'angry', 'sad', 'love', 'shy', 'cat', 'pout', 'sing'];
        const e = String(msg.e || 'auto');
        if (!VALID.includes(e)) return;
        const d = Math.max(0, Math.min(10, +msg.d || 0));
        if (!d) player.expr = e;

        this.broadcastToPlayers(
          room,
          {
            t: 'expr',
            id: player.id,
            e,
            d,
          },
          ws
        );
        break;
      }

      case 'sync_score': {
        if (!player || !room) return;
        const clamp100 = (v) => Math.max(0, Math.min(100, Math.round(Number(v) || 0)));
        if (!player.zoneScores) player.zoneScores = { z1: 0, z2: 0, z3: 0, qf: 0 };
        if (msg.z1 != null) player.zoneScores.z1 = Math.max(player.zoneScores.z1 || 0, clamp100(msg.z1));
        if (msg.z2 != null) player.zoneScores.z2 = Math.max(player.zoneScores.z2 || 0, clamp100(msg.z2));
        if (msg.z3 != null) player.zoneScores.z3 = Math.max(player.zoneScores.z3 || 0, clamp100(msg.z3));
        if (msg.qf != null) player.zoneScores.qf = Math.max(player.zoneScores.qf || 0, clamp100(msg.qf));
        this.recalcTotalScore(player);
        this.syncBoard(room);
        break;
      }

      case 'ans': {
        if (!player || !room || !room.qOpen || msg.i !== room.qi || player.answered) return;

        player.answered = true;
        const currentQ = room.order[room.qi];
        const isCorrect = msg.id === currentQ[1];
        let gain = 0;

        if (isCorrect) {
          gain = 10;
        }

        player.quizScore = (player.quizScore || 0) + gain;
        this.recalcTotalScore(player);
        room.res.set(player.id, gain);
        this.send(ws, { t: 'ack', i: room.qi });

        const allAnswered = [...room.players.values()].every((p) => p.answered);
        if (allAnswered) {
          this.closeQuestion(room);
        }
        break;
      }

      case 'start': {
        if ((session.role !== 'host' && session.role !== 'spectator') || !room || room.mode === 'quiz') return;
        if (!room.players.size) {
          return this.send(ws, { t: 'err', m: 'Belum ada siswa di kelas.' });
        }

        // Acak 10 soal dari Bank Soal
        room.order = QUESTION_BANK.slice()
          .sort(() => Math.random() - 0.5)
          .slice(0, 10);
        room.stats = [];
        room.qi = -1;
        room.mode = 'quiz';

        for (const p of room.players.values()) {
          p.quizScore = 0;
          this.recalcTotalScore(p);
        }

        this.syncBoard(room);
        this.broadcastToPlayers(room, { t: 'mode', mode: 'quiz' });
        this.sendToHost(room, { t: 'mode', mode: 'quiz' });
        this.nextQuestion(room);
        break;
      }

      case 'stop': {
        if ((session.role !== 'host' && session.role !== 'spectator') || !room || room.mode !== 'quiz') return;
        this.finishQuiz(room);
        break;
      }

      case 'reset': {
        if ((session.role !== 'host' && session.role !== 'spectator') || !room) return;
        for (const p of room.players.values()) {
          p.quizScore = 0;
          p.z3Score = 0;
          p.zoneScores = { z1: 0, z2: 0, z3: 0 };
          p.found.clear();
          p.done = false;
          p.doneZone = 0;
          this.recalcTotalScore(p);
        }
        this.syncBoard(room);
        break;
      }
    }
  }

  handleClose(session) {
    const { room, role, player, ws } = session;
    if (!room) return;

    if (role === 'host') {
      if (room.host === ws) {
        room.host = null;
      }
    } else if (role === 'spectator') {
      if (room.spectators) room.spectators.delete(ws);
    } else if (role === 'projector') {
      onZ3SocketClosed(room, ws);
    } else if (player) {
      room.players.delete(player.id);
      this.broadcastToPlayers(room, { t: 'left', id: player.id });
      this.syncBoard(room);
      onZ3PlayerLeft(room, player.id, this.z3Ctx);

      if (
        room.qOpen &&
        room.players.size > 0 &&
        [...room.players.values()].every((p) => p.answered)
      ) {
        this.closeQuestion(room);
      }
    }
  }
}

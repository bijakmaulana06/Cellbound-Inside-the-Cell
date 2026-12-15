import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import {
  GAME_CONFIG,
  ORGANELLES,
  QUESTION_BANK,
  PLAYER_COLORS,
} from './src/constants.js';
import {
  handleZ3Message,
  tickZ3,
  getZ3SnapshotPlayers,
  onZ3PlayerJoined,
  onZ3PlayerLeft,
  onZ3SocketClosed,
  broadcastZ3,
} from './src/zona3-engine.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = +process.env.PORT || 3000;
const PUB = path.join(__dirname, 'public');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.wasm': 'application/wasm',
  '.fbx': 'application/octet-stream',
  '.part0': 'application/octet-stream',
  '.part1': 'application/octet-stream',
  '.part2': 'application/octet-stream',
  '.part3': 'application/octet-stream',
  '.pmx': 'application/octet-stream',
  '.pmd': 'application/octet-stream',
  '.vmd': 'application/octet-stream',
  '.vpd': 'text/plain; charset=utf-8',
  '.tga': 'application/octet-stream',
  '.bmp': 'image/bmp',
  '.webp': 'image/webp',
  '.spa': 'application/octet-stream',
  '.sph': 'application/octet-stream',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.json': 'application/json',
  '.mp4': 'video/mp4',
  '.m4a': 'audio/mp4',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
  '.webm': 'video/webm',
};

const MMD_DIR = path.join(PUB, 'models', 'mmd');

function encodeRelPath(rel) {
  return rel
    .split(/[/\\]+/)
    .filter(Boolean)
    .map((seg) => encodeURIComponent(seg))
    .join('/');
}

function scanMmdDirectory() {
  const list = [
    {
      id: 'cellcy-default',
      name: 'Cellcy',
      subtitle: 'Karakter Bawaan · FBX Rig',
      type: 'fbx',
      format: 'FBX',
      icon: '🚀',
      url: 'models/cellcy_full_rigged.fbx',
      parts: ['models/cellcy_full_rigged.fbx.part0', 'models/cellcy_full_rigged.fbx.part1'],
      builtin: true,
    },
    {
      id: 'nucleo-lp',
      name: 'Nucleo',
      subtitle: 'Karakter Robot · GLB Rig',
      type: 'glb',
      format: 'GLB',
      icon: '🤖',
      url: 'models/Nucleo_Complete.glb',
      builtin: true,
    },
    {
      id: 'cellcy-human',
      name: 'Cellcy v2',
      subtitle: 'Cyberpop Idol · GLB Draco + 27 Ekspresi',
      type: 'glb',
      format: 'GLB',
      icon: '🎀',
      url: 'models/Cellcy_Tpose_Draco.glb?v=3',
      chibi: false,
      anime: true,
      builtin: true,
    },
    {
      id: 'miko',
      name: 'Miko',
      subtitle: 'Anime Cyber Idol · GLB Draco + 24 Ekspresi',
      type: 'glb',
      format: 'GLB',
      icon: '🎧',
      url: 'models/Miko.glb?v=5',
      chibi: false,
      anime: true,
      builtin: true,
    },
  ];

  if (!fs.existsSync(MMD_DIR)) return list;

  const found = [];
  function walk(dir, depth) {
    if (depth > 4) return;
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }

    const files = entries.filter((e) => e.isFile()).map((e) => e.name);
    const pmxFiles = files.filter((n) => /\.(pmx|pmd)$/i.test(n));
    const thumbFile =
      files.find((n) => /^(preview|thumb|thumbnail|icon|cover|avatar)\.(png|jpe?g|webp|bmp)$/i.test(n)) || null;
    const vmdFiles = files.filter((n) => /\.vmd$/i.test(n));

    for (const file of pmxFiles) {
      const fullPath = path.join(dir, file);
      const relFromPub = path.relative(PUB, fullPath).replace(/\\/g, '/');
      const relFromMmd = path.relative(MMD_DIR, dir).replace(/\\/g, '/');
      const baseName = file.replace(/\.(pmx|pmd)$/i, '');
      const folderName = relFromMmd ? relFromMmd.split('/').pop() : '';
      const displayName =
        folderName && pmxFiles.length === 1
          ? folderName
          : folderName && baseName.toLowerCase() !== folderName.toLowerCase()
          ? `${folderName} · ${baseName}`
          : baseName;

      const thumbUrl = thumbFile
        ? encodeRelPath(path.relative(PUB, path.join(dir, thumbFile)))
        : null;

      found.push({
        id: 'mmd:' + relFromPub.toLowerCase(),
        name: displayName,
        subtitle: relFromMmd ? `models/mmd/${relFromMmd}` : 'models/mmd',
        type: 'mmd',
        format: path.extname(file).slice(1).toUpperCase(),
        url: encodeRelPath(relFromPub),
        thumb: thumbUrl,
        vmds: vmdFiles.map((v) => encodeRelPath(path.relative(PUB, path.join(dir, v)))),
      });
    }

    for (const e of entries) {
      if (e.isDirectory() && !e.name.startsWith('.') && e.name !== '__MACOSX') {
        walk(path.join(dir, e.name), depth + 1);
      }
    }
  }

  walk(MMD_DIR, 0);
  found.sort((a, b) => a.name.localeCompare(b.name, 'id', { sensitivity: 'base' }));
  return list.concat(found);
}

// HTTP Server untuk menyajikan file statis
const srv = http.createServer((req, res) => {
  let u;
  try {
    u = decodeURIComponent(req.url.split('?')[0]).replace(/\\/g, '/');
  } catch {
    res.writeHead(400);
    return res.end();
  }

  // API daftar karakter dari folder direktori public/models/mmd/
  if (u === '/api/characters') {
    const characters = scanMmdDirectory();
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-cache',
    });
    return res.end(JSON.stringify({ dir: 'public/models/mmd', characters }));
  }

  // API foto & profil pengembang (/devadmin -> public/developers/)
  const DEV_DIR = path.join(PUB, 'developers');
  const DEV_PROFILES_FILE = path.join(DEV_DIR, 'profiles.json');
  const DEV_ID_RE = /^dev-[1-8]$/;
  const DEV_EXTS = ['.webp', '.jpg', '.jpeg', '.png'];
  const readLocalProfiles = () => {
    try {
      if (!fs.existsSync(DEV_PROFILES_FILE)) return {};
      const parsed = JSON.parse(fs.readFileSync(DEV_PROFILES_FILE, 'utf8'));
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch { return {}; }
  };
  if ((u === '/api/dev-photos' || u === '/api/dev-profiles') && req.method === 'GET') {
    const photos = {};
    if (fs.existsSync(DEV_DIR)) {
      for (const f of fs.readdirSync(DEV_DIR)) {
        const m = f.match(/^(dev-[1-8])\.(webp|jpe?g|png)$/i);
        if (m) {
          const id = m[1].toLowerCase();
          const st = fs.statSync(path.join(DEV_DIR, f));
          photos[id] = `developers/${f}?v=${Math.round(st.mtimeMs)}`;
        }
      }
    }
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    return res.end(JSON.stringify({ photos, profiles: readLocalProfiles() }));
  }
  if (u.startsWith('/api/dev-profiles/') && req.method === 'POST') {
    const devId = decodeURIComponent(u.slice('/api/dev-profiles/'.length)).trim().toLowerCase();
    if (!DEV_ID_RE.test(devId)) {
      res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
      return res.end(JSON.stringify({ ok: false, error: 'ID pengembang tidak valid.' }));
    }
    const chunks = [];
    let total = 0;
    req.on('data', (c) => { total += c.length; if (total <= 64 * 1024) chunks.push(c); });
    req.on('end', () => {
      let body;
      try { body = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch {
        res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
        return res.end(JSON.stringify({ ok: false, error: 'Format JSON tidak valid.' }));
      }
      if (!fs.existsSync(DEV_DIR)) fs.mkdirSync(DEV_DIR, { recursive: true });
      const clean = (v, max) => String(v || '').trim().slice(0, max);
      const profiles = readLocalProfiles();
      const next = {
        name: clean(body.name, 80),
        role: clean(body.role, 120),
        badge: clean(body.badge, 32),
        info: clean(body.info, 2000),
      };
      profiles[devId] = next;
      fs.writeFileSync(DEV_PROFILES_FILE, JSON.stringify(profiles, null, 2), 'utf8');
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify({ ok: true, id: devId, profile: next }));
    });
    return;
  }
  if (u.startsWith('/api/dev-photos/') && (req.method === 'POST' || req.method === 'DELETE')) {
    const devId = decodeURIComponent(u.slice('/api/dev-photos/'.length)).trim().toLowerCase();
    if (!DEV_ID_RE.test(devId)) {
      res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
      return res.end(JSON.stringify({ ok: false, error: 'ID pengembang tidak valid.' }));
    }
    if (!fs.existsSync(DEV_DIR)) fs.mkdirSync(DEV_DIR, { recursive: true });
    for (const ext of DEV_EXTS) {
      const oldP = path.join(DEV_DIR, devId + ext);
      if (fs.existsSync(oldP)) { try { fs.unlinkSync(oldP); } catch {} }
    }
    if (req.method === 'DELETE') {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      return res.end(JSON.stringify({ ok: true, id: devId }));
    }
    const ct = String(req.headers['content-type'] || '').toLowerCase();
    const ext = ct.includes('webp') ? '.webp' : ct.includes('png') ? '.png' : ct.includes('jpeg') || ct.includes('jpg') ? '.jpg' : '';
    if (!ext) {
      res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
      return res.end(JSON.stringify({ ok: false, error: 'Format harus gambar (webp/jpg/png).' }));
    }
    const chunks = [];
    let total = 0;
    req.on('data', (c) => {
      total += c.length;
      if (total <= 5 * 1024 * 1024) chunks.push(c);
    });
    req.on('end', () => {
      if (!total || total > 5 * 1024 * 1024) {
        res.writeHead(413, { 'Content-Type': 'application/json; charset=utf-8' });
        return res.end(JSON.stringify({ ok: false, error: 'Ukuran gambar maksimal 5 MB.' }));
      }
      const fname = devId + ext;
      fs.writeFileSync(path.join(DEV_DIR, fname), Buffer.concat(chunks));
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify({ ok: true, id: devId, url: `developers/${fname}?v=${Date.now()}` }));
    });
    return;
  }

  // Routing halaman
  if (u === '/') u = '/home.html';
  if (u === '/play' || u === '/zona3' || u === '/spectator' || u === '/pengembang') u = '/index.html';
  if (u === '/guru') u = '/teacher.html';
  if (u === '/devadmin') u = '/devadmin.html';

  const f = path.normalize(path.join(PUB, u));
  if (!f.startsWith(PUB + path.sep)) {
    res.writeHead(403);
    return res.end('403 Forbidden');
  }

  const ext = path.extname(f).toLowerCase();
  const mime = MIME[ext] || 'application/octet-stream';

  if (ext === '.mp4' || ext === '.webm' || req.headers.range) {
    fs.stat(f, (statErr, st) => {
      if (statErr || !st.isFile()) {
        res.writeHead(404);
        return res.end('404 Not Found');
      }
      const total = st.size;
      const range = req.headers.range;
      if (range) {
        const m = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
        if (!m) {
          res.writeHead(416, { 'Content-Range': `bytes */${total}` });
          return res.end();
        }
        const start = m[1] ? parseInt(m[1], 10) : 0;
        const end = m[2] ? Math.min(parseInt(m[2], 10), total - 1) : total - 1;
        if (isNaN(start) || isNaN(end) || start > end || end >= total) {
          res.writeHead(416, { 'Content-Range': `bytes */${total}` });
          return res.end();
        }
        res.writeHead(206, {
          'Content-Range': `bytes ${start}-${end}/${total}`,
          'Accept-Ranges': 'bytes',
          'Content-Length': end - start + 1,
          'Content-Type': mime,
          'Cache-Control': 'no-cache',
        });
        fs.createReadStream(f, { start, end }).pipe(res);
        return;
      }
      res.writeHead(200, {
        'Accept-Ranges': 'bytes',
        'Content-Length': total,
        'Content-Type': mime,
        'Cache-Control': 'no-cache',
      });
      fs.createReadStream(f).pipe(res);
    });
    return;
  }

  fs.readFile(f, (err, data) => {
    if (err) {
      res.writeHead(404);
      return res.end('404 Not Found');
    }
    res.writeHead(200, {
      'Content-Type': mime,
      'Cache-Control': 'no-cache',
    });
    res.end(data);
  });
});

// Manajemen Room WebSocket
const rooms = new Map();

function generateCode() {
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let code;
  do {
    code = Array.from({ length: 5 }, () => chars[(Math.random() * chars.length) | 0]).join('');
  } while (rooms.has(code));
  return code;
}

function sendJson(ws, obj) {
  if (ws && ws.readyState === 1) {
    ws.send(JSON.stringify(obj));
  }
}

function broadcastToPlayers(room, obj, skipWs = null) {
  const payload = JSON.stringify(obj);
  for (const player of room.players.values()) {
    if (player.ws !== skipWs && player.ws.readyState === 1) {
      player.ws.send(payload);
    }
  }
  if (room.spectators) {
    for (const sws of room.spectators) {
      if (sws !== skipWs && sws.readyState === 1) {
        sws.send(payload);
      }
    }
  }
}

function sendToHost(room, obj) {
  if (room && room.host) {
    sendJson(room.host, obj);
  }
}

function recalcTotalScore(p) {
  const zs = p.zoneScores || { z1: 0, z2: 0, z3: 0, qf: 0 };
  const z3Best = Math.max(zs.z3 || 0, p.z3Score || 0);
  p.score = (zs.z1 || 0) + (zs.z2 || 0) + z3Best + (zs.qf || 0) + (p.quizScore || 0);
  return p.score;
}

function getZoneStatus(room) {
  const players = [...room.players.values()];
  const tz = room.targetZone || 0;
  const readyCount = tz ? players.filter((p) => p.zone === tz).length : 0;
  const doneCount = tz ? players.filter((p) => p.doneZone === tz || (tz === 1 && p.found.size >= ORGANELLES.length)).length : 0;
  return { zone: tz, readyCount, doneCount, total: players.length, zoneReady: !!room.zoneReady };
}

function getBoard(room) {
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
      score: recalcTotalScore(p),
      z1: zs.z1 || 0,
      z2: zs.z2 || 0,
      z3: z3Best,
      qf: zs.qf || 0,
      quiz: p.quizScore || 0,
    };
  });
}

function syncRoom(room) {
  const board = getBoard(room);
  broadcastToPlayers(room, { t: 'board', board });
  sendToHost(room, { t: 'board', board });
}

function nextQuestion(room) {
  room.tn = null;
  room.qi++;

  if (room.qi >= room.order.length) {
    return finishQuiz(room);
  }

  const q = room.order[room.qi];
  room.qOpen = true;
  room.qStart = Date.now();
  room.res = new Map();
  room.firstRight = false;

  for (const p of room.players.values()) {
    p.answered = false;
  }

  const msg = {
    t: 'q',
    i: room.qi,
    n: room.order.length,
    text: q[0],
    dur: GAME_CONFIG.QUIZ_DURATION_SEC,
  };

  broadcastToPlayers(room, msg);
  sendToHost(room, { ...msg, a: q[1] });

  room.tm = setTimeout(
    () => closeQuestion(room),
    GAME_CONFIG.QUIZ_DURATION_SEC * 1000 + 500
  );
}

function closeQuestion(room) {
  if (!room.qOpen) return;
  room.qOpen = false;
  clearTimeout(room.tm);

  const q = room.order[room.qi];
  let right = 0;
  let answered = 0;

  for (const p of room.players.values()) {
    if (p.answered) answered++;
  }
  for (const gain of room.res.values()) {
    if (gain > 0) right++;
  }

  const stat = {
    i: room.qi,
    text: q[0],
    a: q[1],
    right,
    answered,
    total: room.players.size,
  };
  room.stats.push(stat);

  const msg = {
    t: 'qres',
    i: room.qi,
    correct: q[1],
    gain: Object.fromEntries(room.res),
    board: getBoard(room),
  };

  broadcastToPlayers(room, msg);
  sendToHost(room, { ...msg, stat });

  room.tn = setTimeout(() => nextQuestion(room), 4000);
}

function finishQuiz(room) {
  clearTimeout(room.tm);
  clearTimeout(room.tn);
  room.mode = 'lobby';
  room.qOpen = false;

  const board = getBoard(room);
  broadcastToPlayers(room, { t: 'final', board });
  sendToHost(room, { t: 'final', board, stats: room.stats });
}

// WebSocket Server
const wss = new WebSocketServer({ server: srv, maxPayload: 16384 });
wss.on('error', () => {});

const z3Ctx = {
  send: sendJson,
  broadcastPlayers: broadcastToPlayers,
  sendHost: sendToHost,
  syncBoard: syncRoom,
  getRoom: (code) => rooms.get(code),
  bindSessionRoom: (session, room, role) => {
    session.ws.room = room;
    session.ws.role = role;
  },
};

wss.on('connection', (ws) => {
  ws.alive = true;
  ws.on('pong', () => {
    ws.alive = true;
  });
  ws.lastPos = 0;

  ws.on('message', (raw) => {
    let msg;
    try {
      msg = JSON.parse(raw);
    } catch {
      return;
    }

    if (!msg || typeof msg.t !== 'string') return;

    const r = ws.room;
    const p = ws.player;

    if (msg.t.startsWith('z3_')) {
      handleZ3Message({ ws, role: ws.role, player: p }, r, msg, z3Ctx);
      return;
    }

    switch (msg.t) {
      case 'host': {
        const inputCode = String(msg.code || '').toUpperCase().trim();
        let room = rooms.get(inputCode);

        if (room && (!room.host || room.host.readyState !== 1)) {
          room.host = ws;
        } else {
          const code = generateCode();
          room = {
            code,
            host: ws,
            players: new Map(),
            mode: 'lobby',
            order: [],
            stats: [],
            qi: -1,
            qOpen: false,
            nid: 1,
            dirty: false,
            t0: Date.now(),
          };
          rooms.set(code, room);
        }

        ws.room = room;
        ws.role = 'host';
        sendJson(ws, {
          t: 'hosted',
          code: room.code,
          board: getBoard(room),
          mode: room.mode,
          stats: room.stats,
        });
        break;
      }

      case 'join': {
        const code = String(msg.code || '').toUpperCase().trim();
        const room = rooms.get(code);

        if (!room) {
          return sendJson(ws, { t: 'err', m: 'Kode kelas tidak ditemukan.' });
        }
        if (room.players.size >= GAME_CONFIG.MAX_PLAYERS_PER_ROOM) {
          return sendJson(ws, { t: 'err', m: 'Kelas penuh.' });
        }

        const name =
          String(msg.name || '').replace(/[<>&"'`]/g, '').trim().slice(0, 16) || 'Siswa';
        const nameKey = name.toLowerCase();
        const isDup = [...room.players.values()].some(
          (q) => q.name.trim().toLowerCase() === nameKey
        );
        if (isDup) {
          return sendJson(ws, {
            t: 'err',
            m: `Nama "${name}" sudah dipakai di kelas ini. Gunakan nama yang berbeda.`,
          });
        }
        const id = room.nid++;
        const color = PLAYER_COLORS[id % PLAYER_COLORS.length];

        const pl = {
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

        room.players.set(id, pl);
        ws.room = room;
        ws.player = pl;
        ws.role = 'player';

        sendJson(ws, {
          t: 'joined',
          id,
          color: pl.color,
          code: room.code,
          mode: room.mode,
          players: [...room.players.values()]
            .filter((q) => q !== pl)
            .map((q) => ({
              id: q.id,
              name: q.name,
              color: q.color,
              x: q.x,
              z: q.z,
              expr: q.expr || 'auto',
              charId: q.charId || 'cellcy-default',
            })),
          board: getBoard(room),
        });

        broadcastToPlayers(
          room,
          {
            t: 'peer',
            id,
            name,
            color: pl.color,
            x: pl.x,
            z: pl.z,
            expr: pl.expr,
            charId: pl.charId,
          },
          ws
        );

        syncRoom(room);
        onZ3PlayerJoined(room, pl, z3Ctx);
        break;
      }

      case 'spectate': {
        const code = String(msg.code || '').toUpperCase().trim();
        const room = rooms.get(code);
        if (!room) {
          return sendJson(ws, { t: 'err', m: 'Kode kelas tidak ditemukan.' });
        }
        if (!room.spectators) room.spectators = new Set();
        room.spectators.add(ws);
        ws.room = room;
        ws.role = 'spectator';

        sendJson(ws, {
          t: 'spectating',
          code: room.code,
          mode: room.mode,
          targetZone: room.targetZone || 0,
          zoneStatus: getZoneStatus(room),
          players: [...room.players.values()].map((q) => ({
            id: q.id,
            name: q.name,
            color: q.color,
            x: q.x,
            z: q.z,
            expr: q.expr || 'auto',
            charId: q.charId || 'cellcy-default',
          })),
          board: getBoard(room),
        });
        break;
      }

      case 'char': {
        if (!p || !r) return;
        const cid = String(msg.charId || '').trim().slice(0, 48);
        if (!cid) return;
        p.charId = cid;
        broadcastToPlayers(r, { t: 'char', id: p.id, charId: cid }, ws);
        break;
      }

      case 'pos': {
        if (!p) return;
        const now = Date.now();
        if (now - ws.lastPos < GAME_CONFIG.POSITION_THROTTLE_MS) return;
        ws.lastPos = now;

        let x = +msg.x;
        let z = +msg.z;
        if (!isFinite(x) || !isFinite(z)) return;

        const e =
          (x / GAME_CONFIG.BOUNDS.X_RADIUS) ** 2 +
          (z / GAME_CONFIG.BOUNDS.Z_RADIUS) ** 2;

        if (e > 1) {
          const s = 1 / Math.sqrt(e);
          x *= s;
          z *= s;
        }

        p.x = x;
        p.z = z;
        r.dirty = true;
        break;
      }

      case 'found': {
        if (!p || !ORGANELLES.includes(msg.id) || p.found.has(msg.id)) return;
        p.found.add(msg.id);
        if (p.found.size >= ORGANELLES.length) p.done = true;
        recalcTotalScore(p);
        syncRoom(r);
        if (r.mode === 'explore' && r.players.size > 0) {
          const doneCount = [...r.players.values()].filter((x) => x.done || x.found.size >= ORGANELLES.length).length;
          if (doneCount >= r.players.size) {
            const payload = { t: 'all_done', doneCount, total: r.players.size };
            broadcastToPlayers(r, payload);
            sendToHost(r, payload);
          }
        }
        break;
      }

      case 'start_explore': {
        if (ws.role !== 'host' && ws.role !== 'spectator') return;
        if (r.timer) { clearTimeout(r.timer); r.timer = null; }
        r.targetZone = 1;
        r.zoneReady = true;
        r.mode = 'explore';
        for (const q of r.players.values()) {
          q.zone = 1;
          q.found.clear();
          q.done = false;
          q.doneZone = 0;
          if (!q.zoneScores) q.zoneScores = { z1: 0, z2: 0, z3: 0 };
          q.zoneScores.z1 = 0;
          recalcTotalScore(q);
        }
        broadcastToPlayers(r, { t: 'zone_go', zone: 1 });
        sendToHost(r, { t: 'zone_go', zone: 1, ...getZoneStatus(r) });
        syncRoom(r);
        break;
      }

      case 'set_zone': {
        if (ws.role !== 'host' && ws.role !== 'spectator') return;
        const z = Number(msg.zone) | 0;
        if (z < 1 || z > 3) return;
        r.targetZone = z;
        r.zoneReady = false;
        r.mode = 'zone_wait';
        for (const q of r.players.values()) {
          q.doneZone = 0;
          if (!q.zoneScores) q.zoneScores = { z1: 0, z2: 0, z3: 0 };
          if (z === 1) { q.found.clear(); q.done = false; q.zoneScores.z1 = 0; }
          else if (z === 2) { q.done = false; q.zoneScores.z2 = 0; }
          else if (z === 3) { q.done = false; q.zoneScores.z3 = 0; q.z3Score = 0; }
          recalcTotalScore(q);
        }
        const st = getZoneStatus(r);
        if (st.total > 0 && st.readyCount >= st.total) {
          r.zoneReady = true;
          r.mode = z === 1 ? 'explore' : z === 2 ? 'z2' : 'z3';
          broadcastToPlayers(r, { t: 'zone_go', zone: z });
          sendToHost(r, { t: 'zone_go', zone: z, ...getZoneStatus(r) });
        } else {
          broadcastToPlayers(r, { t: 'zone_wait', ...st });
          sendToHost(r, { t: 'zone_wait', ...st });
        }
        syncRoom(r);
        break;
      }

      case 'at_zone': {
        if (!p) return;
        const z = Number(msg.zone) | 0;
        if (z < 1 || z > 3) return;
        p.zone = z;
        const st = getZoneStatus(r);
        if (r.mode === 'zone_wait' && r.targetZone === z) {
          if (st.total > 0 && st.readyCount >= st.total) {
            r.zoneReady = true;
            r.mode = z === 1 ? 'explore' : z === 2 ? 'z2' : 'z3';
            broadcastToPlayers(r, { t: 'zone_go', zone: z });
            sendToHost(r, { t: 'zone_go', zone: z, ...getZoneStatus(r) });
          } else {
            broadcastToPlayers(r, { t: 'zone_wait', ...st });
            sendToHost(r, { t: 'zone_wait', ...st });
          }
        }
        syncRoom(r);
        break;
      }

      case 'force_zone_go': {
        if ((ws.role !== 'host' && ws.role !== 'spectator') || !r.targetZone) return;
        const z = r.targetZone;
        r.zoneReady = true;
        r.mode = z === 1 ? 'explore' : z === 2 ? 'z2' : 'z3';
        for (const q of r.players.values()) q.zone = z;
        broadcastToPlayers(r, { t: 'zone_go', zone: z });
        sendToHost(r, { t: 'zone_go', zone: z, ...getZoneStatus(r) });
        syncRoom(r);
        break;
      }

      case 'zone_done': {
        if (!p) return;
        const z = Number(msg.zone) | 0;
        if (z < 1 || z > 4) return;
        p.doneZone = z === 4 ? 3 : z;
        p.done = true;
        const cleanSc = Math.max(0, Math.min(100, Math.round(Number(msg.score) || 0)));
        if (!p.zoneScores) p.zoneScores = { z1: 0, z2: 0, z3: 0, qf: 0 };
        if (z === 1) p.zoneScores.z1 = Math.max(p.zoneScores.z1 || 0, cleanSc);
        if (z === 2) p.zoneScores.z2 = Math.max(p.zoneScores.z2 || 0, cleanSc);
        if (z === 3) p.zoneScores.z3 = Math.max(p.zoneScores.z3 || 0, cleanSc);
        if (z === 4) p.zoneScores.qf = Math.max(p.zoneScores.qf || 0, cleanSc);
        recalcTotalScore(p);
        syncRoom(r);
        const st = getZoneStatus(r);
        if (st.total > 0 && st.doneCount >= st.total) {
          const payload = { t: 'all_done', zone: z === 4 ? 3 : z, doneCount: st.doneCount, total: st.total };
          broadcastToPlayers(r, payload);
          sendToHost(r, payload);
        }
        break;
      }

      case 'sync_score': {
        if (!p) return;
        const clamp100 = (v) => Math.max(0, Math.min(100, Math.round(Number(v) || 0)));
        if (!p.zoneScores) p.zoneScores = { z1: 0, z2: 0, z3: 0, qf: 0 };
        if (msg.z1 != null) p.zoneScores.z1 = Math.max(p.zoneScores.z1 || 0, clamp100(msg.z1));
        if (msg.z2 != null) p.zoneScores.z2 = Math.max(p.zoneScores.z2 || 0, clamp100(msg.z2));
        if (msg.z3 != null) p.zoneScores.z3 = Math.max(p.zoneScores.z3 || 0, clamp100(msg.z3));
        if (msg.qf != null) p.zoneScores.qf = Math.max(p.zoneScores.qf || 0, clamp100(msg.qf));
        recalcTotalScore(p);
        syncRoom(r);
        break;
      }

      case 'emo': {
        if (!p) return;
        const i = msg.i | 0;
        if (i < 0 || i > 3) return;
        broadcastToPlayers(r, { t: 'emote', id: p.id, i });
        break;
      }

      case 'expr': {
        if (!p) return;
        const VALID = ['auto', 'happy', 'normal', 'calm', 'wink', 'surprised', 'angry', 'sad', 'love', 'shy', 'cat', 'pout', 'sing'];
        const e = String(msg.e || 'auto');
        if (!VALID.includes(e)) return;
        const d = Math.max(0, Math.min(10, +msg.d || 0));
        if (!d) p.expr = e;
        broadcastToPlayers(r, { t: 'expr', id: p.id, e, d }, ws);
        break;
      }

      case 'ans': {
        if (!p || !r.qOpen || msg.i !== r.qi || p.answered) return;
        p.answered = true;

        const q = r.order[r.qi];
        const ok = msg.id === q[1];
        let gain = 0;

        if (ok) {
          gain = 10;
        }

        p.quizScore = (p.quizScore || 0) + gain;
        recalcTotalScore(p);
        r.res.set(p.id, gain);
        sendJson(ws, { t: 'ack', i: r.qi });

        if ([...r.players.values()].every((q) => q.answered)) {
          closeQuestion(r);
        }
        break;
      }

      case 'start': {
        if ((ws.role !== 'host' && ws.role !== 'spectator') || !r || r.mode === 'quiz') return;
        if (!r.players.size) {
          return sendJson(ws, { t: 'err', m: 'Belum ada siswa di kelas.' });
        }

        r.order = QUESTION_BANK.slice()
          .sort(() => Math.random() - 0.5)
          .slice(0, 10);
        r.stats = [];
        r.qi = -1;
        r.mode = 'quiz';

        for (const q of r.players.values()) {
          q.quizScore = 0;
          recalcTotalScore(q);
        }

        syncRoom(r);
        broadcastToPlayers(r, { t: 'mode', mode: 'quiz' });
        sendToHost(r, { t: 'mode', mode: 'quiz' });
        nextQuestion(r);
        break;
      }

      case 'stop': {
        if ((ws.role !== 'host' && ws.role !== 'spectator') || !r || r.mode !== 'quiz') return;
        finishQuiz(r);
        break;
      }

      case 'reset': {
        if ((ws.role !== 'host' && ws.role !== 'spectator') || !r) return;
        for (const q of r.players.values()) {
          q.quizScore = 0;
          q.z3Score = 0;
          q.zoneScores = { z1: 0, z2: 0, z3: 0 };
          q.found.clear();
          q.done = false;
          q.doneZone = 0;
          recalcTotalScore(q);
        }
        syncRoom(r);
        break;
      }
    }
  });

  ws.on('close', () => {
    const r = ws.room;
    if (!r) return;

    if (ws.role === 'host') {
      if (r.host === ws) r.host = null;
    } else if (ws.role === 'spectator') {
      if (r.spectators) r.spectators.delete(ws);
    } else if (ws.role === 'projector') {
      onZ3SocketClosed(r, ws);
    } else if (ws.player) {
      r.players.delete(ws.player.id);
      broadcastToPlayers(r, { t: 'left', id: ws.player.id });
      syncRoom(r);
      onZ3PlayerLeft(r, ws.player.id, z3Ctx);

      if (r.qOpen && r.players.size && [...r.players.values()].every((q) => q.answered)) {
        closeQuestion(r);
      }
    }
  });
});

// Broadcast snapshot posisi pemain secara berkala (10 Hz)
setInterval(() => {
  for (const r of rooms.values()) {
    tickZ3(r, z3Ctx);
    const snapPlayers = r.z3 && r.z3.enabled ? getZ3SnapshotPlayers(r) : [...r.players.values()];
    if (!r.dirty || !snapPlayers.length) continue;
    r.dirty = false;
    const snapMsg = {
      t: 'snap',
      p: snapPlayers.map((q) => [q.id, +q.x.toFixed(2), +q.z.toFixed(2)]),
    };
    if (r.z3 && r.z3.enabled) {
      broadcastZ3(r, z3Ctx, snapMsg);
    } else {
      broadcastToPlayers(r, snapMsg);
    }
  }
}, GAME_CONFIG.TICK_INTERVAL_MS);

// Pembersihan koneksi mati & room kadaluwarsa
setInterval(() => {
  for (const w of wss.clients) {
    if (!w.alive) {
      w.terminate();
    } else {
      w.alive = false;
      w.ping();
    }
  }

  const now = Date.now();
  for (const [code, r] of rooms) {
    if ((!r.host || r.host.readyState !== 1) && !r.players.size && now - r.t0 > GAME_CONFIG.ROOM_MAX_IDLE_MS) {
      rooms.delete(code);
    }
  }
}, GAME_CONFIG.CLEANUP_INTERVAL_MS);

// Menjalankan server
let port = PORT;
let tries = 0;

srv.on('error', (e) => {
  if (e.code === 'EADDRINUSE' && tries < 30) {
    console.log(`Port ${port} sedang dipakai, mencoba ${port + 1}...`);
    tries++;
    port++;
    setTimeout(() => srv.listen(port), 50);
  } else {
    console.error(e.message);
    process.exit(1);
  }
});

srv.listen(port, () => {
  const P = srv.address().port;
  const ips = Object.values(os.networkInterfaces())
    .flat()
    .filter((i) => i && i.family === 'IPv4' && !i.internal)
    .map((i) => i.address);

  console.log(`CELLBOUND Kelas berjalan di port ${P}`);
  console.log(`  Guru   : http://localhost:${P}/guru`);
  ips.forEach((ip) => console.log(`  Siswa  : http://${ip}:${P}/   (jaringan yang sama)`));
});

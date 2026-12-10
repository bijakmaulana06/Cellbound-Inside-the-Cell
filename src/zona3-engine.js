import { LAVA_ORGANELLES, LAVA_PROMPTS } from './zona3-data.js';

const ROUND_RUN_MS = 10000;
const ROUND_LAVA_MS = 3800;
const TOTAL_ROUNDS = 10;
const POINTS_PER_SAFE = 10;

function ensureZ3(room) {
  if (room.z3) return room.z3;
  room.z3 = {
    enabled: false,
    phase: 'idle', // 'idle' | 'run' | 'lava' | 'done'
    order: [],
    ri: -1,
    phaseEndsAt: 0,
    scores: new Map(), // playerId -> { score, safeCount }
  };
  return room.z3;
}

function nearestOrganelle(x, z) {
  let bestId = null;
  let bestDist = 1e9;
  for (const [id, org] of Object.entries(LAVA_ORGANELLES)) {
    for (const [ox, oz] of org.pts) {
      const d = Math.hypot(x - ox, z - oz);
      if (d <= org.range && d < bestDist) {
        bestDist = d;
        bestId = id;
      }
    }
  }
  return bestId;
}

function getLavaBoard(room) {
  const z3 = ensureZ3(room);
  return [...room.players.values()]
    .map((p) => {
      const st = z3.scores.get(p.id) || { score: 0, safeCount: 0 };
      return {
        id: p.id,
        name: p.name,
        color: p.color,
        score: st.score,
        safeCount: st.safeCount,
      };
    })
    .sort((a, b) => b.score - a.score);
}

export function broadcastZ3(room, ctx, obj) {
  ctx.broadcastPlayers(room, obj);
  ctx.sendHost(room, obj);
}

function startNextRound(room, ctx) {
  const z3 = ensureZ3(room);
  z3.ri++;
  if (z3.ri >= z3.order.length) {
    z3.phase = 'done';
    broadcastZ3(room, ctx, {
      t: 'z3_lava_final',
      board: getLavaBoard(room),
      total: z3.order.length,
    });
    return;
  }

  const q = z3.order[z3.ri];
  z3.phase = 'run';
  z3.phaseEndsAt = Date.now() + ROUND_RUN_MS;

  broadcastZ3(room, ctx, {
    t: 'z3_lava_round',
    i: z3.ri,
    n: z3.order.length,
    prompt: q.prompt,
    dur: Math.round(ROUND_RUN_MS / 1000),
  });
}

function eruptLava(room, ctx) {
  const z3 = ensureZ3(room);
  const q = z3.order[z3.ri];
  if (!q) return;

  z3.phase = 'lava';
  z3.phaseEndsAt = Date.now() + ROUND_LAVA_MS;

  const targetOrg = LAVA_ORGANELLES[q.id];
  const results = {};

  for (const p of room.players.values()) {
    let st = z3.scores.get(p.id);
    if (!st) {
      st = { score: 0, safeCount: 0 };
      z3.scores.set(p.id, st);
    }

    const standingOn = nearestOrganelle(p.x, p.z);
    const safe = standingOn === q.id;
    if (safe) {
      st.score += POINTS_PER_SAFE;
      st.safeCount += 1;
      // Akumulasikan skor Zona 3 langsung ke skor total pemain di room multiplayer
      p.z3Score = (p.z3Score || 0) + POINTS_PER_SAFE;
      p.score = (p.score || 0) + POINTS_PER_SAFE;
    }

    results[p.id] = {
      safe,
      standingOn,
      standingName: standingOn && LAVA_ORGANELLES[standingOn] ? LAVA_ORGANELLES[standingOn].name : null,
      score: st.score,
    };
  }

  broadcastZ3(room, ctx, {
    t: 'z3_lava_erupt',
    i: z3.ri,
    correctId: q.id,
    correctName: targetOrg ? targetOrg.name : q.id,
    fact: q.fact,
    results,
    board: getLavaBoard(room),
  });
}

export function tickZ3(room, ctx) {
  const z3 = room.z3;
  if (!z3 || !z3.enabled) return;
  const now = Date.now();
  if (z3.phase === 'run' && now >= z3.phaseEndsAt) {
    eruptLava(room, ctx);
  } else if (z3.phase === 'lava' && now >= z3.phaseEndsAt) {
    startNextRound(room, ctx);
  }
}

export function getZ3SnapshotPlayers(room) {
  return [...room.players.values()];
}

export function handleZ3Message(session, room, msg, ctx) {
  if (!room) return false;
  const z3 = ensureZ3(room);

  switch (msg.t) {
    case 'z3_lava_start': {
      z3.enabled = true;
      z3.order = LAVA_PROMPTS.slice()
        .sort(() => Math.random() - 0.5)
        .slice(0, TOTAL_ROUNDS);
      z3.ri = -1;
      z3.scores.clear();
      for (const p of room.players.values()) {
        z3.scores.set(p.id, { score: 0, safeCount: 0 });
      }
      startNextRound(room, ctx);
      return true;
    }

    case 'z3_lava_stop': {
      z3.phase = 'idle';
      z3.enabled = false;
      broadcastZ3(room, ctx, { t: 'z3_lava_stopped' });
      return true;
    }

    default:
      return false;
  }
}

export function onZ3PlayerJoined(room, player, ctx) {
  if (!room.z3 || !room.z3.enabled) return;
  if (!room.z3.scores.has(player.id)) {
    room.z3.scores.set(player.id, { score: 0, safeCount: 0 });
  }
  if (room.z3.phase === 'run') {
    const q = room.z3.order[room.z3.ri];
    const left = Math.max(1, Math.ceil((room.z3.phaseEndsAt - Date.now()) / 1000));
    if (q) {
      ctx.send(player.ws, {
        t: 'z3_lava_round',
        i: room.z3.ri,
        n: room.z3.order.length,
        prompt: q.prompt,
        dur: left,
      });
    }
  }
}

export function onZ3PlayerLeft() {}
export function onZ3SocketClosed() {}

import { GameServer } from './game-server.js';

export { GameServer };

const DEFAULT_CELLCY = {
  id: 'cellcy-default',
  name: 'Cellcy',
  subtitle: 'Karakter Bawaan · FBX Rig',
  type: 'fbx',
  format: 'FBX',
  icon: '🚀',
  url: 'models/cellcy_full_rigged.fbx',
  parts: [
    'models/cellcy_full_rigged.fbx.part0',
    'models/cellcy_full_rigged.fbx.part1',
  ],
  builtin: true,
};

const BUILTIN_CHARS = [
  DEFAULT_CELLCY,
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
    url: 'models/Cellcy_Tpose_Draco.glb?v=4',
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

const MIME_BY_EXT = {
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.fbx': 'application/octet-stream',
  '.part0': 'application/octet-stream',
  '.part1': 'application/octet-stream',
  '.part2': 'application/octet-stream',
  '.part3': 'application/octet-stream',
  '.pmx': 'application/octet-stream',
  '.pmd': 'application/octet-stream',
  '.vmd': 'application/octet-stream',
  '.vpd': 'text/plain; charset=utf-8',
  '.m4a': 'audio/mp4',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.bmp': 'image/bmp',
  '.tga': 'application/octet-stream',
  '.spa': 'application/octet-stream',
  '.sph': 'application/octet-stream',
  '.json': 'application/json',
  '.js': 'text/javascript; charset=utf-8',
  '.wasm': 'application/wasm',
  '.txt': 'text/plain; charset=utf-8',
};

function encodeKeyPath(key) {
  return key
    .split('/')
    .filter(Boolean)
    .map((seg) => encodeURIComponent(seg))
    .join('/');
}

function getContentType(key) {
  const m = key.toLowerCase().match(/(\.[a-z0-9]+)$/);
  return (m && MIME_BY_EXT[m[1]]) || 'application/octet-stream';
}

async function listAllR2Keys(bucket) {
  const keys = [];
  let cursor;
  for (let page = 0; page < 20; page++) {
    const res = await bucket.list({ cursor, limit: 1000 });
    for (const obj of res.objects || []) keys.push(obj.key);
    if (!res.truncated || !res.cursor) break;
    cursor = res.cursor;
  }
  return keys;
}

async function handleApiCharacters(env) {
  if (!env.MMD_BUCKET) return null;
  try {
    const keys = await listAllR2Keys(env.MMD_BUCKET);
    const byDir = new Map();
    for (const key of keys) {
      if (!key || key.endsWith('/')) continue;
      // Lewati prefix aset umum (models/, audio/, developers/) saat memindai folder MMD
      if (/^(models|audio|developers)\//i.test(key)) continue;
      const idx = key.lastIndexOf('/');
      const dir = idx >= 0 ? key.slice(0, idx) : '';
      const file = idx >= 0 ? key.slice(idx + 1) : key;
      if (!byDir.has(dir)) byDir.set(dir, []);
      byDir.get(dir).push({ key, file });
    }

    const found = [];
    for (const [dir, entries] of byDir.entries()) {
      const pmxEntries = entries.filter((e) => /\.(pmx|pmd)$/i.test(e.file));
      if (!pmxEntries.length) continue;

      const thumbEntry =
        entries.find((e) => /^(preview|thumb|icon|cover)\.(png|jpe?g|webp)$/i.test(e.file)) ||
        entries.find((e) => /\.(png|jpe?g|webp)$/i.test(e.file) && !/(toon|spa|sph|normal|bump|mask|alpha|shadow)/i.test(e.file));

      for (const e of pmxEntries) {
        const base = e.file.replace(/\.(pmx|pmd)$/i, '');
        const folderName = dir ? dir.split('/').pop() : '';
        const displayName =
          pmxEntries.length === 1 && folderName && /^(model|mesh|character|main|index)$/i.test(base)
            ? folderName
            : base;
        found.push({
          id: 'mmd:' + e.key,
          name: displayName,
          subtitle: dir ? `MMD · ${dir}` : 'MMD · R2 Storage',
          type: 'mmd',
          format: e.file.toLowerCase().endsWith('.pmd') ? 'PMD' : 'PMX',
          url: 'models/mmd/' + encodeKeyPath(e.key),
          thumb: thumbEntry ? 'models/mmd/' + encodeKeyPath(thumbEntry.key) : null,
        });
      }
    }

    found.sort((a, b) => a.name.localeCompare(b.name, 'id'));
    return new Response(
      JSON.stringify({ dir: 'r2://cellbound-model', characters: [...BUILTIN_CHARS, ...found] }),
      {
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'no-store',
        },
      }
    );
  } catch (err) {
    console.error('R2 list error:', err);
    return null;
  }
}

async function handleR2Asset(request, env, rawPath, { allowCaseFallback = true } = {}) {
  if (!env.MMD_BUCKET) return null;
  let key;
  try {
    key = decodeURIComponent(rawPath)
      .replace(/\\/g, '/')
      .replace(/\/+/g, '/')
      .replace(/\/\.\//g, '/')
      .replace(/^\/+/, '');
  } catch {
    return new Response('Bad Request', { status: 400 });
  }
  if (!key || key.includes('..') || key === 'README.txt' || key === 'characters.json') {
    return null;
  }

  const rangeHeader = request.headers.get('Range');
  const getOpts = rangeHeader ? { range: request.headers } : undefined;

  let obj = request.method === 'HEAD'
    ? await env.MMD_BUCKET.head(key)
    : await env.MMD_BUCKET.get(key, getOpts);

  // Fallback case-insensitive: file .pmx buatan Windows sering berbeda huruf besar/kecil (mis. .PNG vs .png, Tex/ vs tex/)
  if (!obj && allowCaseFallback) {
    const slash = key.indexOf('/');
    const prefix = slash > 0 ? key.slice(0, slash + 1) : '';
    const wantLower = key.toLowerCase();
    let cursor;
    let matchedKey = null;
    for (let page = 0; page < 10 && !matchedKey; page++) {
      const res = await env.MMD_BUCKET.list({ prefix, cursor, limit: 1000 });
      for (const o of res.objects || []) {
        if (o.key.toLowerCase() === wantLower) { matchedKey = o.key; break; }
      }
      if (!res.truncated || !res.cursor) break;
      cursor = res.cursor;
    }
    if (matchedKey) {
      obj = request.method === 'HEAD'
        ? await env.MMD_BUCKET.head(matchedKey)
        : await env.MMD_BUCKET.get(matchedKey, getOpts);
    }
  }
  if (!obj) return null;

  const headers = new Headers();
  if (typeof obj.writeHttpMetadata === 'function') obj.writeHttpMetadata(headers);
  if (!headers.has('Content-Type')) headers.set('Content-Type', getContentType(key));
  headers.set('Accept-Ranges', 'bytes');
  if (obj.httpEtag) headers.set('ETag', obj.httpEtag);
  headers.set('Cache-Control', 'public, max-age=31536000, immutable');
  headers.set('Access-Control-Allow-Origin', '*');

  let status = 200;
  if (rangeHeader && obj.range && typeof obj.size === 'number') {
    const start = obj.range.offset ?? 0;
    const len = obj.range.length ?? (obj.size - start);
    const end = Math.min(obj.size - 1, start + len - 1);
    headers.set('Content-Range', `bytes ${start}-${end}/${obj.size}`);
    headers.set('Content-Length', String(end - start + 1));
    status = 206;
  } else if (obj.size !== undefined) {
    headers.set('Content-Length', String(obj.size));
  }

  return new Response(request.method === 'HEAD' ? null : obj.body, { status, headers });
}

const DEV_ID_RE = /^dev-[1-8]$/;
const DEV_PHOTO_EXTS = ['.webp', '.jpg', '.jpeg', '.png'];
const DEV_PROFILES_KEY = 'developers/profiles.json';

async function readDevProfilesR2(env) {
  if (!env.MMD_BUCKET) return {};
  try {
    const obj = await env.MMD_BUCKET.get(DEV_PROFILES_KEY);
    if (!obj) return {};
    const parsed = await obj.json();
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

async function listDevPhotosR2(env) {
  const photos = {};
  if (env.MMD_BUCKET) {
    try {
      const res = await env.MMD_BUCKET.list({ prefix: 'developers/', limit: 200 });
      for (const o of res.objects || []) {
        const m = o.key.match(/^developers\/(dev-[1-8])\.(webp|jpe?g|png)$/i);
        if (m) {
          const id = m[1].toLowerCase();
          const ts = o.uploaded ? new Date(o.uploaded).getTime() : Date.now();
          photos[id] = `${o.key}?v=${ts}`;
        }
      }
    } catch (err) {
      console.error('R2 dev-photos list error:', err);
    }
  }
  return photos;
}

async function handleDevPhotosList(env) {
  const [photos, profiles] = await Promise.all([listDevPhotosR2(env), readDevProfilesR2(env)]);
  return new Response(JSON.stringify({ photos, profiles }), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

async function handleDevProfileSave(request, env, devId) {
  if (!DEV_ID_RE.test(devId)) {
    return new Response(JSON.stringify({ ok: false, error: 'ID pengembang tidak valid.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  }
  if (!env.MMD_BUCKET) {
    return new Response(JSON.stringify({ ok: false, error: 'Penyimpanan R2 tidak aktif.' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  }
  let body;
  try { body = await request.json(); } catch {
    return new Response(JSON.stringify({ ok: false, error: 'Format JSON tidak valid.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  }
  const clean = (v, max) => String(v || '').trim().slice(0, max);
  const profiles = await readDevProfilesR2(env);
  const next = {
    name: clean(body.name, 80),
    role: clean(body.role, 120),
    badge: clean(body.badge, 32),
    info: clean(body.info, 2000),
  };
  profiles[devId] = next;
  await env.MMD_BUCKET.put(DEV_PROFILES_KEY, JSON.stringify(profiles), {
    httpMetadata: {
      contentType: 'application/json; charset=utf-8',
      cacheControl: 'no-store',
    },
  });
  return new Response(JSON.stringify({ ok: true, id: devId, profile: next }), {
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

async function handleDevPhotoMutate(request, env, devId) {
  if (!DEV_ID_RE.test(devId)) {
    return new Response(JSON.stringify({ ok: false, error: 'ID pengembang tidak valid.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  }
  if (!env.MMD_BUCKET) {
    return new Response(JSON.stringify({ ok: false, error: 'Penyimpanan R2 tidak aktif.' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  }

  // Hapus file foto lama untuk devId ini (lintas ekstensi)
  for (const ext of DEV_PHOTO_EXTS) {
    try { await env.MMD_BUCKET.delete(`developers/${devId}${ext}`); } catch {}
  }

  if (request.method === 'DELETE') {
    return new Response(JSON.stringify({ ok: true, id: devId }), {
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
    });
  }

  const ct = (request.headers.get('Content-Type') || '').toLowerCase();
  const ext = ct.includes('webp') ? '.webp' : ct.includes('png') ? '.png' : ct.includes('jpeg') || ct.includes('jpg') ? '.jpg' : '';
  if (!ext) {
    return new Response(JSON.stringify({ ok: false, error: 'Format harus gambar (webp/jpg/png).' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  }
  const buf = await request.arrayBuffer();
  if (!buf.byteLength || buf.byteLength > 5 * 1024 * 1024) {
    return new Response(JSON.stringify({ ok: false, error: 'Ukuran gambar maksimal 5 MB.' }), {
      status: 413,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  }
  const key = `developers/${devId}${ext}`;
  await env.MMD_BUCKET.put(key, buf, {
    httpMetadata: {
      contentType: getContentType(key),
      cacheControl: 'public, max-age=300, must-revalidate',
    },
  });
  return new Response(JSON.stringify({ ok: true, id: devId, url: `${key}?v=${Date.now()}` }), {
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const upgradeHeader = request.headers.get('Upgrade');

    // 1. WebSocket Upgrade: alihkan ke Durable Object
    if (upgradeHeader && upgradeHeader.toLowerCase() === 'websocket') {
      if (!env.GAME) {
        return new Response('Durable Object binding GAME tidak ditemukan.', { status: 500 });
      }
      const id = env.GAME.idFromName('global-lobby');
      const stub = env.GAME.get(id);
      return stub.fetch(request);
    }

    // 2. API daftar karakter dinamis dari Cloudflare R2 (bucket cellbound-model)
    if (url.pathname === '/api/characters') {
      const r2Resp = await handleApiCharacters(env);
      if (r2Resp) return r2Resp;
      const fallbackUrl = new URL(request.url);
      fallbackUrl.pathname = '/models/mmd/characters.json';
      return env.ASSETS.fetch(new Request(fallbackUrl.toString(), request));
    }

    // 2b. API foto & profil pengembang (/devadmin -> R2 developers/)
    if ((url.pathname === '/api/dev-photos' || url.pathname === '/api/dev-profiles') && request.method === 'GET') {
      return handleDevPhotosList(env);
    }
    if (url.pathname.startsWith('/api/dev-profiles/') && request.method === 'POST') {
      const devId = decodeURIComponent(url.pathname.slice('/api/dev-profiles/'.length)).trim().toLowerCase();
      return handleDevProfileSave(request, env, devId);
    }
    if (url.pathname.startsWith('/api/dev-photos/') && (request.method === 'POST' || request.method === 'DELETE')) {
      const devId = decodeURIComponent(url.pathname.slice('/api/dev-photos/'.length)).trim().toLowerCase();
      return handleDevPhotoMutate(request, env, devId);
    }

    // 3. Layani seluruh model 3D, audio, & aset berat dari Cloudflare R2 (fallback otomatis ke ASSETS jika belum ada di R2)
    if (request.method === 'GET' || request.method === 'HEAD') {
      if (url.pathname.startsWith('/models/mmd/')) {
        const r2Asset = await handleR2Asset(request, env, url.pathname.slice('/models/mmd/'.length), { allowCaseFallback: true });
        if (r2Asset) return r2Asset;
      } else if (url.pathname.startsWith('/models/') || url.pathname.startsWith('/audio/') || url.pathname.startsWith('/developers/')) {
        const r2Asset = await handleR2Asset(request, env, url.pathname.slice(1), { allowCaseFallback: false });
        if (r2Asset) return r2Asset;
      }
    }

    // 4. Pemetaan rute halaman
    let targetPath = url.pathname;
    if (targetPath === '/' || targetPath === '') {
      targetPath = '/home.html';
    } else if (targetPath === '/play' || targetPath === '/zona3' || targetPath === '/spectator' || targetPath === '/pengembang') {
      targetPath = '/index.html';
    } else if (targetPath === '/guru') {
      targetPath = '/teacher.html';
    } else if (targetPath === '/devadmin') {
      targetPath = '/devadmin.html';
    }

    // 5. Layani aset statis dari folder public
    if (targetPath !== url.pathname) {
      const targetUrl = new URL(request.url);
      targetUrl.pathname = targetPath;
      return env.ASSETS.fetch(new Request(targetUrl.toString(), request));
    }

    return env.ASSETS.fetch(request);
  },
};

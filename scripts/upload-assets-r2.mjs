// Unggah seluruh model 3D (GLB/FBX/MMD), audio narasi, dan aset berat di public/ ke Cloudflare R2 bucket "cellbound-model"
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';

const BUCKET = process.env.R2_BUCKET || 'cellbound-model';
const PUBLIC_ROOT = path.resolve('public');
const WRANGLER_BIN = path.resolve('node_modules/wrangler/bin/wrangler.js');
const CONCURRENCY = 5;

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const onlyArg = (args.find((a) => a.startsWith('--only=')) || '').slice('--only='.length);
const onlySet = onlyArg ? new Set(onlyArg.split(',').map((s) => s.trim())) : null;

const MIME = {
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
  '.vpd': 'text/plain;charset=utf-8',
  '.m4a': 'audio/mp4',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
  '.js': 'text/javascript;charset=utf-8',
};

function getContentType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  return MIME[ext] || 'application/octet-stream';
}

function collectFiles() {
  const list = [];
  const skip = new Set(['README.txt', 'characters.json']);

  function walk(dir, mapKey, group) {
    if (!fs.existsSync(dir)) return;
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) {
        if (ent.name === '_raw_backup') continue;
        if (group === 'models' && ent.name === 'mmd') continue;
        walk(full, mapKey, group);
      } else if (ent.isFile()) {
        if (skip.has(ent.name) || /\.zip$/i.test(ent.name)) continue;
        const key = mapKey(full);
        const size = fs.statSync(full).size;
        list.push({ full, key, group, size, contentType: getContentType(full) });
      }
    }
  }

  if (!onlySet || onlySet.has('models')) {
    walk(
      path.join(PUBLIC_ROOT, 'models'),
      (full) => path.relative(PUBLIC_ROOT, full).replace(/\\/g, '/'),
      'models'
    );
  }
  if (!onlySet || onlySet.has('mmd')) {
    const mmdRoot = path.join(PUBLIC_ROOT, 'models', 'mmd');
    walk(
      mmdRoot,
      (full) => path.relative(mmdRoot, full).replace(/\\/g, '/'),
      'mmd'
    );
  }
  if (!onlySet || onlySet.has('audio')) {
    walk(
      path.join(PUBLIC_ROOT, 'audio'),
      (full) => path.relative(PUBLIC_ROOT, full).replace(/\\/g, '/'),
      'audio'
    );
  }
  if (!onlySet || onlySet.has('developers')) {
    walk(
      path.join(PUBLIC_ROOT, 'developers'),
      (full) => path.relative(PUBLIC_ROOT, full).replace(/\\/g, '/'),
      'developers'
    );
  }

  return list;
}

function quoteShellArg(s) {
  return `"${String(s).replace(/"/g, '\\"')}"`;
}

function uploadOne(file) {
  return new Promise((resolve, reject) => {
    const target = `${BUCKET}/${file.key}`;
    const cmdArgs = [
      'r2', 'object', 'put', target,
      '--file', file.full,
      '--content-type', file.contentType,
      '--remote',
    ];
    let child;
    if (fs.existsSync(WRANGLER_BIN)) {
      child = spawn(process.execPath, [WRANGLER_BIN, ...cmdArgs], {
        stdio: ['ignore', 'pipe', 'pipe'],
      });
    } else {
      const cmdLine = ['npx', 'wrangler', ...cmdArgs.map(quoteShellArg)].join(' ');
      child = spawn(cmdLine, {
        shell: true,
        stdio: ['ignore', 'pipe', 'pipe'],
      });
    }
    let errBuf = '';
    child.stderr.on('data', (d) => { errBuf += d.toString(); });
    child.on('error', reject);
    child.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`Gagal (${code}) ${file.key}: ${errBuf.trim()}`));
    });
  });
}

const files = collectFiles();
const totalMb = (files.reduce((s, f) => s + f.size, 0) / 1024 / 1024).toFixed(2);
console.log(`Menemukan ${files.length} berkas (${totalMb} MB) untuk R2 bucket "${BUCKET}"${dryRun ? ' [DRY RUN]' : ''}...`);

if (dryRun) {
  for (const f of files) {
    console.log(`  [${f.group}] ${f.key} (${(f.size / 1024 / 1024).toFixed(2)} MB, ${f.contentType})`);
  }
  process.exit(0);
}

let nextIdx = 0;
let done = 0;
const failed = [];

async function worker() {
  while (nextIdx < files.length) {
    const f = files[nextIdx++];
    try {
      await uploadOne(f);
      done++;
      console.log(`[${done}/${files.length}] OK: ${f.key} (${(f.size / 1024 / 1024).toFixed(2)} MB)`);
    } catch (e) {
      failed.push(f.key);
      console.error(e.message);
    }
  }
}

await Promise.all(Array.from({ length: Math.min(CONCURRENCY, files.length) }, () => worker()));
console.log(`Selesai! ${done}/${files.length} berkas berhasil diunggah ke R2 "${BUCKET}".`);
if (failed.length) {
  console.error('Gagal:', failed.length, failed);
  process.exit(1);
}

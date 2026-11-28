#!/usr/bin/env node

/**
 * Refreshes Cache-Control on Supabase audio objects to 1 year, using local
 * COMPRESSED files so no download egress is generated.
 *
 * The current Supabase files are already mono 40–48 kbps, so re-encoding them
 * to 64 kbps would increase egress. It is kept only as an opt-in --reencode mode.
 *
 * Usage:
 *   npm run audio:optimize -- --dry-run
 *   npm run audio:optimize                    # refresh TTL in place
 *   npm run audio:optimize -- --reencode      # opt-in mono 64k + JSON rewrite
 *
 * Flags:
 *   --dry-run             only list paths that would change
 *   --reencode            encode ORIGINAL to mono 64k and write *.mono64.mp3
 *   --force               in --reencode mode, reprocess existing targets
 *   --source=<directory>  override ~/Downloads/AUDIO
 *
 * Env:
 *   AUDIO_SOURCE_DIR      same as --source
 *   SUPABASE_SERVICE_ROLE_KEY  required for uploads
 */

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

import { createClient } from '@supabase/supabase-js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ALBUMS_DIR = path.join(ROOT, 'assets', 'albums');
const ENV_FILE = path.join(ROOT, '.env');

const BUCKET = 'audio';
const CACHE_CONTROL_SECONDS = '31536000';
const MAX_UPLOAD_BYTES = 50 * 1024 * 1024;
const BITRATE = '64k';
const SAMPLE_RATE = '44100';
const TARGET_SUFFIX = '.mono64';
const CONCURRENCY = 4;
const DEFAULT_SOURCE_DIR = path.join(os.homedir(), 'Downloads', 'AUDIO');

const args = process.argv.slice(2);
const flags = new Set(args);
const sourceArg = args.find((arg) => arg.startsWith('--source='));
const SOURCE_DIR = path.resolve(
  sourceArg ? sourceArg.slice('--source='.length) : process.env.AUDIO_SOURCE_DIR || DEFAULT_SOURCE_DIR,
);
const dryRun = flags.has('--dry-run');
const reencode = flags.has('--reencode');
const force = flags.has('--force');

function fail(message) {
  console.error(`Error: ${message}`);
  process.exit(1);
}

function loadEnv(file) {
  if (!fs.existsSync(file)) {
    return;
  }

  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (!match || process.env[match[1]] !== undefined) {
      continue;
    }

    let value = match[2];
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    process.env[match[1]] = value;
  }
}

function walk(dir) {
  const files = [];

  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walk(fullPath));
    } else if (entry.name.endsWith('.json')) {
      files.push(fullPath);
    }
  }

  return files;
}

function collectAudioEntries(file, value, output) {
  if (Array.isArray(value)) {
    value.forEach((item) => collectAudioEntries(file, item, output));
    return;
  }

  if (!value || typeof value !== 'object') {
    return;
  }

  for (const [key, child] of Object.entries(value)) {
    if (key === 'audio' && typeof child === 'string' && /\.mp3$/i.test(child)) {
      output.push({ file, audio: child });
    } else {
      collectAudioEntries(file, child, output);
    }
  }
}

function targetFor(audioPath) {
  return audioPath.replace(/\.mp3$/i, `${TARGET_SUFFIX}.mp3`);
}

function resolveLocalFile(objectPath, subdirs) {
  const directory = path.dirname(objectPath);
  const basename = path.basename(objectPath);
  const excludedFallback = path.join(directory, 'excluded', basename);

  for (const subdir of subdirs) {
    const candidates = [
      path.join(SOURCE_DIR, subdir, objectPath),
      path.join(SOURCE_DIR, subdir, excludedFallback),
    ];
    const found = candidates.find((candidate) => fs.existsSync(candidate));
    if (found) {
      return found;
    }
  }

  return undefined;
}

function replaceAudioPaths(value, replacements) {
  if (Array.isArray(value)) {
    value.forEach((item) => replaceAudioPaths(item, replacements));
    return;
  }

  if (!value || typeof value !== 'object') {
    return;
  }

  for (const [key, child] of Object.entries(value)) {
    if (key === 'audio' && typeof child === 'string' && replacements.has(child)) {
      value[key] = replacements.get(child);
    } else {
      replaceAudioPaths(child, replacements);
    }
  }
}

async function mapLimit(items, limit, worker) {
  let cursor = 0;
  const results = new Array(items.length);

  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (cursor < items.length) {
        const index = cursor++;
        results[index] = await worker(items[index], index);
      }
    }),
  );

  return results;
}

function toMb(bytes) {
  return (bytes / 1024 / 1024).toFixed(1);
}

function errorText(error) {
  return error.message || JSON.stringify(error);
}

loadEnv(ENV_FILE);

const entries = [];
for (const file of walk(ALBUMS_DIR)) {
  collectAudioEntries(file, JSON.parse(fs.readFileSync(file, 'utf8')), entries);
}

const uniquePaths = [...new Set(entries.map((entry) => entry.audio))];

if (!uniquePaths.length) {
  fail(`No .mp3 audio paths found in ${ALBUMS_DIR}`);
}
if (!fs.existsSync(SOURCE_DIR)) {
  fail(`Source directory not found: ${SOURCE_DIR}`);
}

const preferredSubdirs = reencode ? ['ORIGINAL', 'COMPRESSED'] : ['COMPRESSED', 'ORIGINAL'];
const localFiles = new Map();
const missingFiles = [];

for (const audioPath of uniquePaths) {
  const localFile = resolveLocalFile(audioPath, preferredSubdirs);
  if (localFile) {
    localFiles.set(audioPath, localFile);
  } else {
    missingFiles.push(audioPath);
  }
}

if (missingFiles.length) {
  fail(`Missing local sources (${missingFiles.length}):\n  ${missingFiles.join('\n  ')}`);
}

if (dryRun) {
  const fallbacks = [...localFiles.values()].filter((file) =>
    file.includes(`${path.sep}excluded${path.sep}`),
  ).length;

  console.log(`Mode: ${reencode ? 'reencode to mono 64k' : 'refresh TTL in place'}`);
  console.log(`Source: ${SOURCE_DIR}`);
  console.log(`Audio paths: ${uniquePaths.length}, via excluded/: ${fallbacks}`);
  console.log('Examples:');
  for (const audioPath of uniquePaths.slice(0, 10)) {
    const destination = reencode ? targetFor(audioPath) : audioPath;
    console.log(
      `  ${audioPath} -> ${destination} [${path.relative(SOURCE_DIR, localFiles.get(audioPath))}]`,
    );
  }
  process.exit(0);
}

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url) {
  fail('EXPO_PUBLIC_SUPABASE_URL is missing. Set it in .env.');
}
if (!key) {
  fail('SUPABASE_SERVICE_ROLE_KEY is missing in .env.');
}
if (reencode && spawnSync('ffmpeg', ['-version'], { stdio: 'ignore' }).status !== 0) {
  fail('ffmpeg was not found. Install it first, for example: brew install ffmpeg');
}

const supabase = createClient(url.replace(/\/$/, ''), key, {
  auth: { persistSession: false, autoRefreshToken: false },
});

async function upload(objectPath, body) {
  if (body.length > MAX_UPLOAD_BYTES) {
    return { oversized: true };
  }

  const { error } = await supabase.storage.from(BUCKET).upload(objectPath, body, {
    cacheControl: CACHE_CONTROL_SECONDS,
    contentType: 'audio/mpeg',
    upsert: true,
  });
  if (error) {
    throw new Error(`${objectPath}: ${errorText(error)}`);
  }

  return { bytes: body.length };
}

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'dabravesce-audio-'));
let processed = 0;
let skipped = 0;
let oversized = 0;
let totalBytes = 0;
const oversizedPaths = [];

try {
  await mapLimit(uniquePaths, CONCURRENCY, async (audioPath, index) => {
    if (reencode) {
      const targetPath = targetFor(audioPath);

      if (!force) {
        const { data: existing, error: existsError } = await supabase.storage
          .from(BUCKET)
          .exists(targetPath);
        if (existing === true) {
          skipped += 1;
          return;
        }
        if (existsError && existing !== false) {
          throw new Error(`${targetPath}: ${errorText(existsError)}`);
        }
      }

      const outputFile = path.join(tempDir, `${index}.mono64.mp3`);
      const ffmpeg = spawnSync(
        'ffmpeg',
        [
          '-y',
          '-hide_banner',
          '-loglevel',
          'error',
          '-i',
          localFiles.get(audioPath),
          '-map_metadata',
          '0',
          '-ac',
          '1',
          '-ar',
          SAMPLE_RATE,
          '-b:a',
          BITRATE,
          outputFile,
        ],
        { stdio: 'inherit' },
      );
      if (ffmpeg.status !== 0) {
        throw new Error(`ffmpeg failed for ${audioPath}`);
      }

      const result = await upload(targetPath, fs.readFileSync(outputFile));
      fs.rmSync(outputFile, { force: true });

      if (result.oversized) {
        oversized += 1;
        oversizedPaths.push(targetPath);
        return;
      }

      totalBytes += result.bytes;
      processed += 1;
      return;
    }

    const result = await upload(audioPath, fs.readFileSync(localFiles.get(audioPath)));
    if (result.oversized) {
      oversized += 1;
      oversizedPaths.push(audioPath);
      return;
    }

    totalBytes += result.bytes;
    processed += 1;
  });

  if (reencode) {
    const replacements = new Map(uniquePaths.map((audioPath) => [audioPath, targetFor(audioPath)]));
    const jsonCache = new Map();

    for (const entry of entries) {
      if (!replacements.has(entry.audio)) {
        continue;
      }
      if (!jsonCache.has(entry.file)) {
        jsonCache.set(entry.file, JSON.parse(fs.readFileSync(entry.file, 'utf8')));
      }
      replaceAudioPaths(jsonCache.get(entry.file), replacements);
    }

    for (const [file, data] of jsonCache) {
      fs.writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`);
    }
    console.log(`Updated JSON files: ${jsonCache.size}`);
  }

  console.log(`Mode: ${reencode ? 'reencode to mono 64k' : 'refresh TTL in place'}`);
  console.log(`Audio paths: ${uniquePaths.length}`);
  console.log(`Processed: ${processed}, skipped: ${skipped}, oversized: ${oversized}`);
  console.log(`Uploaded: ${toMb(totalBytes)} MB`);
  console.log(`Cache TTL: ${CACHE_CONTROL_SECONDS} seconds`);
  if (oversizedPaths.length) {
    console.log(`Oversized (>${toMb(MAX_UPLOAD_BYTES)} MB):`);
    console.log(`  ${oversizedPaths.join('\n  ')}`);
  }
} finally {
  fs.rmSync(tempDir, { recursive: true, force: true });
}

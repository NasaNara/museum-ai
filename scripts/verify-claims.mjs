#!/usr/bin/env node
// Cek URL sumber hidup dan teks `bukti` muncul di halaman.
// Skrip ini TIDAK membuktikan bukti mendukung klaim. Cek manusia tetap wajib.
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';

const args = process.argv.slice(2);
let dir = 'src/content/exhibits';
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--dir' && args[i + 1]) dir = args[++i];
}
const TIMEOUT_MS = Number(process.env.VERIFY_TIMEOUT_MS ?? 20000);

function normalize(s) {
  return s.replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
}

function decodeEntities(s) {
  const named = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“' };
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&([a-z]+);/gi, (m, n) => named[n.toLowerCase()] ?? m);
}

function htmlToText(html) {
  return normalize(
    decodeEntities(
      html
        .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
        .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
        .replace(/<[^>]+>/g, ' '),
    ),
  );
}

function looksBlocked(html, text) {
  // Jangan cocokkan penanda challenge di seluruh HTML: halaman valid bisa memuat skrip Cloudflare.
  // Halaman challenge selalu hampir kosong teksnya.
  const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? '';
  if (/just a moment|attention required|access denied/i.test(title)) {
    return 'kemungkinan halaman challenge/blokir bot';
  }
  if (text.length < 200) return 'halaman hampir kosong, kemungkinan render JavaScript';
  return null;
}

async function checkSumber(sumber) {
  let res;
  try {
    res = await fetch(sumber.url, {
      redirect: 'follow',
      headers: {
        'user-agent': 'Mozilla/5.0 (compatible; MuseumAIClaimChecker/0.1)',
        accept: 'text/html,application/xhtml+xml',
      },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (err) {
    return { status: 'tidak_bisa', alasan: `tidak bisa dihubungi: ${err.message}` };
  }

  if ([401, 403, 429, 503].includes(res.status)) {
    return { status: 'tidak_bisa', alasan: `HTTP ${res.status} (blokir bot/otorisasi)` };
  }
  if (!res.ok) {
    return { status: 'gagal', alasan: `HTTP ${res.status} (URL tidak hidup)` };
  }

  const ct = res.headers.get('content-type') ?? '';
  if (!/text\/html|application\/xhtml/i.test(ct)) {
    return { status: 'tidak_bisa', alasan: `bukan HTML (${ct || 'tanpa content-type'})` };
  }

  let html;
  try {
    html = await res.text();
  } catch (err) {
    return { status: 'tidak_bisa', alasan: `gagal membaca isi: ${err.message}` };
  }

  const text = htmlToText(html);
  const blocked = looksBlocked(html, text);
  if (blocked) return { status: 'tidak_bisa', alasan: blocked };

  const bukti = Array.isArray(sumber.bukti) ? sumber.bukti : [];
  if (bukti.length === 0) {
    return { status: 'gagal', alasan: 'sumber tanpa teks bukti' };
  }
  const hilang = bukti.filter((b) => !text.includes(normalize(String(b))));
  if (hilang.length > 0) {
    return { status: 'gagal', alasan: `bukti tidak ada di halaman: ${hilang.map((b) => JSON.stringify(b)).join(', ')}` };
  }
  return { status: 'ok' };
}

let files = [];
try {
  files = (await readdir(dir)).filter((f) => f.endsWith('.json')).sort();
} catch (err) {
  console.error(`GAGAL membuka folder ${dir}: ${err.message}`);
  process.exit(1);
}

const hasil = { ok: 0, gagal: 0, tidak_bisa: 0 };
const tidakBisa = [];

for (const file of files) {
  let data;
  try {
    data = JSON.parse(await readFile(path.join(dir, file), 'utf8'));
  } catch (err) {
    console.log(`GAGAL  ${file}  JSON tidak valid: ${err.message}`);
    hasil.gagal++;
    continue;
  }
  const id = data.id ?? file;
  const klaim = Array.isArray(data.klaim) ? data.klaim : [];
  for (const k of klaim) {
    const sumber = Array.isArray(k.sumber) ? k.sumber : [];
    for (const s of sumber) {
      if (!s || typeof s.url !== 'string') {
        console.log(`GAGAL  ${id} / ${k.id}  sumber tanpa URL`);
        hasil.gagal++;
        continue;
      }
      const r = await checkSumber(s);
      const label = `${id} / ${k.id} / ${s.url}`;
      if (r.status === 'ok') {
        console.log(`OK     ${label}`);
        hasil.ok++;
      } else if (r.status === 'gagal') {
        console.log(`GAGAL  ${label}  ${r.alasan}`);
        hasil.gagal++;
      } else {
        console.log(`LEWAT  ${label}  ${r.alasan}`);
        hasil.tidak_bisa++;
        tidakBisa.push(`${label}  (${r.alasan})`);
      }
    }
  }
}

console.log('');
console.log(`Ringkasan: ${files.length} berkas, ${hasil.ok} ok, ${hasil.gagal} gagal, ${hasil.tidak_bisa} tidak bisa dicek otomatis.`);
if (tidakBisa.length > 0) {
  console.log('Halaman yang tidak bisa dicek otomatis (perlu dicek manusia):');
  for (const t of tidakBisa) console.log(`- ${t}`);
}
if (hasil.gagal > 0) {
  process.exitCode = 1;
}

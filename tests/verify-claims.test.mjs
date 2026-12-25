import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';

const padding = 'Ini teks pengisi halaman supaya panjang teks melewati batas minimum pemeriksaan otomatis. '.repeat(4);

let server;
let base;
let tmp;

before(async () => {
  server = http.createServer((req, res) => {
    if (req.url === '/bukti-ada') {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      res.end(`<html><body><p>Model Claude 1 dipensiunkan dari API.</p><p>${padding}</p></body></html>`);
    } else if (req.url === '/ada-skrip-cloudflare') {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      res.end(`<html><head><title>Halaman Valid</title></head><body><p>Model Claude 1 dipensiunkan dari API.</p><p>${padding}</p><script>var u='/cdn-cgi/challenge-platform/scripts/jsd/main.js';</script></body></html>`);
    } else if (req.url === '/bukti-palsu') {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      res.end(`<html><body><p>Tidak ada kalimat yang diminta di sini.</p><p>${padding}</p></body></html>`);
    } else if (req.url === '/blokir') {
      res.writeHead(403, { 'content-type': 'text/html' });
      res.end('Forbidden');
    } else if (req.url === '/js-kosong') {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      res.end('<html><body><div id=\"root\"></div><script>document.getElementById(\"root\").textContent = \"dirender javascript\";</script></body></html>');
    } else {
      res.writeHead(404, { 'content-type': 'text/html' });
      res.end('Not found');
    }
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  base = `http://127.0.0.1:${port}`;
  tmp = await mkdtemp(path.join(tmpdir(), 'museum-ai-verify-'));
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
  await rm(tmp, { recursive: true, force: true });
});

function runVerify(dir) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, ['scripts/verify-claims.mjs', '--dir', dir], {
      cwd: process.cwd(),
      env: { ...process.env, VERIFY_TIMEOUT_MS: '5000' },
    });
    let out = '';
    child.stdout.on('data', (d) => (out += d));
    child.stderr.on('data', (d) => (out += d));
    child.on('close', (code) => resolve({ code, out }));
  });
}

function fixture(urlPath, bukti) {
  return {
    id: 'palsu',
    nama: 'Data Palsu',
    pembuat: 'Uji',
    status: 'dipensiunkan',
    kanal: 'api',
    klaim: [
      {
        id: 'k-palsu',
        tipe: 'fakta',
        bidang: 'tanggal_akhir',
        nilai: null,
        teks: 'Klaim uji.',
        status: 'perlu_verifikasi',
        sumber: [
          {
            url: `${base}${urlPath}`,
            penerbit: 'Uji',
            jenis: 'primer',
            tanggal_akses: '2026-12-25',
            arsip_url: null,
            bukti,
          },
        ],
      },
    ],
    ui: { elemen: [] },
  };
}

async function writeFixture(name, data) {
  const dir = await mkdtemp(path.join(tmp, `${name}-`));
  await writeFile(path.join(dir, 'palsu.json'), JSON.stringify(data));
  return dir;
}

test('bukti ada di halaman lolos', async () => {
  const dir = await writeFixture('ok', fixture('/bukti-ada', ['Model Claude 1 dipensiunkan dari API.']));
  const r = await runVerify(dir);
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /OK /);
});

test('bukti karangan ditolak', async () => {
  const dir = await writeFixture('palsu', fixture('/bukti-palsu', ['kalimat karangan palsu']));
  const r = await runVerify(dir);
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /GAGAL /);
  assert.match(r.out, /bukti tidak ada di halaman/);
});

test('halaman valid yang memuat skrip challenge Cloudflare tetap dicek, bukan dilewati', async () => {
  const dir = await writeFixture('cf', fixture('/ada-skrip-cloudflare', ['Model Claude 1 dipensiunkan dari API.']));
  const r = await runVerify(dir);
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /OK /);
  assert.doesNotMatch(r.out, /LEWAT /);
});

test('URL mati 404 ditolak', async () => {
  const dir = await writeFixture('404', fixture('/tidak-ada', ['apa saja']));
  const r = await runVerify(dir);
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /HTTP 404/);
});

test('halaman blokir bot dilaporkan, bukan diloloskan diam-diam', async () => {
  const dir = await writeFixture('blokir', fixture('/blokir', ['apa saja']));
  const r = await runVerify(dir);
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /LEWAT /);
  assert.match(r.out, /tidak bisa dicek otomatis/);
});

test('halaman render JavaScript dilaporkan tidak bisa dicek otomatis', async () => {
  const dir = await writeFixture('js', fixture('/js-kosong', ['apa saja']));
  const r = await runVerify(dir);
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /LEWAT /);
  assert.match(r.out, /render JavaScript/);
});

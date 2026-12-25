import { test } from 'node:test';
import assert from 'node:assert/strict';
import { exhibitSchema } from '../src/content/schemas.ts';
import { klaimTayang } from '../src/lib/klaim.ts';

const sumberValid = {
  url: 'https://example.com/a',
  penerbit: 'Contoh',
  jenis: 'primer',
  tanggal_akses: '2026-12-25',
  arsip_url: null,
  bukti: ['teks bukti pendek'],
};

const klaimValid = {
  id: 'k1',
  tipe: 'fakta',
  bidang: 'tanggal_akhir',
  nilai: '2024-11-06',
  teks: 'Contoh klaim.',
  status: 'terverifikasi',
  sumber: [sumberValid],
};

function pameran(overrides = {}) {
  return {
    id: 'contoh',
    nama: 'Contoh',
    pembuat: 'Pembuat',
    status: 'dipensiunkan',
    kanal: 'api',
    klaim: [klaimValid],
    ui: { elemen: [{ nama: 'kolom input', dasar: 'dugaan', sumber: null }] },
    ...overrides,
  };
}

test('pameran valid lolos skema', () => {
  const r = exhibitSchema.safeParse(pameran());
  assert.equal(r.success, true, JSON.stringify(r.error?.issues));
});

test('klaim terverifikasi tanpa sumber ditolak', () => {
  const r = exhibitSchema.safeParse(
    pameran({ klaim: [{ ...klaimValid, sumber: [] }] }),
  );
  assert.equal(r.success, false);
  assert.match(JSON.stringify(r.error.issues), /terverifikasi wajib punya minimal 1 sumber/);
});

test('klaim bertentangan dengan satu sumber ditolak', () => {
  const r = exhibitSchema.safeParse(
    pameran({ klaim: [{ ...klaimValid, status: 'bertentangan', sumber: [sumberValid] }] }),
  );
  assert.equal(r.success, false);
  assert.match(JSON.stringify(r.error.issues), /bertentangan wajib punya minimal 2 sumber/);
});

test('klaim bertentangan dengan dua sumber lolos', () => {
  const r = exhibitSchema.safeParse(
    pameran({
      klaim: [
        {
          ...klaimValid,
          status: 'bertentangan',
          sumber: [sumberValid, { ...sumberValid, url: 'https://example.com/b', penerbit: 'Lain' }],
        },
      ],
    }),
  );
  assert.equal(r.success, true, JSON.stringify(r.error?.issues));
});

test('bukti lebih dari 14 kata ditolak', () => {
  const r = exhibitSchema.safeParse(
    pameran({
      klaim: [
        {
          ...klaimValid,
          sumber: [{ ...sumberValid, bukti: ['satu dua tiga empat lima enam tujuh delapan sembilan sepuluh sebelas dua belas tiga belas empat belas lima belas'] }],
        },
      ],
    }),
  );
  assert.equal(r.success, false);
  assert.match(JSON.stringify(r.error.issues), /bukti maksimal 14 kata/);
});

test('sumber tanpa bukti ditolak', () => {
  const r = exhibitSchema.safeParse(
    pameran({ klaim: [{ ...klaimValid, sumber: [{ ...sumberValid, bukti: [] }] }] }),
  );
  assert.equal(r.success, false);
  assert.match(JSON.stringify(r.error.issues), /wajib punya teks bukti/);
});

test('analisis tanpa penulis ditolak', () => {
  const r = exhibitSchema.safeParse(
    pameran({ klaim: [{ ...klaimValid, tipe: 'analisis' }] }),
  );
  assert.equal(r.success, false);
  assert.match(JSON.stringify(r.error.issues), /analisis wajib menyebut penulis atau media/);
});

test('elemen UI berarsip tanpa sumber ditolak', () => {
  const r = exhibitSchema.safeParse(
    pameran({ ui: { elemen: [{ nama: 'kolom input', dasar: 'arsip', sumber: null }] } }),
  );
  assert.equal(r.success, false);
  assert.match(JSON.stringify(r.error.issues), /berarsip wajib menyebut sumber/);
});

test('id klaim duplikat ditolak', () => {
  const r = exhibitSchema.safeParse(
    pameran({ klaim: [klaimValid, { ...klaimValid, teks: 'Kembar.' }] }),
  );
  assert.equal(r.success, false);
  assert.match(JSON.stringify(r.error.issues), /id klaim duplikat: k1/);
});

test('URL ftp ditolak', () => {
  const r = exhibitSchema.safeParse(
    pameran({ klaim: [{ ...klaimValid, sumber: [{ ...sumberValid, url: 'ftp://example.com/a' }] }] }),
  );
  assert.equal(r.success, false);
});

test('klaimTayang hanya meloloskan terverifikasi dan bertentangan', () => {
  const daftar = [
    { ...klaimValid, id: 'a', status: 'belum_ditemukan', sumber: [] },
    { ...klaimValid, id: 'b', status: 'perlu_verifikasi' },
    { ...klaimValid, id: 'c', status: 'dicek_agent' },
    { ...klaimValid, id: 'd', status: 'terverifikasi' },
    { ...klaimValid, id: 'e', status: 'bertentangan' },
  ];
  const tampil = klaimTayang(daftar).map((k) => k.id);
  assert.deepEqual(tampil, ['d', 'e']);
});

# TODO

Kerjakan berurutan. Satu fase selesai jika kriterianya lolos.

## Fase 0: Setup

- [x] Buat repo Git
- [x] Inisialisasi Astro dengan TypeScript strict
- [x] Susun struktur folder sesuai `KEBUTUHAN.md`
- [x] Deploy halaman kosong

**Lolos jika:** build sukses dan URL preview bisa dibuka.

## Fase 1: Skema dan validasi (sebelum riset)

- [x] Skema Zod untuk `exhibit`, `claim`, `source`
- [x] Build gagal jika klaim `terverifikasi` tanpa sumber
- [x] Build produksi menyembunyikan klaim yang belum layak tayang
- [x] `scripts/verify-claims.mjs`: cek URL hidup dan teks `bukti` ada di halaman
- [x] Laporkan halaman yang tidak bisa dicek otomatis (render JavaScript, blokir bot)
- [x] Tes: satu data palsu harus ditolak

**Lolos jika:** data palsu benar-benar membuat build atau skrip gagal.

## Fase 2: Riset

Per pameran: tanggal rilis, tanggal akhir, kanal, harga, arsip UI, analisis.

- [ ] ChatGPT research preview
- [ ] Bard
- [ ] Claude 1 dan Claude Instant
- [ ] Claude 2
- [ ] GPT-4o di ChatGPT
- [ ] Selesaikan butir terbuka di `DATA_AWAL.md`
- [ ] **Manusia:** buka tiap sumber, lalu tetapkan `terverifikasi`

**Lolos jika:** semua klaim yang tayang sudah dicek manusia.

## Fase 3: UI

- [ ] Token warna, font, tema gelap
- [ ] `Linimasa`
- [ ] Halaman pameran dan `Plakat`
- [ ] Vitrin untuk tiap pameran
- [ ] `ModeBukti`
- [ ] `DaftarSumber` dan keadaan kosong

**Lolos jika:** nyaman di lebar 360 px dan bisa dipakai hanya dengan keyboard.

## Fase 4: Rilis

- [ ] Halaman "Tentang" berisi metode riset dan disclaimer non-afiliasi
- [ ] Jalur lapor koreksi (GitHub Issues)
- [ ] Meta Open Graph per pameran
- [ ] Lighthouse mobile minimal 90
- [ ] Cek ulang tautan mati

## Backlog

- [ ] Versi bahasa Inggris
- [ ] Bandingkan dua pameran
- [ ] Riset kandidat: Tay, Galactica, Sydney
- [ ] Cek tautan terjadwal lewat GitHub Actions

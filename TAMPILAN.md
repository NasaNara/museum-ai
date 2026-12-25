# Spesifikasi Tampilan

## Konsep

Museum sungguhan: dinding galeri berwarna gelap, **vitrin** berisi artefak (UI lama), dan **plakat** berisi keterangan. Satu elemen yang harus diingat pengunjung: **Mode Bukti**, tombol yang memperlihatkan bagian mana dari rekonstruksi yang punya arsip dan mana yang dugaan.

## Token warna

| Nama | Terang | Gelap | Pakai |
|---|---|---|---|
| Dinding | `#17324D` | `#0F2233` | Latar koridor dan header |
| Plakat | `#F3F5F6` | `#1A2630` | Latar teks |
| Tinta | `#12161A` | `#E8EDF0` | Teks |
| Vitrin | `#DCE7EC` | `#243744` | Bingkai artefak |
| Kuningan | `#A8842C` | `#D2B064` | Tahun dan garis linimasa |
| Segel | `#9E2F28` | `#E0776E` | Status dipensiunkan |

Kuningan hanya untuk teks besar dan hiasan. Cek kontras semua pasangan terhadap WCAG AA.

## Tipografi

- **Libre Bodoni:** nama pameran dan tahun.
- **Source Sans 3:** isi plakat dan antarmuka.
- Fallback: `Georgia, serif` dan `system-ui, sans-serif`.
- Skala: 14, 16, 20, 25, 39, 61 px. Panjang baris maksimal sekitar 70 karakter.

## Beranda (HP)

```
+------------------------------+
| Museum AI yang Udah Mati     |
| Lihat wujud lamanya, cek     |
| sumbernya.                   |
+------------------------------+
| 2022    2023    2024    2026 |  <- geser
| --o------O-------o-------o-- |
+------------------------------+
| Pameran 2023                 |
| +--------------------------+ |
| | [vitrin mini]            | |
| | Bard                     | |
| | Ganti nama, 2024         | |
| +--------------------------+ |
| | Claude 1                 | |
| +--------------------------+ |
+------------------------------+
```

Tahun menyatakan tahun rilis. Tahun tanpa pameran tidak ditampilkan.

## Halaman pameran (desktop)

```
+----------------------------------------------------------+
| <- Koridor            2023                    [Tema]     |
+-------------------------------------+--------------------+
|  VITRIN                             |  PLAKAT            |
|  +-------------------------------+  |  Bard              |
|  | Rekonstruksi UI               |  |  Google            |
|  |                               |  |  Status: ganti nama|
|  |                               |  |  Akses dibuka [1]  |
|  | [ input nonaktif ]            |  |  Berakhir     [2]  |
|  +-------------------------------+  |  Harga        [?]  |
|  [ ] Mode Bukti   Arsip asli ->     |                    |
+-------------------------------------+--------------------+
|  Cerita singkat                                          |
|  Kenapa kalah atau menang (analisis)                     |
|  Sumber [1] [2] [3]                                      |
+----------------------------------------------------------+
|  <- Pameran sebelumnya          Pameran berikutnya ->    |
+----------------------------------------------------------+
```

Di HP urutannya: nama, vitrin, plakat, cerita, analisis, sumber.

## Komponen

| Komponen | Perilaku |
|---|---|
| `Linimasa` | Tombol tahun, bisa pakai panah keyboard |
| `KartuPameran` | Seluruh kartu bisa diklik |
| `Vitrin` | Bingkai dengan label "Rekonstruksi, bukan aplikasi asli" |
| `ModeBukti` | Garis **utuh** untuk elemen berarsip, **putus-putus** untuk dugaan, plus label teks |
| `Plakat` | Fakta dengan nomor sumber |
| `BadgeStatus` | Teks dan warna, tidak warna saja |
| `KartuAnalisis` | Latar berbeda, berjudul "Analisis" |
| `DaftarSumber` | Penerbit, tanggal akses, tautan arsip |

## Aturan interaksi

- Input chat di vitrin tidak aktif. Saat diketuk: "Ini pameran. Model lama tidak disimulasikan."
- Gelembung percakapan hanya berisi kutipan bersumber, atau teks netral seperti "[contoh pertanyaan]".
- Gerak hanya saat pengguna bertindak: ganti tahun dan nyalakan Mode Bukti, 150 sampai 250 ms.

## Keadaan kosong

| Kondisi | Teks |
|---|---|
| Harga belum ketemu | "Belum ditemukan sumber harga." |
| Sumber bertentangan | "Sumber berbeda pendapat", lalu tampilkan keduanya |
| Tidak ada arsip UI | "Tampilan asli belum ditemukan arsipnya." |

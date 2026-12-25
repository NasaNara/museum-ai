# PRD: Museum AI yang Udah Mati

Versi 0.1, 25 Desember 2026

## 1. Ringkasan

Web museum interaktif tentang produk dan model AI yang sudah dipensiunkan, ganti nama, ditutup, atau versi lamanya sudah tidak bisa dipakai. Pengunjung memilih tahun, membuka pameran, melihat rekonstruksi UI lama, harga pada masanya, dan analisis kenapa kalah atau menang.

Pembeda utama: **setiap fakta bisa ditelusuri ke sumbernya**. Nostalgia tanpa karangan.

## 2. Asumsi

- Web statis, mobile-first, berbahasa Indonesia.
- Dikerjakan satu orang dibantu AI agent.
- Target biaya operasional Rp0.
- Tanpa login, backend, atau database.

## 3. Definisi "mati"

"Mati" tidak selalu berarti produknya hilang. ChatGPT masih ada, yang bisa dipamerkan adalah versi awalnya. Karena itu setiap pameran wajib punya satu status:

| Status | Arti | Contoh |
|---|---|---|
| `dipensiunkan` | Model tidak bisa diakses lagi di kanal tertentu | Claude 1 di API |
| `ganti_nama` | Produk lanjut dengan nama lain | Bard menjadi Gemini |
| `versi_lama` | Produk masih hidup, wujud awalnya tidak ada | ChatGPT research preview |
| `ditutup` | Layanan dihentikan total | Kandidat, perlu riset |

Kanal wajib disebut (web, app, API). Model bisa hilang dari ChatGPT tetapi masih ada di API.

## 4. Tujuan

1. Pengunjung memahami satu pameran dalam kurang dari 2 menit.
2. 100% klaim faktual yang tayang punya sumber.
3. Nyaman di HP kelas menengah.

## 5. Bukan tujuan

- Tidak menghidupkan kembali atau meniru jawaban model lama dengan LLM baru. Itu menghasilkan "kutipan" palsu.
- Tidak memberi peringkat model "terbaik".
- Tidak memakai logo resmi sebagai identitas situs, dan tidak mengklaim afiliasi.
- Tidak ada komentar, akun, atau CMS di MVP.

## 6. Pengguna

- **Pencari nostalgia:** ingin lihat tampilan lama dan berbagi tautan.
- **Pelajar, penulis, developer:** butuh tanggal dan sumber yang bisa dikutip.

## 7. Fitur MVP

| ID | Fitur | Kriteria diterima |
|---|---|---|
| F1 | Linimasa tahun | Klik tahun menampilkan pameran tahun itu, URL bisa dibagikan |
| F2 | Halaman pameran | Status, tanggal rilis, tanggal akhir, kanal, harga, sumber |
| F3 | Vitrin UI | Rekonstruksi HTML/CSS berlabel "rekonstruksi" |
| F4 | Mode Bukti | Menandai elemen UI: dari arsip atau dugaan |
| F5 | Harga pada masanya | Menyebut mata uang, periode, dan tanggal berlaku |
| F6 | Kenapa kalah/menang | Dilabeli "analisis", dipisah dari fakta, penulis atau media disebut |
| F7 | Daftar sumber | Tautan, penerbit, tanggal akses, tautan arsip bila ada |

**Setelah MVP:** filter pembuat, bandingkan dua pameran, versi bahasa Inggris, halaman "Koreksi", harga dikonversi ke rupiah dengan kurs historis bersumber.

## 8. Koleksi MVP

1. ChatGPT research preview
2. Bard
3. Claude 1 dan Claude Instant
4. Claude 2
5. GPT-4o di ChatGPT

Kandidat berikutnya (belum diriset): Microsoft Tay, Meta Galactica, Bing Chat "Sydney".

## 9. Aturan konten

- Setiap klaim bertipe `fakta` atau `analisis`.
- Status klaim: `belum_ditemukan`, `perlu_verifikasi`, `dicek_agent`, `terverifikasi`, `bertentangan`.
- Hanya `terverifikasi` dan `bertentangan` yang tayang di produksi. Yang bertentangan menampilkan semua versi beserta sumbernya.
- Hanya manusia yang boleh menetapkan `terverifikasi`.

## 10. Kebutuhan non-fungsional

- Target Lighthouse mobile minimal 90 untuk Performance dan Accessibility.
- Bisa dinavigasi keyboard, mendukung `prefers-reduced-motion`.
- JavaScript seminimal mungkin.
- Konten terbaca walau JavaScript mati.

## 11. Risiko

| Risiko | Mitigasi |
|---|---|
| Agent mengarang fakta atau URL | Protokol di `AGENTS.md`, validasi build, cek manusia |
| Sumber hilang | Simpan tautan Wayback Machine |
| Tidak ada screenshot asli | Tandai "dugaan" atau tampilkan vitrin kosong |
| Hak cipta screenshot dan merek dagang | Utamakan tautan ke arsip, rekonstruksi generik tanpa logo, cek lisensi sebelum memuat gambar |
| Analisis terbaca sebagai fakta | Label visual berbeda |

## 12. Selesai jika

Lima pameran tayang, validasi klaim lolos, seluruh sumber sudah dibuka dan dicek manusia, dan target Lighthouse tercapai.

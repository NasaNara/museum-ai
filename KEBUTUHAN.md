# Kebutuhan

## Alat

- Node.js LTS, Git, editor
- AI agent **yang punya web search dan fetch** (tanpa ini riset tidak bisa dilakukan)
- Akun GitHub
- Hosting statis: Cloudflare Pages atau GitHub Pages

## Stack

| Pilihan | Alasan |
|---|---|
| Astro | Statis, JavaScript minim, content collections dengan validasi skema |
| TypeScript + Zod | Klaim tanpa sumber bisa ditolak saat build |
| CSS biasa dengan variabel | Proyek kecil, vitrin butuh gaya khusus per pameran |
| JSON di repo | Riwayat perubahan fakta terlacak lewat Git |

Alternatif: SvelteKit bila nanti butuh interaksi berat. Next.js berlebihan untuk situs ini.

## Biaya

| Item | Biaya |
|---|---|
| Hosting tier gratis | Rp0 (cek batas terbaru) |
| Font Google Fonts | Rp0 |
| Domain sendiri | Opsional, cek harga di registrar |
| AI agent | Tergantung layanan yang dipakai |

## Struktur folder

```
museum-ai/
  AGENTS.md  PRD.md  TAMPILAN.md  TODO.md
  KEBUTUHAN.md  DATA_AWAL.md
  scripts/verify-claims.mjs
  src/
    content/exhibits/*.json
    content.config.ts
    components/
    pages/index.astro
    pages/pameran/[id].astro
    styles/tokens.css
```

## Bentuk data

```json
{
  "id": "claude-1",
  "nama": "Claude 1",
  "pembuat": "Anthropic",
  "status": "dipensiunkan",
  "kanal": "api",
  "klaim": [
    {
      "id": "c1-pensiun",
      "tipe": "fakta",
      "bidang": "tanggal_akhir",
      "nilai": "2024-11-06",
      "teks": "Model Claude 1 dipensiunkan dari API.",
      "status": "perlu_verifikasi",
      "sumber": [
        {
          "url": "https://docs.anthropic.com/en/docs/about-claude/model-deprecations",
          "penerbit": "Anthropic",
          "jenis": "primer",
          "tanggal_akses": "2026-12-25",
          "arsip_url": null,
          "bukti": ["claude-1.3", "November 6, 2024"]
        }
      ]
    }
  ],
  "ui": {
    "elemen": [
      { "nama": "kolom input", "dasar": "dugaan", "sumber": null }
    ]
  }
}
```

## Batas validasi otomatis

Skrip hanya membuktikan halaman ada dan teks `bukti` muncul di situ. Skrip **tidak** membuktikan teks itu mendukung klaim. Karena itu cek manusia tetap wajib.

## Aset

- Screenshot arsip: tautkan saja, kecuali lisensinya jelas membolehkan dimuat ulang.
- Rekonstruksi: HTML/CSS buatan sendiri, tanpa logo resmi.

## Prompt pembuka untuk agent

```
Baca AGENTS.md, PRD.md, TAMPILAN.md, TODO.md, KEBUTUHAN.md,
dan DATA_AWAL.md.
Pastikan kamu punya web search dan fetch. Kalau tidak, berhenti.
Kerjakan Fase 0 dan Fase 1 saja. Buktikan validasi menolak
data palsu dengan menampilkan output perintahnya.
Berhenti dan laporkan sebelum masuk Fase 2.
```

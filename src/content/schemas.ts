import { z } from 'astro/zod';

export const STATUS_PAMERAN = ['dipensiunkan', 'ganti_nama', 'versi_lama', 'ditutup'] as const;
export const STATUS_KLAIM = [
  'belum_ditemukan',
  'perlu_verifikasi',
  'dicek_agent',
  'terverifikasi',
  'bertentangan',
] as const;
export const STATUS_TAYANG = ['terverifikasi', 'bertentangan'] as const;

const httpUrl = z.url({ protocol: /^https?$/ });

export const buktiSchema = z
  .string()
  .min(1, 'bukti tidak boleh kosong')
  .refine((v) => v.trim().split(/\s+/).filter(Boolean).length <= 14, {
    message: 'bukti maksimal 14 kata',
  });

export const sumberSchema = z.object({
  url: httpUrl,
  penerbit: z.string().min(1, 'penerbit wajib diisi'),
  jenis: z.enum(['primer', 'sekunder', 'media', 'wiki', 'forum']),
  tanggal_akses: z.iso.date(),
  arsip_url: httpUrl.nullable(),
  bukti: z.array(buktiSchema).min(1, 'sumber wajib punya teks bukti'),
});

export type Sumber = z.infer<typeof sumberSchema>;

export const klaimSchema = z
  .object({
    id: z.string().min(1),
    tipe: z.enum(['fakta', 'analisis']),
    bidang: z.string().min(1),
    nilai: z.string().nullable(),
    teks: z.string().min(1),
    status: z.enum(STATUS_KLAIM),
    penulis: z.string().min(1).optional(),
    sumber: z.array(sumberSchema),
  })
  .superRefine((k, ctx) => {
    if (k.status === 'terverifikasi' && k.sumber.length === 0) {
      ctx.addIssue({
        code: 'custom',
        path: ['sumber'],
        message: 'klaim terverifikasi wajib punya minimal 1 sumber',
      });
    }
    if (k.status === 'bertentangan' && k.sumber.length < 2) {
      ctx.addIssue({
        code: 'custom',
        path: ['sumber'],
        message: 'klaim bertentangan wajib punya minimal 2 sumber',
      });
    }
    if (k.tipe === 'analisis' && !k.penulis) {
      ctx.addIssue({
        code: 'custom',
        path: ['penulis'],
        message: 'klaim analisis wajib menyebut penulis atau media',
      });
    }
  });

export type Klaim = z.infer<typeof klaimSchema>;

export const elemenUiSchema = z
  .object({
    nama: z.string().min(1),
    dasar: z.enum(['arsip', 'dugaan']),
    sumber: z.string().min(1).nullable(),
  })
  .superRefine((e, ctx) => {
    if (e.dasar === 'arsip' && !e.sumber) {
      ctx.addIssue({
        code: 'custom',
        path: ['sumber'],
        message: 'elemen UI berarsip wajib menyebut sumber',
      });
    }
  });

export type ElemenUi = z.infer<typeof elemenUiSchema>;

export const exhibitSchema = z
  .object({
    id: z
      .string()
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'id harus slug huruf kecil dan tanda hubung'),
    nama: z.string().min(1),
    pembuat: z.string().min(1),
    status: z.enum(STATUS_PAMERAN),
    kanal: z.enum(['web', 'app', 'api']),
    klaim: z.array(klaimSchema),
    ui: z.object({
      elemen: z.array(elemenUiSchema),
    }),
  })
  .superRefine((ex, ctx) => {
    const seen = new Set<string>();
    ex.klaim.forEach((k, i) => {
      if (seen.has(k.id)) {
        ctx.addIssue({
          code: 'custom',
          path: ['klaim', i, 'id'],
          message: `id klaim duplikat: ${k.id}`,
        });
      }
      seen.add(k.id);
    });
  });

export type Pameran = z.infer<typeof exhibitSchema>;

import type { Klaim } from '../content/schemas';

export function klaimTayang(klaim: readonly Klaim[]): Klaim[] {
  return klaim.filter((k) => k.status === 'terverifikasi' || k.status === 'bertentangan');
}

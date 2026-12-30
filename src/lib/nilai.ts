export function hitungNilaiAkhir(
  harian: number,
  uts: number,
  uas: number
): number {
  return Math.round((0.3 * harian + 0.3 * uts + 0.4 * uas) * 100) / 100
}

export function predikat(nilai: number): 'A' | 'B' | 'C' | 'D' {
  if (nilai >= 85) return 'A'
  if (nilai >= 75) return 'B'
  if (nilai >= 65) return 'C'
  return 'D'
}

export function statusKkm(
  nilai: number,
  kkm: number
): 'Tuntas' | 'Remedial' {
  return nilai >= kkm ? 'Tuntas' : 'Remedial'
}
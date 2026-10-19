export interface ProvinceWithRegencies {
  province: string
  regencies: string[]
}

export const INDONESIAN_INDUSTRIAL_REGIONS: ProvinceWithRegencies[] = [
  {
    province: 'Jawa Barat',
    regencies: [
      'Kab. Bekasi',
      'Kab. Karawang',
      'Kab. Purwakarta',
      'Kab. Bogor',
      'Kota Bekasi',
      'Kota Cikarang',
      'Kota Depok',
      'Kota Bandung',
      'Kab. Bandung Barat',
      'Kab. Subang',
    ],
  },
  {
    province: 'Banten',
    regencies: [
      'Kab. Tangerang',
      'Kota Tangerang',
      'Kota Tangerang Selatan',
      'Kota Cilegon',
      'Kab. Serang',
      'Kota Serang',
    ],
  },
  {
    province: 'DKI Jakarta',
    regencies: [
      'Kota Jakarta Utara',
      'Kota Jakarta Timur',
      'Kota Jakarta Barat',
      'Kota Jakarta Selatan',
      'Kota Jakarta Pusat',
    ],
  },
  {
    province: 'Jawa Tengah',
    regencies: [
      'Kab. Kendal',
      'Kab. Semarang',
      'Kota Semarang',
      'Kab. Batang',
      'Kab. Demak',
      'Kab. Kudus',
      'Kota Surakarta',
    ],
  },
  {
    province: 'Jawa Timur',
    regencies: [
      'Kota Surabaya',
      'Kab. Gresik',
      'Kab. Sidoarjo',
      'Kab. Pasuruan',
      'Kab. Mojokerto',
      'Kab. Tuban',
      'Kota Malang',
    ],
  },
  {
    province: 'Kepulauan Riau',
    regencies: [
      'Kota Batam',
      'Kab. Bintan',
      'Kab. Karimun',
      'Kota Tanjungpinang',
    ],
  },
  {
    province: 'Sumatera Utara',
    regencies: [
      'Kota Medan',
      'Kab. Deli Serdang',
      'Kab. Simalungun',
      'Kota Binjai',
    ],
  },
]

export function formatRegionTag(regency: string, province: string): string {
  return `${regency}, ${province}`
}

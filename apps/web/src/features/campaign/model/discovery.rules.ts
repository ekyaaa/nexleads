import type {
  Campaign,
  CompanyCandidate,
  ScoringDimension,
} from '@/features/store/demo-store.types'
import { calculateFitScoreFromBreakdown } from './icp.rules'

export const MIN_DISCOVERY_BATCH = 1

const COMPANY_PREFIXES = [
  'PT Mitra Presisi',
  'PT Sinar Logam',
  'PT Karya Otomasi',
  'PT Jaya Polimer',
  'PT Delta Teknik',
  'PT Prima Fabrikasi',
  'PT Nusantara Stamping',
  'PT Sentosa Tooling',
  'PT Graha Industri',
  'PT Indotama Mesin',
  'PT Mega Komponen',
  'PT Surya Diecast',
]

const COMPANY_SUFFIXES = [
  'Nusantara',
  'Mandiri',
  'Perkasa',
  'Utama',
  'Sejahtera',
  'Makmur',
  'Abadi',
  'Teknika',
]

const FACILITY_TYPES = [
  'Precision Stamping & CNC Plant',
  'Plastic Injection & Mold Facility',
  'Industrial Metal Fabrication Plant',
  'Automotive Sub-Assembly Workshop',
]

const SUB_INDUSTRIES = [
  'Precision Metal Stamping & Tooling',
  'Automotive Tier-2 Component Manufacturing',
  'Industrial Plastic Injection Molding',
  'CNC Machining & Automation Parts',
]

export interface DiscoverCompaniesParams {
  campaign: Campaign
  existingCompanies: CompanyCandidate[]
  count: number
}

/**
 * Normalizes the requested discovery count into a safe integer batch size.
 */
export function clampDiscoveryBatchCount(count: number): number {
  if (!Number.isFinite(count)) return MIN_DISCOVERY_BATCH
  return Math.max(MIN_DISCOVERY_BATCH, Math.floor(count))
}

/**
 * Steps a numeric string batch input by `delta`, enforcing the minimum floor.
 */
export function stepDiscoveryBatchCount(rawValue: string, delta: number): number {
  const current = Number(rawValue)
  const base =
    Number.isFinite(current) && current >= MIN_DISCOVERY_BATCH
      ? Math.floor(current)
      : MIN_DISCOVERY_BATCH
  return Math.max(MIN_DISCOVERY_BATCH, base + delta)
}

export type DiscoveryBatchValidationResult =
  | { valid: true; count: number }
  | { valid: false; error: string }

/**
 * Validates that a discovery batch input is an integer >= MIN_DISCOVERY_BATCH.
 */
export function validateDiscoveryBatchInput(
  rawValue: string
): DiscoveryBatchValidationResult {
  const parsed = Number(rawValue)
  if (!Number.isInteger(parsed) || parsed < MIN_DISCOVERY_BATCH) {
    return {
      valid: false,
      error: `Masukkan angka bulat minimal ${MIN_DISCOVERY_BATCH} perusahaan.`,
    }
  }
  return { valid: true, count: parsed }
}

/**
 * Pure generator that produces `count` new B2B company candidates tailored
 * to the active campaign's ICP weights, industries, and target regions.
 */
export function generateDiscoveredCompanies({
  campaign,
  existingCompanies,
  count,
}: DiscoverCompaniesParams): CompanyCandidate[] {
  const safeCount = clampDiscoveryBatchCount(count)
  const existingNames = new Set(existingCompanies.map((c) => c.name.toLowerCase()))
  const existingIds = new Set(existingCompanies.map((c) => c.id))

  const regions =
    campaign.productBrief.targetRegions.length > 0
      ? campaign.productBrief.targetRegions
      : ['Cikarang, Kab. Bekasi', 'Karawang KIIC, Jawa Barat', 'MM2100 Bekasi']

  const industries =
    campaign.productBrief.targetIndustries.length > 0
      ? campaign.productBrief.targetIndustries
      : ['Precision Manufacturing', 'Industrial Components']

  const discovered: CompanyCandidate[] = []
  const timestamp = Date.now()

  for (let i = 0; i < safeCount; i++) {
    const seedIdx = existingCompanies.length + i
    const prefix = COMPANY_PREFIXES[seedIdx % COMPANY_PREFIXES.length]
    const suffix = COMPANY_SUFFIXES[Math.floor(seedIdx / COMPANY_PREFIXES.length) % COMPANY_SUFFIXES.length]
    const batchCycle = Math.floor(seedIdx / (COMPANY_PREFIXES.length * COMPANY_SUFFIXES.length))

    let candidateName = batchCycle === 0 ? `${prefix} ${suffix}` : `${prefix} ${suffix} ${batchCycle + 1}`
    let disambiguator = 2
    while (existingNames.has(candidateName.toLowerCase())) {
      candidateName = `${prefix} ${suffix} Unit ${disambiguator}`
      disambiguator++
    }
    existingNames.add(candidateName.toLowerCase())

    let id = `comp-disc-${timestamp}-${i + 1}`
    while (existingIds.has(id)) {
      id = `${id}-${Math.floor(Math.random() * 1000)}`
    }
    existingIds.add(id)

    const slug = candidateName
      .toLowerCase()
      .replace(/^pt\s+/, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')

    const region = regions[i % regions.length]
    const industry = industries[i % industries.length]
    const subIndustry = SUB_INDUSTRIES[seedIdx % SUB_INDUSTRIES.length]
    const facilityType = FACILITY_TYPES[seedIdx % FACILITY_TYPES.length]

    // Deterministic score profile per candidate so distribution spans High / Medium tiers
    const tierOffset = (seedIdx * 7) % 28
    const baseIndustryScore = Math.min(96, 74 + ((seedIdx * 5) % 22))
    const baseNeedScore = Math.min(95, 70 + ((seedIdx * 9) % 24))
    const baseSizeScore = Math.min(94, 68 + ((seedIdx * 11) % 25))
    const baseLocationScore = 95
    const baseSignalScore = Math.max(58, 90 - tierOffset)

    const rawBreakdown: Omit<ScoringDimension, 'weightedContribution' | 'weightPercent'>[] = [
      {
        dimension: 'industry',
        label: 'Industry Match',
        score: baseIndustryScore,
        reason: `Aktivitas manufaktur di sektor ${industry}`,
        isUnknown: false,
      },
      {
        dimension: 'productNeed',
        label: 'Product Need',
        score: baseNeedScore,
        reason: `Kebutuhan optimasi lini produksi untuk ${campaign.productBrief.name}`,
        isUnknown: false,
      },
      {
        dimension: 'companySize',
        label: 'Company Size Fit',
        score: baseSizeScore,
        reason: 'Kapasitas workshop menengah hingga besar sesuai preferensi kampanye',
        isUnknown: false,
      },
      {
        dimension: 'location',
        label: 'Location Fit',
        score: baseLocationScore,
        reason: `Berlokasi di area target ${region}`,
        isUnknown: false,
      },
      {
        dimension: 'buyingSignals',
        label: 'Observable Buying Signals',
        score: baseSignalScore,
        reason: 'Terdeteksi kebutuhan peningkatan produktivitas mesin & kontrol kualitas',
        isUnknown: false,
      },
    ]

    const { totalScore, dimensions } = calculateFitScoreFromBreakdown(
      rawBreakdown,
      campaign.icp.weights
    )

    const isOfficial = totalScore >= 72
    const dataConfidence = Math.min(96, 74 + ((seedIdx * 6) % 21))
    const employeeCount = 90 + ((seedIdx * 35) % 260)

    discovered.push({
      id,
      name: candidateName,
      normalizedDomain: `${slug}.example`,
      industry,
      subIndustry,
      location: region,
      facilityType,
      employeeCount,
      sizeLabel: `${employeeCount} karyawan`,
      classification: isOfficial ? 'official_company' : 'directory',
      resolutionStatus: isOfficial ? 'verified' : 'near_match',
      shortlistStatus: 'unreviewed',
      fitScore: totalScore,
      dataConfidence,
      contactReadiness: 'partial',
      channelEligibility: 'wa_eligible',
      overviewText: `${candidateName} adalah fasilitas ${facilityType.toLowerCase()} di ${region} yang bergerak pada sub-sektor ${subIndustry.toLowerCase()}.`,
      scoringBreakdown: dimensions,
      evidenceList: [
        {
          id: `ev-${id}-1`,
          field: 'Lokasi & Sektor Industri',
          value: `${subIndustry} (${region})`,
          sourceName: 'Direktori Industri Terverifikasi',
          sourceUrl: `https://${slug}.example/profile`,
          retrievedAt: new Date().toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
          }),
          confidence: dataConfidence,
          verificationStatus: isOfficial ? 'verified' : 'unverified',
          method: 'observed',
          isMock: true,
        },
      ],
      potentialNeeds: [
        {
          id: `pn-${id}-1`,
          need: `Pemantauan kinerja mesin untuk mendukung ${campaign.productBrief.name}`,
          category: 'inference',
          rationale: `Selaras dengan profil operasi ${facilityType}`,
        },
      ],
      dataGaps: ['Detail anggaran pengadaan tahunan belum tersedia'],
      isMock: true,
      campaignId: campaign.id,
      campaignName: campaign.name,
    })
  }

  return discovered
}

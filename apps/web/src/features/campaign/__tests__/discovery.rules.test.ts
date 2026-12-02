import { describe, it, expect } from 'vitest'
import { INITIAL_CAMPAIGN } from '@/features/store/fixtures/manufacturing-cikarang.seed'
import {
  generateDiscoveredCompanies,
  clampDiscoveryBatchCount,
  stepDiscoveryBatchCount,
  validateDiscoveryBatchInput,
  MIN_DISCOVERY_BATCH,
} from '../model/discovery.rules'

describe('discovery.rules', () => {
  it('normalizes batch count with MIN_DISCOVERY_BATCH floor and no upper cap', () => {
    expect(clampDiscoveryBatchCount(0)).toBe(MIN_DISCOVERY_BATCH)
    expect(clampDiscoveryBatchCount(-4)).toBe(MIN_DISCOVERY_BATCH)
    expect(clampDiscoveryBatchCount(NaN)).toBe(MIN_DISCOVERY_BATCH)
    expect(clampDiscoveryBatchCount(7.9)).toBe(7)
    expect(clampDiscoveryBatchCount(999)).toBe(999)
  })

  it('steps and validates arbitrary positive batch counts', () => {
    expect(stepDiscoveryBatchCount('1', -1)).toBe(1)
    expect(stepDiscoveryBatchCount('50', 1)).toBe(51)
    expect(stepDiscoveryBatchCount('invalid', 1)).toBe(2)

    expect(validateDiscoveryBatchInput('0')).toEqual({
      valid: false,
      error: `Masukkan angka bulat minimal ${MIN_DISCOVERY_BATCH} perusahaan.`,
    })
    expect(validateDiscoveryBatchInput('2.5')).toEqual({
      valid: false,
      error: `Masukkan angka bulat minimal ${MIN_DISCOVERY_BATCH} perusahaan.`,
    })
    expect(validateDiscoveryBatchInput('125')).toEqual({
      valid: true,
      count: 125,
    })
  })

  it('generates exact requested number of unique companies scoped to active campaign', () => {
    const existing = [
      {
        id: 'existing-1',
        name: 'PT Existing Test',
        normalizedDomain: 'existing-test.example',
        industry: 'Automotive Components',
        subIndustry: 'Stamping',
        location: 'Cikarang',
        facilityType: 'Plant',
        employeeCount: 100,
        sizeLabel: '100 karyawan',
        classification: 'official_company' as const,
        resolutionStatus: 'verified' as const,
        shortlistStatus: 'unreviewed' as const,
        fitScore: 85,
        dataConfidence: 90,
        contactReadiness: 'ready' as const,
        channelEligibility: 'wa_eligible' as const,
        overviewText: 'Test',
        scoringBreakdown: [],
        evidenceList: [],
        potentialNeeds: [],
        dataGaps: [],
        isMock: true,
        campaignId: INITIAL_CAMPAIGN.id,
        campaignName: INITIAL_CAMPAIGN.name,
      },
    ]

    const batch = generateDiscoveredCompanies({
      campaign: INITIAL_CAMPAIGN,
      existingCompanies: existing,
      count: 6,
    })

    expect(batch).toHaveLength(6)
    const names = new Set(batch.map((c) => c.name))
    const ids = new Set(batch.map((c) => c.id))
    expect(names.size).toBe(6)
    expect(ids.size).toBe(6)

    for (const company of batch) {
      expect(company.campaignId).toBe(INITIAL_CAMPAIGN.id)
      expect(company.campaignName).toBe(INITIAL_CAMPAIGN.name)
      expect(company.fitScore).toBeGreaterThanOrEqual(0)
      expect(company.fitScore).toBeLessThanOrEqual(100)
      expect(company.scoringBreakdown).toHaveLength(5)
    }
  })
})

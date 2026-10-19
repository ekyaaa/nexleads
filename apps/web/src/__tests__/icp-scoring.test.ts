import { describe, it, expect } from 'vitest'
import {
  calculateFitScoreFromBreakdown,
  validateIcpWeights,
  DEFAULT_ICP_WEIGHTS,
} from '../features/campaign'

describe('Domain Rules: ICP Scoring & Weight Validation', () => {
  it('validates default weights sum to exactly 100%', () => {
    expect(validateIcpWeights(DEFAULT_ICP_WEIGHTS)).toBe(true)
  })

  it('detects invalid weights that do not sum to 100%', () => {
    const invalidWeights = {
      ...DEFAULT_ICP_WEIGHTS,
      industry: 40, // 40 + 30 + 15 + 10 + 15 = 110%
    }
    expect(validateIcpWeights(invalidWeights)).toBe(false)
  })

  it('calculates weighted score accurately for fully known dimensions', () => {
    const breakdown = [
      {
        dimension: 'industry' as const,
        label: 'Industry',
        score: 100,
        reason: 'Perfect fit',
        isUnknown: false,
      },
      {
        dimension: 'productNeed' as const,
        label: 'Product Need',
        score: 100,
        reason: 'Perfect need',
        isUnknown: false,
      },
      {
        dimension: 'companySize' as const,
        label: 'Company Size',
        score: 100,
        reason: 'Perfect size',
        isUnknown: false,
      },
      {
        dimension: 'location' as const,
        label: 'Location',
        score: 100,
        reason: 'Target area',
        isUnknown: false,
      },
      {
        dimension: 'buyingSignals' as const,
        label: 'Buying Signals',
        score: 100,
        reason: 'Active intent',
        isUnknown: false,
      },
    ]

    const result = calculateFitScoreFromBreakdown(breakdown, DEFAULT_ICP_WEIGHTS)
    expect(result.totalScore).toBe(100)
    expect(result.dimensions).toHaveLength(5)
  })

  it('normalizes score when dimension has unknown value without false penalty', () => {
    const breakdownWithUnknown = [
      {
        dimension: 'industry' as const,
        label: 'Industry',
        score: 90,
        reason: 'Fit',
        isUnknown: false,
      },
      {
        dimension: 'productNeed' as const,
        label: 'Product Need',
        score: 80,
        reason: 'Fit',
        isUnknown: false,
      },
      {
        dimension: 'companySize' as const,
        label: 'Company Size',
        score: 0,
        reason: 'Unknown employee count',
        isUnknown: true, // Unknown!
      },
      {
        dimension: 'location' as const,
        label: 'Location',
        score: 100,
        reason: 'GIIC',
        isUnknown: false,
      },
      {
        dimension: 'buyingSignals' as const,
        label: 'Buying Signals',
        score: 70,
        reason: 'Hiring',
        isUnknown: false,
      },
    ]

    const result = calculateFitScoreFromBreakdown(
      breakdownWithUnknown,
      DEFAULT_ICP_WEIGHTS
    )
    // Total weight considered: 30 + 30 + 10 + 15 = 85
    // Weighted points: (90*30 + 80*30 + 100*10 + 70*15) / 100 = 27 + 24 + 10 + 10.5 = 71.5
    // Normalized score: (71.5 / 85) * 100 = ~84
    expect(result.totalScore).toBe(84)
    expect(result.dimensions.find((d) => d.dimension === 'companySize')?.isUnknown).toBe(true)
  })
})

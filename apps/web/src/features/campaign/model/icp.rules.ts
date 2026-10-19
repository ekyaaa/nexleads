import type { IcpWeights, ScoringDimension, CompanyCandidate } from '@/features/store/demo-store.types'

export const DEFAULT_ICP_WEIGHTS: IcpWeights = {
  industry: 30,
  productNeed: 30,
  companySize: 15,
  location: 10,
  buyingSignals: 15,
}

/**
 * Validates that all weights sum exactly to 100%
 */
export function validateIcpWeights(weights: IcpWeights): boolean {
  const sum =
    weights.industry +
    weights.productNeed +
    weights.companySize +
    weights.location +
    weights.buyingSignals
  return Math.abs(sum - 100) < 0.001
}

/**
 * Pure calculation of ICP Fit Score based on 5 dimensions and user weights.
 * Transparently tracks unknown dimensions without penalizing them falsely.
 */
export function calculateFitScoreFromBreakdown(
  breakdown: Omit<ScoringDimension, 'weightedContribution' | 'weightPercent'>[],
  weights: IcpWeights
): { totalScore: number; dimensions: ScoringDimension[] } {
  let totalWeighted = 0
  let totalWeight = 0

  const dimensions: ScoringDimension[] = breakdown.map((item) => {
    const weightPercent = weights[item.dimension] || 0
    const contribution = Number(((item.score * weightPercent) / 100).toFixed(1))

    if (!item.isUnknown) {
      totalWeighted += contribution
      totalWeight += weightPercent
    }

    return {
      ...item,
      weightPercent,
      weightedContribution: contribution,
    }
  })

  // Normalize if there are unknown dimensions
  const finalScore =
    totalWeight > 0 ? Math.round((totalWeighted / totalWeight) * 100) : 0

  return {
    totalScore: Math.min(100, Math.max(0, finalScore)),
    dimensions,
  }
}

/**
 * Recomputes all company fit scores when ICP weights are adjusted
 */
export function recalculateAllCompanyScores(
  companies: CompanyCandidate[],
  weights: IcpWeights
): CompanyCandidate[] {
  return companies.map((company) => {
    const { totalScore, dimensions } = calculateFitScoreFromBreakdown(
      company.scoringBreakdown,
      weights
    )

    return {
      ...company,
      fitScore: totalScore,
      scoringBreakdown: dimensions,
    }
  })
}

import { describe, it, expect } from 'vitest'
import { filterLeadsByTab, computeTabCounts, toggleLeadResolvedState } from '../model/lead.rules'
import type { Lead, TabItem } from '../model/lead.types'

const MOCK_LEADS: Lead[] = [
  {
    id: 'l-1',
    companyName: 'Alpha',
    companyColor: '#000',
    logoText: 'A',
    brandBadge: { priority: 'high', label: 'High', score: '9/10' },
    leadType: 'Enterprise',
    extractedDate: '15 Oct',
    title: 'Lead Alpha',
    description: 'Desc',
    isResolved: false,
  },
  {
    id: 'l-2',
    companyName: 'Beta',
    companyColor: '#111',
    logoText: 'B',
    brandBadge: { priority: 'medium', label: 'Medium', score: '5/10' },
    leadType: 'SMB',
    extractedDate: '15 Oct',
    title: 'Lead Beta',
    description: 'Desc',
    isResolved: false,
  },
  {
    id: 'l-3',
    companyName: 'Gamma',
    companyColor: '#222',
    logoText: 'G',
    brandBadge: { priority: 'medium', label: 'Medium', score: '5/10' },
    leadType: 'Trial',
    extractedDate: '15 Oct',
    title: 'Lead Gamma',
    description: 'Desc',
    isResolved: true,
  },
]

const BASE_TABS: TabItem[] = [
  { id: 'all', label: 'All offers', count: 0, iconName: 'inbox' },
  { id: 'review', label: 'Pending review', count: 0, iconName: 'clock' },
  { id: 'followup', label: 'Pending follow-up', count: 0, iconName: 'alert-circle' },
]

describe('Lead Pure Business Rules', () => {
  describe('filterLeadsByTab', () => {
    it('returns all leads when tab is "all"', () => {
      const result = filterLeadsByTab(MOCK_LEADS, 'all')
      expect(result).toHaveLength(3)
    })

    it('returns only medium-priority leads when tab is "review"', () => {
      const result = filterLeadsByTab(MOCK_LEADS, 'review')
      expect(result).toHaveLength(2)
      expect(result.every((l) => l.brandBadge.priority === 'medium')).toBe(true)
    })

    it('returns only unresolved leads when tab is "followup"', () => {
      const result = filterLeadsByTab(MOCK_LEADS, 'followup')
      expect(result).toHaveLength(2)
      expect(result.map((l) => l.id)).toEqual(['l-1', 'l-2'])
    })
  })

  describe('computeTabCounts', () => {
    it('accurately computes counts for all, review, and followup tabs', () => {
      const counts = computeTabCounts(MOCK_LEADS, BASE_TABS)
      const allTab = counts.find((t) => t.id === 'all')
      const reviewTab = counts.find((t) => t.id === 'review')
      const followupTab = counts.find((t) => t.id === 'followup')

      expect(allTab?.count).toBe(3)
      expect(reviewTab?.count).toBe(2)
      expect(followupTab?.count).toBe(2)
    })
  })

  describe('toggleLeadResolvedState', () => {
    it('toggles unresolved lead to resolved', () => {
      const { updatedLeads, toggledLead, nextResolved } = toggleLeadResolvedState(MOCK_LEADS, 'l-1')
      expect(nextResolved).toBe(true)
      expect(toggledLead?.isResolved).toBe(true)

      const target = updatedLeads.find((l) => l.id === 'l-1')
      expect(target?.isResolved).toBe(true)
    })

    it('toggles resolved lead back to unresolved', () => {
      const { updatedLeads, nextResolved } = toggleLeadResolvedState(MOCK_LEADS, 'l-3')
      expect(nextResolved).toBe(false)

      const target = updatedLeads.find((l) => l.id === 'l-3')
      expect(target?.isResolved).toBe(false)
    })
  })
})

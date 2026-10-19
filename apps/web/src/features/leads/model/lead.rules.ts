import type { Lead, TabItem } from './lead.types'

export function filterLeadsByTab(leads: Lead[], activeTabId: string): Lead[] {
  if (activeTabId === 'all') return leads
  if (activeTabId === 'review') {
    return leads.filter((lead) => lead.brandBadge.priority === 'medium')
  }
  if (activeTabId === 'followup') {
    return leads.filter((lead) => !lead.isResolved)
  }
  return leads
}

export function computeTabCounts(leads: Lead[], baseTabs: TabItem[]): TabItem[] {
  return baseTabs.map((tab) => {
    if (tab.id === 'all') {
      return { ...tab, count: leads.length }
    }
    if (tab.id === 'review') {
      return {
        ...tab,
        count: leads.filter((l) => l.brandBadge.priority === 'medium').length,
      }
    }
    if (tab.id === 'followup') {
      return {
        ...tab,
        count: leads.filter((l) => !l.isResolved).length,
      }
    }
    return tab
  })
}

export function toggleLeadResolvedState(
  leads: Lead[],
  leadId: string
): { updatedLeads: Lead[]; toggledLead: Lead | null; nextResolved: boolean } {
  let toggledLead: Lead | null = null
  let nextResolved = false

  const updatedLeads = leads.map((lead) => {
    if (lead.id === leadId) {
      nextResolved = !lead.isResolved
      toggledLead = { ...lead, isResolved: nextResolved }
      return toggledLead
    }
    return lead
  })

  return { updatedLeads, toggledLead, nextResolved }
}

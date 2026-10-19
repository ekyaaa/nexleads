import React, { useState, useEffect } from 'react'
import { LeadTabNavigation } from './LeadTabNavigation'
import { LeadCard } from './LeadCard'
import { LeadCardSkeleton } from './LeadCardSkeleton'
import { LeadDetailModal } from './LeadDetailModal'
import { getLeads, getInitialTabs } from '../api/lead.api'
import { filterLeadsByTab, computeTabCounts, toggleLeadResolvedState } from '../model/lead.rules'
import type { Lead, TabItem } from '../model/lead.types'
import { Skeleton } from '@/shared/ui'

export const LeadsView: React.FC = () => {
  // Navigation & Tabs State
  const [activeTabId, setActiveTabId] = useState<string>('followup')
  const [tabs] = useState<TabItem[]>(getInitialTabs)

  // Loading & Leads Data State
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [leads, setLeads] = useState<Lead[]>([])
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null)
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false)

  // Toast feedback state
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  useEffect(() => {
    let isMounted = true
    getLeads().then((loadedLeads) => {
      if (isMounted) {
        setLeads(loadedLeads)
        setIsLoading(false)
      }
    })
    return () => {
      isMounted = false
    }
  }, [])

  const showToast = (message: string) => {
    setToastMessage(message)
    setTimeout(() => {
      setToastMessage((prev) => (prev === message ? null : prev))
    }, 3000)
  }

  // Toggle Resolve Status using pure domain rule
  const handleToggleResolve = (leadId: string) => {
    const { updatedLeads, toggledLead, nextResolved } = toggleLeadResolvedState(leads, leadId)
    setLeads(updatedLeads)

    if (toggledLead) {
      showToast(
        nextResolved
          ? `✓ ${toggledLead.companyName} marked as Resolved`
          : `${toggledLead.companyName} moved back to Follow-up`
      )
    }
  }

  // Open Details Modal
  const handleViewDetails = (lead: Lead) => {
    setSelectedLead(lead)
    setIsModalOpen(true)
  }

  // Pure logic for filtering and dynamic tab counts
  const displayedLeads = filterLeadsByTab(leads, activeTabId)
  const dynamicTabs = computeTabCounts(leads, tabs)

  return (
    <div className="w-full flex flex-col gap-4 max-w-[1600px] mx-auto pb-4">
      {/* 1. Tab Navigation Pill Bar */}
      <LeadTabNavigation
        tabs={dynamicTabs}
        activeTabId={activeTabId}
        onSelectTab={(tabId) => setActiveTabId(tabId)}
        resolvedNotice={{
          title: 'Offer resolved',
          subtitle: "Moved to 'Under review'",
        }}
      />

      {/* 2. Section Heading */}
      <div className="flex items-center justify-between px-1 mt-1">
        <h2 className="text-base sm:text-lg font-bold text-stone-900 tracking-tight">
          Need More Information
        </h2>
        {isLoading ? (
          <Skeleton variant="rounded" className="h-4 w-28 rounded-md" />
        ) : (
          <span className="text-xs font-medium text-stone-500">
            Showing {displayedLeads.length} leads
          </span>
        )}
      </div>

      {/* 3. Responsive 3-Column Card Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 pb-2" data-testid="leads-grid">
        {isLoading
          ? Array.from({ length: 6 }).map((_, index) => (
              <LeadCardSkeleton key={`lead-skeleton-${index}`} />
            ))
          : displayedLeads.map((lead) => (
              <LeadCard
                key={lead.id}
                lead={lead}
                onViewDetails={handleViewDetails}
                onToggleResolve={handleToggleResolve}
              />
            ))}
      </div>

      {/* Details Modal */}
      <LeadDetailModal
        lead={selectedLead}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onToggleResolve={handleToggleResolve}
      />

      {/* Interactive Micro Toast */}
      {toastMessage && (
        <aside
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 px-4 py-2.5 bg-[#181A20] text-white text-xs font-medium rounded-full shadow-lg border border-white/10"
        >
          {toastMessage}
        </aside>
      )}
    </div>
  )
}

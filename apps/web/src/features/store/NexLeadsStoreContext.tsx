import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import type {
  Campaign,
  NexLeadsStoreState,
  ProductBrief,
  IcpWeights,
  ShortlistStatus,
  ConversationOutcome,
  QueueItemStatus,
} from './demo-store.types'
import { getInitialNexLeadsState } from './fixtures/manufacturing-cikarang.seed'
import {
  recalculateAllCompanyScores,
  generateDiscoveredCompanies,
  clampDiscoveryBatchCount,
  checkOutreachEligibility,
} from '@/features/campaign'
import { applyOptOutSuppression } from '@/features/sales'

const STORAGE_KEY = 'nexleads_demo_store_v1'
let messageSeq = 0

function createUniqueId(prefix: string): string {
  messageSeq += 1
  return `${prefix}-${Date.now()}-${messageSeq}`
}

export interface NexLeadsContextValue {
  state: NexLeadsStoreState
  updateCampaignBrief: (brief: Partial<ProductBrief>) => void
  updateIcpWeights: (weights: Partial<IcpWeights>) => void
  approveIcp: () => void
  switchActiveCampaign: (campaignId: string) => void
  createCampaignDraft: (name?: string) => string
  deleteCampaign: (campaignId: string) => void
  updateCampaign: (campaignId: string, updates: Partial<Campaign>) => void
  toggleCampaignRunning: (campaignId: string, shouldRun: boolean) => void
  toggleCampaignLeadCollection: (campaignId: string, shouldCollect?: boolean) => void
  toggleCampaignOutreach: (campaignId: string, shouldOutreach?: boolean) => void
  runDemoDiscovery: () => Promise<void>
  discoverCompaniesForCampaign: (count: number) => Promise<number>
  updateCompanyShortlist: (companyId: string, status: ShortlistStatus) => void
  selectCompany: (companyId: string) => void
  discoverContactsForCompany: (companyId: string) => Promise<void>
  selectContact: (contactId: string) => void
  updateDraftContent: (draftId: string, content: string) => void
  approveDraft: (draftId: string) => void
  batchApproveEligibleDrafts: () => number
  updateDraftQueueStatus: (draftId: string, status: QueueItemStatus) => void
  simulateSendOutreach: (draftId: string) => { success: boolean; error?: string }
  simulateProspectReply: (contactId: string, customText?: string) => void
  changeConversationOutcome: (conversationId: string, outcome: ConversationOutcome) => void
  addConversationMessage: (conversationId: string, text: string) => void
  optOutContact: (contactId: string, reason?: string) => void
  toggleTaskComplete: (taskId: string) => void
  resetDemoData: () => void
}

interface GlobalStoreWithContext {
  __nexLeadsContext?: React.Context<NexLeadsContextValue | null>
}

const globalStore = globalThis as unknown as GlobalStoreWithContext

const NexLeadsContext =
  globalStore.__nexLeadsContext ??
  (globalStore.__nexLeadsContext = createContext<NexLeadsContextValue | null>(null))

export const NexLeadsStoreProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [state, setState] = useState<NexLeadsStoreState>(() => {
    if (typeof window !== 'undefined') {
      try {
        const cached = localStorage.getItem(STORAGE_KEY)
        if (cached) {
          const parsed = JSON.parse(cached)
          const fallback = getInitialNexLeadsState()

          // Merge companies, contacts, and drafts so newly added seed entities are available even with cached localStorage
          const companiesMap = new Map(fallback.companies.map((c) => [c.id, c]))
          if (Array.isArray(parsed.companies)) {
            for (const c of parsed.companies) {
              companiesMap.set(c.id, { ...companiesMap.get(c.id), ...c })
            }
          }

          const contactsMap = new Map(fallback.contacts.map((c) => [c.id, c]))
          if (Array.isArray(parsed.contacts)) {
            for (const c of parsed.contacts) {
              contactsMap.set(c.id, { ...contactsMap.get(c.id), ...c })
            }
          }

          const draftsMap = new Map(fallback.drafts.map((d) => [d.id, d]))
          if (Array.isArray(parsed.drafts)) {
            for (const d of parsed.drafts) {
              draftsMap.set(d.id, { ...draftsMap.get(d.id), ...d })
            }
          }

          return {
            ...fallback,
            ...parsed,
            campaigns: parsed.campaigns || fallback.campaigns,
            activeCampaignId: parsed.activeCampaignId || fallback.activeCampaignId,
            campaign: parsed.campaign || fallback.campaign,
            companies: Array.from(companiesMap.values()),
            contacts: Array.from(contactsMap.values()),
            drafts: Array.from(draftsMap.values()),
          }
        }
      } catch (err) {
        console.warn('Failed to load nexleads demo store from localStorage:', err)
      }
    }
    return getInitialNexLeadsState()
  })

  // Persist state to local storage on change
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
      } catch (err) {
        console.warn('Failed to persist nexleads demo store to localStorage:', err)
      }
    }
  }, [state])

  // 1. Update Campaign Brief
  const updateCampaignBrief = useCallback((brief: Partial<ProductBrief>) => {
    setState((prev) => {
      const updatedCampaign = {
        ...prev.campaign,
        productBrief: {
          ...prev.campaign.productBrief,
          ...brief,
        },
        updatedAt: new Date().toISOString(),
      }
      return {
        ...prev,
        campaign: updatedCampaign,
        campaigns: prev.campaigns.map((c) =>
          c.id === prev.activeCampaignId ? updatedCampaign : c
        ),
      }
    })
  }, [])

  // 2. Update ICP Weights and recalculate all company scores dynamically
  const updateIcpWeights = useCallback((weights: Partial<IcpWeights>) => {
    setState((prev) => {
      const mergedWeights: IcpWeights = {
        ...prev.campaign.icp.weights,
        ...weights,
      }
      const updatedCompanies = recalculateAllCompanyScores(
        prev.companies,
        mergedWeights
      )
      const updatedCampaign = {
        ...prev.campaign,
        icp: {
          ...prev.campaign.icp,
          weights: mergedWeights,
        },
        updatedAt: new Date().toISOString(),
      }

      return {
        ...prev,
        campaign: updatedCampaign,
        campaigns: prev.campaigns.map((c) =>
          c.id === prev.activeCampaignId ? updatedCampaign : c
        ),
        companies: updatedCompanies,
      }
    })
  }, [])

  // 3. Approve ICP
  const approveIcp = useCallback(() => {
    setState((prev) => {
      const updatedCampaign = {
        ...prev.campaign,
        status: 'icp_approved' as const,
        icp: {
          ...prev.campaign.icp,
          isApproved: true,
        },
        updatedAt: new Date().toISOString(),
      }
      return {
        ...prev,
        campaign: updatedCampaign,
        campaigns: prev.campaigns.map((c) =>
          c.id === prev.activeCampaignId ? updatedCampaign : c
        ),
      }
    })
  }, [])

  // 3b. Switch Active Campaign
  const switchActiveCampaign = useCallback((campaignId: string) => {
    setState((prev) => {
      const target = prev.campaigns.find((c) => c.id === campaignId)
      if (!target) return prev

      const updatedCompanies = recalculateAllCompanyScores(
        prev.companies,
        target.icp.weights
      )

      return {
        ...prev,
        activeCampaignId: campaignId,
        campaign: target,
        companies: updatedCompanies,
      }
    })
  }, [])

  // 3c. Create Campaign Draft
  const createCampaignDraft = useCallback((customName?: string): string => {
    const newId = `campaign-draft-${Date.now()}`
    const nowIso = new Date().toISOString()
    const newCampaign: Campaign = {
      id: newId,
      name: customName || `Draft Kampanye Baru ${new Date().toLocaleDateString('id-ID')}`,
      status: 'draft',
      isCollectingLeads: false,
      isOutreachActive: false,
      productBrief: {
        name: '',
        solutionDescription: '',
        brochureUrl: '',
        targetRegions: [],
        targetIndustries: [],
        preferredSize: '',
        desiredProspectCount: 10,
        exclusions: [],
        channelPreference: 'whatsapp_first',
        contactTargets: {
          minWhatsApp: 1,
          maxWhatsApp: 3,
          minEmail: 1,
          maxEmail: 2,
        },
      },
      icp: {
        mustHaves: [],
        preferences: [],
        negativeFilters: [],
        targetRoles: [],
        weights: {
          industry: 30,
          productNeed: 30,
          companySize: 15,
          location: 10,
          buyingSignals: 15,
        },
        suggestedPainPoints: [],
        isApproved: false,
      },
      createdAt: nowIso,
      updatedAt: nowIso,
    }

    setState((prev) => ({
      ...prev,
      campaigns: [newCampaign, ...prev.campaigns],
      activeCampaignId: newId,
      campaign: newCampaign,
    }))

    return newId
  }, [])

  // 3c-1. Delete Campaign (CRUD: Delete)
  const deleteCampaign = useCallback((campaignId: string) => {
    setState((prev) => {
      if (prev.campaigns.length <= 1) return prev
      const remaining = prev.campaigns.filter((c) => c.id !== campaignId)
      const nextActive =
        prev.activeCampaignId === campaignId ? remaining[0] : prev.campaign
      return {
        ...prev,
        campaigns: remaining,
        activeCampaignId: nextActive.id,
        campaign: nextActive,
      }
    })
  }, [])

  // 3c-2. Update Campaign (CRUD: Update)
  const updateCampaign = useCallback(
    (campaignId: string, updates: Partial<Campaign>) => {
      setState((prev) => {
        const updatedCampaigns = prev.campaigns.map((c) =>
          c.id === campaignId
            ? { ...c, ...updates, updatedAt: new Date().toISOString() }
            : c
        )
        const activeCamp =
          prev.activeCampaignId === campaignId
            ? updatedCampaigns.find((c) => c.id === campaignId) || prev.campaign
            : prev.campaign

        return {
          ...prev,
          campaigns: updatedCampaigns,
          campaign: activeCamp,
        }
      })
    },
    []
  )

  // 3d. Toggle Campaign Running (Start / Stop)
  const toggleCampaignRunning = useCallback(
    (campaignId: string, shouldRun: boolean) => {
      setState((prev) => {
        const nextStatus = shouldRun ? ('running' as const) : ('paused' as const)
        const updatedCampaigns = prev.campaigns.map((c) =>
          c.id === campaignId
            ? {
                ...c,
                status: nextStatus,
                isCollectingLeads: shouldRun,
                isOutreachActive: shouldRun,
                updatedAt: new Date().toISOString(),
              }
            : c
        )
        const updatedActive =
          prev.activeCampaignId === campaignId
            ? {
                ...prev.campaign,
                status: nextStatus,
                isCollectingLeads: shouldRun,
                isOutreachActive: shouldRun,
                updatedAt: new Date().toISOString(),
              }
            : prev.campaign

        return {
          ...prev,
          campaigns: updatedCampaigns,
          campaign: updatedActive,
        }
      })
    },
    []
  )

  // 3e. Toggle Campaign Lead Collection
  const toggleCampaignLeadCollection = useCallback(
    (campaignId: string, shouldCollect?: boolean) => {
      setState((prev) => {
        const updatedCampaigns = prev.campaigns.map((c) => {
          if (c.id !== campaignId) return c
          const nextVal = shouldCollect !== undefined ? shouldCollect : !c.isCollectingLeads
          const isOutreach = c.isOutreachActive ?? false
          const nextStatus = nextVal || isOutreach ? ('running' as const) : ('paused' as const)
          return {
            ...c,
            isCollectingLeads: nextVal,
            status: nextStatus,
            updatedAt: new Date().toISOString(),
          }
        })
        const updatedActive =
          prev.activeCampaignId === campaignId
            ? updatedCampaigns.find((c) => c.id === campaignId) || prev.campaign
            : prev.campaign

        return {
          ...prev,
          campaigns: updatedCampaigns,
          campaign: updatedActive,
        }
      })
    },
    []
  )

  // 3f. Toggle Campaign Outreach
  const toggleCampaignOutreach = useCallback(
    (campaignId: string, shouldOutreach?: boolean) => {
      setState((prev) => {
        const updatedCampaigns = prev.campaigns.map((c) => {
          if (c.id !== campaignId) return c
          const nextVal = shouldOutreach !== undefined ? shouldOutreach : !c.isOutreachActive
          const isCollecting = c.isCollectingLeads ?? false
          const nextStatus = nextVal || isCollecting ? ('running' as const) : ('paused' as const)
          return {
            ...c,
            isOutreachActive: nextVal,
            status: nextStatus,
            updatedAt: new Date().toISOString(),
          }
        })
        const updatedActive =
          prev.activeCampaignId === campaignId
            ? updatedCampaigns.find((c) => c.id === campaignId) || prev.campaign
            : prev.campaign

        return {
          ...prev,
          campaigns: updatedCampaigns,
          campaign: updatedActive,
        }
      })
    },
    []
  )

  // 4. Run Demo Discovery (simulated async search)
  const runDemoDiscovery = useCallback(async () => {
    setState((prev) => ({
      ...prev,
      campaign: {
        ...prev.campaign,
        status: 'discovering',
      },
    }))

    // Simulated short delay
    await new Promise((resolve) => setTimeout(resolve, 450))

    setState((prev) => ({
      ...prev,
      campaign: {
        ...prev.campaign,
        status: 'review_ready',
        updatedAt: new Date().toISOString(),
      },
      diagnostics: {
        ...prev.diagnostics,
        lastRunAt: new Date().toISOString(),
      },
    }))
  }, [])

  // 4b. Discover N new companies for the active campaign
  const discoverCompaniesForCampaign = useCallback(async (count: number): Promise<number> => {
    const safeCount = clampDiscoveryBatchCount(count)
    await new Promise((resolve) => setTimeout(resolve, 450))

    setState((prev) => {
      const newlyDiscovered = generateDiscoveredCompanies({
        campaign: prev.campaign,
        existingCompanies: prev.companies,
        count: safeCount,
      })

      return {
        ...prev,
        companies: [...newlyDiscovered, ...prev.companies],
        campaign: {
          ...prev.campaign,
          updatedAt: new Date().toISOString(),
        },
        diagnostics: {
          ...prev.diagnostics,
          lastRunAt: new Date().toISOString(),
        },
      }
    })

    return safeCount
  }, [])

  // 5. Update Company Shortlist
  const updateCompanyShortlist = useCallback(
    (companyId: string, status: ShortlistStatus) => {
      setState((prev) => {
        const updated = prev.companies.map((c) =>
          c.id === companyId ? { ...c, shortlistStatus: status } : c
        )
        return {
          ...prev,
          companies: updated,
        }
      })
    },
    []
  )

  // 6. Select Company
  const selectCompany = useCallback((companyId: string) => {
    setState((prev) => ({
      ...prev,
      selectedCompanyId: companyId,
    }))
  }, [])

  // 7. Discover Contacts for Company
  const discoverContactsForCompany = useCallback(async (companyId: string) => {
    await new Promise((resolve) => setTimeout(resolve, 350))
    setState((prev) => {
      const company = prev.companies.find((c) => c.id === companyId)
      if (!company) return prev
      return {
        ...prev,
        companies: prev.companies.map((c) =>
          c.id === companyId ? { ...c, contactReadiness: 'ready' as const } : c
        ),
      }
    })
  }, [])

  // 8. Select Contact
  const selectContact = useCallback((contactId: string) => {
    setState((prev) => ({
      ...prev,
      selectedContactId: contactId,
    }))
  }, [])

  // 9. Update Draft Content (Revokes approval if approved before!)
  const updateDraftContent = useCallback((draftId: string, content: string) => {
    setState((prev) => {
      const updated = prev.drafts.map((d) => {
        if (d.id === draftId) {
          const nextRevision = d.revision + 1
          return {
            ...d,
            content,
            revision: nextRevision,
            // Editing an approved draft revokes approval!
            stage: 'ready_for_review' as const,
            updatedAt: new Date().toISOString(),
          }
        }
        return d
      })
      return {
        ...prev,
        drafts: updated,
      }
    })
  }, [])

  // 10. Approve Draft
  const approveDraft = useCallback((draftId: string) => {
    setState((prev) => {
      const updated = prev.drafts.map((d) =>
        d.id === draftId
          ? {
              ...d,
              stage: 'approved' as const,
              approvedRevision: d.revision,
              updatedAt: new Date().toISOString(),
            }
          : d
      )
      return {
        ...prev,
        drafts: updated,
      }
    })
  }, [])

  // 10b. Batch Approve All Eligible Drafts
  const batchApproveEligibleDrafts = useCallback((): number => {
    let approvedCount = 0
    setState((prev) => {
      const updatedDrafts = prev.drafts.map((d) => {
        const company = prev.companies.find((c) => c.id === d.companyId)
        const contact = prev.contacts.find((c) => c.id === d.contactId)
        if (!company || !contact) return d

        const isSuppressed = prev.suppressions.some(
          (s) => s.contactId === contact.id || (!s.contactId && s.companyId === company.id)
        )

        const isEligible =
          company.shortlistStatus === 'approved' &&
          contact.channelEligibility === 'eligible' &&
          !isSuppressed

        if (isEligible && d.stage !== 'approved' && d.stage !== 'simulated_sent') {
          approvedCount++
          return {
            ...d,
            stage: 'approved' as const,
            approvedRevision: d.revision,
            queueStatus: 'queued' as const,
            updatedAt: new Date().toISOString(),
          }
        }
        return d
      })

      return {
        ...prev,
        drafts: updatedDrafts,
      }
    })
    return approvedCount
  }, [])

  // 10c. Update Draft Queue Status
  const updateDraftQueueStatus = useCallback((draftId: string, status: QueueItemStatus) => {
    setState((prev) => ({
      ...prev,
      drafts: prev.drafts.map((d) => (d.id === draftId ? { ...d, queueStatus: status } : d)),
    }))
  }, [])

  // 11. Simulate Send Outreach (Strictly checked against gating rules)
  const simulateSendOutreach = useCallback(
    (draftId: string): { success: boolean; error?: string } => {
      let result: { success: boolean; error?: string } = { success: false }

      setState((prev) => {
        const draft = prev.drafts.find((d) => d.id === draftId)
        if (!draft) {
          result = { success: false, error: 'Draft not found' }
          return prev
        }

        const company = prev.companies.find((c) => c.id === draft.companyId)
        const contact = prev.contacts.find((c) => c.id === draft.contactId)

        if (!company || !contact) {
          result = { success: false, error: 'Target company or contact missing' }
          return prev
        }

        const isSuppressed = prev.suppressions.some(
          (s) => s.contactId === contact.id || (!s.contactId && s.companyId === company.id)
        )

        const gating = checkOutreachEligibility({
          companyShortlistStatus: company.shortlistStatus,
          contactChannelEligibility: contact.channelEligibility,
          isSuppressed,
          draftStage: draft.stage,
          draftRevision: draft.revision,
          approvedRevision: draft.approvedRevision,
          isDemoMode: prev.isDemoData,
        })

        if (!gating.isEligibleToSimulate) {
          result = {
            success: false,
            error: gating.blockerReasons.join('; '),
          }
          return prev
        }

        // Mark draft as simulated_sent
        const updatedDrafts = prev.drafts.map((d) =>
          d.id === draftId
            ? {
                ...d,
                stage: 'simulated_sent' as const,
                sentAt: new Date().toISOString(),
              }
            : d
        )

        // Add or update conversation
        const existingConv = prev.conversations.find(
          (c) => c.contactId === contact.id
        )

        let updatedConversations = prev.conversations
        if (existingConv) {
          updatedConversations = prev.conversations.map((c) =>
            c.id === existingConv.id
              ? {
                  ...c,
                  messages: [
                    ...c.messages,
                    {
                      id: createUniqueId('msg'),
                      sender: 'user' as const,
                      text: draft.content,
                      timestamp: 'Just now',
                    },
                  ],
                  lastActivityAt: 'Just now',
                }
              : c
          )
        } else {
          updatedConversations = [
            ...prev.conversations,
            {
              id: createUniqueId('conv'),
              companyId: company.id,
              contactId: contact.id,
              channel: draft.channel,
              outcome: 'followup',
              messages: [
                {
                  id: createUniqueId('msg'),
                  sender: 'user' as const,
                  text: draft.content,
                  timestamp: 'Just now',
                },
              ],
              lastActivityAt: 'Just now',
              isSuppressed: false,
            },
          ]
        }

        result = { success: true }

        return {
          ...prev,
          drafts: updatedDrafts,
          conversations: updatedConversations,
        }
      })

      return result
    },
    []
  )

  // 12. Change Conversation Outcome
  const changeConversationOutcome = useCallback(
    (conversationId: string, outcome: ConversationOutcome) => {
      setState((prev) => ({
        ...prev,
        conversations: prev.conversations.map((c) =>
          c.id === conversationId ? { ...c, outcome } : c
        ),
      }))
    },
    []
  )

  // 13. Add Conversation Message
  const addConversationMessage = useCallback(
    (conversationId: string, text: string) => {
      setState((prev) => ({
        ...prev,
        conversations: prev.conversations.map((c) =>
          c.id === conversationId
            ? {
                ...c,
                messages: [
                  ...c.messages,
                  {
                    id: createUniqueId('msg'),
                    sender: 'user',
                    text,
                    timestamp: 'Just now',
                  },
                ],
                lastActivityAt: 'Just now',
              }
            : c
        ),
      }))
    },
    []
  )

  // 14. Opt-Out & Suppress Contact (Immediately applies suppression invariant)
  const optOutContact = useCallback(
    (contactId: string, reason?: string) => {
      setState((prev) =>
        applyOptOutSuppression(prev, contactId, 'whatsapp', reason)
      )
    },
    []
  )

  // 15. Toggle Task Complete
  const toggleTaskComplete = useCallback((taskId: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === taskId ? { ...t, isCompleted: !t.isCompleted } : t
      ),
    }))
  }, [])

  // 16. Reset Demo Data
  const resetDemoData = useCallback(() => {
    const baseline = getInitialNexLeadsState()
    setState(baseline)
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(baseline))
      } catch {}
    }
  }, [])

  // 13b. Simulate Prospect Reply (e.g. from Bambang Sudiro / plant manager)
  const simulateProspectReply = useCallback((contactId: string, customText?: string) => {
    setState((prev) => {
      const targetConv = prev.conversations.find((c) => c.contactId === contactId)
      const contact = prev.contacts.find((c) => c.id === contactId)
      const company = prev.companies.find((c) => c.id === contact?.companyId)

      const replyText =
        customText ||
        `Halo tim NexLeads, terima kasih informasinya. Terkait efisiensi lini produksi ${company?.name || 'pabrik kami'}, boleh dijadwalkan demo teknis online Kamis jam 14:00 WIB? Tolong kirimkan calendar invite-nya.`

      const newMsg = {
        id: createUniqueId('msg'),
        sender: 'lead' as const,
        text: replyText,
        timestamp: 'Just now',
      }

      if (targetConv) {
        return {
          ...prev,
          conversations: prev.conversations.map((c) =>
            c.id === targetConv.id
              ? {
                  ...c,
                  outcome: 'meeting_requested' as const,
                  messages: [...c.messages, newMsg],
                  lastActivityAt: 'Just now',
                }
              : c
          ),
          tasks: [
            ...prev.tasks,
            {
              id: `tsk-${Date.now()}`,
              conversationId: targetConv.id,
              companyName: company?.name || 'Target Manufaktur',
              title: `Follow up konfirmasi demo meeting Kamis 14:00 WIB untuk ${contact?.personName || 'Plant Manager'}`,
              dueDate: 'Kamis, 14:00',
              isCompleted: false,
            },
          ],
        }
      }

      // If no conversation yet, create new
      const newConv = {
        id: `conv-${Date.now()}`,
        companyId: company?.id || 'comp-01',
        contactId,
        channel: 'whatsapp' as const,
        outcome: 'meeting_requested' as const,
        messages: [newMsg],
        lastActivityAt: 'Just now',
        isSuppressed: false,
      }

      return {
        ...prev,
        conversations: [newConv, ...prev.conversations],
      }
    })
  }, [])

  const value: NexLeadsContextValue = {
    state,
    updateCampaignBrief,
    updateIcpWeights,
    approveIcp,
    switchActiveCampaign,
    createCampaignDraft,
    deleteCampaign,
    updateCampaign,
    toggleCampaignRunning,
    toggleCampaignLeadCollection,
    toggleCampaignOutreach,
    runDemoDiscovery,
    discoverCompaniesForCampaign,
    updateCompanyShortlist,
    selectCompany,
    discoverContactsForCompany,
    selectContact,
    updateDraftContent,
    approveDraft,
    batchApproveEligibleDrafts,
    updateDraftQueueStatus,
    simulateSendOutreach,
    simulateProspectReply,
    changeConversationOutcome,
    addConversationMessage,
    optOutContact,
    toggleTaskComplete,
    resetDemoData,
  }

  return (
    <NexLeadsContext.Provider value={value}>
      {children}
    </NexLeadsContext.Provider>
  )
}

export function useNexLeadsStore(): NexLeadsContextValue {
  const ctx = useContext(NexLeadsContext)
  if (!ctx) {
    throw new Error('useNexLeadsStore must be used within NexLeadsStoreProvider')
  }
  return ctx
}

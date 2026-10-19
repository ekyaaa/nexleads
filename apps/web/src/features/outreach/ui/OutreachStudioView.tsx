import React, { useState, useEffect, useRef, useMemo } from 'react'
import {
  Send,
  MessageSquare,
  Mail,
  CheckCircle2,
  ShieldAlert,
  Check,
  Building2,
  Play,
  Pause,
  Square,
  Users,
  Clock,
  AlertCircle,
  CheckCheck,
  ChevronDown,
  ChevronUp,
  Layers,
  Sparkles,
} from 'lucide-react'
import { useNexLeadsStore } from '@/features/store'
import { checkOutreachEligibility } from '../model/gating.rules'
import { ActionButton, usePageHeader } from '@/shared/ui'
import type { OutreachDraft, ContactItem, CompanyCandidate, Campaign } from '@/features/store/demo-store.types'

export interface OutreachStudioViewProps {
  campaignId?: string
  initialContactId?: string
  onNavigateToInbox?: () => void
}

interface CampaignCadenceState {
  isRunning: boolean
  isPaused: boolean
  activeContactId: string | null
  progressText: string
}

function generateFallbackDraft(
  targetComp: CompanyCandidate,
  targetCnt?: ContactItem,
  campaignId?: string
): OutreachDraft {
  const recipientGreeting = targetCnt?.personName
    ? `Pak/Bu ${targetCnt.personName}`
    : targetCnt?.role || 'Bapak/Ibu Pimpinan'
  const channel = targetCnt?.primaryChannel === 'email' ? 'email' : 'whatsapp'
  const evidenceRef = targetComp.evidenceList?.[0]?.id ? [targetComp.evidenceList[0].id] : []
  const firstEvidence = targetComp.evidenceList?.[0]?.value || 'fasilitas operasional industri'
  const painPoint = targetComp.potentialNeeds?.[0]?.need || 'optimalisasi efisiensi lini produksi'

  const content =
    channel === 'email'
      ? `Yth. ${recipientGreeting},\n\nKami memperhatikan dedikasi ${targetComp.name} dalam menjaga keandalan fasilitas manufaktur (${firstEvidence}). NexFlow menghadirkan solusi predictive telemetry untuk mendukung ${painPoint}.\n\nApakah kami dapat mengirimkan ringkasan modul teknis dan estimasi ROI untuk evaluasi tim Bapak/Ibu?`
      : `Halo ${recipientGreeting}, salam kenal dari tim NexFlow. Mengamati fasilitas ${targetComp.name} (${firstEvidence}), kami membantu tim engineering terkait ${painPoint}. Apakah Bapak/Ibu berkenan diskusi singkat 10 menit via Google Meet minggu ini?`

  return {
    id: `draft-${targetComp.id}-${targetCnt?.id || 'lead'}`,
    campaignId: targetComp.campaignId || campaignId || 'cikarang-precision',
    companyId: targetComp.id,
    contactId: targetCnt?.id || `cnt-${targetComp.id}-lead`,
    channel,
    content,
    evidenceRefs: evidenceRef,
    stage: 'ready_for_review',
    revision: 1,
    updatedAt: new Date().toISOString(),
  }
}

export const OutreachStudioView: React.FC<OutreachStudioViewProps> = ({
  campaignId,
  initialContactId,
  onNavigateToInbox,
}) => {
  const {
    state,
    updateDraftContent,
    approveDraft,
    batchApproveEligibleDrafts,
    simulateSendOutreach,
    simulateProspectReply,
  } = useNexLeadsStore()

  // 1. Active Selected Campaign (defaults to route campaign or 'cikarang-precision')
  const [selectedCampaignId, setSelectedCampaignId] = useState<string>(() => {
    if (campaignId && state.campaigns.some((c) => c.id === campaignId)) {
      return campaignId
    }
    const hasCikarang = state.campaigns.some((c) => c.id === 'cikarang-precision')
    if (hasCikarang) return 'cikarang-precision'
    return state.activeCampaignId || state.campaigns[0]?.id || 'cikarang-precision'
  })

  useEffect(() => {
    if (campaignId && state.campaigns.some((c) => c.id === campaignId)) {
      setSelectedCampaignId(campaignId)
    } else if (!campaignId) {
      const hasCikarang = state.campaigns.some((c) => c.id === 'cikarang-precision')
      if (hasCikarang) setSelectedCampaignId('cikarang-precision')
    }
  }, [campaignId, state.campaigns])

  const handleSelectCampaign = (campId: string) => {
    setSelectedCampaignId(campId)
  }

  // Active campaign entity
  const activeCampaign: Campaign =
    state.campaigns.find((c) => c.id === selectedCampaignId) || state.campaigns[0]

  // Helper selectors for campaigns, companies, contacts
  const getCampaignCompanies = (cId: string): CompanyCandidate[] => {
    const c = state.campaigns.find((camp) => camp.id === cId)
    const directMatches = state.companies.filter(
      (cp) =>
        (cp.campaignId === cId || (c && (cp.campaignId === c.id || cp.campaignName === c.name))) &&
        cp.shortlistStatus !== 'excluded'
    )
    if (directMatches.length > 0) {
      return directMatches.sort((a, b) => b.fitScore - a.fitScore)
    }
    // Resilient Fallback: If campaign has no scoped companies (e.g. draft campaign), show all qualified companies
    return state.companies
      .filter((cp) => cp.shortlistStatus !== 'excluded')
      .sort((a, b) => b.fitScore - a.fitScore)
  }

  const getCampaignContacts = (cId: string): ContactItem[] => {
    const comps = getCampaignCompanies(cId)
    return state.contacts.filter((cnt) => comps.some((cp) => cp.id === cnt.companyId))
  }

  const getCampaignDrafts = (cId: string): OutreachDraft[] => {
    const cnts = getCampaignContacts(cId)
    return state.drafts.filter((d) => cnts.some((cnt) => cnt.id === d.contactId))
  }

  const currentCompanies = getCampaignCompanies(selectedCampaignId)

  // 2. Active Selected Company in Column 2
  const [selectedCompanyId, setSelectedCompanyId] = useState<string>(() => {
    return currentCompanies[0]?.id || 'comp-01'
  })

  // Synchronize selectedCompanyId if current company is not in current campaign
  useEffect(() => {
    if (currentCompanies.length > 0 && !currentCompanies.some((cp) => cp.id === selectedCompanyId)) {
      setSelectedCompanyId(currentCompanies[0].id)
    }
  }, [selectedCampaignId, currentCompanies, selectedCompanyId])

  // 3. Accordion State for Companies in Column 2
  const [expandedCompanyIds, setExpandedCompanyIds] = useState<Set<string>>(() => {
    return new Set(currentCompanies.length > 0 ? [currentCompanies[0].id] : ['comp-01'])
  })

  // Auto-expand selected company
  useEffect(() => {
    if (selectedCompanyId) {
      setExpandedCompanyIds((prev) => {
        if (!prev.has(selectedCompanyId)) {
          const next = new Set(prev)
          next.add(selectedCompanyId)
          return next
        }
        return prev
      })
    }
  }, [selectedCompanyId])

  const toggleCompanyAccordion = (companyId: string) => {
    setExpandedCompanyIds((prev) => {
      const next = new Set(prev)
      if (next.has(companyId)) {
        next.delete(companyId)
      } else {
        next.add(companyId)
      }
      return next
    })
  }

  // 4. Active Selected Contact for Detail Inspector (Column 3)
  const [activeContactId, setActiveContactId] = useState<string>(() => {
    if (initialContactId) return initialContactId
    const firstCompContacts = currentCompanies.flatMap((cp) =>
      state.contacts.filter((c) => c.companyId === cp.id)
    )
    return firstCompContacts[0]?.id || 'cnt-01'
  })

  // Handler to select a company and focus its primary contact
  const handleSelectCompany = (targetCompId: string) => {
    setSelectedCompanyId(targetCompId)
    setExpandedCompanyIds((prev) => {
      const next = new Set(prev)
      next.add(targetCompId)
      return next
    })
    const compContacts = state.contacts.filter((c) => c.companyId === targetCompId)
    if (compContacts.length > 0) {
      const preferred =
        compContacts.find(
          (c) =>
            c.channelEligibility === 'eligible' &&
            !state.suppressions.some((s) => s.contactId === c.id)
        ) || compContacts[0]
      setActiveContactId(preferred.id)
    }
  }

  // Handler to select a contact directly
  const handleSelectContact = (targetCntId: string, targetCompId: string) => {
    setSelectedCompanyId(targetCompId)
    setActiveContactId(targetCntId)
  }

  // Synchronize activeContactId when changing campaign if current contact is outside campaign
  useEffect(() => {
    const campaignContactIds = getCampaignContacts(selectedCampaignId).map((c) => c.id)
    if (campaignContactIds.length > 0 && !campaignContactIds.includes(activeContactId)) {
      const firstTargetContact = state.contacts.find((c) => c.companyId === selectedCompanyId)
      setActiveContactId(firstTargetContact?.id || campaignContactIds[0])
    }
  }, [selectedCampaignId, selectedCompanyId, activeContactId])

  // Resolve active company and contact entities
  const company: CompanyCandidate =
    state.companies.find((c) => c.id === selectedCompanyId) ||
    currentCompanies[0] ||
    state.companies[0]

  const companyContacts = state.contacts.filter((c) => c.companyId === company?.id)

  const contact: ContactItem | undefined =
    companyContacts.find((c) => c.id === activeContactId) ||
    companyContacts[0] ||
    state.contacts.find((c) => c.id === activeContactId)

  // Find target draft for active contact or selected company
  const targetDraft: OutreachDraft = useMemo(() => {
    if (contact?.id) {
      const matchContactDraft = state.drafts.find((d) => d.contactId === contact.id)
      if (matchContactDraft) return matchContactDraft
    }
    if (company?.id) {
      const matchCompanyDraft = state.drafts.find((d) => d.companyId === company.id)
      if (matchCompanyDraft) return matchCompanyDraft
    }
    if (company) {
      return generateFallbackDraft(company, contact, selectedCampaignId)
    }
    return (
      state.drafts[0] || {
        id: `draft-fallback-${activeContactId}`,
        campaignId: selectedCampaignId,
        companyId: 'comp-01',
        contactId: activeContactId,
        channel: 'whatsapp',
        content:
          'Halo, salam kenal dari tim NexFlow. Kami ingin mendiskusikan peluang optimasi produksi pabrik Anda.',
        evidenceRefs: [],
        stage: 'ready_for_review',
        revision: 1,
        updatedAt: '2026-10-14T02:00:00Z',
      }
    )
  }, [state.drafts, contact, company, activeContactId, selectedCampaignId])

  // Detail panel editor state
  const [selectedChannel, setSelectedChannel] = useState<'whatsapp' | 'email'>(
    targetDraft.channel || 'whatsapp'
  )
  const [editorContent, setEditorContent] = useState<string>(targetDraft.content)
  const [emailSubject, setEmailSubject] = useState<string>(
    targetDraft.subject || 'Peluang Kolaborasi Optimasi Efisiensi Produksi Pabrik'
  )
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  useEffect(() => {
    setEditorContent(targetDraft.content)
    setSelectedChannel(targetDraft.channel || 'whatsapp')
    if (targetDraft.subject) {
      setEmailSubject(targetDraft.subject)
    } else {
      setEmailSubject(`Peluang Kolaborasi Optimasi Produksi - ${company?.name || ''}`)
    }
  }, [
    targetDraft.id,
    targetDraft.contactId,
    targetDraft.content,
    targetDraft.channel,
    targetDraft.subject,
    company?.name,
  ])

  // Single draft suppression & gating check
  const isSuppressed = state.suppressions.some(
    (s) => s.contactId === contact?.id || (!s.contactId && s.companyId === company?.id)
  )

  const gating = checkOutreachEligibility({
    companyShortlistStatus: company?.shortlistStatus || 'unreviewed',
    contactChannelEligibility: contact?.channelEligibility || 'manual_review',
    isSuppressed,
    draftStage: targetDraft.stage,
    draftRevision: targetDraft.revision,
    approvedRevision: targetDraft.approvedRevision,
    isDemoMode: state.isDemoData,
  })

  // Global dispatched drafts tracking
  const [dispatchedDraftIds, setDispatchedDraftIds] = useState<Set<string>>(
    () => new Set(state.drafts.filter((d) => d.stage === 'simulated_sent').map((d) => d.id))
  )

  // 4. Concurrent Multi-Campaign Cadence Engine State
  const [cadenceMap, setCadenceMap] = useState<Record<string, CampaignCadenceState>>(() => {
    const init: Record<string, CampaignCadenceState> = {}
    for (const c of state.campaigns) {
      init[c.id] = {
        isRunning: false,
        isPaused: false,
        activeContactId: null,
        progressText: '',
      }
    }
    return init
  })

  const cadenceRef = useRef<Record<string, { isRunning: boolean; isPaused: boolean }>>({})

  // Initialize refs
  useEffect(() => {
    for (const c of state.campaigns) {
      if (!cadenceRef.current[c.id]) {
        cadenceRef.current[c.id] = { isRunning: false, isPaused: false }
      }
    }
  }, [state.campaigns])

  // Handlers for single campaign runner
  const handleStartCampaign = async (campId: string) => {
    const campDrafts = getCampaignDrafts(campId)
    const queueList: { draft: OutreachDraft; contact: ContactItem; company: CompanyCandidate }[] = []

    for (const d of campDrafts) {
      const c = state.contacts.find((cnt) => cnt.id === d.contactId)
      const comp = state.companies.find((cp) => cp.id === d.companyId)
      if (c && comp && !dispatchedDraftIds.has(d.id)) {
        queueList.push({ draft: d, contact: c, company: comp })
      }
    }

    if (queueList.length === 0) {
      setToastMessage(`Semua kontak dalam kampanye ini sudah terkirim atau tidak ada antrean.`)
      setTimeout(() => setToastMessage(null), 3000)
      return
    }

    cadenceRef.current[campId] = { isRunning: true, isPaused: false }
    setCadenceMap((prev) => ({
      ...prev,
      [campId]: {
        isRunning: true,
        isPaused: false,
        activeContactId: queueList[0].contact.id,
        progressText: 'Memulai cadence...',
      },
    }))

    let dispatchedCount = 0
    let firstDispatchedContactId: string | null = null

    for (let i = 0; i < queueList.length; i++) {
      if (!cadenceRef.current[campId]?.isRunning) break

      // Handle pause loop
      while (cadenceRef.current[campId]?.isPaused && cadenceRef.current[campId]?.isRunning) {
        await new Promise((r) => setTimeout(r, 400))
      }

      if (!cadenceRef.current[campId]?.isRunning) break

      const item = queueList[i]
      setCadenceMap((prev) => ({
        ...prev,
        [campId]: {
          ...prev[campId],
          activeContactId: item.contact.id,
          progressText: `Mengirim ke ${item.contact.personName || item.contact.role} (${item.company.name})...`,
        },
      }))

      const isItemSuppressed = state.suppressions.some(
        (s) => s.contactId === item.contact.id || (!s.contactId && s.companyId === item.company.id)
      )

      const itemGating = checkOutreachEligibility({
        companyShortlistStatus: item.company.shortlistStatus,
        contactChannelEligibility: item.contact.channelEligibility,
        isSuppressed: isItemSuppressed,
        draftStage: item.draft.stage,
        draftRevision: item.draft.revision,
        approvedRevision: item.draft.approvedRevision,
        isDemoMode: state.isDemoData,
      })

      if (!itemGating.isEligibleToSimulate) {
        await new Promise((r) => setTimeout(r, 800))
        continue
      }

      // 1.4s cadence anti-spam dispatch delay
      await new Promise((r) => setTimeout(r, 1400))

      if (!cadenceRef.current[campId]?.isRunning) break

      const sendResult = simulateSendOutreach(item.draft.id)
      if (sendResult.success) {
        dispatchedCount++
        if (!firstDispatchedContactId) firstDispatchedContactId = item.contact.id
        setDispatchedDraftIds((prev) => new Set(prev).add(item.draft.id))
      }
    }

    cadenceRef.current[campId] = { isRunning: false, isPaused: false }
    setCadenceMap((prev) => ({
      ...prev,
      [campId]: {
        isRunning: false,
        isPaused: false,
        activeContactId: null,
        progressText: '',
      },
    }))

    if (dispatchedCount > 0) {
      if (firstDispatchedContactId) {
        simulateProspectReply(firstDispatchedContactId)
      }
      setToastMessage(
        `✓ Otomasi kampanye selesai: ${dispatchedCount} pesan terkirim. Prospek telah membalas di Sales Inbox!`
      )
    } else {
      setToastMessage('Otomasi kampanye selesai.')
    }
    setTimeout(() => setToastMessage(null), 4000)
  }

  const handlePauseCampaign = (campId: string) => {
    if (cadenceRef.current[campId]) {
      cadenceRef.current[campId].isPaused = true
    }
    setCadenceMap((prev) => ({
      ...prev,
      [campId]: { ...prev[campId], isPaused: true },
    }))
  }

  const handleResumeCampaign = (campId: string) => {
    if (cadenceRef.current[campId]) {
      cadenceRef.current[campId].isPaused = false
    }
    setCadenceMap((prev) => ({
      ...prev,
      [campId]: { ...prev[campId], isPaused: false },
    }))
  }

  const handleStopCampaign = (campId: string) => {
    if (cadenceRef.current[campId]) {
      cadenceRef.current[campId].isRunning = false
      cadenceRef.current[campId].isPaused = false
    }
    setCadenceMap((prev) => ({
      ...prev,
      [campId]: {
        isRunning: false,
        isPaused: false,
        activeContactId: null,
        progressText: '',
      },
    }))
  }

  // Global Start All Campaigns concurrently
  const handleStartAllCampaigns = () => {
    for (const camp of state.campaigns) {
      if (!cadenceRef.current[camp.id]?.isRunning) {
        handleStartCampaign(camp.id)
      }
    }
  }

  const handleStopAllCampaigns = () => {
    for (const camp of state.campaigns) {
      handleStopCampaign(camp.id)
    }
  }

  const isAnyCampaignRunning = Object.values(cadenceMap).some((s) => s.isRunning)

  // Single Draft Actions
  const handleContentChange = (val: string) => {
    setEditorContent(val)
    updateDraftContent(targetDraft.id, val)
    setErrorMessage(null)
  }

  const handleApproveSingle = () => {
    approveDraft(targetDraft.id)
    setToastMessage('✓ Draft berhasil disetujui (Human-in-the-loop Approved)')
    setTimeout(() => setToastMessage(null), 3000)
    setErrorMessage(null)
  }

  const handleSimulateSendSingle = () => {
    const res = simulateSendOutreach(targetDraft.id)
    if (res.success) {
      setDispatchedDraftIds((prev) => new Set(prev).add(targetDraft.id))
      setToastMessage('✓ Pesan berhasil disimulasikan! Muncul di Sales Inbox.')
      setTimeout(() => {
        setToastMessage(null)
        if (onNavigateToInbox) onNavigateToInbox()
      }, 1500)
    } else {
      setErrorMessage(res.error || 'Pengiriman pesan diblokir oleh sistem perlindungan.')
    }
  }

  const handleBatchApprove = () => {
    const count = batchApproveEligibleDrafts()
    setToastMessage(`✓ ${count} draft kontak eligible berhasil disetujui sekaligus!`)
    setTimeout(() => setToastMessage(null), 3000)
  }

  // Active campaign statistics
  const activeCampContacts = getCampaignContacts(selectedCampaignId)
  const activeCampEligible = activeCampContacts.filter((c) => {
    const comp = state.companies.find((cp) => cp.id === c.companyId)
    const sup = state.suppressions.some(
      (s) => s.contactId === c.id || (!s.contactId && s.companyId === comp?.id)
    )
    return c.channelEligibility === 'eligible' && comp?.shortlistStatus === 'approved' && !sup
  }).length

  const activeCampSuppressed = activeCampContacts.filter((c) => {
    const comp = state.companies.find((cp) => cp.id === c.companyId)
    return state.suppressions.some(
      (s) => s.contactId === c.id || (!s.contactId && s.companyId === comp?.id)
    )
  }).length

  const activeCampReviewNeeded = activeCampContacts.length - activeCampEligible - activeCampSuppressed

  usePageHeader({
    category: 'Phase 4 • WhatsApp Outreach Engine',
    title: 'Outreach Studio & Approval Gating',
    subtitle:
      'Jalankan kampanye outreach, setujui draf pesan terkurasi, dan pantau antrean kontak per perusahaan.',
    actions: (
      <div className="flex flex-row items-center gap-2.5 shrink-0 flex-nowrap">
        <ActionButton
          variant="secondary"
          onClick={handleBatchApprove}
          icon={<CheckCheck className="w-4 h-4 text-emerald-600 shrink-0" />}
          disabled={isAnyCampaignRunning}
        >
          Approve Semua ({activeCampEligible})
        </ActionButton>

        {!isAnyCampaignRunning ? (
          <ActionButton
            variant="brand"
            onClick={handleStartAllCampaigns}
            icon={<Play className="w-4 h-4 fill-white shrink-0" />}
          >
            Mulai Outreach
          </ActionButton>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleStopAllCampaigns}
              className="inline-flex flex-row items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-stone-800 hover:bg-stone-900 text-white text-xs font-bold shadow-xs cursor-pointer transition-colors whitespace-nowrap"
            >
              <Square className="w-3.5 h-3.5 fill-white shrink-0" />
              <span>Hentikan Semua</span>
            </button>
          </div>
        )}
      </div>
    ),
  })

  return (
    <div className="w-full flex flex-col gap-6 max-w-[1600px] mx-auto pb-8">
      {/* 1. Top Metrics Bar for Active Campaign */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="p-3.5 rounded-2xl bg-white border border-stone-200/80 shadow-2xs flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">
              Total Kontak ({activeCampaign.name.split(' ')[0]})
            </span>
            <span className="text-xl font-extrabold text-stone-900 mt-0.5">
              {activeCampContacts.length} Kontak
            </span>
          </div>
          <div className="w-8 h-8 rounded-xl bg-stone-100 flex items-center justify-center text-stone-600">
            <Users className="w-4 h-4" />
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-white border border-stone-200/80 shadow-2xs flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">
              WA Eligible (Siap Kirim)
            </span>
            <span className="text-xl font-extrabold text-[#009BAD] mt-0.5">
              {activeCampEligible} Terverifikasi
            </span>
          </div>
          <div className="w-8 h-8 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center text-[#009BAD]">
            <CheckCircle2 className="w-4 h-4" />
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-white border border-stone-200/80 shadow-2xs flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">
              Perlu Review
            </span>
            <span className="text-xl font-extrabold text-amber-600 mt-0.5">
              {activeCampReviewNeeded} Perlu Cek
            </span>
          </div>
          <div className="w-8 h-8 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
            <AlertCircle className="w-4 h-4" />
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-white border border-stone-200/80 shadow-2xs flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">
              Suppressed
            </span>
            <span className="text-xl font-extrabold text-rose-600 mt-0.5">
              {activeCampSuppressed} Kontak
            </span>
          </div>
          <div className="w-8 h-8 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600">
            <ShieldAlert className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Concurrent Banner when at least one campaign is running */}
      {isAnyCampaignRunning && (
        <div className="p-4 rounded-2xl bg-teal-50 border border-teal-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs animate-fade-in shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-[#009BAD] text-white flex items-center justify-center shrink-0">
              <span className="w-2.5 h-2.5 rounded-full bg-white animate-ping" />
            </div>
            <div>
              <span className="font-bold text-teal-900 block">
                Otomasi Pengiriman Sedang Berjalan
              </span>
              <span className="text-teal-700 text-[11px] font-mono">
                {Object.entries(cadenceMap)
                  .filter(([, st]) => st.isRunning)
                  .map(([cId, st]) => {
                    const c = state.campaigns.find((cp) => cp.id === cId)
                    return `${c?.name.split(' ')[0]}: ${st.isPaused ? 'Paused' : 'Mengirim...'}`
                  })
                  .join(' • ')}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 text-[11px] text-teal-800 font-semibold shrink-0">
            <Clock className="w-3.5 h-3.5 text-[#009BAD]" />
            <span>Jeda Anti-Spam: ~1.4s/pesan</span>
          </div>
        </div>
      )}

      {/* 2. Main 3-Column Studio Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* ============================================================== */}
        {/* COLUMN 1: Multi-Campaign Concurrent Engine (3 cols) */}
        {/* ============================================================== */}
        <div className="lg:col-span-3 flex flex-col gap-4">
          <div className="p-4 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col gap-3.5">
            <div className="flex items-center justify-between border-b border-stone-100 pb-2.5">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#009BAD]" />
                <h2 className="text-xs font-bold text-stone-900 uppercase tracking-wider">
                  Kampanye Otomasi
                </h2>
              </div>
              <span className="text-[11px] font-semibold text-stone-400">
                {state.campaigns.length} Kampanye
              </span>
            </div>

            <p className="text-[11px] text-stone-500">
              Pilih kampanye untuk melihat antrean kontak.
            </p>

            {/* Campaign Cards List */}
            <div className="flex flex-col gap-2.5">
              {state.campaigns.map((camp) => {
                const isSelected = camp.id === selectedCampaignId
                const cState = cadenceMap[camp.id] || { isRunning: false, isPaused: false }
                const campDrafts = getCampaignDrafts(camp.id)
                const dispatchedCount = campDrafts.filter((d) => dispatchedDraftIds.has(d.id)).length
                const totalDrafts = campDrafts.length

                // Minimalist status determination
                let statusBadge = (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-stone-100 text-stone-600 border border-stone-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-stone-400" />
                    <span>Siap</span>
                  </span>
                )

                if (cState.isRunning) {
                  if (cState.isPaused) {
                    statusBadge = (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                        <span>Paused</span>
                      </span>
                    )
                  } else {
                    statusBadge = (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 animate-pulse">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        <span>Running</span>
                      </span>
                    )
                  }
                } else if (totalDrafts > 0 && dispatchedCount >= totalDrafts) {
                  statusBadge = (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-50 text-[#00636F] border border-teal-200">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#009BAD]" />
                      <span>Selesai</span>
                    </span>
                  )
                }

                return (
                  <div
                    key={camp.id}
                    onClick={() => handleSelectCampaign(camp.id)}
                    className={`p-3.5 rounded-xl border transition-all cursor-pointer flex flex-col gap-2.5 ${
                      isSelected
                        ? 'bg-teal-50/50 border-[#009BAD] shadow-2xs'
                        : 'bg-white hover:bg-stone-50/80 border-stone-200/80'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-col min-w-0">
                        <span className="text-xs font-bold text-stone-900 truncate">
                          {camp.name}
                        </span>
                        <span className="text-[10px] text-stone-400 truncate">
                          {camp.productBrief.name}
                        </span>
                      </div>
                      <div className="shrink-0">{statusBadge}</div>
                    </div>

                    {/* Minimalist Metrics & Controls */}
                    <div className="flex items-center justify-between pt-1 border-t border-stone-100 text-xs">
                      <span className="text-[11px] font-bold text-stone-600">
                        {dispatchedCount} / {totalDrafts} Terkirim
                      </span>

                      {/* Per-Campaign Runner Controls */}
                      <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                        {!cState.isRunning ? (
                          <button
                            type="button"
                            title="Mulai kampanye ini"
                            onClick={() => handleStartCampaign(camp.id)}
                            className="p-1.5 rounded-lg bg-[#009BAD] hover:bg-[#008797] text-white shadow-2xs transition-colors cursor-pointer"
                          >
                            <Play className="w-3 h-3 fill-white" />
                          </button>
                        ) : (
                          <>
                            {cState.isPaused ? (
                              <button
                                type="button"
                                title="Lanjutkan kampanye ini"
                                onClick={() => handleResumeCampaign(camp.id)}
                                className="p-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white shadow-2xs transition-colors cursor-pointer"
                              >
                                <Play className="w-3 h-3 fill-white" />
                              </button>
                            ) : (
                              <button
                                type="button"
                                title="Jeda kampanye ini"
                                onClick={() => handlePauseCampaign(camp.id)}
                                className="p-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white shadow-2xs transition-colors cursor-pointer"
                              >
                                <Pause className="w-3 h-3" />
                              </button>
                            )}
                            <button
                              type="button"
                              title="Hentikan kampanye ini"
                              onClick={() => handleStopCampaign(camp.id)}
                              className="p-1.5 rounded-lg bg-stone-800 hover:bg-stone-900 text-white shadow-2xs transition-colors cursor-pointer"
                            >
                              <Square className="w-3 h-3 fill-white" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* ============================================================== */}
        {/* COLUMN 2: Target Perusahaan & Antrean Reachout Accordion (5 cols) */}
        {/* ============================================================== */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="p-5 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 border-b border-stone-100 pb-3">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#009BAD]" />
                <h2 className="text-sm font-bold text-stone-900">
                  Target Perusahaan ({currentCompanies.length})
                </h2>
              </div>
              <span className="text-[11px] text-stone-400 font-medium">
                Antrean Kampanye Seluruh Perusahaan
              </span>
            </div>

            {/* List of Companies with Accordion for Reachout Queue */}
            {currentCompanies.length === 0 ? (
              <div className="py-10 text-center text-xs text-stone-400 border border-dashed border-stone-200 rounded-xl">
                Belum ada perusahaan dalam kampanye ini.
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {currentCompanies.map((comp) => {
                  const isExpanded = expandedCompanyIds.has(comp.id)
                  const isSelectedCompany = comp.id === selectedCompanyId
                  const compContacts = state.contacts.filter((c) => c.companyId === comp.id)
                  const isApproved = comp.shortlistStatus === 'approved'

                  return (
                    <div
                      key={comp.id}
                      className={`rounded-xl border transition-all overflow-hidden ${
                        isSelectedCompany
                          ? 'border-[#009BAD] shadow-sm ring-2 ring-[#009BAD]/25 bg-white'
                          : isExpanded
                          ? 'border-[#009BAD]/60 shadow-xs ring-1 ring-[#009BAD]/20 bg-white'
                          : 'border-stone-200/80 hover:border-stone-300 bg-white'
                      }`}
                    >
                      {/* Accordion Header (Click to select company & view draft) */}
                      <div
                        onClick={() => handleSelectCompany(comp.id)}
                        className={`p-3.5 flex items-center justify-between gap-3 cursor-pointer transition-colors select-none ${
                          isSelectedCompany
                            ? 'bg-teal-50/60 hover:bg-teal-50/80'
                            : isExpanded
                            ? 'bg-teal-50/30 hover:bg-teal-50/50'
                            : 'bg-white hover:bg-stone-50/60'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                              isSelectedCompany || isExpanded
                                ? 'bg-[#009BAD] text-white shadow-2xs'
                                : 'bg-stone-100 text-stone-600'
                            }`}
                          >
                            <Building2 className="w-4 h-4" />
                          </div>
                          <div className="flex flex-col min-w-0">
                            <span className="text-xs font-bold text-stone-900 truncate">
                              {comp.name}
                            </span>
                            <span className="text-[11px] text-stone-500 truncate">
                              {comp.location}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2.5 shrink-0">
                          {isSelectedCompany && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#009BAD] text-white shadow-2xs">
                              Terpilih
                            </span>
                          )}
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                            Fit {comp.fitScore}%
                          </span>
                          <span className="text-[11px] font-semibold text-stone-500">
                            {compContacts.length} Kontak
                          </span>
                          <button
                            type="button"
                            aria-label={isExpanded ? 'Tutup daftar kontak' : 'Buka daftar kontak'}
                            onClick={(e) => {
                              e.stopPropagation()
                              toggleCompanyAccordion(comp.id)
                            }}
                            className="p-1 rounded-md hover:bg-stone-200/60 text-stone-400 hover:text-stone-700 transition-colors cursor-pointer"
                          >
                            {isExpanded ? (
                              <ChevronUp className="w-4 h-4 text-stone-500" />
                            ) : (
                              <ChevronDown className="w-4 h-4 text-stone-400" />
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Accordion Content: Reachout Queue for this Company */}
                      {isExpanded && (
                        <div className="border-t border-stone-100 bg-stone-50/40 p-3 flex flex-col gap-2.5 animate-fade-in">
                          <div className="flex items-center justify-between px-1 text-[10px] font-bold text-stone-400 uppercase tracking-wider">
                            <span>Daftar Kontak</span>
                            <span>Status</span>
                          </div>

                          {compContacts.length === 0 ? (
                            <div className="p-3 text-center text-xs text-stone-400 bg-white rounded-lg border border-stone-200/60">
                              Belum ada kontak terdata untuk perusahaan ini.
                            </div>
                          ) : (
                            <div className="flex flex-col gap-1.5">
                              {compContacts.map((cnt) => {
                                const dft = state.drafts.find((d) => d.contactId === cnt.id)
                                const isSelected = cnt.id === activeContactId
                                const isSent = dft && dispatchedDraftIds.has(dft.id)

                                const isCntSuppressed = state.suppressions.some(
                                  (s) => s.contactId === cnt.id || (!s.contactId && s.companyId === comp.id)
                                )

                                return (
                                  <div
                                    key={cnt.id}
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      handleSelectContact(cnt.id, comp.id)
                                    }}
                                    className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-2.5 ${
                                      isSelected
                                        ? 'bg-teal-50/50 border-[#009BAD] shadow-2xs ring-1 ring-[#009BAD]/30'
                                        : 'bg-white hover:bg-stone-50 border-stone-200/70'
                                    }`}
                                  >
                                    <div className="flex items-center gap-2.5 min-w-0">
                                      <div
                                        className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
                                          isSelected
                                            ? 'bg-[#009BAD] text-white shadow-2xs'
                                            : 'bg-stone-100 text-stone-600'
                                        }`}
                                      >
                                        {cnt.personName ? cnt.personName[0] : cnt.role[0]}
                                      </div>
                                      <div className="flex flex-col min-w-0">
                                        <div className="flex items-center gap-1.5">
                                          <span className="text-xs font-bold text-stone-900 truncate">
                                            {cnt.personName || `${cnt.role} (Role-only)`}
                                          </span>
                                          {cnt.primaryChannel === 'whatsapp' ? (
                                            <MessageSquare className="w-3 h-3 text-emerald-600 shrink-0" />
                                          ) : (
                                            <Mail className="w-3 h-3 text-sky-600 shrink-0" />
                                          )}
                                        </div>
                                        <span className="text-[11px] text-stone-500 truncate">
                                          {cnt.role}
                                        </span>
                                      </div>
                                    </div>

                                    {/* Badges */}
                                    <div className="flex items-center gap-2 shrink-0">
                                      {isCntSuppressed ? (
                                        <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                                          Suppressed
                                        </span>
                                      ) : cnt.channelEligibility === 'eligible' && isApproved ? (
                                        <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                          WA Eligible
                                        </span>
                                      ) : (
                                        <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                                          Review
                                        </span>
                                      )}

                                      {/* Dispatch / Gating Status */}
                                      {isSent ? (
                                        <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                          <CheckCircle2 className="w-3 h-3" />
                                          <span>Terkirim</span>
                                        </span>
                                      ) : dft?.stage === 'approved' ? (
                                        <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-50 text-teal-800 border border-teal-200">
                                          <Check className="w-3 h-3" />
                                          <span>Approved</span>
                                        </span>
                                      ) : (
                                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-stone-100 text-stone-500">
                                          Ready
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                )
                              })}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        {/* ============================================================== */}
        {/* COLUMN 3: Inspector Draft Pesan, Bukti Riset & Gating (4 cols) */}
        {/* ============================================================== */}
        <div className="lg:col-span-4 flex flex-col gap-5 sticky top-4">
          {/* Target Recipient Context Card */}
          <div className="p-4 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col gap-3 text-xs">
            <div className="flex items-center justify-between gap-2 border-b border-stone-100 pb-2.5">
              <span className="text-[10px] text-stone-400 font-bold uppercase tracking-wider">
                Detail Draft Pesan
              </span>
              <span className="text-[10px] font-mono font-semibold text-stone-400">
                Rev #{targetDraft.revision}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center text-[#009BAD] shrink-0 shadow-2xs">
                <Building2 className="w-5 h-5" />
              </div>
              <div className="flex flex-col min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-stone-900 text-sm truncate">
                    {contact?.personName || contact?.role || 'PIC Pengambil Keputusan'}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-50 text-[#009BAD] border border-teal-200 shrink-0">
                    {company?.name}
                  </span>
                </div>
                <span className="text-stone-500 font-medium truncate text-xs">
                  {contact?.role || 'Decision Maker'} • {company?.location}
                </span>
              </div>
            </div>

            {/* Evidence grounding pill */}
            {company?.evidenceList && company.evidenceList.length > 0 && (
              <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-200/70 text-[11px] text-stone-600 flex items-start gap-2">
                <Sparkles className="w-3.5 h-3.5 text-[#009BAD] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <span className="font-bold text-stone-800">Bukti Riset: </span>
                  <span className="text-stone-600">{company.evidenceList[0].value}</span>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex items-center gap-2 pt-1">
              {targetDraft.stage !== 'approved' && targetDraft.stage !== 'simulated_sent' ? (
                <button
                  type="button"
                  onClick={handleApproveSingle}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 text-xs font-bold transition-all shadow-xs cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Approve Draft</span>
                </button>
              ) : (
                <span className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Approved</span>
                </span>
              )}

              <button
                type="button"
                aria-label="Simulate Send"
                disabled={!gating.isEligibleToSimulate}
                onClick={handleSimulateSendSingle}
                className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer ${
                  gating.isEligibleToSimulate
                    ? 'bg-[#009BAD] text-white hover:bg-[#008797]'
                    : 'bg-stone-200 text-stone-400 cursor-not-allowed'
                }`}
              >
                <Send className="w-3.5 h-3.5" />
                <span>Simulate Send</span>
              </button>
            </div>
          </div>

          {/* Error / Safety Block Notice */}
          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2.5">
              <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">Pengiriman Dicegah:</span> {errorMessage}
              </div>
            </div>
          )}

          {/* Draft Message Editor */}
          <div className="p-4 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col gap-3">
            <div className="flex items-center justify-between border-b border-stone-100 pb-2.5">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedChannel('whatsapp')}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${
                    selectedChannel === 'whatsapp'
                      ? 'bg-emerald-600 text-white shadow-2xs'
                      : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                  }`}
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedChannel('email')}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${
                    selectedChannel === 'email'
                      ? 'bg-[#009BAD] text-white shadow-2xs'
                      : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                  }`}
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Email</span>
                </button>
              </div>

              <span className="text-[10px] text-stone-400 font-semibold font-mono">
                {editorContent.length} karakter
              </span>
            </div>

            {selectedChannel === 'email' && (
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Email Subject Line
                </label>
                <input
                  type="text"
                  value={emailSubject}
                  onChange={(e) => setEmailSubject(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-xl bg-white border border-stone-200 text-xs text-stone-800 font-medium focus:outline-none focus:border-[#009BAD]"
                />
              </div>
            )}

            <div>
              <label className="text-xs font-bold text-stone-700 block mb-1">
                Draft Pesan (WhatsApp)
              </label>
              <textarea
                rows={4}
                value={editorContent}
                onChange={(e) => handleContentChange(e.target.value)}
                className="w-full p-3 rounded-xl bg-white border border-stone-200 text-xs text-stone-800 focus:outline-none focus:border-[#009BAD] focus:ring-2 focus:ring-[#009BAD]/15 leading-relaxed font-sans"
              />
            </div>
          </div>

          {/* WhatsApp Preview Mock */}
          <div className="p-4 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col gap-2.5">
            <div className="flex items-center justify-between border-b border-stone-100 pb-2">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <span className="text-xs font-bold text-stone-800">
                  WhatsApp Preview Mock
                </span>
              </div>
              <span className="text-[10px] text-stone-400 font-mono">
                {contact?.phone || '+62 812-****-****'}
              </span>
            </div>

            {/* Chat Frame Container */}
            <div className="p-3 rounded-2xl bg-[#F0F2F5] border border-stone-200/90 flex flex-col gap-2 min-h-[140px] justify-end">
              <div className="self-end max-w-[94%] p-2.5 rounded-2xl rounded-tr-xs bg-[#E7F7EF] border border-emerald-200/60 shadow-2xs text-xs text-stone-800 leading-relaxed font-sans">
                <p className="whitespace-pre-line">{editorContent}</p>
                <div className="flex items-center justify-end gap-1 text-[10px] text-stone-400 mt-1">
                  <span>14:20</span>
                  <span className="text-[#009BAD] font-bold">✓✓</span>
                </div>
              </div>
            </div>
          </div>

          {/* Safety & Gating Checklist */}
          <div className="p-3.5 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col gap-2 text-xs">
            <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider border-b border-stone-100 pb-1.5">
              Checklist Kesiapan Pengiriman
            </h3>

            <div className="flex flex-col gap-1.5 text-[11px]">
              <div className="flex items-center justify-between">
                <span className="text-stone-600">1. Pabrik masuk Shortlist:</span>
                {company?.shortlistStatus === 'approved' ? (
                  <span className="text-emerald-700 font-bold flex items-center gap-1">
                    <Check className="w-3 h-3" /> Lolos
                  </span>
                ) : (
                  <span className="text-rose-600 font-bold">Belum Shortlist</span>
                )}
              </div>

              <div className="flex items-center justify-between">
                <span className="text-stone-600">2. Kelayakan Kanal:</span>
                {contact?.channelEligibility === 'eligible' ? (
                  <span className="text-emerald-700 font-bold flex items-center gap-1">
                    <Check className="w-3 h-3" /> Eligible
                  </span>
                ) : (
                  <span className="text-rose-600 font-bold">Perlu Review</span>
                )}
              </div>

              <div className="flex items-center justify-between">
                <span className="text-stone-600">3. Bebas Suppression:</span>
                {!isSuppressed ? (
                  <span className="text-emerald-700 font-bold flex items-center gap-1">
                    <Check className="w-3 h-3" /> Clear
                  </span>
                ) : (
                  <span className="text-rose-600 font-bold">Suppressed ✕</span>
                )}
              </div>

              <div className="flex items-center justify-between">
                <span className="text-stone-600">4. Persetujuan Draft:</span>
                {targetDraft.stage === 'approved' || targetDraft.stage === 'simulated_sent' ? (
                  <span className="text-emerald-700 font-bold flex items-center gap-1">
                    <Check className="w-3 h-3" /> Approved
                  </span>
                ) : (
                  <span className="text-amber-600 font-bold">Awaiting Approval</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Action Toast */}
      {toastMessage && (
        <aside
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 px-4 py-2.5 bg-[#181A20] text-white text-xs font-semibold rounded-full shadow-xl border border-white/10 animate-fade-in"
        >
          {toastMessage}
        </aside>
      )}
    </div>
  )
}

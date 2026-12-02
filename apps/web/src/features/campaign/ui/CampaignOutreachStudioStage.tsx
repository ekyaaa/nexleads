import React, { useState, useEffect, useRef, useMemo } from 'react'
import {
  Send,
  Mail,
  MessageSquare,
  Play,
  Square,
  Users,
  Building2,
  Sparkles,
  Check,
  Eye,
} from 'lucide-react'
import { useNexLeadsStore } from '@/features/store'
import type { CompanyCandidate, ContactItem, OutreachDraft } from '@/features/store/demo-store.types'

export interface CampaignOutreachStudioStageProps {
  onProceedToInbox?: () => void
}

export const CampaignOutreachStudioStage: React.FC<CampaignOutreachStudioStageProps> = ({
  onProceedToInbox,
}) => {
  const {
    state,
    updateDraftContent,
    approveDraft,
    simulateSendOutreach,
    simulateProspectReply,
  } = useNexLeadsStore()

  // 1. Get scoped companies for the active campaign, sorted by Fit Score descending
  const campaignCompanies = useMemo(() => {
    const directMatches = state.companies.filter(
      (cp) =>
        (cp.campaignId === state.campaign.id || cp.campaignName === state.campaign.name) &&
        cp.shortlistStatus !== 'excluded'
    )
    const list = directMatches.length > 0
      ? directMatches
      : state.companies.filter((cp) => cp.shortlistStatus !== 'excluded')

    return [...list].sort((a, b) => b.fitScore - a.fitScore)
  }, [state.companies, state.campaign.id, state.campaign.name])

  // Top companies sample (top scored candidates)
  const topCompanies = useMemo(() => {
    return campaignCompanies.slice(0, 6)
  }, [campaignCompanies])

  // 2. Active Preview Company & Contact selection
  const [activePreviewCompanyId, setActivePreviewCompanyId] = useState<string>(() => {
    if (
      state.selectedCompanyId &&
      topCompanies.some((c) => c.id === state.selectedCompanyId)
    ) {
      return state.selectedCompanyId
    }
    return topCompanies[0]?.id || 'comp-01'
  })

  // Sync if selectedCompanyId in store changes externally (e.g. from Stage 2 modal or Dashboard)
  useEffect(() => {
    if (
      state.selectedCompanyId &&
      topCompanies.some((c) => c.id === state.selectedCompanyId)
    ) {
      setActivePreviewCompanyId(state.selectedCompanyId)
    }
  }, [state.selectedCompanyId, topCompanies])

  // Synchronize if preview company not in list
  useEffect(() => {
    if (topCompanies.length > 0 && !topCompanies.some((c) => c.id === activePreviewCompanyId)) {
      setActivePreviewCompanyId(topCompanies[0].id)
    }
  }, [topCompanies, activePreviewCompanyId])

  const previewCompany = useMemo(() => {
    return state.companies.find((c) => c.id === activePreviewCompanyId) || topCompanies[0] || state.companies[0]
  }, [state.companies, activePreviewCompanyId, topCompanies])

  const companyContacts = useMemo(() => {
    return state.contacts.filter((c) => c.companyId === previewCompany?.id)
  }, [state.contacts, previewCompany?.id])

  const [activeContactId, setActiveContactId] = useState<string>(() => {
    return companyContacts[0]?.id || 'cnt-01'
  })

  useEffect(() => {
    if (companyContacts.length > 0 && !companyContacts.some((c) => c.id === activeContactId)) {
      setActiveContactId(companyContacts[0].id)
    }
  }, [companyContacts, activeContactId])

  const previewContact = useMemo(() => {
    return companyContacts.find((c) => c.id === activeContactId) || companyContacts[0]
  }, [companyContacts, activeContactId])

  // 3. Multi-selection state for Partial Automation ("Automate Sebagian")
  const [selectedCompanyIds, setSelectedCompanyIds] = useState<Set<string>>(() => {
    // Default: select the top 3 companies for convenience
    return new Set(topCompanies.slice(0, 3).map((c) => c.id))
  })

  const isAllSelected = topCompanies.length > 0 && selectedCompanyIds.size === topCompanies.length

  const handleToggleSelectAll = () => {
    if (isAllSelected) {
      setSelectedCompanyIds(new Set())
    } else {
      setSelectedCompanyIds(new Set(topCompanies.map((c) => c.id)))
    }
  }

  const handleToggleSelectCompany = (compId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation()
    setSelectedCompanyIds((prev) => {
      const next = new Set(prev)
      if (next.has(compId)) {
        next.delete(compId)
      } else {
        next.add(compId)
      }
      return next
    })
  }

  // 4. Draft Generation & Preview
  const previewDraft: OutreachDraft = useMemo(() => {
    if (previewContact?.id) {
      const match = state.drafts.find((d) => d.contactId === previewContact.id)
      if (match) return match
    }
    if (previewCompany?.id) {
      const matchComp = state.drafts.find((d) => d.companyId === previewCompany.id)
      if (matchComp) return matchComp
    }

    // Dynamic tailor fallback
    const greeting = previewContact?.personName
      ? `Pak/Bu ${previewContact.personName}`
      : previewContact?.role || 'Bapak/Ibu Pimpinan'
    const firstEvidence = previewCompany?.evidenceList?.[0]?.value || 'fasilitas operasional manufaktur'
    const painPoint = previewCompany?.potentialNeeds?.[0]?.need || 'efisiensi lini produksi & OEE mesin'

    return {
      id: `draft-${previewCompany?.id}-${previewContact?.id || 'lead'}`,
      campaignId: state.campaign.id,
      companyId: previewCompany?.id || 'comp-01',
      contactId: previewContact?.id || 'cnt-01',
      channel: 'email',
      subject: `Solusi IoT & Predictive Maintenance — Evaluasi Efisiensi ${previewCompany?.name || 'Pabrik'}`,
      content: `Yth. ${greeting},\n\nKami mengamati komitmen ${previewCompany?.name || 'perusahaan Bapak/Ibu'} dalam memelihara keandalan fasilitas produksi (${firstEvidence}).\n\nMelalui solusi NexFlow Industrial Suite, kami membantu tim engineering mengatasi kendala seputar ${painPoint} dengan pemantauan vibrasi dan sensor suhu presisi secara real-time.\n\nApakah kami dapat mengirimkan ringkasan modul teknis dan estimasi ROI untuk evaluasi tim engineering Bapak/Ibu minggu ini?\n\nSalam hangat,\nTim Sales Engineering NexLeads`,
      evidenceRefs: [],
      stage: 'ready_for_review',
      revision: 1,
      updatedAt: new Date().toISOString(),
    }
  }, [previewContact, previewCompany, state.drafts, state.campaign.id])

  // Channel toggle: Email (Default) vs WhatsApp
  const [selectedChannel, setSelectedChannel] = useState<'email' | 'whatsapp'>('email')
  const [editorContent, setEditorContent] = useState<string>(previewDraft.content)
  const [emailSubject, setEmailSubject] = useState<string>(
    previewDraft.subject || `Peluang Kolaborasi Optimasi Produksi — ${previewCompany?.name || ''}`
  )
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  useEffect(() => {
    setEditorContent(previewDraft.content)
    if (previewDraft.subject) {
      setEmailSubject(previewDraft.subject)
    } else {
      setEmailSubject(`Peluang Kolaborasi Optimasi Produksi — ${previewCompany?.name || ''}`)
    }
  }, [previewDraft, previewCompany?.name])

  // 5. Cadence Engine Simulation (Automate Semua vs Automate Sebagian)
  const [isCadenceRunning, setIsCadenceRunning] = useState<boolean>(false)
  const [, setIsCadencePaused] = useState<boolean>(false)
  const [cadenceProgressText, setCadenceProgressText] = useState<string>('')
  const [cadenceProgressPercent, setCadenceProgressPercent] = useState<number>(0)
  const cadenceRef = useRef<{ isRunning: boolean; isPaused: boolean }>({ isRunning: false, isPaused: false })

  const handleStartAutomation = async (targetType: 'all' | 'partial') => {
    const targetCompIds = targetType === 'all'
      ? campaignCompanies.map((c) => c.id)
      : Array.from(selectedCompanyIds)

    if (targetCompIds.length === 0) {
      setToastMessage('Pilih minimal satu perusahaan untuk menjalankan otomasi sebagian.')
      setTimeout(() => setToastMessage(null), 3000)
      return
    }

    // Collect queue of drafts to dispatch
    const queue: { company: CompanyCandidate; contact: ContactItem; draft: OutreachDraft }[] = []
    for (const compId of targetCompIds) {
      const comp = state.companies.find((c) => c.id === compId)
      const cnt = state.contacts.find((c) => c.companyId === compId)
      if (comp && cnt) {
        const existingDraft = state.drafts.find((draft) => draft.contactId === cnt.id)
        if (!existingDraft || existingDraft.stage === 'simulated_sent') continue

        const isSuppressed = state.suppressions.some(
          (s) => s.contactId === cnt.id || (!s.contactId && s.companyId === comp.id)
        )
        const canAutomate =
          comp.shortlistStatus === 'approved' &&
          cnt.channelEligibility === 'eligible' &&
          !isSuppressed

        if (canAutomate) {
          queue.push({ company: comp, contact: cnt, draft: existingDraft })
        }
      }
    }

    if (queue.length === 0) {
      setToastMessage('Tidak ada draf baru yang siap dikirim pada pilihan ini.')
      setTimeout(() => setToastMessage(null), 3000)
      return
    }

    cadenceRef.current = { isRunning: true, isPaused: false }
    setIsCadenceRunning(true)
    setIsCadencePaused(false)
    setCadenceProgressPercent(0)

    let dispatchedCount = 0
    let firstContactId: string | null = null

    for (let i = 0; i < queue.length; i++) {
      if (!cadenceRef.current.isRunning) break

      while (cadenceRef.current.isPaused && cadenceRef.current.isRunning) {
        await new Promise((r) => setTimeout(r, 400))
      }

      if (!cadenceRef.current.isRunning) break

      const item = queue[i]
      if (item.draft.stage !== 'approved') {
        approveDraft(item.draft.id)
      }
      setCadenceProgressText(`Mengirim pesan ke ${item.contact.personName || item.contact.role} (${item.company.name})...`)
      setCadenceProgressPercent(Math.round(((i + 1) / queue.length) * 100))

      // Anti-spam simulation interval
      await new Promise((r) => setTimeout(r, 1200))

      if (!cadenceRef.current.isRunning) break

      const result = simulateSendOutreach(item.draft.id)
      if (result.success) {
        dispatchedCount++
        if (!firstContactId) firstContactId = item.contact.id
      }
    }

    cadenceRef.current = { isRunning: false, isPaused: false }
    setIsCadenceRunning(false)
    setIsCadencePaused(false)
    setCadenceProgressText('')

    if (dispatchedCount > 0) {
      if (firstContactId) {
        simulateProspectReply(firstContactId)
      }
      setToastMessage(`✓ Otomasi selesai: ${dispatchedCount} pesan terkirim! Lihat hasilnya di Inbox kampanye.`)
    } else {
      setToastMessage('Otomasi dihentikan.')
    }
    setTimeout(() => setToastMessage(null), 4000)
  }

  const handleStopAutomation = () => {
    cadenceRef.current = { isRunning: false, isPaused: false }
    setIsCadenceRunning(false)
    setIsCadencePaused(false)
    setCadenceProgressText('')
  }

  const handleApproveDraft = () => {
    approveDraft(previewDraft.id)
    setToastMessage(`✓ Draf pesan untuk ${previewCompany.name} disetujui (Human-in-the-loop Approved)`)
    setTimeout(() => setToastMessage(null), 2500)
  }

  const handleSendSingle = () => {
    const res = simulateSendOutreach(previewDraft.id)
    if (res.success) {
      if (previewContact?.id) simulateProspectReply(previewContact.id)
      setToastMessage(`✓ Pesan ke ${previewCompany.name} berhasil disimulasikan! Muncul di Sales Inbox.`)
    } else {
      setToastMessage(`Pesan tertahan: ${res.error || 'Silakan setujui draf terlebih dahulu'}`)
    }
    setTimeout(() => setToastMessage(null), 3000)
  }

  return (
    <div className="w-full flex flex-col gap-6 animate-fade-in">
      {/* 1. TOP BAR: Automate Controls (Semua vs Sebagian) */}
      <div className="p-5 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-stone-900">
              Otomasi Outreach Kampanye: {state.campaign.name}
            </span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-teal-50 text-[#00636F] border border-teal-200">
              {topCompanies.length} Sample Pabrik Teratas
            </span>
          </div>
          <p className="text-xs text-stone-500">
            Kirim outreach otomatis ke seluruh prospek atau pilih sebagian perusahaan teratas di bawah.
          </p>
        </div>

        {/* Action Buttons: Automate Semua vs Sebagian */}
        <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
          {!isCadenceRunning ? (
            <>
              {/* Button: Automate Sebagian */}
              <button
                type="button"
                onClick={() => handleStartAutomation('partial')}
                disabled={selectedCompanyIds.size === 0}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition-all shadow-2xs cursor-pointer ${
                  selectedCompanyIds.size > 0
                    ? 'bg-stone-100 hover:bg-stone-200 text-stone-800 border border-stone-200'
                    : 'bg-stone-50 text-stone-400 border border-stone-200 cursor-not-allowed'
                }`}
              >
                <Users className="w-3.5 h-3.5 text-stone-500" />
                <span>Automate Sebagian ({selectedCompanyIds.size})</span>
              </button>

              {/* Button: Automate Semua */}
              <button
                type="button"
                onClick={() => handleStartAutomation('all')}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#009BAD] hover:bg-[#007B8A] text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-white" />
                <span>Automate Semua ({campaignCompanies.length})</span>
              </button>

              {onProceedToInbox && (
                <button
                  type="button"
                  onClick={onProceedToInbox}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white hover:bg-stone-50 text-stone-800 border border-stone-200 text-xs font-bold transition-all cursor-pointer"
                >
                  <span>Lihat Inbox</span>
                </button>
              )}
            </>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-stone-600 animate-pulse">
                {cadenceProgressText}
              </span>
              <button
                type="button"
                onClick={handleStopAutomation}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold transition-all cursor-pointer"
              >
                <Square className="w-3.5 h-3.5 fill-rose-600" />
                <span>Hentikan Otomasi</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Cadence Progress Bar (When Active) */}
      {isCadenceRunning && (
        <div className="w-full bg-teal-50 border border-teal-200/80 rounded-xl p-3 flex flex-col gap-1.5 animate-fade-in">
          <div className="flex items-center justify-between text-xs font-semibold text-[#00636F]">
            <span>{cadenceProgressText}</span>
            <span>{cadenceProgressPercent}%</span>
          </div>
          <div className="w-full h-2 bg-teal-200/60 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#009BAD] transition-all duration-300 rounded-full"
              style={{ width: `${cadenceProgressPercent}%` }}
            />
          </div>
        </div>
      )}

      {/* 2. MAIN 2-COLUMN LAYOUT: Sample Perusahaan Teratas & Contoh Email Perusahaan */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (5 cols): Sample dari Perusahaan Teratas */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="p-5 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#009BAD]" />
                <h3 className="text-sm font-bold text-stone-900">
                  Sample Perusahaan Teratas
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleToggleSelectAll}
                  className="text-xs font-semibold text-[#009BAD] hover:underline cursor-pointer"
                >
                  {isAllSelected ? 'Batal Pilih Semua' : 'Pilih Semua'}
                </button>
              </div>
            </div>

            <p className="text-xs text-stone-500 -mt-1">
              Daftar entitas pabrik dengan skor ICP tertinggi. Klik perusahaan untuk melihat draf email khusus mereka di sebelah kanan.
            </p>

            {/* List of Top Company Cards */}
            <div className="flex flex-col gap-2.5">
              {topCompanies.map((comp) => {
                const isSelectedForAutomation = selectedCompanyIds.has(comp.id)
                const isCurrentlyPreviewed = comp.id === activePreviewCompanyId
                const compContacts = state.contacts.filter((c) => c.companyId === comp.id)
                const primaryContact = compContacts[0]

                return (
                  <div
                    key={comp.id}
                    onClick={() => setActivePreviewCompanyId(comp.id)}
                    className={`p-3.5 rounded-xl border transition-all cursor-pointer flex flex-col gap-2 ${
                      isCurrentlyPreviewed
                        ? 'bg-[#009BAD]/5 border-[#009BAD] shadow-2xs'
                        : 'bg-stone-50/70 hover:bg-stone-100/70 border-stone-200/80'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5 min-w-0">
                        {/* Checkbox for partial automation */}
                        <input
                          type="checkbox"
                          checked={isSelectedForAutomation}
                          onChange={() => handleToggleSelectCompany(comp.id)}
                          onClick={(e) => e.stopPropagation()}
                          className="mt-1 w-4 h-4 rounded text-[#009BAD] accent-[#009BAD] cursor-pointer shrink-0"
                          title="Pilih untuk automate sebagian"
                        />
                        <div className="min-w-0">
                          <p
                            className={`text-xs font-bold leading-tight truncate ${
                              isCurrentlyPreviewed ? 'text-[#00636F]' : 'text-stone-900'
                            }`}
                          >
                            {comp.name}
                          </p>
                          <p className="text-[11px] text-stone-400 truncate mt-0.5">
                            {comp.subIndustry} • {comp.location}
                          </p>
                        </div>
                      </div>

                      {/* ICP Fit badge */}
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                          comp.fitScore >= 80
                            ? 'bg-emerald-100/80 text-emerald-800'
                            : 'bg-teal-100/80 text-[#00636F]'
                        }`}
                      >
                        {comp.fitScore}/100
                      </span>
                    </div>

                    {/* PIC & Preview Indicator */}
                    <div className="flex items-center justify-between pt-1 border-t border-stone-200/50 text-[11px]">
                      <span className="text-stone-500 font-medium truncate max-w-[200px]">
                        PIC: <strong className="text-stone-700">{primaryContact?.personName || primaryContact?.role || 'Plant Manager'}</strong>
                      </span>
                      {isCurrentlyPreviewed ? (
                        <span className="inline-flex items-center gap-1 font-bold text-[#009BAD]">
                          <Eye className="w-3 h-3" />
                          <span>Previewing Email</span>
                        </span>
                      ) : (
                        <span className="text-stone-400 group-hover:text-stone-600">
                          Klik untuk lihat →
                        </span>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Right Column (7 cols): Contoh Email untuk Perusahaan Terpilih ("Melihat Contoh untuk Email Perusahaan Lain") */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="p-5 sm:p-6 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col gap-4">
            {/* Header: Company Switcher & Channel Toggle */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-4">
              <div>
                <span className="text-[10px] font-bold text-[#009BAD] uppercase tracking-wider">
                  Contoh Draf Personalisasi
                </span>
                <h3 className="text-base font-bold text-stone-900 leading-tight">
                  {previewCompany?.name}
                </h3>
                <p className="text-xs text-stone-400 mt-0.5">
                  Penerima: {previewContact?.personName || previewContact?.role || 'Decision Maker'} ({previewContact?.role})
                </p>
              </div>

              {/* Channel Selector: Email vs WhatsApp */}
              <div className="flex items-center gap-1 bg-stone-100 p-1 rounded-xl shrink-0">
                <button
                  type="button"
                  onClick={() => setSelectedChannel('email')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    selectedChannel === 'email'
                      ? 'bg-white text-stone-900 shadow-2xs'
                      : 'text-stone-500 hover:text-stone-800'
                  }`}
                >
                  <Mail className="w-3.5 h-3.5 text-[#009BAD]" />
                  <span>Email</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedChannel('whatsapp')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    selectedChannel === 'whatsapp'
                      ? 'bg-white text-stone-900 shadow-2xs'
                      : 'text-stone-500 hover:text-stone-800'
                  }`}
                >
                  <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
                  <span>WhatsApp</span>
                </button>
              </div>
            </div>
            
            {/* Realistic Email Client Window Preview */}
            {selectedChannel === 'email' ? (
              <div className="rounded-xl border border-stone-200 overflow-hidden bg-stone-50/50 flex flex-col">
                {/* Email Client Header Bar */}
                <div className="bg-stone-100/90 border-b border-stone-200 px-4 py-2.5 flex flex-col gap-1.5 text-xs">
                  <div className="flex items-center justify-between text-stone-500">
                    <span className="font-semibold">Subjek:</span>
                    <span className="text-[10px] text-stone-400">Hari ini, 09:30 WIB</span>
                  </div>
                  <input
                    type="text"
                    value={emailSubject}
                    onChange={(e) => setEmailSubject(e.target.value)}
                    className="w-full px-2.5 py-1 rounded-lg bg-white border border-stone-200 text-xs font-bold text-stone-800 focus:outline-none focus:border-[#009BAD]"
                  />
                  <div className="flex items-center justify-between text-[11px] text-stone-500 pt-0.5">
                    <span>
                      Kepada: <strong className="text-stone-700">{previewContact?.personName || 'Plant Head'}</strong> &lt;{previewContact?.personName ? previewContact.personName.toLowerCase().replace(/\s+/g, '.') : 'procurement'}@{previewCompany.normalizedDomain || 'pabrik.example'}&gt;
                    </span>
                    <span className="text-emerald-600 font-semibold">Email Terverifikasi ✓</span>
                  </div>
                </div>

                {/* Email Body Area */}
                <div className="p-4 bg-white flex flex-col gap-3">
                  <textarea
                    rows={8}
                    value={editorContent}
                    onChange={(e) => {
                      setEditorContent(e.target.value)
                      updateDraftContent(previewDraft.id, e.target.value)
                    }}
                    className="w-full text-xs text-stone-800 leading-relaxed font-sans resize-y focus:outline-none focus:ring-1 focus:ring-[#009BAD]/20 p-2 rounded-lg border border-transparent hover:border-stone-200"
                  />

                  {/* AI Evidence Annotation Pill */}
                  <div className="p-2.5 rounded-xl bg-teal-50/60 border border-teal-100 flex items-start gap-2 text-[11px] text-[#00636F]">
                    <Sparkles className="w-3.5 h-3.5 text-[#009BAD] shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold">Observasi Personalisasi AI: </span>
                      <span>
                        Pesan ini otomatis memuat bukti fasilitas spesifik ({previewCompany?.evidenceList?.[0]?.value || 'fasilitas manufaktur aktif'}) dan menargetkan kendala {previewCompany?.potentialNeeds?.[0]?.need || 'efisiensi OEE'}.
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* WhatsApp Mobile Bubble Preview */
              <div className="rounded-xl border border-stone-200 overflow-hidden bg-[#E5DDD5] p-4 flex flex-col gap-3">
                <div className="max-w-[85%] bg-white rounded-2xl rounded-tl-sm p-3 shadow-xs text-xs text-stone-800 leading-relaxed whitespace-pre-wrap">
                  {editorContent}
                  <div className="flex justify-end items-center gap-1 mt-1 text-[10px] text-stone-400">
                    <span>09:30</span>
                    <span className="text-[#009BAD]">✓✓</span>
                  </div>
                </div>
              </div>
            )}

            {/* Individual Draft Actions */}
            <div className="flex items-center justify-between pt-2 border-t border-stone-100">
              <span className="text-xs text-stone-400">
                Status Draf: <strong className="text-stone-700">{previewDraft.stage}</strong>
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleApproveDraft}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold transition-all cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Setujui Draf Ini</span>
                </button>

                <button
                  type="button"
                  onClick={handleSendSingle}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#009BAD] hover:bg-[#007B8A] text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5 fill-white" />
                  <span>Simulasi Kirim</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Micro-toast Feedback */}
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

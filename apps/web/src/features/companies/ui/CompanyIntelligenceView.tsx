import React, { useState, useRef, useEffect } from 'react'
import {
  CheckCircle2,
  XCircle,
  Clock,
  Check,
  ChevronDown,
  ArrowRight,
  ArrowLeft,
  FileText,
  AlertCircle,
  Layers,
  Sparkles,
  Users,
  Phone,
  Mail,
  Send,
  Quote,
  ExternalLink,
} from 'lucide-react'
import { useNexLeadsStore } from '@/features/store'
import { usePageHeader } from '@/shared/ui'
import type { ShortlistStatus } from '@/features/store/demo-store.types'

interface ShortlistStatusDropdownProps {
  currentStatus: ShortlistStatus
  onChange: (status: ShortlistStatus) => void
}

const ShortlistStatusDropdown: React.FC<ShortlistStatusDropdownProps> = ({
  currentStatus,
  onChange,
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen])

  const options: {
    status: ShortlistStatus
    label: string
    shortLabel: string
    description: string
    icon: typeof CheckCircle2
  }[] = [
    {
      status: 'approved',
      label: 'Shortlisted',
      shortLabel: 'Shortlisted',
      description: 'Setujui kandidat sebagai target prioritas kampanye',
      icon: CheckCircle2,
    },
    {
      status: 'unreviewed',
      label: 'Unreviewed',
      shortLabel: 'Belum Direview',
      description: 'Kembalikan ke antrean evaluasi awal / prospek netral',
      icon: Clock,
    },
    {
      status: 'excluded',
      label: 'Excluded',
      shortLabel: 'Excluded',
      description: 'Keluarkan dan abaikan dari jangkauan outreach',
      icon: XCircle,
    },
  ]

  const currentOption = options.find((o) => o.status === currentStatus) || options[1]
  const CurrentIcon = currentOption.icon

  return (
    <div ref={dropdownRef} className="relative inline-block text-left">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer shadow-2xs ${
          currentStatus === 'approved'
            ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
            : currentStatus === 'excluded'
            ? 'bg-rose-50 text-rose-800 border-rose-200 hover:bg-rose-100'
            : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
        }`}
      >
        <CurrentIcon
          className={`w-3.5 h-3.5 ${
            currentStatus === 'approved'
              ? 'text-emerald-600'
              : currentStatus === 'excluded'
              ? 'text-rose-600'
              : 'text-stone-400'
          }`}
        />
        <span>Shortlist: <strong>{currentOption.shortLabel}</strong></span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-stone-400 transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-1.5 w-68 rounded-xl bg-white border border-stone-200/90 shadow-xl p-1.5 z-50 flex flex-col gap-1 animate-fade-in">
          <div className="px-3 py-1 text-[10px] font-bold text-stone-400 uppercase tracking-wider">
            Status Shortlist
          </div>
          {options.map((opt) => {
            const isSelected = opt.status === currentStatus
            const Icon = opt.icon

            return (
              <button
                key={opt.status}
                type="button"
                onClick={() => {
                  onChange(opt.status)
                  setIsOpen(false)
                }}
                className={`w-full flex items-start gap-2.5 px-3 py-2 rounded-lg text-left transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-stone-100 font-semibold text-stone-900'
                    : 'hover:bg-stone-50 text-stone-700'
                }`}
              >
                <div className="mt-0.5 shrink-0">
                  <Icon
                    className={`w-4 h-4 ${
                      opt.status === 'approved'
                        ? 'text-emerald-600'
                        : opt.status === 'excluded'
                        ? 'text-rose-600'
                        : 'text-stone-400'
                    }`}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold">{opt.label}</span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-[#009BAD]" />}
                  </div>
                  <p className="text-[11px] text-stone-500 font-normal leading-snug mt-0.5">
                    {opt.description}
                  </p>
                </div>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

export interface CompanyIntelligenceViewProps {
  companyId?: string
  onBackToExplorer: () => void
  onNavigateToContacts?: (companyId: string) => void
  onNavigateToOutreach?: (contactId: string) => void
}

export const CompanyIntelligenceView: React.FC<CompanyIntelligenceViewProps> = ({
  companyId,
  onBackToExplorer,
  onNavigateToOutreach,
}) => {
  const { state, updateCompanyShortlist } = useNexLeadsStore()

  const targetId = companyId || state.selectedCompanyId || 'comp-01'
  const company = state.companies.find((c) => c.id === targetId) || state.companies[0]
  const companyContacts = state.contacts.filter((c) => c.companyId === company.id)

  const [toastMessage, setToastMessage] = useState<string | null>(null)

  // Evidence dropdown accordion toggle
  const [expandedEvidenceIds, setExpandedEvidenceIds] = useState<Set<string>>(
    () => new Set(company?.evidenceList[0] ? [company.evidenceList[0].id] : [])
  )

  const toggleEvidence = (id: string) => {
    setExpandedEvidenceIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  // Contact evidence dropdown accordion toggle (default closed for all contacts)
  const [expandedContactIds, setExpandedContactIds] = useState<Set<string>>(
    () => new Set()
  )

  const toggleContactEvidence = (id: string) => {
    setExpandedContactIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const isShortlisted = company.shortlistStatus === 'approved'

  const handleShortlistDecision = (nextStatus: ShortlistStatus) => {
    updateCompanyShortlist(company.id, nextStatus)
    setToastMessage(
      nextStatus === 'approved'
        ? `✓ ${company.name} disetujui masuk Shortlist`
        : nextStatus === 'excluded'
        ? `✓ ${company.name} dikeluarkan dari target (Excluded)`
        : `✓ Status shortlist diperbarui menjadi Belum Direview`
    )
    setTimeout(() => setToastMessage(null), 3000)
  }

  usePageHeader({
    category: 'Phase 2 • Deep Evidence Dossier',
    title: company.name,
    subtitle: `${company.subIndustry} • ${company.location} • Domain demo: ${company.normalizedDomain}`,
    actions: (
      <div className="flex items-center gap-2 flex-wrap">
        <button
          type="button"
          onClick={onBackToExplorer}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-stone-200 text-stone-600 hover:bg-stone-50 text-xs font-semibold transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Explorer</span>
        </button>
        <ShortlistStatusDropdown
          currentStatus={company.shortlistStatus}
          onChange={handleShortlistDecision}
        />
      </div>
    ),
  })

  return (
    <div className="w-full flex flex-col gap-6 max-w-[1600px] mx-auto pb-8">
      {/* 3. Four Core Semantic Concepts (Explicitly Separated Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Concept 1: ICP Fit Score (Commercial Relevance) */}
        <div className="p-5 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col justify-between h-28">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-stone-400 uppercase tracking-wider">
              1. ICP Fit Score
            </span>
            <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
              Relevansi
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-stone-900">{company.fitScore}</span>
            <span className="text-xs font-semibold text-stone-400">/ 100</span>
          </div>
          <p className="text-[11px] text-stone-500 truncate">Kesesuaian profil solusi kampanye</p>
        </div>

        {/* Concept 2: Data Confidence (Evidence Quality) */}
        <div className="p-5 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col justify-between h-28">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-stone-400 uppercase tracking-wider">
              2. Data Confidence
            </span>
            <span className="text-[10px] font-semibold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-full">
              Kualitas Bukti
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-[#009BAD]">{company.dataConfidence}%</span>
            <span className="text-xs font-semibold text-stone-400">akurasi</span>
          </div>
          <p className="text-[11px] text-stone-500 truncate">Berdasarkan 3 sumber terverifikasi</p>
        </div>

        {/* Concept 3: Contact Readiness (Decision Maker Availability) */}
        <div className="p-5 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col justify-between h-28">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-stone-400 uppercase tracking-wider">
              3. Contact Readiness
            </span>
            <span className="text-[10px] font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full">
              Kesiapan PIC
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-bold text-stone-900">
              {company.contactReadiness === 'ready'
                ? 'Ready (2 PIC)'
                : company.contactReadiness === 'partial'
                ? 'Partial (1 Role)'
                : 'Belum Ada'}
            </span>
          </div>
          <p className="text-[11px] text-stone-500 truncate">Plant Manager & Procurement</p>
        </div>

        {/* Concept 4: Channel Eligibility (Policy & Consent Verification) */}
        <div className="p-5 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col justify-between h-28">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-stone-400 uppercase tracking-wider">
              4. Channel Eligibility
            </span>
            <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
              WhatsApp-First
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-bold text-emerald-600">
              {company.channelEligibility === 'wa_eligible'
                ? 'WA Eligible ✓'
                : company.channelEligibility === 'email_eligible'
                ? 'Email Alternate'
                : 'Manual Review'}
            </span>
          </div>
          <p className="text-[11px] text-stone-500 truncate">Izin kontak bisnis memenuhi syarat</p>
        </div>
      </div>

      {/* 4. Detailed Sections (2-Column Grid) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Column: Why this company & Scoring Breakdown (8 cols) */}
        <div className="xl:col-span-8 flex flex-col gap-6">
          {/* Card: Why this company? */}
          <div className="p-6 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col gap-5">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-teal-50 flex items-center justify-center text-[#009BAD]">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-bold text-stone-900">Why this company?</h2>
                <p className="text-xs text-stone-400">
                  Rincian kontribusi skor per dimensi berdasarkan pembobotan ICP kampanye Anda.
                </p>
              </div>
            </div>

            {/* Overview paragraph */}
            <p className="text-xs sm:text-sm text-stone-700 leading-relaxed p-4 rounded-xl bg-stone-50/80 border border-stone-200/80">
              {company.overviewText}
            </p>

            {/* Dimension Breakdown Table */}
            <div className="divide-y divide-stone-100 border border-stone-100 rounded-xl overflow-hidden">
              {company.scoringBreakdown.map((item, idx) => (
                <div
                  key={idx}
                  className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-stone-50/50 transition-colors"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-stone-900">{item.label}</span>
                      <span className="text-[10px] text-stone-400 font-semibold">
                        Bobot {item.weightPercent}%
                      </span>
                      {item.isUnknown && (
                        <span className="text-[10px] font-semibold text-amber-700 bg-amber-50 px-1.5 py-0.2 rounded border border-amber-200">
                          Data Gap
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-stone-600 mt-0.5">{item.reason}</p>
                  </div>

                  <div className="flex items-center gap-3 sm:text-right shrink-0">
                    <div className="text-xs">
                      <span className="font-bold text-stone-900">{item.score}/100</span>
                      <span className="text-[11px] text-stone-400 block">
                        +{item.weightedContribution} poin
                      </span>
                    </div>
                    <div className="w-16 h-1.5 bg-stone-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#009BAD] rounded-full"
                        style={{ width: `${item.score}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Card: Evidence & Provenance Sources */}
          <div className="p-6 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col gap-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-teal-50 flex items-center justify-center text-[#009BAD]">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-stone-900">
                    Bukti & Sumber Observasi (Evidence Provenance)
                  </h2>
                  <p className="text-xs text-stone-400">
                    Kutipan data resmi dan verifikasi fakta pendukung evaluasi kecocokan AI.
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-semibold text-teal-800 bg-teal-50 px-2.5 py-1 rounded-full border border-teal-200/60">
                {company.evidenceList.length} Poin Bukti Terverifikasi
              </span>
            </div>

            {/* Evidence items list matching 'Why this company?' structure */}
            <div className="divide-y divide-stone-100 border border-stone-100 rounded-xl overflow-hidden">
              {company.evidenceList.map((ev) => {
                const isExpanded = expandedEvidenceIds.has(ev.id)

                return (
                  <div
                    key={ev.id}
                    className="p-3.5 flex flex-col gap-2.5 hover:bg-stone-50/50 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <span className="text-xs font-bold text-stone-900">{ev.field}</span>
                        <p className="text-xs text-stone-600 mt-1 leading-relaxed">
                          {ev.value}
                        </p>
                      </div>

                      <div className="flex items-center shrink-0">
                        {/* Circular AI Spark button */}
                        <button
                          type="button"
                          onClick={() => toggleEvidence(ev.id)}
                          aria-expanded={isExpanded}
                          className={`w-7 h-7 rounded-full flex items-center justify-center border transition-all cursor-pointer ${
                            isExpanded
                              ? 'bg-emerald-500 text-white border-emerald-500 shadow-2xs ring-2 ring-emerald-500/20 hover:bg-emerald-600'
                              : 'bg-white text-stone-400 border-stone-200 hover:bg-emerald-500 hover:text-white hover:border-emerald-500'
                          }`}
                          title={isExpanded ? 'Tutup kutipan website' : 'Lihat kutipan website yang dikutip AI'}
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Collapsible Dropdown: Raw Quote from Website/Source Document */}
                    {isExpanded && (
                      <div className="mt-1 p-3.5 rounded-xl bg-teal-50/40 border border-teal-200/80 text-xs flex flex-col gap-2 transition-all">
                        <div className="flex items-center justify-between text-[11px] font-semibold text-teal-900">
                          <span className="flex items-center gap-1.5">
                            <Quote className="w-3.5 h-3.5 text-[#009BAD]" />
                            <span>Kutipan Langsung dari Website / Dokumen Sumber:</span>
                          </span>
                          <span className="text-[10px] text-stone-400 font-normal">
                            Diambil: {ev.retrievedAt}
                          </span>
                        </div>
                        <blockquote className="border-l-3 border-[#009BAD] pl-3 italic text-stone-700 text-xs leading-relaxed bg-white/80 py-2.5 rounded-r">
                          "{ev.rawQuote || `"${ev.value}" — Dikutip langsung dari publikasi resmi ${ev.sourceName} untuk kebutuhan verifikasi otomatis ICP.`}"
                        </blockquote>
                        <div className="flex items-center justify-between text-[11px] text-stone-500 pt-1.5 border-t border-teal-100 flex-wrap gap-2">
                          <span className="truncate">Sumber: <strong className="text-stone-700">{ev.sourceName}</strong></span>
                          {ev.sourceUrl && (
                            <a
                              href={ev.sourceUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[#009BAD] hover:underline flex items-center gap-1 font-semibold shrink-0"
                            >
                              <span>Buka Dokumen Sumber</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>

          {/* Card: Potential Needs Breakdown (Partitioned by category) */}
          <div className="p-6 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#009BAD]" />
              <h3 className="text-sm font-bold text-stone-900">
                Pemetaan Kebutuhan (Observed Fact vs Hypothesis)
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              {company.potentialNeeds.map((need) => (
                <div
                  key={need.id}
                  className="p-3 rounded-xl border border-stone-200/80 bg-white flex items-start gap-2.5 text-xs"
                >
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-md shrink-0 uppercase tracking-wider ${
                      need.category === 'observed_fact'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : need.category === 'inference'
                        ? 'bg-blue-50 text-blue-700 border border-blue-200'
                        : 'bg-amber-50 text-amber-700 border border-amber-200'
                    }`}
                  >
                    {need.category.replace('_', ' ')}
                  </span>
                  <div>
                    <p className="font-semibold text-stone-800">{need.need}</p>
                    <p className="text-[11px] text-stone-400 mt-0.5">{need.rationale}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Card: Daftar Kontak Decision Maker */}
          <div className="p-6 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col gap-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-3.5">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-teal-50 flex items-center justify-center text-[#009BAD]">
                  <Users className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-stone-900">
                    Daftar Kontak Decision Maker
                  </h2>
                  <p className="text-xs text-stone-500 font-medium mt-0.5">
                    Kontak pengambil keputusan yang diidentifikasi oleh worker discovery untuk pabrik ini.
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-teal-50 text-[#00636F] border border-teal-200/60 self-start sm:self-auto">
                {companyContacts.length} Kontak Terdata
              </span>
            </div>

            {companyContacts.length === 0 ? (
              <div className="py-8 px-4 rounded-xl border border-dashed border-stone-200 text-center flex flex-col items-center justify-center gap-2 bg-stone-50/40">
                <Users className="w-6 h-6 text-stone-300" />
                <p className="text-xs text-stone-500 font-medium">
                  Belum ada kontak yang diidentifikasi worker untuk pabrik ini.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-stone-100 border border-stone-100 rounded-xl overflow-hidden">
                {companyContacts.map((cnt) => {
                  const isRoleOnly = cnt.identityStatus === 'role_only'
                  const isEligible = cnt.channelEligibility === 'eligible' && isShortlisted
                  const isContactExpanded = expandedContactIds.has(cnt.id)

                  return (
                    <div
                      key={cnt.id}
                      className="p-4 flex flex-col gap-3 hover:bg-stone-50/50 transition-colors"
                    >
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        {/* Left: Avatar & Identity */}
                        <div className="flex items-start gap-3 min-w-0">
                          <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 font-bold text-xs ${
                              isRoleOnly
                                ? 'bg-stone-100 text-stone-400 border border-dashed border-stone-300'
                                : 'bg-gradient-to-tr from-[#009BAD] to-[#A4D977] text-white shadow-2xs'
                            }`}
                          >
                            {isRoleOnly ? (
                              <Users className="w-4 h-4 text-stone-400" />
                            ) : (
                              cnt.personName
                                ?.split(' ')
                                .map((n) => n[0])
                                .slice(0, 2)
                                .join('')
                            )}
                          </div>

                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="text-xs sm:text-sm font-bold text-stone-900 truncate">
                                {isRoleOnly ? `${cnt.role} (Role Lead)` : cnt.personName}
                              </h3>
                              {cnt.identityStatus === 'identified' ? (
                                <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                                  Identified
                                </span>
                              ) : (
                                <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-stone-100 text-stone-600 border border-stone-200">
                                  Role Only
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-stone-500 font-medium mt-0.5">
                              {cnt.role} • Akurasi Bukti: <span className="font-semibold text-stone-700">{cnt.confidence}%</span>
                            </p>
                            <div className="flex items-center gap-3 text-[11px] text-stone-600 font-mono mt-1.5 flex-wrap">
                              {cnt.phone && (
                                <span className="inline-flex items-center gap-1 text-emerald-800 bg-emerald-50/60 px-2 py-0.5 rounded border border-emerald-100">
                                  <Phone className="w-3 h-3 text-emerald-600" />
                                  <span>{cnt.phone}</span>
                                </span>
                              )}
                              {cnt.email && (
                                <span className="inline-flex items-center gap-1 text-stone-700 bg-stone-50 px-2 py-0.5 rounded border border-stone-200/60">
                                  <Mail className="w-3 h-3 text-stone-400" />
                                  <span>{cnt.email}</span>
                                </span>
                              )}
                            </div>

                          </div>
                        </div>

                        {/* Right: Circular Spark Button, Channel Status Badges & Outreach Action */}
                        <div className="flex items-center gap-2.5 shrink-0 self-end md:self-center">
                          {/* Circular AI Spark button for Contact Provenance Dropdown */}
                          <button
                            type="button"
                            onClick={() => toggleContactEvidence(cnt.id)}
                            aria-expanded={isContactExpanded}
                            className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center border transition-all cursor-pointer ${
                              isContactExpanded
                                ? 'bg-emerald-500 text-white border-emerald-500 shadow-2xs ring-2 ring-emerald-500/20 hover:bg-emerald-600'
                                : 'bg-white text-stone-400 border-stone-200 hover:bg-emerald-500 hover:text-white hover:border-emerald-500'
                            }`}
                            title={isContactExpanded ? 'Tutup bukti kontak' : 'Lihat bukti kontak & kutipan AI (Provenance)'}
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                          </button>
                          <div>
                            {cnt.channelEligibility === 'eligible' ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                <CheckCircle2 className="w-3 h-3" />
                                <span>WA Eligible</span>
                              </span>
                            ) : cnt.channelEligibility === 'suppressed' ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                                <AlertCircle className="w-3 h-3" />
                                <span>Suppressed</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                                <span>Manual Review</span>
                              </span>
                            )}
                          </div>

                          {onNavigateToOutreach && (
                            <button
                              type="button"
                              disabled={!isEligible}
                              onClick={() => onNavigateToOutreach(cnt.id)}
                              title={
                                !isShortlisted
                                  ? 'Approve shortlist perusahaan terlebih dahulu'
                                  : !isEligible
                                  ? 'Status kanal belum eligible untuk outreach'
                                  : 'Siapkan pesan outreach'
                              }
                              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all shadow-2xs ${
                                isEligible
                                  ? 'bg-[#009BAD] text-white hover:bg-[#008797] cursor-pointer'
                                  : 'bg-stone-100 text-stone-400 cursor-not-allowed border border-stone-200'
                              }`}
                            >
                              <Send className="w-3 h-3" />
                              <span>Prepare Outreach</span>
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Dropdown Content: Contact Provenance Evidence */}
                      {isContactExpanded && (
                        <div className="p-3.5 rounded-xl bg-teal-50/30 border border-teal-200/60 text-xs flex flex-col gap-2 animate-fade-in">
                          <div className="flex items-center justify-between text-[11px] font-semibold text-teal-900">
                            <span className="flex items-center gap-1.5">
                              <FileText className="w-3.5 h-3.5 text-[#009BAD]" />
                              <span>Sumber Observasi & Provenance Kontak:</span>
                            </span>
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                              {cnt.verificationStatus.toUpperCase()} • Confidence {cnt.confidence}%
                            </span>
                          </div>
                          <p className="text-stone-700 font-medium">
                            <span className="text-stone-400">Dasar Identifikasi: </span>
                            {cnt.evidenceProvenance}
                          </p>
                          <blockquote className="border-l-3 border-[#009BAD] pl-3 italic text-stone-700 text-xs leading-relaxed bg-white/80 py-2 rounded-r">
                            "{cnt.rawQuote || `Nama dan peran ${cnt.personName || cnt.role} teridentifikasi melalui observasi resmi ${cnt.evidenceProvenance} dengan tingkat keyakinan data ${cnt.confidence}%.`}"
                          </blockquote>
                          <div className="flex items-center justify-between text-[10px] text-stone-400 pt-1 border-t border-teal-100 flex-wrap gap-2">
                            <span>Kanal Utama: <strong className="text-stone-700 uppercase">{cnt.primaryChannel}</strong></span>
                            <span>Izin Kontak: <strong className="text-stone-700">{cnt.consentStatus === 'opt_in_verified' ? 'Opt-In Terverifikasi' : 'Legitimate Interest'}</strong></span>
                            <span>Dicek: {cnt.lastCheckedAt}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Company Facilities, Gaps & Decision (4 cols) */}
        <div className="xl:col-span-4 flex flex-col gap-6">
          {/* Company Facility Specs */}
          <div className="p-5 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col gap-4">
            <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider border-b border-stone-100 pb-2">
              Fasilitas & Karakteristik Pabrik
            </h3>

            <div className="flex flex-col gap-2.5 text-xs">
              <div className="flex justify-between py-1 border-b border-stone-50">
                <span className="text-stone-400">Tipe Fasilitas:</span>
                <span className="font-semibold text-stone-800">{company.facilityType}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-stone-50">
                <span className="text-stone-400">Tenaga Kerja:</span>
                <span className="font-semibold text-stone-800">
                  {company.employeeCount ? `${company.employeeCount} Karyawan` : 'Belum Terdata (Data Gap)'}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-stone-50">
                <span className="text-stone-400">Skala Perusahaan:</span>
                <span className="font-semibold text-stone-800">{company.sizeLabel}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-stone-400">Kawasan:</span>
                <span className="font-semibold text-stone-800 text-right">{company.location}</span>
              </div>
            </div>
          </div>

          {/* Data Gaps & Research To-Do */}
          <div className="p-5 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col gap-3">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-700">
              <AlertCircle className="w-4 h-4 text-amber-600" />
              <span>Data Gaps & To-Do Verifikasi</span>
            </div>
            {company.dataGaps.length === 0 ? (
              <p className="text-xs text-stone-400">Seluruh data pokok telah terkonfirmasi.</p>
            ) : (
              <ul className="list-disc list-inside text-xs text-stone-600 space-y-1">
                {company.dataGaps.map((gap, i) => (
                  <li key={i}>{gap}</li>
                ))}
              </ul>
            )}
          </div>

          {/* Decision Panel */}
          <div className="p-5 rounded-2xl bg-stone-900 text-white shadow-md flex flex-col gap-3">
            <h3 className="text-xs font-bold text-stone-200 uppercase tracking-wider">
              Langkah Selanjutnya
            </h3>
            <p className="text-xs text-stone-400 leading-relaxed">
              {isShortlisted
                ? 'Pabrik ini telah masuk shortlist. Pilih kontak decision maker pada tabel untuk menyiapkan pesan outreach di Outreach Studio.'
                : 'Setujui pabrik ini ke dalam shortlist terlebih dahulu untuk membuka akses penyiapan pesan outreach ke kontak.'}
            </p>
            {isShortlisted && onNavigateToOutreach && companyContacts.length > 0 ? (
              <button
                type="button"
                onClick={() => onNavigateToOutreach(companyContacts[0].id)}
                className="w-full py-2.5 rounded-full bg-[#009BAD] text-white hover:bg-[#008797] text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer mt-1"
              >
                <span>Mulai Outreach ({companyContacts[0].personName || companyContacts[0].role})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : !isShortlisted ? (
              <button
                type="button"
                onClick={() => handleShortlistDecision('approved')}
                className="w-full py-2.5 rounded-full bg-emerald-600 text-white hover:bg-emerald-700 text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer mt-1"
              >
                <span>Approve Shortlist</span>
                <CheckCircle2 className="w-3.5 h-3.5" />
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {/* Floating Toast */}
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

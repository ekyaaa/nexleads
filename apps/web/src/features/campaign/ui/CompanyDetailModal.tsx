import React, { useState } from 'react'
import {
  Building2,
  Check,
  ExternalLink,
  FileText,
  Mail,
  MapPin,
  Phone,
  ShieldAlert,
  Users,
} from 'lucide-react'
import { useNexLeadsStore } from '@/features/store'
import type { ShortlistStatus } from '@/features/store/demo-store.types'
import { ActionButton, ModalDialog } from '@/shared/ui'

export interface CompanyDetailModalProps {
  isOpen: boolean
  onClose: () => void
  companyId: string | null
  onProceedToOutreach?: (companyId: string) => void
}

type DetailTab = 'overview' | 'evidence' | 'contacts'

const SHORTLIST_OPTIONS: {
  status: ShortlistStatus
  label: string
  activeClass: string
}[] = [
  {
    status: 'approved',
    label: 'Shortlisted',
    activeClass: 'bg-emerald-700 text-white border-emerald-700',
  },
  {
    status: 'unreviewed',
    label: 'Belum Direview',
    activeClass: 'bg-stone-800 text-white border-stone-800',
  },
  {
    status: 'excluded',
    label: 'Excluded',
    activeClass: 'bg-rose-700 text-white border-rose-700',
  },
]

const NEED_CATEGORY_LABELS: Record<string, { label: string; badgeClass: string }> = {
  observed_fact: {
    label: 'Fakta Teramati',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  inference: {
    label: 'Inferensi',
    badgeClass: 'bg-teal-50 text-[#00636F] border-teal-200',
  },
  hypothesis: {
    label: 'Hipotesis',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  unknown: {
    label: 'Perlu Validasi',
    badgeClass: 'bg-stone-100 text-stone-700 border-stone-200',
  },
}

export const CompanyDetailModal: React.FC<CompanyDetailModalProps> = ({
  isOpen,
  onClose,
  companyId,
  onProceedToOutreach,
}) => {
  const { state, updateCompanyShortlist, selectCompany } = useNexLeadsStore()
  const [activeTab, setActiveTab] = useState<DetailTab>('overview')

  const handleClose = () => {
    setActiveTab('overview')
    onClose()
  }

  const company = companyId
    ? state.companies.find((c) => c.id === companyId) ?? null
    : null

  const companyContacts = company
    ? state.contacts.filter((c) => c.companyId === company.id)
    : []

  if (!company) {
    return (
      <ModalDialog
        isOpen={isOpen}
        onClose={handleClose}
        title="Detail Perusahaan"
        description="Data perusahaan tidak ditemukan."
        size="md"
        footer={
          <ActionButton variant="secondary" onClick={handleClose}>
            Tutup
          </ActionButton>
        }
      >
        <p className="text-sm text-stone-600">
          Silakan pilih perusahaan lain dari daftar prospek di Lead Explorer.
        </p>
      </ModalDialog>
    )
  }

  const handleStatusChange = (status: ShortlistStatus) => {
    updateCompanyShortlist(company.id, status)
  }

  const handleGoToOutreach = () => {
    selectCompany(company.id)
    handleClose()
    onProceedToOutreach?.(company.id)
  }

  return (
    <ModalDialog
      isOpen={isOpen}
      onClose={handleClose}
      title={company.name}
      description={`${company.subIndustry} (${company.location}) | Domain: ${company.normalizedDomain}`}
      size="lg"
      footer={
        <div className="w-full flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 flex-wrap">
            {SHORTLIST_OPTIONS.map((opt) => {
              const isSelected = company.shortlistStatus === opt.status
              return (
                <button
                  key={opt.status}
                  type="button"
                  onClick={() => handleStatusChange(opt.status)}
                  aria-pressed={isSelected}
                  className={`min-h-[40px] px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#009BAD] ${
                    isSelected
                      ? opt.activeClass
                      : 'bg-white text-stone-700 border-stone-300 hover:bg-stone-100'
                  }`}
                >
                  {isSelected && <Check className="w-3.5 h-3.5 inline mr-1" aria-hidden="true" />}
                  {opt.label}
                </button>
              )
            })}
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <ActionButton variant="secondary" onClick={handleClose} className="min-h-[40px]">
              Tutup
            </ActionButton>
            {onProceedToOutreach && (
              <ActionButton
                variant="brand"
                onClick={handleGoToOutreach}
                className="min-h-[40px]"
              >
                Lanjut ke Outreach Studio
              </ActionButton>
            )}
          </div>
        </div>
      }
    >
      <div className="flex flex-col gap-5">
        {/* 4 Semantic Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200/80">
            <p className="text-[11px] font-semibold text-stone-600 uppercase tracking-wide">
              ICP Fit Score
            </p>
            <p className="text-xl font-extrabold text-stone-900 mt-1">
              {company.fitScore}
              <span className="text-xs font-semibold text-stone-500"> / 100</span>
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200/80">
            <p className="text-[11px] font-semibold text-stone-600 uppercase tracking-wide">
              Data Confidence
            </p>
            <p className="text-xl font-extrabold text-[#007B8A] mt-1">
              {company.dataConfidence}%
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200/80">
            <p className="text-[11px] font-semibold text-stone-600 uppercase tracking-wide">
              Kesiapan Kontak
            </p>
            <p className="text-sm font-bold text-stone-900 mt-2">
              {companyContacts.length} PIC ({company.contactReadiness})
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200/80">
            <p className="text-[11px] font-semibold text-stone-600 uppercase tracking-wide">
              Kanal Utama
            </p>
            <p className="text-sm font-bold text-emerald-700 mt-2">
              {company.channelEligibility === 'wa_eligible'
                ? 'WhatsApp Siap'
                : company.channelEligibility === 'email_eligible'
                ? 'Email Siap'
                : 'Perlu Review'}
            </p>
          </div>
        </div>

        {/* Section Tabs */}
        <div
          role="tablist"
          aria-label="Detail informasi perusahaan"
          className="flex items-center gap-1.5 border-b border-stone-200 pb-2 overflow-x-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'overview'}
            onClick={() => setActiveTab('overview')}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#009BAD] whitespace-nowrap ${
              activeTab === 'overview'
                ? 'bg-stone-900 text-white'
                : 'text-stone-700 hover:bg-stone-100'
            }`}
          >
            Ringkasan & Skor ICP
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'evidence'}
            onClick={() => setActiveTab('evidence')}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#009BAD] whitespace-nowrap ${
              activeTab === 'evidence'
                ? 'bg-stone-900 text-white'
                : 'text-stone-700 hover:bg-stone-100'
            }`}
          >
            Bukti & Hipotesis ({company.evidenceList.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'contacts'}
            onClick={() => setActiveTab('contacts')}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#009BAD] whitespace-nowrap ${
              activeTab === 'contacts'
                ? 'bg-stone-900 text-white'
                : 'text-stone-700 hover:bg-stone-100'
            }`}
          >
            Daftar Kontak ({companyContacts.length})
          </button>
        </div>

        {/* Tab 1: Overview & Scoring Breakdown */}
        {activeTab === 'overview' && (
          <div className="flex flex-col gap-4">
            <div className="p-4 rounded-xl bg-stone-50 border border-stone-200/80 flex flex-col gap-2">
              <div className="flex flex-wrap items-center gap-3 text-xs text-stone-700">
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <Building2 className="w-3.5 h-3.5 text-stone-600" aria-hidden="true" />
                  {company.facilityType}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-stone-600" aria-hidden="true" />
                  {company.location}
                </span>
                <span>Skala: {company.sizeLabel}</span>
              </div>
              <p className="text-xs sm:text-sm text-stone-800 leading-relaxed">
                {company.overviewText}
              </p>
            </div>

            <div className="border border-stone-200 rounded-xl divide-y divide-stone-100 overflow-hidden">
              {company.scoringBreakdown.map((item) => (
                <div
                  key={item.dimension}
                  className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-white"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold text-stone-900">
                        {item.label}
                      </span>
                      <span className="text-[11px] font-medium text-stone-600">
                        Bobot {item.weightPercent}%
                      </span>
                      {item.isUnknown && (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                          Data Gap
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-stone-600 mt-1">{item.reason}</p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs font-bold text-stone-900 tabular-nums">
                      {item.score}/100
                    </span>
                    <div className="w-20 h-2 bg-stone-100 rounded-full overflow-hidden">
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
        )}

        {/* Tab 2: Evidence & Potential Needs */}
        {activeTab === 'evidence' && (
          <div className="flex flex-col gap-4">
            <div>
              <h3 className="text-xs font-bold text-stone-800 uppercase tracking-wide mb-2 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-[#007B8A]" aria-hidden="true" />
                <span>Bukti & Sumber Observasi</span>
              </h3>
              {company.evidenceList.length === 0 ? (
                <p className="text-xs text-stone-600 p-4 rounded-xl bg-stone-50 border border-stone-200">
                  Belum ada bukti sumber yang tercatat untuk perusahaan ini.
                </p>
              ) : (
                <div className="flex flex-col gap-2.5">
                  {company.evidenceList.map((ev) => (
                    <div
                      key={ev.id}
                      className="p-3.5 rounded-xl bg-stone-50 border border-stone-200/80 flex flex-col gap-1.5"
                    >
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="text-xs font-bold text-stone-900">
                          {ev.field}: {ev.value}
                        </span>
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-white border border-stone-200 text-stone-700">
                          {ev.verificationStatus === 'verified' ? 'Terverifikasi' : ev.verificationStatus} ({ev.confidence}%)
                        </span>
                      </div>
                      {ev.rawQuote && (
                        <p className="text-xs text-stone-700 italic">
                          "{ev.rawQuote}"
                        </p>
                      )}
                      <div className="flex items-center justify-between gap-2 text-[11px] text-stone-600">
                        <span>Sumber: {ev.sourceName}</span>
                        {ev.sourceUrl && (
                          <a
                            href={ev.sourceUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-[#00636F] font-semibold hover:underline"
                          >
                            <span>Buka sumber</span>
                            <ExternalLink className="w-3 h-3" aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {company.potentialNeeds.length > 0 && (
              <div>
                <h3 className="text-xs font-bold text-stone-800 uppercase tracking-wide mb-2">
                  Analisis Kebutuhan (Fakta vs Hipotesis)
                </h3>
                <div className="flex flex-col gap-2">
                  {company.potentialNeeds.map((need) => {
                    const meta = NEED_CATEGORY_LABELS[need.category] || NEED_CATEGORY_LABELS.unknown
                    return (
                      <div
                        key={need.id}
                        className="p-3 rounded-xl bg-white border border-stone-200 flex flex-col gap-1"
                      >
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <span className="text-xs font-bold text-stone-900">
                            {need.need}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${meta.badgeClass}`}
                          >
                            {meta.label}
                          </span>
                        </div>
                        <p className="text-xs text-stone-600">{need.rationale}</p>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {company.dataGaps.length > 0 && (
              <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 flex items-start gap-2.5">
                <ShieldAlert className="w-4 h-4 text-amber-800 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="text-xs font-bold text-amber-900">
                    Celah Data yang Perlu Diperhatikan
                  </p>
                  <ul className="list-disc pl-4 mt-1 text-xs text-amber-900 space-y-0.5">
                    {company.dataGaps.map((gap, index) => (
                      <li key={index}>{gap}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Contacts */}
        {activeTab === 'contacts' && (
          <div className="flex flex-col gap-2.5">
            {companyContacts.length === 0 ? (
              <div className="p-5 rounded-xl bg-stone-50 border border-stone-200 text-center">
                <Users className="w-5 h-5 text-stone-500 mx-auto mb-1.5" aria-hidden="true" />
                <p className="text-xs font-semibold text-stone-800">
                  Kontak personal belum ditemukan untuk perusahaan ini.
                </p>
                <p className="text-xs text-stone-600 mt-1">
                  Sesuai aturan validasi, sistem tidak mengarang nama atau alamat kontak.
                </p>
              </div>
            ) : (
              companyContacts.map((cnt) => (
                <div
                  key={cnt.id}
                  className="p-4 rounded-xl bg-stone-50 border border-stone-200/80 flex flex-col gap-2"
                >
                  <div className="flex items-start justify-between gap-2 flex-wrap">
                    <div>
                      <p className="text-sm font-bold text-stone-900">
                        {cnt.personName || cnt.role}
                      </p>
                      <p className="text-xs text-stone-600">
                        {cnt.role} ({cnt.identityStatus === 'identified' ? 'Nama Teridentifikasi' : 'Jabatan Umum'})
                      </p>
                    </div>
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                        cnt.channelEligibility === 'eligible'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : cnt.channelEligibility === 'suppressed'
                          ? 'bg-rose-50 text-rose-800 border-rose-200'
                          : 'bg-amber-50 text-amber-800 border-amber-200'
                      }`}
                    >
                      {cnt.channelEligibility === 'eligible'
                        ? 'Siap Outreach'
                        : cnt.channelEligibility === 'suppressed'
                        ? 'Opt-Out / Diblokir'
                        : 'Perlu Review'}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-stone-700">
                    {cnt.email && (
                      <span className="inline-flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5 text-[#007B8A]" aria-hidden="true" />
                        <span>{cnt.email}</span>
                      </span>
                    )}
                    {cnt.phone && (
                      <span className="inline-flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                        <span>{cnt.phone}</span>
                      </span>
                    )}
                  </div>

                  <p className="text-[11px] text-stone-600">
                    Sumber: {cnt.evidenceProvenance} (Keyakinan {cnt.confidence}%)
                  </p>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </ModalDialog>
  )
}

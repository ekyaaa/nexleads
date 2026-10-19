import React, { useState, useMemo } from 'react'
import {
  Users,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  Send,
  Building2,
  Lock,
  Sparkles,
} from 'lucide-react'
import { useNexLeadsStore } from '@/features/store'
import { usePageHeader } from '@/shared/ui'
import type { ContactItem } from '@/features/store/demo-store.types'
import { DiscoveryExecutionModal } from '@/features/discovery'

export interface ContactFinderViewProps {
  initialCompanyId?: string
  onNavigateToOutreach: (contactId: string) => void
}

export const ContactFinderView: React.FC<ContactFinderViewProps> = ({
  initialCompanyId,
  onNavigateToOutreach,
}) => {
  const { state, selectContact } = useNexLeadsStore()

  // Filter companies: prioritize shortlisted companies
  const shortlistedCompanies = useMemo(
    () => state.companies.filter((c) => c.shortlistStatus === 'approved'),
    [state.companies]
  )

  const [companyFilter, setCompanyFilter] = useState<string>(() => {
    if (initialCompanyId) return initialCompanyId
    if (shortlistedCompanies.length > 0) return shortlistedCompanies[0].id
    return 'all'
  })

  const [roleFilter, setRoleFilter] = useState<string>('all')
  const [selectedContactId, setSelectedContactId] = useState<string>(
    state.selectedContactId || 'cnt-01'
  )
  const [isEnrichModalOpen, setIsEnrichModalOpen] = useState(false)

  // Filter contacts
  const filteredContacts = useMemo(() => {
    return state.contacts.filter((c) => {
      if (companyFilter !== 'all' && c.companyId !== companyFilter) return false
      if (roleFilter !== 'all' && !c.role.toLowerCase().includes(roleFilter.toLowerCase())) return false
      return true
    })
  }, [state.contacts, companyFilter, roleFilter])

  const selectedContact =
    state.contacts.find((c) => c.id === selectedContactId) || filteredContacts[0] || state.contacts[0]

  const contactCompany = state.companies.find((c) => c.id === selectedContact?.companyId)

  const handleSelect = (contact: ContactItem) => {
    setSelectedContactId(contact.id)
    selectContact(contact.id)
  }

  const isEligibleForOutreach =
    selectedContact &&
    selectedContact.channelEligibility === 'eligible' &&
    contactCompany?.shortlistStatus === 'approved'

  usePageHeader({
    category: 'Phase 3 • Decision Maker & Role Targeting',
    title: 'Contact Finder — Decision Makers',
    subtitle:
      'Identifikasi peran kunci (Plant Manager, Procurement, Engineering) pada perusahaan yang telah di-shortlist. Verifikasi kepatuhan channel sebelum menyiapkan pesan.',
    actions: (
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={() => setIsEnrichModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-teal-50 hover:bg-teal-100 text-[#00636F] border border-teal-200 text-xs font-bold transition-all shadow-2xs cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-[#009BAD]" />
          <span>Enrich Decision Makers</span>
        </button>

        {selectedContact && (
          <button
            type="button"
            disabled={!isEligibleForOutreach}
            onClick={() => onNavigateToOutreach(selectedContact.id)}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold transition-all shadow-xs cursor-pointer ${
              isEligibleForOutreach
                ? 'bg-[#009BAD] text-white hover:bg-[#008797]'
                : 'bg-stone-200 text-stone-400 cursor-not-allowed'
            }`}
          >
            <Send className="w-4 h-4" />
            <span>Prepare Outreach ({selectedContact.personName || selectedContact.role})</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    ),
  })

  return (
    <div className="w-full flex flex-col gap-6 max-w-[1600px] mx-auto pb-8">
      {/* 2. Critical Gating Distinction Notice */}
      <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/80 flex items-start gap-3 text-xs text-amber-900">
        <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold">Prinsip Perlindungan & Kepatuhan Kanal:</span>{' '}
          Kontak ditemukan <span className="font-semibold">≠</span> Kontak terverifikasi{' '}
          <span className="font-semibold">≠</span> Kanal teknis tersedia{' '}
          <span className="font-semibold">≠</span> Izin/opt-in terkonfirmasi{' '}
          <span className="font-semibold">≠</span> Pesan boleh dikirim. Outreach hanya dapat disimulasikan untuk kontak berstatus{' '}
          <span className="font-bold underline">WA Eligible</span> pada shortlist yang disetujui.
        </div>
      </div>

      {/* 3. Main 2-Column Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Column: Contact List & Filters (8 cols) */}
        <div className="xl:col-span-8 flex flex-col gap-4">
          {/* Company & Role Filter Toolbar */}
          <div className="p-4 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <Building2 className="w-4 h-4 text-stone-400" />
              <select
                value={companyFilter}
                onChange={(e) => setCompanyFilter(e.target.value)}
                className="h-9 px-3 rounded-full bg-stone-50 border border-stone-200 text-xs font-semibold text-stone-800 focus:outline-none cursor-pointer max-w-[280px]"
              >
                <option value="all">Semua Shortlist Pabrik</option>
                {shortlistedCompanies.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
              {['all', 'Plant Manager', 'Procurement', 'Director', 'Maintenance'].map((rf) => (
                <button
                  key={rf}
                  type="button"
                  onClick={() => setRoleFilter(rf)}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap ${
                    roleFilter === rf
                      ? 'bg-stone-900 text-white'
                      : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                  }`}
                >
                  {rf === 'all' ? 'Semua Peran' : rf}
                </button>
              ))}
            </div>
          </div>

          {/* Contact Cards Table */}
          <div className="p-5 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col gap-3">
            <div className="flex items-center justify-between text-xs font-bold text-stone-400 uppercase tracking-wider px-2">
              <span>Decision Maker & Peran</span>
              <span>Kanal & Status Kelayakan</span>
            </div>

            <div className="divide-y divide-stone-100">
              {filteredContacts.map((contact) => {
                const isSelected = contact.id === selectedContact?.id
                const comp = state.companies.find((c) => c.id === contact.companyId)
                const isRoleOnly = contact.identityStatus === 'role_only'

                return (
                  <div
                    key={contact.id}
                    onClick={() => handleSelect(contact)}
                    className={`p-3.5 rounded-xl transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer ${
                      isSelected
                        ? 'bg-teal-50/40 border border-[#009BAD]/30 shadow-2xs'
                        : 'hover:bg-stone-50 border border-transparent'
                    }`}
                  >
                    {/* Left: Avatar & Identity Details */}
                    <div className="flex items-center gap-3">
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
                          contact.personName
                            ?.split(' ')
                            .map((n) => n[0])
                            .slice(0, 2)
                            .join('')
                        )}
                      </div>

                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-xs sm:text-sm font-bold text-stone-900">
                            {isRoleOnly ? (
                              <span className="italic text-stone-500 font-semibold">
                                {contact.role} (Role-only lead)
                              </span>
                            ) : (
                              contact.personName
                            )}
                          </h3>

                          {contact.identityStatus === 'identified' ? (
                            <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                              Identified
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-stone-100 text-stone-600 border border-stone-200">
                              Role Only
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-stone-500">
                          {contact.role} • <span className="font-semibold text-stone-700">{comp?.name}</span>
                        </p>
                      </div>
                    </div>

                    {/* Right: Channel Status Chips */}
                    <div className="flex items-center gap-2.5 sm:justify-end">
                      <div className="text-right hidden md:block">
                        <span className="text-xs font-mono text-stone-700 block">
                          {contact.phone || contact.email || 'Kontak belum tersedia'}
                        </span>
                        <span className="text-[10px] text-stone-400 block">
                          Confidence {contact.confidence}%
                        </span>
                      </div>

                      {contact.channelEligibility === 'eligible' ? (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>WA Eligible</span>
                        </span>
                      ) : contact.channelEligibility === 'suppressed' ? (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          <span>Suppressed</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
                          <span>Manual Review</span>
                        </span>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Contact Details & Eligibility Drawer (4 cols) */}
        <div className="xl:col-span-4 flex flex-col gap-5 sticky top-4">
          {selectedContact ? (
            <div className="p-6 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col gap-5">
              <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                <h3 className="text-sm font-bold text-stone-900">Contact Dossier</h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-stone-100 text-stone-600">
                  ID: {selectedContact.id}
                </span>
              </div>

              {/* Profile summary */}
              <div className="flex flex-col gap-2">
                <span className="text-base font-bold text-stone-900">
                  {selectedContact.personName || `${selectedContact.role} (Role Lead)`}
                </span>
                <span className="text-xs text-stone-600 font-medium">
                  {selectedContact.role} di {contactCompany?.name}
                </span>
                <span className="text-xs text-stone-400">
                  Kawasan: {contactCompany?.location}
                </span>
              </div>

              {/* Channel & Consent Details */}
              <div className="p-4 rounded-xl bg-stone-50 border border-stone-200/80 flex flex-col gap-2.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-stone-400">Nomor WhatsApp:</span>
                  <span className="font-mono font-bold text-stone-800">
                    {selectedContact.phone || 'Belum tersedia'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-400">Alamat Email:</span>
                  <span className="font-mono text-stone-700">
                    {selectedContact.email || 'Belum tersedia'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-400">Status Izin / Consent:</span>
                  <span className="font-semibold text-emerald-700">
                    {selectedContact.consentStatus === 'opt_in_verified'
                      ? 'Verified Opt-In ✓'
                      : 'Legitimate B2B Interest'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-400">Terakhir Dicek:</span>
                  <span className="text-stone-600">{selectedContact.lastCheckedAt}</span>
                </div>
              </div>

              {/* Evidence Provenance */}
              <div className="flex flex-col gap-1 text-xs">
                <span className="text-stone-400 font-semibold">Bukti Sumber (Provenance):</span>
                <p className="text-stone-700 bg-stone-50 p-3 rounded-xl border border-stone-100 leading-relaxed">
                  {selectedContact.evidenceProvenance}
                </p>
              </div>

              {/* Suppression Warning if Suppressed */}
              {selectedContact.channelEligibility === 'suppressed' && (
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold">Kontak Ter-Suppressed:</span>{' '}
                    {selectedContact.suppressionReason || 'Penerima meminta opt-out.'} Tidak dapat dikirimi pesan apapun.
                  </div>
                </div>
              )}

              {/* Action Button */}
              <button
                type="button"
                disabled={!isEligibleForOutreach}
                onClick={() => onNavigateToOutreach(selectedContact.id)}
                className={`w-full py-3 rounded-full text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer ${
                  isEligibleForOutreach
                    ? 'bg-[#009BAD] text-white hover:bg-[#008797]'
                    : 'bg-stone-200 text-stone-400 cursor-not-allowed'
                }`}
              >
                {isEligibleForOutreach ? (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Buka di Outreach Studio</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    <span>Outreach Terkunci (Not Eligible)</span>
                  </>
                )}
              </button>
            </div>
          ) : (
            <div className="p-6 rounded-2xl bg-white border border-stone-200/80 text-center text-xs text-stone-400">
              Pilih kontak untuk melihat rincian dossier.
            </div>
          )}
        </div>
      </div>

      {/* Decision Maker & Contact Enrichment Live Execution Modal */}
      <DiscoveryExecutionModal
        isOpen={isEnrichModalOpen}
        onClose={() => setIsEnrichModalOpen(false)}
        mode="contacts"
        campaignName={state.campaign.name}
      />
    </div>
  )
}

import React, { useState, useMemo } from 'react'
import {
  Search,
  Building2,
  CheckCircle2,
  Sparkles,
  ChevronDown,
  ChevronUp,
  XCircle,
  ArrowUpDown,
  Users,
} from 'lucide-react'
import { useNexLeadsStore } from '@/features/store'
import { usePageHeader } from '@/shared/ui'
import { DiscoveryExecutionModal } from './DiscoveryExecutionModal'
import { CampaignWorkerMonitoring } from './CampaignWorkerMonitoring'

export interface LeadExplorerViewProps {
  onSelectCompany: (companyId: string) => void
  onNavigateToContacts?: () => void
  onNavigateToWorker?: (campaignId: string) => void
}

export const LeadExplorerView: React.FC<LeadExplorerViewProps> = ({
  onSelectCompany,
  onNavigateToWorker,
}) => {
  const {
    state,
    runDemoDiscovery,
    toggleCampaignRunning,
    switchActiveCampaign,
  } = useNexLeadsStore()

  const [searchQuery, setSearchQuery] = useState('')
  const [selectedLocation, setSelectedLocation] = useState<string>('all')
  const [activeTab, setActiveTab] = useState<'all' | 'qualified' | 'shortlisted' | 'review' | 'excluded'>('all')
  const [sortBy, setSortBy] = useState<'fit' | 'confidence' | 'name'>('fit')
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc')
  const [isDiscovering, setIsDiscovering] = useState(false)
  const [isExecutionModalOpen, setIsExecutionModalOpen] = useState(false)
  const [showDiagnostics, setShowDiagnostics] = useState(false)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  const handleRunDiscovery = () => {
    setIsExecutionModalOpen(true)
  }

  const handleDiscoveryComplete = async () => {
    setIsDiscovering(true)
    await runDemoDiscovery()
    setIsDiscovering(false)
    setToastMessage('✓ Discovery simulasi berhasil memperbarui 6 kandidat pabrik')
    setTimeout(() => setToastMessage(null), 3000)
  }

  // Filtered & Sorted Companies
  const filteredCompanies = useMemo(() => {
    return state.companies
      .filter((c) => {
        // Tab filtering
        if (activeTab === 'qualified' && (c.fitScore < 70 || c.resolutionStatus === 'excluded')) return false
        if (activeTab === 'shortlisted' && c.shortlistStatus !== 'approved') return false
        if (activeTab === 'review' && c.shortlistStatus !== 'unreviewed') return false
        if (activeTab === 'excluded' && c.resolutionStatus !== 'excluded' && c.shortlistStatus !== 'excluded') return false

        // Location filter
        if (selectedLocation !== 'all' && !c.location.toLowerCase().includes(selectedLocation.toLowerCase())) {
          return false
        }

        // Search text
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase()
          return (
            c.name.toLowerCase().includes(q) ||
            c.industry.toLowerCase().includes(q) ||
            c.subIndustry.toLowerCase().includes(q)
          )
        }

        return true
      })
      .sort((a, b) => {
        let valA: string | number = a.fitScore
        let valB: string | number = b.fitScore

        if (sortBy === 'confidence') {
          valA = a.dataConfidence
          valB = b.dataConfidence
        } else if (sortBy === 'name') {
          valA = a.name
          valB = b.name
        }

        if (sortOrder === 'asc') {
          return valA > valB ? 1 : -1
        }
        return valA < valB ? 1 : -1
      })
  }, [state.companies, activeTab, selectedLocation, searchQuery, sortBy, sortOrder])

  // Counts for summary metrics
  const verifiedCount = state.companies.filter(
    (c) => c.classification === 'official_company' && c.resolutionStatus === 'verified'
  ).length
  const qualifiedCount = state.companies.filter(
    (c) => c.fitScore >= 70 && c.resolutionStatus !== 'excluded'
  ).length
  const shortlistedCount = state.companies.filter(
    (c) => c.shortlistStatus === 'approved'
  ).length
  const unresolvedCount = state.companies.filter(
    (c) => c.resolutionStatus === 'near_match' || c.resolutionStatus === 'unresolved'
  ).length

  usePageHeader({
    category: 'Phase 2 • Company Discovery & Shortlisting',
    title: 'Lead Explorer — Target Manufaktur',
    subtitle:
      'Tinjau hasil penemuan entitas pabrik terverifikasi di kawasan Cikarang, Bekasi & Karawang. Nilai kesesuaian ICP dan tentukan shortlist.',
    actions: (
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={handleRunDiscovery}
          disabled={isDiscovering}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-teal-50 hover:bg-teal-100 text-[#00636F] border border-teal-200 text-xs font-bold transition-all shadow-2xs cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-[#009BAD]" />
          <span>{isDiscovering ? 'Menjalankan Simulasi...' : 'Run Demo Discovery'}</span>
        </button>
      </div>
    ),
  })

  return (
    <div className="w-full flex flex-col gap-5 sm:gap-6 max-w-[1600px] mx-auto pb-8">
      {/* 2. Top Summary Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 sm:gap-4">
        <div className="p-4 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col justify-between">
          <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">
            Total Kandidat
          </span>
          <div className="flex items-baseline gap-1.5 mt-1">
            <span className="text-2xl font-bold text-stone-900">{state.companies.length}</span>
            <span className="text-[11px] text-stone-400">Pabrik & Direktori</span>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col justify-between">
          <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">
            Official Terverifikasi
          </span>
          <div className="flex items-baseline gap-1.5 mt-1">
            <span className="text-2xl font-bold text-emerald-600">{verifiedCount}</span>
            <span className="text-[11px] text-stone-400">Badan usaha resmi</span>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col justify-between">
          <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">
            ICP Qualified (≥70)
          </span>
          <div className="flex items-baseline gap-1.5 mt-1">
            <span className="text-2xl font-bold text-[#009BAD]">{qualifiedCount}</span>
            <span className="text-[11px] text-stone-400">Skor tinggi</span>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col justify-between">
          <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">
            Shortlist Approved
          </span>
          <div className="flex items-baseline gap-1.5 mt-1">
            <span className="text-2xl font-bold text-stone-900">{shortlistedCount}</span>
            <span className="text-[11px] text-stone-400">Siap kontak</span>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col justify-between col-span-2 sm:col-span-1">
          <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">
            Needs Review
          </span>
          <div className="flex items-baseline gap-1.5 mt-1">
            <span className="text-2xl font-bold text-amber-600">{unresolvedCount}</span>
            <span className="text-[11px] text-stone-400">Near match / data gap</span>
          </div>
        </div>
      </div>

      {/* 2b. Autonomous Campaign Discovery Workers Container */}
      <CampaignWorkerMonitoring
        campaigns={state.campaigns}
        activeCampaignId={state.campaign.id}
        onSwitchCampaign={switchActiveCampaign}
        onToggleRunning={(campId, shouldRun) => toggleCampaignRunning(campId, shouldRun)}
        onOpenExecutionModal={() => setIsExecutionModalOpen(true)}
        currentCompaniesCount={state.companies.length}
        onOpenWorkerDetail={onNavigateToWorker}
      />

      {/* 3. Filter & Search Controls */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col gap-4">
        {/* Tabs for Saved Views */}
        <div className="flex items-center justify-between flex-wrap gap-3 border-b border-stone-100 pb-3">
          <div className="flex items-center gap-1.5 overflow-x-auto">
            <button
              type="button"
              onClick={() => setActiveTab('all')}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'all'
                  ? 'bg-stone-900 text-white shadow-2xs'
                  : 'text-stone-600 hover:bg-stone-100'
              }`}
            >
              All Candidates ({state.companies.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('qualified')}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'qualified'
                  ? 'bg-stone-900 text-white shadow-2xs'
                  : 'text-stone-600 hover:bg-stone-100'
              }`}
            >
              ICP Qualified ({qualifiedCount})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('shortlisted')}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${  
                activeTab === 'shortlisted'
                  ? 'bg-stone-900 text-white shadow-2xs'
                  : 'text-stone-600 hover:bg-stone-100'
              }`}
            >
              Shortlisted ({shortlistedCount})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('review')}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'review'
                  ? 'bg-stone-900 text-white shadow-2xs'
                  : 'text-stone-600 hover:bg-stone-100'
              }`}
            >
              Needs Review ({unresolvedCount})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('excluded')}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'excluded'
                  ? 'bg-stone-900 text-white shadow-2xs'
                  : 'text-stone-600 hover:bg-stone-100'
              }`}
            >
              Excluded
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowDiagnostics(!showDiagnostics)}
            className="inline-flex items-center gap-1.5 text-xs text-stone-500 hover:text-stone-800 font-semibold cursor-pointer"
          >
            <span>Diagnostics</span>
            {showDiagnostics ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* Collapsible Diagnostics Panel */}
        {showDiagnostics && (
          <div className="p-4 rounded-xl bg-stone-50 border border-stone-200/80 text-xs text-stone-700 flex flex-col gap-2">
            <div className="flex items-center justify-between font-bold text-stone-800">
              <span>Discovery Query Run Diagnostics (Simulated)</span>
              <span className="text-[11px] text-stone-400 font-normal">
                Last run: {new Date(state.diagnostics.lastRunAt).toLocaleTimeString()}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
              <div>
                <span className="text-stone-400">Inspected Candidates:</span>
                <p className="font-bold text-stone-900">{state.diagnostics.inspectedCandidates}</p>
              </div>
              <div>
                <span className="text-stone-400">Unique Domains:</span>
                <p className="font-bold text-stone-900">{state.diagnostics.uniqueDomains}</p>
              </div>
              <div>
                <span className="text-stone-400">Official Companies:</span>
                <p className="font-bold text-emerald-700">{state.diagnostics.verifiedCompanies}</p>
              </div>
              <div>
                <span className="text-stone-400">Query Precision:</span>
                <p className="font-bold text-[#009BAD]">{state.diagnostics.queryPrecisionPercent}%</p>
              </div>
            </div>
          </div>
        )}

        {/* Search, Region & Sort Bars */}
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama pabrik, sub-sektor (stamping, mold, cnc)..."
              className="w-full h-9 pl-10 pr-3 rounded-full bg-stone-50/80 border border-stone-200 text-xs text-stone-800 placeholder:text-stone-400 focus:outline-none focus:border-[#009BAD] focus:ring-2 focus:ring-[#009BAD]/15 transition-all"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <select
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
              className="h-9 px-3 rounded-full bg-stone-50 border border-stone-200 text-xs font-medium text-stone-700 focus:outline-none cursor-pointer"
            >
              <option value="all">Semua Kawasan</option>
              <option value="cikarang">Cikarang</option>
              <option value="karawang">Karawang</option>
              <option value="bekasi">Bekasi</option>
            </select>

            <button
              type="button"
              onClick={() => {
                if (sortBy === 'fit') {
                  setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')
                } else {
                  setSortBy('fit')
                  setSortOrder('desc')
                }
              }}
              className="h-9 px-3 rounded-full bg-stone-50 hover:bg-stone-100 border border-stone-200 text-xs font-semibold text-stone-700 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <ArrowUpDown className="w-3.5 h-3.5 text-stone-400" />
              <span>Skor Fit {sortBy === 'fit' ? (sortOrder === 'desc' ? '↓' : '↑') : ''}</span>
            </button>
          </div>
        </div>

        {/* 4. Dense B2B Candidate Table */}
        <div className="overflow-x-auto border border-stone-200/80 rounded-xl">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-stone-50/90 border-b border-stone-200/80 text-stone-500 font-bold text-[11px] uppercase tracking-wider">
                <th className="py-3 px-4">Perusahaan & Sub-Sektor</th>
                <th className="py-3 px-3">Campaign</th>
                <th className="py-3 px-3">Klasifikasi</th>
                <th className="py-3 px-3 text-center">ICP Fit</th>
                <th className="py-3 px-3 text-center">Data Confidence</th>
                <th className="py-3 px-3 text-center">Contact Ditemukan</th>
                <th className="py-3 px-4 text-right">Shortlist</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-stone-800">
              {filteredCompanies.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-stone-400">
                    Tidak ada kandidat pabrik yang memenuhi filter.
                  </td>
                </tr>
              ) : (
                filteredCompanies.map((comp) => {
                  const isApproved = comp.shortlistStatus === 'approved'
                  const isExcluded = comp.resolutionStatus === 'excluded' || comp.shortlistStatus === 'excluded'
                  const companyContacts = state.contacts.filter((c) => c.companyId === comp.id)
                  const contactCount = companyContacts.length

                  return (
                    <tr
                      key={comp.id}
                      onClick={() => onSelectCompany(comp.id)}
                      className="hover:bg-teal-50/20 transition-colors cursor-pointer group"
                    >
                      {/* Company Name & Sector */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-lg bg-stone-100 group-hover:bg-[#009BAD]/10 flex items-center justify-center shrink-0 transition-colors">
                            <Building2 className="w-3.5 h-3.5 text-stone-500 group-hover:text-[#009BAD]" />
                          </div>
                          <div>
                            <p className="font-bold text-stone-900 group-hover:text-[#009BAD] transition-colors leading-snug">
                              {comp.name}
                            </p>
                            <p className="text-[11px] text-stone-400 leading-none mt-0.5">
                              {comp.subIndustry}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Campaign Origin */}
                      <td className="py-3.5 px-3">
                        <div className="flex items-center">
                          <span
                            className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium bg-stone-50 hover:bg-stone-100 text-stone-700 border border-stone-200/80 max-w-[240px] transition-colors shadow-2xs group/camp cursor-default"
                            title={comp.campaignName || state.campaign.name}
                          >
                            <span className="truncate">{comp.campaignName || state.campaign.name}</span>
                          </span>
                        </div>
                      </td>

                      {/* Classification Badge */}
                      <td className="py-3.5 px-3">
                        {comp.classification === 'official_company' ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            Official Verified
                          </span>
                        ) : comp.classification === 'directory' ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-stone-100 text-stone-600 border border-stone-200">
                            Directory Source
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                            Near Match
                          </span>
                        )}
                      </td>

                      {/* ICP Fit Score */}
                      <td className="py-3.5 px-3 text-center">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-full text-xs font-bold ${
                            comp.fitScore >= 80
                              ? 'bg-emerald-100/80 text-emerald-800'
                              : comp.fitScore >= 65
                              ? 'bg-teal-100/80 text-[#00636F]'
                              : 'bg-stone-100 text-stone-500'
                          }`}
                        >
                          {comp.fitScore}/100
                        </span>
                      </td>

                      {/* Data Confidence */}
                      <td className="py-3.5 px-3 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <div className="w-12 h-1.5 bg-stone-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-[#009BAD] rounded-full"
                              style={{ width: `${comp.dataConfidence}%` }}
                            />
                          </div>
                          <span className="text-[11px] font-semibold text-stone-600">
                            {comp.dataConfidence}%
                          </span>
                        </div>
                      </td>

                      {/* Total Contact yang Ditemukan */}
                      <td className="py-3.5 px-3 text-center">
                        {contactCount > 0 ? (
                          <span
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-teal-50 text-[#00636F] border border-teal-200/80"
                            title={companyContacts
                              .map((c) => (c.personName ? `${c.personName} (${c.role})` : c.role))
                              .join(', ')}
                          >
                            <Users className="w-3.5 h-3.5 text-[#009BAD]" />
                            <span className="font-bold">{contactCount}</span>
                            <span className="text-[11px] text-[#00636F]/80">Kontak</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-stone-100 text-stone-400">
                            0 Kontak
                          </span>
                        )}
                      </td>

                      {/* Shortlist (Rightmost Column) - Pure Status Display */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end">
                          {isApproved ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                              <span>Shortlisted</span>
                            </span>
                          ) : isExcluded ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-stone-100 text-stone-500 border border-stone-200">
                              <XCircle className="w-3.5 h-3.5 text-stone-400" />
                              <span>Excluded</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-medium bg-stone-100 text-stone-500 border border-stone-200/80">
                              <span>Unreviewed</span>
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Live Pipeline Discovery Execution Monitor */}
      <DiscoveryExecutionModal
        isOpen={isExecutionModalOpen}
        onClose={() => setIsExecutionModalOpen(false)}
        onComplete={handleDiscoveryComplete}
        mode="discovery"
        campaignName={state.campaign.name}
      />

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

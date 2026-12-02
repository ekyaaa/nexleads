import React, { useState, useMemo } from 'react'
import {
  Search,
  Building2,
  Compass,
  ArrowUpDown,
  Users,
  Check,
  BarChart3,
  Minus,
  Plus,
} from 'lucide-react'
import { useNexLeadsStore } from '@/features/store'
import type { CompanyCandidate, ShortlistStatus } from '@/features/store/demo-store.types'
import {
  MIN_DISCOVERY_BATCH,
  stepDiscoveryBatchCount,
  validateDiscoveryBatchInput,
} from '../model/discovery.rules'
import { CompanyDetailModal } from './CompanyDetailModal'

export interface CampaignLeadExplorerStageProps {
  onProceedToOutreach?: (companyId: string) => void
}

export const CampaignLeadExplorerStage: React.FC<CampaignLeadExplorerStageProps> = ({
  onProceedToOutreach,
}) => {
  const { state, updateCompanyShortlist, discoverCompaniesForCampaign } = useNexLeadsStore()
  const [detailCompanyId, setDetailCompanyId] = useState<string | null>(null)

  const [searchQuery, setSearchQuery] = useState('')
  const [selectedLocation, setSelectedLocation] = useState<string>('all')
  const [activeTab, setActiveTab] = useState<'all' | 'qualified' | 'shortlisted' | 'review' | 'excluded'>('all')
  const [sortBy, setSortBy] = useState<'fit' | 'confidence' | 'name'>('fit')
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc')
  const [discoveryCountInput, setDiscoveryCountInput] = useState<string>('5')
  const [isDiscovering, setIsDiscovering] = useState(false)
  const [discoveryError, setDiscoveryError] = useState<string | null>(null)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  // Filtered & Sorted Companies for current active campaign (or fallback to all)
  const scopedCompanies = useMemo(() => {
    const directMatches = state.companies.filter(
      (c) =>
        c.campaignId === state.campaign.id ||
        c.campaignName === state.campaign.name
    )
    return directMatches.length > 0 ? directMatches : state.companies
  }, [state.companies, state.campaign.id, state.campaign.name])

  const filteredCompanies = useMemo(() => {
    return scopedCompanies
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
  }, [scopedCompanies, activeTab, selectedLocation, searchQuery, sortBy, sortOrder])

  // Counts for summary metrics
  const totalCount = scopedCompanies.length
  const verifiedCount = scopedCompanies.filter(
    (c) => c.classification === 'official_company' && c.resolutionStatus === 'verified'
  ).length
  const qualifiedCount = scopedCompanies.filter(
    (c) => c.fitScore >= 70 && c.resolutionStatus !== 'excluded'
  ).length
  const shortlistedCount = scopedCompanies.filter(
    (c) => c.shortlistStatus === 'approved'
  ).length
  const unresolvedCount = scopedCompanies.filter(
    (c) => c.resolutionStatus === 'near_match' || c.resolutionStatus === 'unresolved'
  ).length
  const excludedCount = scopedCompanies.filter(
    (c) => c.resolutionStatus === 'excluded' || c.shortlistStatus === 'excluded'
  ).length

  // Fit score tier distribution calculations for the top chart
  const highFitCount = scopedCompanies.filter((c) => c.fitScore >= 80).length
  const midFitCount = scopedCompanies.filter((c) => c.fitScore >= 65 && c.fitScore < 80).length
  const lowFitCount = scopedCompanies.filter((c) => c.fitScore < 65).length

  const highFitPercent = totalCount > 0 ? Math.round((highFitCount / totalCount) * 100) : 0
  const midFitPercent = totalCount > 0 ? Math.round((midFitCount / totalCount) * 100) : 0
  const lowFitPercent = totalCount > 0 ? Math.round((lowFitCount / totalCount) * 100) : 0

  const handleToggleShortlist = (comp: CompanyCandidate, e: React.MouseEvent) => {
    e.stopPropagation()
    const nextStatus: ShortlistStatus = comp.shortlistStatus === 'approved' ? 'unreviewed' : 'approved'
    updateCompanyShortlist(comp.id, nextStatus)
    setToastMessage(
      nextStatus === 'approved'
        ? `✓ ${comp.name} ditambahkan ke Shortlist Approved`
        : `✓ ${comp.name} dikembalikan ke Unreviewed`
    )
    setTimeout(() => setToastMessage(null), 2500)
  }

  const handleRunDiscovery = async (e: React.FormEvent) => {
    e.preventDefault()
    const validation = validateDiscoveryBatchInput(discoveryCountInput)
    if (!validation.valid) {
      setDiscoveryError(validation.error)
      return
    }

    setDiscoveryError(null)
    setIsDiscovering(true)
    try {
      const addedCount = await discoverCompaniesForCampaign(validation.count)
      setToastMessage(
        `✓ ${addedCount} perusahaan baru ditemukan untuk ${state.campaign.name}`
      )
      setTimeout(() => setToastMessage(null), 3000)
    } finally {
      setIsDiscovering(false)
    }
  }

  const handleStepDiscoveryCount = (delta: number) => {
    const next = stepDiscoveryBatchCount(discoveryCountInput, delta)
    setDiscoveryCountInput(String(next))
    if (discoveryError) setDiscoveryError(null)
  }

  return (
    <div className="w-full flex flex-col gap-6 animate-fade-in">
      {/* 1. BAGIAN PALING ATAS: Top Summary Metrics & Visual Chart */}
      <div className="flex flex-col gap-4">
        {/* Metric Cards Row */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 sm:gap-4">
          <div className="p-4 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col justify-between">
            <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">
              Total Kandidat
            </span>
            <div className="flex items-baseline gap-1.5 mt-1">
              <span className="text-2xl font-bold text-stone-900">{totalCount}</span>
              <span className="text-[11px] text-stone-400">Pabrik & Fasilitas</span>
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
              <span className="text-[11px] text-stone-400">Kesesuaian tinggi</span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col justify-between">
            <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">
              Shortlist Approved
            </span>
            <div className="flex items-baseline gap-1.5 mt-1">
              <span className="text-2xl font-bold text-stone-900">{shortlistedCount}</span>
              <span className="text-[11px] text-stone-400">Siap outreach</span>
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

        {/* Visual Chart Card & AI Lead Discovery Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          <div className="lg:col-span-7 p-5 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-100 pb-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-7 h-7 rounded-lg bg-[#009BAD]/10 flex items-center justify-center text-[#009BAD] shrink-0">
                  <BarChart3 className="w-4 h-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-stone-900 truncate">
                    Distribusi Skor Kesesuaian ICP & Kualitas Kandidat
                  </h3>
                  <p className="text-xs text-stone-500 truncate">
                    Persebaran kandidat pabrik solusi {state.campaign.name}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-teal-50 text-[#00636F] border border-teal-200">
                  {Math.round((qualifiedCount / (totalCount || 1)) * 100)}% Qualified Rate
                </span>
              </div>
            </div>

            {/* Segmented Distribution Bar */}
            <div className="flex flex-col gap-2.5 my-auto">
              <div className="h-3.5 w-full bg-stone-100 rounded-full overflow-hidden flex shadow-inner">
                <div
                  style={{ width: `${highFitPercent}%` }}
                  className="bg-emerald-500 h-full transition-all duration-500"
                  title={`High Fit (≥80): ${highFitCount} pabrik (${highFitPercent}%)`}
                />
                <div
                  style={{ width: `${midFitPercent}%` }}
                  className="bg-[#009BAD] h-full transition-all duration-500"
                  title={`Medium Fit (65-79): ${midFitCount} pabrik (${midFitPercent}%)`}
                />
                <div
                  style={{ width: `${lowFitPercent}%` }}
                  className="bg-amber-400 h-full transition-all duration-500"
                  title={`Needs Review / Low (<65): ${lowFitCount} pabrik (${lowFitPercent}%)`}
                />
              </div>

              {/* Legend / Breakdown Pills */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1 text-xs">
                <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-emerald-50/60 border border-emerald-100">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                    <span className="font-semibold text-emerald-900 truncate">High (≥80)</span>
                  </div>
                  <span className="font-bold text-emerald-800 shrink-0">
                    {highFitCount} ({highFitPercent}%)
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-teal-50/60 border border-teal-100">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="w-2 h-2 rounded-full bg-[#009BAD] shrink-0" />
                    <span className="font-semibold text-[#00636F] truncate">Medium (65-79)</span>
                  </div>
                  <span className="font-bold text-[#00636F] shrink-0">
                    {midFitCount} ({midFitPercent}%)
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-amber-50/60 border border-amber-100">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" />
                    <span className="font-semibold text-amber-900 truncate">Low (&lt;65)</span>
                  </div>
                  <span className="font-bold text-amber-800 shrink-0">
                    {lowFitCount} ({lowFitPercent}%)
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* AI Lead Discovery Panel */}
          <form
            onSubmit={handleRunDiscovery}
            noValidate
            className="lg:col-span-5 p-5 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col gap-4"
          >
            <div className="flex items-start gap-2.5 border-b border-stone-100 pb-3">
              <div className="w-7 h-7 rounded-lg bg-[#009BAD]/10 flex items-center justify-center text-[#009BAD] shrink-0">
                <Compass className="w-4 h-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-stone-900">
                  Discovery Prospek
                </h3>
                <p className="text-xs text-stone-500 truncate">
                  Tambah kandidat perusahaan baru sesuai kriteria ICP.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2 my-auto">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="lead-discovery-count"
                  className="text-xs font-semibold text-stone-700"
                >
                  Jumlah perusahaan dicari
                </label>
                <span id="lead-discovery-hint" className="text-[11px] text-stone-500">
                  Bebas, min. {MIN_DISCOVERY_BATCH} perusahaan
                </span>
              </div>

              <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
                <div className="inline-flex items-center h-10 rounded-xl bg-stone-50 border border-stone-200 px-1 shrink-0 focus-within:border-[#009BAD] focus-within:ring-2 focus-within:ring-[#009BAD]/15">
                  <button
                    type="button"
                    onClick={() => handleStepDiscoveryCount(-1)}
                    disabled={isDiscovering || Number(discoveryCountInput) <= MIN_DISCOVERY_BATCH}
                    aria-label="Kurangi jumlah perusahaan"
                    className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-stone-600 hover:bg-stone-200/70 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#009BAD]"
                  >
                    <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <input
                    id="lead-discovery-count"
                    type="number"
                    min={MIN_DISCOVERY_BATCH}
                    step={1}
                    value={discoveryCountInput}
                    onChange={(e) => {
                      setDiscoveryCountInput(e.target.value)
                      if (discoveryError) setDiscoveryError(null)
                    }}
                    disabled={isDiscovering}
                    aria-describedby={discoveryError ? 'lead-discovery-error' : 'lead-discovery-hint'}
                    className="w-12 h-8 bg-transparent text-center text-sm font-bold text-stone-900 focus:outline-none disabled:opacity-60 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleStepDiscoveryCount(1)}
                    disabled={isDiscovering}
                    aria-label="Tambah jumlah perusahaan"
                    className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-stone-600 hover:bg-stone-200/70 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#009BAD]"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={isDiscovering}
                  className="flex-1 min-w-[160px] h-10 inline-flex items-center justify-center gap-2 px-4 rounded-xl bg-[#009BAD] hover:bg-[#007B8A] disabled:bg-stone-300 disabled:text-stone-600 text-white text-xs font-bold transition-all shadow-xs cursor-pointer disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#009BAD] focus-visible:ring-offset-2"
                >
                  <Compass className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{isDiscovering ? 'Mencari...' : 'Mulai Discovery'}</span>
                </button>
              </div>

              {discoveryError && (
                <p id="lead-discovery-error" role="alert" className="text-[11px] font-medium text-rose-700">
                  {discoveryError}
                </p>
              )}

              {isDiscovering && (
                <div
                  className="w-full h-1.5 rounded-full bg-stone-200/70 overflow-hidden"
                  aria-label="Sedang mencari perusahaan"
                >
                  <div className="h-full w-2/3 bg-[#009BAD] animate-pulse rounded-full" />
                </div>
              )}
            </div>
          </form>
        </div>
      </div>

      {/* 2. BAGIAN TABEL BAWAH: Filter, Search & Dense B2B Candidate Table */}
      <div className="p-5 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col gap-4">
        {/* Saved View Tabs */}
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
              All Candidates ({totalCount})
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
              Excluded ({excludedCount})
            </button>
          </div>
        </div>

        {/* Search, Region & Sort Controls */}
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
              <option value="surabaya">Surabaya</option>
              <option value="semarang">Semarang</option>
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
              className="h-9 px-3.5 rounded-full bg-stone-50 hover:bg-stone-100 border border-stone-200 text-xs font-semibold text-stone-700 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <ArrowUpDown className="w-3.5 h-3.5 text-stone-400" />
              <span>Skor Fit {sortBy === 'fit' ? (sortOrder === 'desc' ? '↓' : '↑') : ''}</span>
            </button>
          </div>
        </div>

        {/* Candidate Table */}
        <div className="overflow-x-auto border border-stone-200/80 rounded-xl">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-stone-50/90 border-b border-stone-200/80 text-stone-500 font-bold text-[11px] uppercase tracking-wider">
                <th className="py-3 px-4">Perusahaan & Sub-Sektor</th>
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
                  <td colSpan={6} className="py-12 text-center text-stone-400">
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
                      onClick={() => setDetailCompanyId(comp.id)}
                      className="hover:bg-teal-50/20 transition-colors cursor-pointer group"
                    >
                      {/* Company Name & Sector */}
                      <td className="py-3.5 px-4">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            setDetailCompanyId(comp.id)
                          }}
                          className="flex items-center gap-2.5 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#009BAD] rounded-lg"
                        >
                          <div className="w-7 h-7 rounded-lg bg-stone-100 group-hover:bg-[#009BAD]/10 flex items-center justify-center shrink-0 transition-colors">
                            <Building2 className="w-3.5 h-3.5 text-stone-500 group-hover:text-[#009BAD]" aria-hidden="true" />
                          </div>
                          <div>
                            <p className="font-bold text-stone-900 group-hover:text-[#009BAD] transition-colors leading-snug">
                              {comp.name}
                            </p>
                            <p className="text-[11px] text-stone-500 leading-none mt-0.5">
                              {comp.subIndustry}
                            </p>
                          </div>
                        </button>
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
                          <span className="text-[11px] font-semibold text-stone-500">
                            {comp.dataConfidence}%
                          </span>
                        </div>
                      </td>

                      {/* Contact Count */}
                      <td className="py-3.5 px-3 text-center">
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-stone-600 bg-stone-50 px-2 py-0.5 rounded-md border border-stone-200/60">
                          <Users className="w-3 h-3 text-stone-400" />
                          <span>{contactCount} PIC</span>
                        </span>
                      </td>

                      {/* Shortlist Action */}
                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={(e) => handleToggleShortlist(comp, e)}
                          className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer shadow-2xs ${
                            isApproved
                              ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                              : isExcluded
                              ? 'bg-rose-50 text-rose-700 border border-rose-200'
                              : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
                          }`}
                        >
                          {isApproved ? (
                            <>
                              <Check className="w-3 h-3" />
                              <span>Shortlisted</span>
                            </>
                          ) : (
                            <span>+ Shortlist</span>
                          )}
                        </button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <CompanyDetailModal
        isOpen={detailCompanyId !== null}
        onClose={() => setDetailCompanyId(null)}
        companyId={detailCompanyId}
        onProceedToOutreach={onProceedToOutreach}
      />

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

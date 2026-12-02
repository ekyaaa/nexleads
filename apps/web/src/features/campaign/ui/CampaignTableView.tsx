import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
  Sliders,
  Plus,
  Edit3,
  Search,
  ArrowRight,
  MapPin,
  MessageSquare,
  Mail,
  Play,
  Pause,
} from 'lucide-react'
import { useNexLeadsStore } from '@/features/store'
import { IconButton } from '@/shared/ui'
import {
  fetchSettings,
  formatReachoutScheduleSummary,
  getDefaultReachoutSchedule,
  type ReachoutScheduleSettings,
} from '@/features/settings'
import { evaluateCampaignAutomationReadiness } from '../model/automation.rules'

export interface CampaignTableViewProps {
  onOpenDetailModal: (campaignId: string) => void
  onCreateNewCampaign: () => void
  onNavigateToStage: (stage: 1 | 2 | 3 | 4) => void
}

export const CampaignTableView: React.FC<CampaignTableViewProps> = ({
  onOpenDetailModal,
  onCreateNewCampaign,
  onNavigateToStage,
}) => {
  const {
    state,
    switchActiveCampaign,
    toggleCampaignRunning,
    toggleCampaignLeadCollection,
    toggleCampaignOutreach,
  } = useNexLeadsStore()

  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'running' | 'draft' | 'paused'>('all')
  const [reachoutSchedule, setReachoutSchedule] = useState<ReachoutScheduleSettings>(
    getDefaultReachoutSchedule
  )
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const toastTimerRef = useRef<number | null>(null)

  useEffect(() => {
    let active = true
    fetchSettings()
      .then((loaded) => {
        if (active) setReachoutSchedule(loaded.reachout)
      })
      .catch(() => {
        // Fallback silently to default schedule if local storage is malformed
      })
    return () => {
      active = false
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current)
      }
    }
  }, [])

  const showToast = (message: string) => {
    setToastMessage(message)
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current)
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage((prev) => (prev === message ? null : prev))
      toastTimerRef.current = null
    }, 3500)
  }

  const reachoutSummary = useMemo(
    () => formatReachoutScheduleSummary(reachoutSchedule),
    [reachoutSchedule]
  )

  const filteredCampaigns = useMemo(() => {
    return state.campaigns.filter((c) => {
      if (statusFilter === 'running' && c.status !== 'running' && c.status !== 'active') return false
      if (statusFilter === 'draft' && c.status !== 'draft') return false
      if (statusFilter === 'paused' && c.status !== 'paused') return false

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase()
        return (
          c.name.toLowerCase().includes(q) ||
          c.productBrief.name.toLowerCase().includes(q) ||
          c.productBrief.targetRegions.some((r) => r.toLowerCase().includes(q))
        )
      }

      return true
    })
  }, [state.campaigns, statusFilter, searchQuery])

  const handleSelectAndAdvance = (campId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    switchActiveCampaign(campId)
    onNavigateToStage(2)
  }

  const handleToggleAutomation = (
    campId: string,
    campName: string,
    isRunning: boolean
  ) => {
    const nextRun = !isRunning
    toggleCampaignRunning(campId, nextRun)
    if (nextRun) {
      showToast(
        `Otomasi ${campName} dijalankan (${reachoutSummary}).`
      )
    } else {
      showToast(`Otomasi ${campName} dihentikan.`)
    }
  }

  return (
    <div className="w-full flex flex-col gap-5 animate-fade-in">
      {/* 1. Header Toolbar: Title, Search, Filter & Buat Campaign Button */}
      <div className="p-5 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-stone-900">
              Daftar Campaign
            </h3>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-700 border border-stone-200">
              {state.campaigns.length} Kampanye
            </span>
          </div>
          <p className="text-xs text-stone-500 mt-0.5">
            Kelola daftar kampanye prospeksi B2B, aktivitas discovery & outreach, serta detail kriteria ICP melalui modal.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3 shrink-0 flex-wrap">
          {/* Search Box */}
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-stone-400 pointer-events-none" aria-hidden="true" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari kampanye, solusi..."
              aria-label="Cari kampanye atau solusi"
              className="w-full h-9 pl-9 pr-3 rounded-full bg-stone-50 border border-stone-200 text-xs text-stone-800 placeholder:text-stone-400 focus:outline-none focus:border-[#009BAD] focus:ring-1 focus:ring-[#009BAD]/20 transition-all"
            />
          </div>

          {/* Status Filter Dropdown */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | 'running' | 'draft' | 'paused')}
            aria-label="Filter status kampanye"
            className="h-9 px-3 rounded-full bg-stone-50 border border-stone-200 text-xs font-medium text-stone-700 focus:outline-none cursor-pointer"
          >
            <option value="all">Semua Status</option>
            <option value="running">Running</option>
            <option value="draft">Draft</option>
            <option value="paused">Paused</option>
          </select>

          {/* Button: Create Campaign (Opens Modal in Create mode) */}
          <button
            type="button"
            onClick={onCreateNewCampaign}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#009BAD] hover:bg-[#007B8A] text-white text-xs font-bold transition-all shadow-xs cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#009BAD]"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Buat Campaign Baru</span>
          </button>
        </div>
      </div>

      {/* 2. Main Single Table: List of Campaigns */}
      <div className="overflow-x-auto border border-stone-200/80 rounded-2xl bg-white shadow-xs">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-stone-50/90 border-b border-stone-200/80 text-stone-500 font-bold text-[11px] uppercase tracking-wider">
              <th className="py-3.5 px-5">Nama Kampanye & Solusi</th>
              <th className="py-3.5 px-4">Wilayah Target</th>
              <th className="py-3.5 px-4">Status & Aktivitas</th>
              <th className="py-3.5 px-3 text-center">Kanal Utama</th>
              <th className="py-3.5 px-5 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100 text-stone-800">
            {filteredCampaigns.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-12 text-center text-stone-400">
                  Tidak ada kampanye yang memenuhi kriteria pencarian.
                </td>
              </tr>
            ) : (
              filteredCampaigns.map((camp) => {
                const isActiveCampaign = camp.id === state.campaign.id
                const isCollecting = camp.isCollectingLeads ?? false
                const isOutreach = camp.isOutreachActive ?? false
                const isIdle = !isCollecting && !isOutreach

                const readiness = evaluateCampaignAutomationReadiness(
                  camp,
                  state.companies,
                  state.contacts,
                  state.suppressions
                )

                const automationTooltipText = readiness.isAutomationRunning
                  ? 'Hentikan otomasi'
                  : 'Jalankan otomasi'

                const automationAriaLabel = readiness.isAutomationRunning
                  ? `Hentikan otomasi kampanye ${camp.name}`
                  : `Jalankan otomasi kampanye ${camp.name}`

                return (
                  <tr
                    key={camp.id}
                    onClick={() => onOpenDetailModal(camp.id)}
                    className={`hover:bg-teal-50/20 transition-colors cursor-pointer group ${
                      isActiveCampaign ? 'bg-teal-50/15' : ''
                    }`}
                  >
                    {/* 1. Nama Kampanye & Solusi Produk */}
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-stone-100 group-hover:bg-[#009BAD]/10 flex items-center justify-center shrink-0 transition-colors">
                          <Sliders className="w-4 h-4 text-stone-500 group-hover:text-[#009BAD]" aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <span className="block font-bold text-stone-900 group-hover:text-[#009BAD] transition-colors leading-snug">
                            {camp.name}
                          </span>
                          <p
                            className={`text-[11px] leading-none mt-1 ${
                              camp.productBrief.name
                                ? 'text-[#00636F] font-medium'
                                : 'text-stone-500 italic'
                            }`}
                          >
                            {camp.productBrief.name || 'Belum ada produk dipilih'}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* 2. Wilayah Target */}
                    <td className="py-4 px-4">
                      <div className="flex flex-wrap gap-1 max-w-[220px]">
                        {camp.productBrief.targetRegions.length === 0 ? (
                          <span className="text-[11px] text-stone-400 italic">Semua Wilayah</span>
                        ) : (
                          camp.productBrief.targetRegions.slice(0, 2).map((reg) => (
                            <span
                              key={reg}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-stone-100 text-stone-700 text-[10px] font-medium"
                            >
                              <MapPin className="w-2.5 h-2.5 text-stone-400 shrink-0" aria-hidden="true" />
                              <span className="truncate max-w-[120px]">{reg}</span>
                            </span>
                          ))
                        )}
                        {camp.productBrief.targetRegions.length > 2 && (
                          <span className="text-[10px] text-stone-400 font-semibold px-1 py-0.5">
                            +{camp.productBrief.targetRegions.length - 2} lainnya
                          </span>
                        )}
                      </div>
                    </td>

                    {/* 3. Status & Aktivitas Konkuren */}
                    <td className="py-2 px-4 align-middle" onClick={(e) => e.stopPropagation()}>
                      <div className="flex flex-col justify-center min-w-[160px]">
                        {/* State Badges */}
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {isIdle ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-stone-100 text-stone-600 border border-stone-200">
                              <span className="w-1.5 h-1.5 rounded-full bg-stone-400" />
                              <span>Off</span>
                            </span>
                          ) : (
                            <>
                              {isCollecting && (
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-50 text-[#00636F] border border-teal-200">
                                  <span className="w-1.5 h-1.5 rounded-full bg-[#009BAD] animate-pulse" />
                                  <span>Discovery</span>
                                </span>
                              )}
                              {isOutreach && (
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                  <span>Outreach</span>
                                </span>
                              )}
                            </>
                          )}
                        </div>

                        {/* Concurrent Toggles (Collapsed at rest so badge stays centered; expands on hover/focus on desktop, always accessible on touch screens) */}
                        <div className="grid grid-rows-[1fr] md:grid-rows-[0fr] md:group-hover:grid-rows-[1fr] md:group-focus-within:grid-rows-[1fr] transition-[grid-template-rows,opacity,margin] duration-150 opacity-100 md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100 mt-1.5 md:mt-0 md:group-hover:mt-1.5 md:group-focus-within:mt-1.5 md:pointer-events-none md:group-hover:pointer-events-auto md:group-focus-within:pointer-events-auto">
                          <div className="overflow-hidden">
                            <div className="flex items-center gap-1 pb-0.5">
                              <button
                                type="button"
                                onClick={() => toggleCampaignLeadCollection(camp.id)}
                                aria-pressed={isCollecting}
                                className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#009BAD] ${
                                  isCollecting
                                    ? 'bg-teal-100 text-[#00636F] border border-teal-300'
                                    : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
                                }`}
                                title="Toggle aktivitas discovery"
                              >
                                {isCollecting ? '✓ Leads' : '+ Leads'}
                              </button>
                              <button
                                type="button"
                                onClick={() => toggleCampaignOutreach(camp.id)}
                                aria-pressed={isOutreach}
                                className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#009BAD] ${
                                  isOutreach
                                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                    : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
                                }`}
                                title="Toggle aktivitas outreach"
                              >
                                {isOutreach ? '✓ Outreach' : '+ Outreach'}
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* 4. Kanal Prioritas */}
                    <td className="py-4 px-3 text-center">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          camp.productBrief.channelPreference === 'whatsapp_first'
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : 'bg-teal-50 text-[#00636F] border border-teal-200'
                        }`}
                      >
                        {camp.productBrief.channelPreference === 'whatsapp_first' ? (
                          <>
                            <MessageSquare className="w-3 h-3 text-emerald-600" aria-hidden="true" />
                            <span>WhatsApp</span>
                          </>
                        ) : (
                          <>
                            <Mail className="w-3 h-3 text-[#009BAD]" aria-hidden="true" />
                            <span>Email</span>
                          </>
                        )}
                      </span>
                    </td>

                    {/* 5. Aksi */}
                    <td className="py-4 px-5 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1.5">
                        {/* Select & Advance to Stage 2: Lead Explorer */}
                        <button
                          type="button"
                          onClick={(e) => handleSelectAndAdvance(camp.id, e)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-teal-50 hover:bg-teal-100 text-[#00636F] border border-teal-200 text-xs font-bold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#009BAD]"
                          title="Gunakan kampanye ini dan lihat prospeknya di Lead Explorer"
                        >
                          <span>Buka Prospek</span>
                          <ArrowRight className="w-3 h-3" aria-hidden="true" />
                        </button>

                        {/* Icon-only Automation Toggle (starts/stops both Discovery & Outreach) */}
                        <div className="relative group/auto-tip inline-flex">
                          <IconButton
                            size="sm"
                            variant={readiness.isAutomationRunning ? 'running' : 'subtle'}
                            aria-pressed={readiness.isAutomationRunning}
                            label={automationAriaLabel}
                            title={automationTooltipText}
                            onClick={() =>
                              handleToggleAutomation(
                                camp.id,
                                camp.name,
                                readiness.isAutomationRunning
                              )
                            }
                          >
                            {readiness.isAutomationRunning ? (
                              <Pause className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                            ) : (
                              <Play
                                className="w-3.5 h-3.5 ml-0.5 fill-current"
                                aria-hidden="true"
                              />
                            )}
                          </IconButton>

                          <span
                            role="tooltip"
                            className="pointer-events-none opacity-0 group-hover/auto-tip:opacity-100 group-focus-within/auto-tip:opacity-100 transition-opacity duration-150 absolute right-full mr-2 top-1/2 -translate-y-1/2 z-20 whitespace-nowrap px-2.5 py-1 rounded-lg bg-[#181A20] text-white text-[11px] font-semibold shadow-md"
                          >
                            {automationTooltipText}
                          </span>
                        </div>

                        {/* Icon-only Edit Modal Button */}
                        <div className="relative group/edit-tip inline-flex">
                          <IconButton
                            size="sm"
                            variant="subtle"
                            label={`Edit kampanye ${camp.name}`}
                            title="Edit kampanye & konfigurasi ICP"
                            onClick={() => onOpenDetailModal(camp.id)}
                          >
                            <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                          </IconButton>

                          <span
                            role="tooltip"
                            className="pointer-events-none opacity-0 group-hover/edit-tip:opacity-100 group-focus-within/edit-tip:opacity-100 transition-opacity duration-150 absolute right-full mr-2 top-1/2 -translate-y-1/2 z-20 whitespace-nowrap px-2.5 py-1 rounded-lg bg-[#181A20] text-white text-[11px] font-semibold shadow-md"
                          >
                            Edit kampanye
                          </span>
                        </div>
                      </div>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {toastMessage && (
        <aside
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 px-4 py-2.5 bg-[#181A20] text-white text-xs font-semibold rounded-full shadow-xl border border-white/10"
        >
          {toastMessage}
        </aside>
      )}
    </div>
  )
}

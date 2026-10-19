import React from 'react'
import {
  Cpu,
  Terminal,
  Play,
  Square,
  ArrowRight,
} from 'lucide-react'
import type { Campaign } from '@/features/store/demo-store.types'

export interface CampaignWorkerMonitoringProps {
  campaigns: Campaign[]
  activeCampaignId: string
  onSwitchCampaign: (campaignId: string) => void
  onToggleRunning: (campaignId: string, shouldRun: boolean) => void
  onOpenExecutionModal: () => void
  currentCompaniesCount: number
  onOpenWorkerDetail?: (campaignId: string) => void
}

export interface CampaignWorkerMetrics {
  totalTokens: string
  duration: string
  companiesSearched: number
  contactsFound: number
  waContactsCount: number
  emailContactsCount: number
}

export function getCampaignWorkerMetrics(
  campaignId: string,
  isRunning: boolean,
  currentCompaniesCount: number
): CampaignWorkerMetrics {
  switch (campaignId) {
    case 'cikarang-precision':
      return {
        totalTokens: isRunning ? '48.2k' : '32.1k',
        duration: isRunning ? '1j 24m' : '52m',
        companiesSearched: currentCompaniesCount || 24,
        contactsFound: isRunning ? 28 : 18,
        waContactsCount: isRunning ? 18 : 12,
        emailContactsCount: isRunning ? 10 : 6,
      }
    case 'surabaya-marine':
      return {
        totalTokens: '18.5k',
        duration: '45m',
        companiesSearched: 16,
        contactsFound: 16,
        waContactsCount: 10,
        emailContactsCount: 6,
      }
    case 'semarang-automation':
      return {
        totalTokens: '12.1k',
        duration: '28m',
        companiesSearched: 12,
        contactsFound: 22,
        waContactsCount: 14,
        emailContactsCount: 8,
      }
    default:
      return {
        totalTokens: isRunning ? '8.4k' : '0',
        duration: isRunning ? '14m' : '0m',
        companiesSearched: isRunning ? 6 : 0,
        contactsFound: isRunning ? 10 : 0,
        waContactsCount: isRunning ? 6 : 0,
        emailContactsCount: isRunning ? 4 : 0,
      }
  }
}

export const CampaignWorkerMonitoring: React.FC<CampaignWorkerMonitoringProps> = ({
  campaigns,
  activeCampaignId,
  onSwitchCampaign,
  onToggleRunning,
  onOpenExecutionModal,
  currentCompaniesCount,
  onOpenWorkerDetail,
}) => {
  // Hanya tampilkan kampanye yang sedang berjalan (running)
  const runningCampaigns = campaigns.filter(
    (camp) => camp.status === 'running' || camp.status === 'active'
  )

  return (
    <section
      aria-label="Campaign Worker Monitoring"
      className="p-5 sm:p-6 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col gap-4"
    >
      {/* 1. Clean Header without AI-like badges */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-3.5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-teal-50 border border-teal-200/60 flex items-center justify-center text-[#009BAD] shrink-0">
            <Cpu className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-stone-900 tracking-tight">
              Worker Discovery Kampanye
            </h2>
            <p className="text-xs text-stone-500 font-medium">
              Aktivitas pemindaian prospek dan penggunaan token yang sedang berjalan
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenExecutionModal}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-stone-900 hover:bg-black text-white text-xs font-semibold transition-colors cursor-pointer shadow-xs self-start sm:self-auto"
        >
          <Terminal className="w-3.5 h-3.5 text-[#009BAD]" />
          <span>Lihat Log Aktivitas</span>
        </button>
      </div>

      {/* 2. Running Campaign Workers Grid */}
      {runningCampaigns.length === 0 ? (
        <div className="py-8 px-4 rounded-xl border border-dashed border-stone-200 text-center flex flex-col items-center justify-center gap-2 bg-stone-50/40">
          <p className="text-xs text-stone-500 font-medium">
            Tidak ada worker kampanye yang sedang berjalan saat ini.
          </p>
          <button
            type="button"
            onClick={() => onToggleRunning(activeCampaignId, true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-stone-900 hover:bg-black text-white text-xs font-semibold transition-all cursor-pointer shadow-xs"
          >
            <Play className="w-3 h-3 fill-white" />
            <span>Jalankan Worker Kampanye</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {runningCampaigns.map((camp) => {
            const isActive = camp.id === activeCampaignId
            const metrics = getCampaignWorkerMetrics(
              camp.id,
              true,
              isActive ? currentCompaniesCount : 12
            )

            return (
              <div
                key={camp.id}
                onClick={() => {
                  onSwitchCampaign(camp.id)
                  if (onOpenWorkerDetail) {
                    onOpenWorkerDetail(camp.id)
                  }
                }}
                className={`p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-3.5 group hover:shadow-md ${
                  isActive
                    ? 'bg-teal-50/20 border-[#009BAD] shadow-xs ring-1 ring-[#009BAD]/20'
                    : 'bg-white hover:bg-stone-50/60 border-stone-200/80 hover:border-stone-300'
                }`}
              >
                {/* 1. Header: Campaign Title and Subtitle */}
                <div className="min-w-0">
                  <h3 className="text-xs font-bold text-stone-900 group-hover:text-[#007A87] transition-colors truncate">
                    {camp.name}
                  </h3>
                  <p className="text-[11px] text-stone-500 truncate mt-0.5">
                    Solusi: <span className="font-medium text-stone-700">{camp.productBrief.name}</span>
                  </p>
                </div>

                {/* 2. Metrics: Hasil Pencarian, Kontak, Token, Durasi */}
                <div className="grid grid-cols-4 gap-1.5 py-2 px-2.5 rounded-lg bg-stone-50/80 border border-stone-200/60">
                  <div>
                    <span className="text-[10px] font-medium text-stone-500 block">Pabrik</span>
                    <span className="text-xs font-bold text-stone-900 mt-0.5 block truncate">
                      {metrics.companiesSearched}
                    </span>
                  </div>
                  <div className="border-l border-stone-200/70 pl-2">
                    <span className="text-[10px] font-medium text-stone-500 block">Kontak</span>
                    <span className="text-xs font-bold text-[#009BAD] mt-0.5 block truncate" title={`${metrics.waContactsCount} WA • ${metrics.emailContactsCount} Email`}>
                      {metrics.contactsFound}
                    </span>
                  </div>
                  <div className="border-l border-stone-200/70 pl-2">
                    <span className="text-[10px] font-medium text-stone-500 block">Token</span>
                    <span className="text-xs font-bold text-stone-900 mt-0.5 block truncate">
                      {metrics.totalTokens}
                    </span>
                  </div>
                  <div className="border-l border-stone-200/70 pl-2">
                    <span className="text-[10px] font-medium text-stone-500 block">Durasi</span>
                    <span className="text-xs font-bold text-stone-900 mt-0.5 block truncate">
                      {metrics.duration}
                    </span>
                  </div>
                </div>

                {/* 3. Footer: Detail Worker Link & Identical Stop Button */}
                <div className="flex items-center justify-between pt-1 border-t border-stone-100">
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-stone-500 group-hover:text-[#009BAD] transition-colors">
                    <span>Detail Worker</span>
                    <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
                  </span>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      onToggleRunning(camp.id, false)
                    }}
                    title="Hentikan campaign ini"
                    className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 shrink-0 transition-colors cursor-pointer shadow-2xs"
                  >
                    <Square className="w-2.5 h-2.5 fill-rose-600 text-rose-600" />
                    <span>Stop</span>
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}

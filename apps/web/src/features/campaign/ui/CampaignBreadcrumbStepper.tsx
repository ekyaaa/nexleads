import React from 'react'
import {
  Sliders,
  Building2,
  Send,
  Inbox,
  ChevronRight,
  CheckCircle2,
} from 'lucide-react'

export interface CampaignBreadcrumbStepperProps {
  currentStage: 1 | 2 | 3 | 4
  onSelectStage: (stage: 1 | 2 | 3 | 4) => void
  activeCampaignName: string
}

export const CampaignBreadcrumbStepper: React.FC<CampaignBreadcrumbStepperProps> = ({
  currentStage,
  onSelectStage,
  activeCampaignName,
}) => {
  const stages = [
    {
      id: 1 as const,
      number: '1',
      title: 'Campaign',
      subtitle: 'List & ICP Definition',
      icon: Sliders,
    },
    {
      id: 2 as const,
      number: '2',
      title: 'Lead Explorer',
      subtitle: 'Chart & Tabel Prospek',
      icon: Building2,
    },
    {
      id: 3 as const,
      number: '3',
      title: 'Outreach Studio',
      subtitle: 'Sample Email & Otomasi',
      icon: Send,
    },
    {
      id: 4 as const,
      number: '4',
      title: 'Inbox',
      subtitle: 'Pesan Terkirim Otomasi',
      icon: Inbox,
    },
  ]

  const showCampaignContext = currentStage >= 2

  return (
    <div className="w-full bg-white rounded-2xl border border-stone-200/90 shadow-2xs p-3 sm:p-4 flex flex-col md:flex-row items-center justify-between gap-3 transition-all">
      {/* 1. Left: Breadcrumb / Stepper Navigation */}
      <nav aria-label="Campaign Stage Progress" className="w-full md:w-auto flex items-center justify-between sm:justify-start gap-1 sm:gap-2 overflow-x-auto py-0.5">
        {stages.map((stage, idx) => {
          const isActive = currentStage === stage.id
          const isPassed = currentStage > stage.id

          return (
            <React.Fragment key={stage.id}>
              {idx > 0 && (
                <ChevronRight className="w-4 h-4 text-stone-300 shrink-0 mx-0.5 sm:mx-1" />
              )}
              <button
                type="button"
                onClick={() => onSelectStage(stage.id)}
                className={`group flex items-center gap-2 sm:gap-2.5 px-3 py-2 sm:px-3.5 sm:py-2 rounded-xl transition-all cursor-pointer text-left select-none ${
                  isActive
                    ? 'bg-[#009BAD] text-white shadow-xs font-bold'
                    : isPassed
                    ? 'bg-stone-50 hover:bg-stone-100 text-stone-800 border border-stone-200/80 font-semibold'
                    : 'bg-transparent hover:bg-stone-50 text-stone-500 hover:text-stone-800 font-medium'
                }`}
              >
                {/* Step indicator badge */}
                <div
                  className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs shrink-0 transition-colors ${
                    isActive
                      ? 'bg-white/20 text-white font-extrabold'
                      : isPassed
                      ? 'bg-emerald-100 text-emerald-700 font-bold'
                      : 'bg-stone-100 text-stone-500 group-hover:bg-stone-200'
                  }`}
                >
                  {isPassed ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <span>{stage.number}</span>
                  )}
                </div>

                <div className="flex flex-col min-w-0">
                  <span
                    className={`text-xs sm:text-sm leading-tight truncate ${
                      isActive ? 'text-white font-bold' : 'text-stone-800'
                    }`}
                  >
                    {stage.title}
                  </span>
                  <span
                    className={`text-[10px] sm:text-[11px] leading-none mt-0.5 hidden xs:block truncate ${
                      isActive ? 'text-white/80' : 'text-stone-400'
                    }`}
                  >
                    {stage.subtitle}
                  </span>
                </div>
              </button>
            </React.Fragment>
          )
        })}
      </nav>

      {/* 2. Right: Active Campaign Context (Shown in Stages 2, 3 & 4) */}
      {showCampaignContext && (
        <div className="w-full md:w-auto flex items-center justify-end gap-2 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-stone-100">
          <div className="flex items-center gap-2 max-w-[280px] sm:max-w-[340px]">
            <span className="text-[11px] text-stone-500 font-medium shrink-0 hidden sm:inline">
              Campaign:
            </span>
            <span
              className="text-xs font-bold text-stone-800 truncate bg-stone-50 px-2.5 py-1 rounded-lg border border-stone-200/80"
              title={activeCampaignName}
            >
              {activeCampaignName}
            </span>
          </div>
        </div>
      )}
    </div>
  )
}

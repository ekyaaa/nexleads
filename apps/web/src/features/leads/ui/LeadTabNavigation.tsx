import React from 'react'
import { Inbox, Clock, Info, CheckCircle2 } from 'lucide-react'
import type { TabItem } from '../model/lead.types'

export interface LeadTabNavigationProps {
  tabs: TabItem[]
  activeTabId: string
  onSelectTab: (tabId: string) => void
  resolvedNotice?: {
    title: string
    subtitle: string
  }
}

export const LeadTabNavigation: React.FC<LeadTabNavigationProps> = ({
  tabs,
  activeTabId,
  onSelectTab,
  resolvedNotice = {
    title: 'Offer resolved',
    subtitle: "Moved to 'Under review'",
  },
}) => {
  const getTabIcon = (iconName: string, isActive: boolean) => {
    switch (iconName) {
      case 'inbox':
        return <Inbox className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-[#68736F]'}`} />
      case 'clock':
        return <Clock className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-[#68736F]'}`} />
      case 'alert-circle':
      default:
        return <Info className={`w-3.5 h-3.5 stroke-[2.2] ${isActive ? 'text-white' : 'text-[#68736F]'}`} />
    }
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 select-none">
      {/* 1. Pill Tabs Group */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 max-w-full">
        {tabs.map((tab) => {
          const isActive = tab.id === activeTabId

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              className={`group flex items-center gap-2.5 px-3.5 py-1.5 rounded-full text-[13px] transition-all duration-200 border whitespace-nowrap active:scale-98 cursor-pointer ${
                isActive
                  ? 'bg-white text-stone-900 font-bold shadow-xs border-stone-200/90'
                  : 'bg-stone-50 hover:bg-stone-100 text-stone-500 hover:text-stone-900 border-stone-200/70'
              }`}
            >
              {/* Icon circle */}
              <span
                className={`w-6 h-6 rounded-full flex items-center justify-center transition-colors ${
                  isActive ? 'bg-[#181C24]' : 'bg-stone-200/60 group-hover:bg-stone-200'
                }`}
              >
                {getTabIcon(tab.iconName, isActive)}
              </span>

              {/* Label */}
              <span>{tab.label}</span>

              {/* Counter Badge */}
              <span
                className={`text-[11px] font-semibold px-2 py-0.5 rounded-full transition-colors ${
                  tab.isAccent
                    ? 'bg-[#E0F4F6] text-[#007B8A]'
                    : isActive
                    ? 'bg-stone-100 text-stone-800'
                    : 'bg-stone-200/60 text-stone-600'
                }`}
              >
                {tab.count}
              </span>
            </button>
          )
        })}
      </div>

      {/* 2. Right Resolved Notice Box */}
      {resolvedNotice && (
        <div className="hidden sm:flex items-center gap-3 bg-stone-50/80 hover:bg-stone-50 px-3.5 py-1.5 rounded-full border border-stone-200/80 shadow-xs transition-colors">
          <div className="w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 shrink-0">
            <CheckCircle2 className="w-3.5 h-3.5 stroke-[2.2]" />
          </div>
          <div className="flex flex-col text-left">
            <span className="text-xs font-bold text-stone-900 leading-tight">
              {resolvedNotice.title}
            </span>
            <span className="text-[10px] text-stone-500 font-medium leading-none mt-0.5">
              {resolvedNotice.subtitle}
            </span>
          </div>
        </div>
      )}
    </div>
  )
}

import React from 'react'
import { Calendar, Tag, Info, CheckCircle2 } from 'lucide-react'
import type { Lead } from '../model/lead.types'
import { BrandLogo, StatusBadge } from '@/shared/ui'

export interface LeadCardProps {
  lead: Lead
  onViewDetails: (lead: Lead) => void
  onToggleResolve: (leadId: string) => void
}

export const LeadCard: React.FC<LeadCardProps> = ({
  lead,
  onViewDetails,
  onToggleResolve,
}) => {
  return (
    <article
      data-testid={`lead-card-${lead.id}`}
      className={`group relative flex flex-col justify-between p-5 rounded-2xl bg-white border transition-all duration-200 ${
        lead.isResolved
          ? 'border-emerald-300/70 bg-emerald-50/20 shadow-xs'
          : 'border-stone-200/80 shadow-xs hover:shadow-md hover:border-stone-300'
      }`}
    >
      {/* 1. Header Row: Brand Identity & Priority Badge */}
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <BrandLogo name={lead.companyName} className="w-7 h-7 shrink-0" />
          <h3 className="text-[15px] font-bold text-stone-900 truncate tracking-tight">
            {lead.companyName}
          </h3>
        </div>

        <StatusBadge
          priority={lead.brandBadge.priority}
          label={lead.brandBadge.label}
          score={lead.brandBadge.score}
        />
      </div>

      {/* 2. Metadata Blocks: Dual Inset Boxes matching muted stone palette */}
      <div className="grid grid-cols-2 gap-2.5 mb-3.5">
        {/* Type Inset Block */}
        <div className="bg-stone-50 border border-stone-100 px-3.5 py-2.5 rounded-xl flex flex-col justify-center transition-colors">
          <div className="flex items-center gap-1.5 text-[11px] text-stone-400 mb-0.5">
            <Tag className="w-3.5 h-3.5 stroke-[1.8] text-stone-400" />
            <span>Type</span>
          </div>
          <span className="text-[12.5px] font-semibold text-stone-800 truncate">
            {lead.leadType}
          </span>
        </div>

        {/* Extracted Date Inset Block */}
        <div className="bg-stone-50 border border-stone-100 px-3.5 py-2.5 rounded-xl flex flex-col justify-center transition-colors">
          <div className="flex items-center gap-1.5 text-[11px] text-stone-400 mb-0.5">
            <Calendar className="w-3.5 h-3.5 stroke-[1.8] text-stone-400" />
            <span>Extracted date</span>
          </div>
          <span className="text-[12.5px] font-semibold text-stone-800 truncate">
            {lead.extractedDate}
          </span>
        </div>
      </div>

      {/* 3. Description Body */}
      <div className="mb-4">
        <h4 className="text-[13px] font-semibold text-stone-900 mb-1 line-clamp-1">
          {lead.title}
        </h4>
        <p className="text-[12px] text-stone-500 line-clamp-2 leading-relaxed">
          {lead.description}
        </p>
      </div>

      {/* 4. Footer Row: Action CTA Buttons */}
      <div className="flex items-center justify-between gap-2 pt-3 border-t border-stone-100">
        <button
          type="button"
          onClick={() => onViewDetails(lead)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-stone-600 hover:text-stone-900 hover:bg-stone-100 rounded-full transition-colors cursor-pointer"
        >
          <Info className="w-3.5 h-3.5 stroke-[1.8]" />
          <span>View Details</span>
        </button>

        <button
          type="button"
          onClick={() => onToggleResolve(lead.id)}
          aria-label={lead.isResolved ? 'Resolved' : 'Resolve'}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[12px] font-medium rounded-full transition-all duration-200 cursor-pointer ${
            lead.isResolved
              ? 'bg-emerald-100/80 text-emerald-800 hover:bg-emerald-200/80'
              : 'bg-stone-900 text-white hover:bg-black shadow-xs'
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5 stroke-[2]" />
          <span>{lead.isResolved ? 'Resolved' : 'Resolve'}</span>
        </button>
      </div>
    </article>
  )
}

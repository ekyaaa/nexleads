import React from 'react'
import { X, Calendar, Tag, Mail, User, DollarSign, Clock, CheckCircle2 } from 'lucide-react'
import type { Lead } from '../model/lead.types'
import { BrandLogo, StatusBadge, ActionButton } from '@/shared/ui'

export interface LeadDetailModalProps {
  lead: Lead | null
  isOpen: boolean
  onClose: () => void
  onToggleResolve: (leadId: string) => void
}

export const LeadDetailModal: React.FC<LeadDetailModalProps> = ({
  lead,
  isOpen,
  onClose,
  onToggleResolve,
}) => {
  if (!isOpen || !lead) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-headline"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs transition-opacity duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg bg-white border border-stone-200/90 rounded-3xl p-6 shadow-2xl transition-all transform scale-100 animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-stone-100">
          <div className="flex items-center gap-3">
            <BrandLogo name={lead.companyName} className="w-9 h-9" />
            <div>
              <div className="flex items-center gap-2">
                <h3 id="modal-headline" className="text-lg font-bold text-stone-900">
                  {lead.companyName}
                </h3>
                <StatusBadge
                  priority={lead.brandBadge.priority}
                  label={lead.brandBadge.label}
                  score={lead.brandBadge.score}
                />
              </div>
              <p className="text-xs text-stone-500 mt-0.5">{lead.title}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="py-4 space-y-4">
          {/* Key Metadata Pills */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="bg-stone-50 border border-stone-100 p-3 rounded-2xl">
              <div className="flex items-center gap-1.5 text-xs text-stone-400 mb-1">
                <Tag className="w-3.5 h-3.5" />
                <span>Lead Type</span>
              </div>
              <span className="text-sm font-semibold text-stone-800">{lead.leadType}</span>
            </div>

            <div className="bg-stone-50 border border-stone-100 p-3 rounded-2xl">
              <div className="flex items-center gap-1.5 text-xs text-stone-400 mb-1">
                <Calendar className="w-3.5 h-3.5" />
                <span>Extracted Date</span>
              </div>
              <span className="text-sm font-semibold text-stone-800">{lead.extractedDate}</span>
            </div>
          </div>

          {/* Deal & Contact Info */}
          {lead.details && (
            <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200/60 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 text-stone-400">
                  <User className="w-3.5 h-3.5" /> Contact
                </span>
                <span className="font-semibold text-stone-800">{lead.details.contactPerson}</span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 text-stone-400">
                  <Mail className="w-3.5 h-3.5" /> Email
                </span>
                <span className="font-semibold text-[#009BAD]">{lead.details.email}</span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 text-stone-400">
                  <DollarSign className="w-3.5 h-3.5" /> Deal Value
                </span>
                <span className="font-bold text-emerald-600">{lead.details.dealValue}</span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 text-stone-400">
                  <Clock className="w-3.5 h-3.5" /> Timeline
                </span>
                <span className="font-semibold text-stone-800">{lead.details.timeline}</span>
              </div>
            </div>
          )}

          {/* Requirements Checklist */}
          {lead.details && (
            <div>
              <h5 className="text-xs font-bold text-stone-800 uppercase tracking-wider mb-2">
                Evaluation Requirements
              </h5>
              <ul className="space-y-1.5">
                {lead.details.requirements.map((req, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-stone-600">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#009BAD] mt-0.5 shrink-0" />
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-stone-100">
          <ActionButton variant="secondary" onClick={onClose}>
            Close
          </ActionButton>
          <ActionButton
            variant={lead.isResolved ? 'brand' : 'primary'}
            icon={<CheckCircle2 className="w-3.5 h-3.5" />}
            onClick={() => {
              onToggleResolve(lead.id)
              onClose()
            }}
          >
            {lead.isResolved ? 'Mark as In Review' : 'Mark Qualified'}
          </ActionButton>
        </div>
      </div>
    </div>
  )
}

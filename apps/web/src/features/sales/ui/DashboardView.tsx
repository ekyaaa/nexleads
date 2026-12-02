import React, { useMemo, useState } from 'react'
import { Check, Inbox, Settings, Sliders } from 'lucide-react'
import { useNexLeadsStore } from '@/features/store'
import { ActionButton, usePageHeader } from '@/shared/ui'
import type { CampaignStage, NavId } from '@/app/router'
import { deriveFunnelMetrics } from '../model/funnel.rules'

export interface DashboardViewProps {
  onNavigate?: (navId: NavId, campaignStage?: CampaignStage) => void
}

const OUTCOME_STYLES: Record<string, { label: string; badgeClass: string }> = {
  meeting_requested: {
    label: 'Meeting Requested',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  interested: {
    label: 'Tertarik',
    badgeClass: 'bg-teal-50 text-[#00636F] border-teal-200',
  },
  followup: {
    label: 'Follow Up',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  objection: {
    label: 'Objection',
    badgeClass: 'bg-stone-100 text-stone-800 border-stone-300',
  },
  not_interested: {
    label: 'Tidak Tertarik',
    badgeClass: 'bg-stone-100 text-stone-700 border-stone-200',
  },
  opted_out: {
    label: 'Opted Out',
    badgeClass: 'bg-rose-50 text-rose-800 border-rose-200',
  },
}

export const DashboardView: React.FC<DashboardViewProps> = ({ onNavigate }) => {
  const { state, toggleTaskComplete } = useNexLeadsStore()
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  const metrics = deriveFunnelMetrics(state)

  const contactUsabilityPercent =
    metrics.contactsReviewedCount > 0
      ? Math.round(
          (metrics.channelEligibleCount / metrics.contactsReviewedCount) * 100
        )
      : 0

  const draftAcceptancePercent =
    state.drafts.length > 0
      ? Math.round((metrics.draftApprovedCount / state.drafts.length) * 100)
      : 0

  const recentConversations = useMemo(
    () => state.conversations.slice(0, 4),
    [state.conversations]
  )

  const headerActions = useMemo(
    () => (
      <div className="flex items-center gap-2 shrink-0 flex-wrap">
        <ActionButton
          variant="outline"
          icon={<Settings className="w-4 h-4" aria-hidden="true" />}
          onClick={() => onNavigate?.('settings')}
          className="min-h-[44px] border-stone-300 text-stone-800 hover:bg-stone-100"
        >
          Settings Integrasi
        </ActionButton>
        <ActionButton
          variant="brand"
          icon={<Sliders className="w-4 h-4" aria-hidden="true" />}
          onClick={() => onNavigate?.('campaign', 1)}
          className="min-h-[44px]"
        >
          Buka Campaign Builder
        </ActionButton>
      </div>
    ),
    [onNavigate]
  )

  usePageHeader({
    category: 'Ringkasan Operasional',
    title: 'Dashboard Pipeline & Workflow',
    subtitle:
      'Pantau indikator kualitas pipeline, balasan masuk di Sales Inbox, dan daftar tindak lanjut.',
    actions: headerActions,
  })

  const showToast = (msg: string) => {
    setToastMessage(msg)
    window.setTimeout(() => setToastMessage(null), 2600)
  }

  const handleToggleTask = (taskId: string) => {
    toggleTaskComplete(taskId)
    showToast('Status tindak lanjut diperbarui.')
  }

  const kpiCards = [
    {
      id: 'qualified',
      label: 'Qualified Company Rate',
      value: `${metrics.qualificationRatePercent}%`,
      percent: metrics.qualificationRatePercent,
      detail: `${metrics.icpQualifiedCount} dari ${metrics.candidatesCount} perusahaan lolos ICP`,
      valueClass: 'text-stone-900',
      barClass: 'bg-stone-800',
    },
    {
      id: 'contacts',
      label: 'Contact Usability Rate',
      value: `${contactUsabilityPercent}%`,
      percent: contactUsabilityPercent,
      detail: `${metrics.channelEligibleCount} dari ${metrics.contactsReviewedCount} kontak siap dihubungi`,
      valueClass: 'text-[#007B8A]',
      barClass: 'bg-[#009BAD]',
    },
    {
      id: 'drafts',
      label: 'Draft Acceptance Rate',
      value: `${draftAcceptancePercent}%`,
      percent: draftAcceptancePercent,
      detail: `${metrics.draftApprovedCount} dari ${state.drafts.length} draf disetujui user`,
      valueClass: 'text-stone-900',
      barClass: 'bg-stone-700',
    },
    {
      id: 'replies',
      label: 'Reply & Meeting Rate',
      value: `${metrics.replyRatePercent}%`,
      percent: metrics.replyRatePercent,
      detail: `${metrics.simulatedReplyCount} balasan, ${metrics.meetingRequestedCount} meeting diminta`,
      valueClass: 'text-emerald-700',
      barClass: 'bg-emerald-600',
    },
  ]

  return (
    <div className="w-full max-w-[1600px] mx-auto pb-8">
      <div
        aria-label="Ringkasan dashboard bento grid"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4 items-stretch"
      >
        {/* Row 1: 4 Bento KPI Tiles */}
        {kpiCards.map((kpi) => (
          <section
            key={kpi.id}
            aria-label={kpi.label}
            className="md:col-span-1 lg:col-span-3 h-full p-5 rounded-2xl bg-white border border-stone-200 flex flex-col justify-between gap-3"
          >
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-stone-600">
                {kpi.label}
              </span>
              <span
                className={`text-3xl font-extrabold tabular-nums tracking-tight ${kpi.valueClass}`}
              >
                {kpi.value}
              </span>
            </div>

            <div className="flex flex-col gap-2">
              <div className="w-full h-1.5 rounded-full bg-stone-100 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${kpi.barClass}`}
                  style={{ width: `${Math.min(100, Math.max(0, kpi.percent))}%` }}
                />
              </div>
              <span className="text-xs text-stone-600 leading-snug">
                {kpi.detail}
              </span>
            </div>
          </section>
        ))}

        {/* Row 2 Left (7 cols): Balasan Masuk di Sales Inbox */}
        <section
          aria-labelledby="dashboard-inbox-heading"
          className="md:col-span-2 lg:col-span-7 h-full p-5 sm:p-6 rounded-2xl bg-white border border-stone-200 flex flex-col gap-4"
        >
          <div className="flex items-center justify-between gap-3 border-b border-stone-100 pb-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center text-[#007B8A] shrink-0">
                <Inbox className="w-4 h-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h2
                  id="dashboard-inbox-heading"
                  className="text-sm font-bold text-stone-900"
                >
                  Balasan Masuk di Sales Inbox
                </h2>
                <p className="text-xs text-stone-600">
                  Ringkasan percakapan prospek terbaru dan status tindak lanjutnya.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate?.('inbox')}
              className="min-h-[38px] px-2 text-xs font-bold text-[#00636F] hover:text-[#009BAD] cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#009BAD] rounded"
            >
              Buka Sales Inbox
            </button>
          </div>

          {recentConversations.length === 0 ? (
            <div className="flex-1 flex items-center justify-center p-5 rounded-xl bg-stone-50 border border-stone-200 text-center text-xs text-stone-600">
              Belum ada balasan masuk dari prospek. Kirim pesan dari Outreach Studio untuk memulai percakapan.
            </div>
          ) : (
            <div className="flex flex-col gap-2.5 flex-1">
              {recentConversations.map((conv) => {
                const company = state.companies.find((c) => c.id === conv.companyId)
                const contact = state.contacts.find((c) => c.id === conv.contactId)
                const lastMessage = conv.messages[conv.messages.length - 1]
                const style = OUTCOME_STYLES[conv.outcome] || {
                  label: conv.outcome,
                  badgeClass: 'bg-stone-100 text-stone-800 border-stone-200',
                }

                return (
                  <button
                    key={conv.id}
                    type="button"
                    onClick={() => onNavigate?.('inbox')}
                    className="min-h-[60px] p-3.5 rounded-xl bg-stone-50/50 hover:bg-stone-100/70 border border-stone-200 text-left flex items-start justify-between gap-3 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#009BAD]"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-bold text-stone-900 truncate">
                          {company?.name || 'Perusahaan'}
                        </span>
                        <span className="text-xs text-stone-600 truncate">
                          {contact?.personName || contact?.role || 'Kontak'}
                        </span>
                      </div>
                      {lastMessage && (
                        <p className="text-xs text-stone-600 line-clamp-1 mt-1">
                          {lastMessage.text}
                        </p>
                      )}
                    </div>
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border shrink-0 ${style.badgeClass}`}
                    >
                      {style.label}
                    </span>
                  </button>
                )
              })}
            </div>
          )}
        </section>

        {/* Row 2 Right (5 cols): Daftar Tindak Lanjut Interaktif */}
        <section
          aria-labelledby="dashboard-tasks-heading"
          className="md:col-span-2 lg:col-span-5 h-full p-5 sm:p-6 rounded-2xl bg-white border border-stone-200 flex flex-col gap-4"
        >
          <div className="flex items-center justify-between gap-3 border-b border-stone-100 pb-3">
            <div>
              <h2
                id="dashboard-tasks-heading"
                className="text-sm font-bold text-stone-900"
              >
                Daftar Tindak Lanjut
              </h2>
              <p className="text-xs text-stone-600">
                Checklist aksi lanjutan dari balasan prospek.
              </p>
            </div>
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 shrink-0">
              {state.tasks.filter((t) => !t.isCompleted).length} Tertunda
            </span>
          </div>

          {state.tasks.length === 0 ? (
            <div className="flex-1 flex items-center justify-center p-4 rounded-xl bg-stone-50 border border-stone-200 text-center text-xs text-stone-600">
              Tidak ada tugas tindak lanjut yang tertunda.
            </div>
          ) : (
            <div className="flex flex-col gap-2.5 flex-1">
              {state.tasks.map((task) => (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => handleToggleTask(task.id)}
                  aria-pressed={task.isCompleted}
                  className={`min-h-[56px] p-3.5 rounded-xl border flex items-start gap-3 text-left transition-colors cursor-pointer text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#009BAD] ${
                    task.isCompleted
                      ? 'bg-stone-50 border-stone-200 text-stone-600'
                      : 'bg-white hover:bg-stone-50 border-stone-300 text-stone-900'
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-md mt-0.5 border flex items-center justify-center shrink-0 transition-colors ${
                      task.isCompleted
                        ? 'bg-emerald-700 border-emerald-700 text-white'
                        : 'border-stone-400 bg-white'
                    }`}
                  >
                    {task.isCompleted && (
                      <Check className="w-3 h-3 stroke-[3]" aria-hidden="true" />
                    )}
                  </span>
                  <span className="flex-1 min-w-0">
                    <span
                      className={`font-semibold block truncate ${
                        task.isCompleted ? 'line-through text-stone-600' : 'text-stone-900'
                      }`}
                    >
                      {task.title}
                    </span>
                    <span className="text-[11px] text-stone-600 block mt-0.5">
                      {task.companyName} | Batas: {task.dueDate}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>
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

import React, { useId } from 'react'
import { AlertCircle, CheckCircle2, Clock } from 'lucide-react'
import { ActionButton, TextField } from '@/shared/ui'
import {
  formatReachoutScheduleSummary,
  REACHOUT_DAY_OPTIONS,
  REACHOUT_TIMEZONE_OPTIONS,
} from '../model/settings.rules'
import type {
  ReachoutDay,
  ReachoutScheduleSettings,
  ReachoutTimezone,
} from '../model/settings.types'

export interface ReachoutFeedback {
  type: 'success' | 'error'
  message: string
}

export interface ReachoutScheduleSectionProps {
  reachout: ReachoutScheduleSettings
  onChange: (next: ReachoutScheduleSettings) => void
  onSaveSection: () => void
  feedback?: ReachoutFeedback
  isSaving?: boolean
}

export const ReachoutScheduleSection: React.FC<ReachoutScheduleSectionProps> = ({
  reachout,
  onChange,
  onSaveSection,
  feedback,
  isSaving = false,
}) => {
  const timezoneSelectId = useId()
  const summaryText = formatReachoutScheduleSummary(reachout)

  const handleToggleDay = (dayId: ReachoutDay) => {
    const exists = reachout.activeDays.includes(dayId)
    const nextDays = exists
      ? reachout.activeDays.filter((item) => item !== dayId)
      : [...reachout.activeDays, dayId]
    onChange({
      ...reachout,
      activeDays: nextDays,
    })
  }

  return (
    <section
      aria-labelledby="settings-reachout-heading"
      className="min-w-0 p-5 sm:p-6 rounded-2xl bg-white border border-stone-200 flex flex-col gap-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center text-[#007B8A] shrink-0">
            <Clock className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h2 id="settings-reachout-heading" className="text-sm font-bold text-stone-900">
              Waktu & Jadwal Reachout
            </h2>
            <p className="text-xs text-stone-600 mt-0.5">
              Tentukan jam dan hari kerja agar outreach otomatis terkirim di waktu yang tepat.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onChange({ ...reachout, enabled: !reachout.enabled })}
          aria-pressed={reachout.enabled}
          className={`min-h-[44px] px-4 py-2 rounded-full text-xs font-bold border transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#009BAD] ${
            reachout.enabled
              ? 'bg-[#E0F4F6] text-[#00636F] border-[#009BAD]/40 hover:bg-[#d2eef1]'
              : 'bg-stone-100 text-stone-700 border-stone-300 hover:bg-stone-200'
          }`}
        >
          {reachout.enabled ? 'Jadwal Aktif' : 'Jadwal Dijeda'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-5 flex flex-col gap-2">
          <span className="text-sm font-semibold text-stone-900">
            Hari Aktif Reachout
          </span>
          <div
            role="group"
            aria-label="Pilih hari aktif reachout"
            className="flex flex-wrap gap-1.5"
          >
            {REACHOUT_DAY_OPTIONS.map((day) => {
              const isSelected = reachout.activeDays.includes(day.id)
              return (
                <button
                  key={day.id}
                  type="button"
                  onClick={() => handleToggleDay(day.id)}
                  aria-pressed={isSelected}
                  aria-label={day.fullLabel}
                  className={`min-w-[44px] min-h-[44px] px-3 rounded-xl border text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#009BAD] ${
                    isSelected
                      ? 'bg-[#E0F4F6] text-[#00636F] border-[#009BAD]/50'
                      : 'bg-white text-stone-700 border-stone-300 hover:bg-stone-50'
                  }`}
                >
                  {day.shortLabel}
                </button>
              )
            })}
          </div>
          <p className="text-xs text-stone-600 mt-1">
            Ringkasan jadwal: <span className="font-semibold text-stone-900">{summaryText}</span>
          </p>
        </div>

        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <TextField
            label="Jam Mulai Reachout"
            type="time"
            value={reachout.startTime}
            onChange={(e) =>
              onChange({
                ...reachout,
                startTime: e.target.value,
              })
            }
            helperText="Awal jendela pengiriman"
          />

          <TextField
            label="Jam Selesai Reachout"
            type="time"
            value={reachout.endTime}
            onChange={(e) =>
              onChange({
                ...reachout,
                endTime: e.target.value,
              })
            }
            helperText="Batas akhir pengiriman"
          />

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor={timezoneSelectId}
              className="text-sm font-semibold text-stone-900 select-none"
            >
              Zona Waktu
            </label>
            <select
              id={timezoneSelectId}
              value={reachout.timezone}
              onChange={(e) =>
                onChange({
                  ...reachout,
                  timezone: e.target.value as ReachoutTimezone,
                })
              }
              className="w-full min-h-[44px] rounded-xl bg-white border border-stone-500 hover:border-stone-700 px-3.5 text-sm text-stone-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#009BAD]"
            >
              {REACHOUT_TIMEZONE_OPTIONS.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
            <p className="text-xs text-stone-600 leading-relaxed">
              Mengikuti zona waktu prospek
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-stone-100">
        <ActionButton
          variant="secondary"
          onClick={onSaveSection}
          disabled={isSaving}
          className="min-h-[44px] self-start"
        >
          Simpan Jadwal Reachout
        </ActionButton>

        {feedback && (
          <div
            role={feedback.type === 'error' ? 'alert' : 'status'}
            className={`p-3 rounded-xl border text-xs flex items-start gap-2 ${
              feedback.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-rose-50 border-rose-200 text-rose-900'
            }`}
          >
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <span>{feedback.message}</span>
          </div>
        )}
      </div>
    </section>
  )
}

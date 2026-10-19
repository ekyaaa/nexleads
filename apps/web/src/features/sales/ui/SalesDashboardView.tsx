import React, { useState } from 'react'
import {
  Check,
  Building2,
  MapPin,
  CheckCircle2,
  CalendarCheck,
  TrendingUp,
} from 'lucide-react'
import { useNexLeadsStore } from '@/features/store'
import { usePageHeader } from '@/shared/ui'
import { deriveFunnelMetrics } from '../model/funnel.rules'

export const SalesDashboardView: React.FC = () => {
  const {
    state,
    toggleTaskComplete,
  } = useNexLeadsStore()

  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const metrics = deriveFunnelMetrics(state)

  usePageHeader({
    category: 'Analytics & Performance Overview',
    title: 'Executive Campaign Dashboard',
    subtitle:
      'Pantau ringkasan performa kampanye, konversi prospek B2B, dan sebaran kawasan industri.',
  })

  const handleToggleTask = (taskId: string) => {
    toggleTaskComplete(taskId)
    setToastMessage('✓ Status tugas berhasil diperbarui')
    setTimeout(() => setToastMessage(null), 2500)
  }

  // Industrial zone distribution calculation
  const totalCompanies = state.companies.length
  const cikarangCount = state.companies.filter((c) =>
    c.location.toLowerCase().includes('cikarang') || c.location.toLowerCase().includes('bekasi')
  ).length
  const karawangCount = state.companies.filter((c) =>
    c.location.toLowerCase().includes('karawang')
  ).length
  const centralJavaCount = state.companies.filter((c) =>
    c.location.toLowerCase().includes('semarang') || c.location.toLowerCase().includes('kendal')
  ).length
  const eastJavaCount = state.companies.filter((c) =>
    c.location.toLowerCase().includes('surabaya') || c.location.toLowerCase().includes('gresik')
  ).length

  const cikarangPercent = totalCompanies > 0 ? Math.round((cikarangCount / totalCompanies) * 100) : 0
  const karawangPercent = totalCompanies > 0 ? Math.round((karawangCount / totalCompanies) * 100) : 0
  const centralJavaPercent = totalCompanies > 0 ? Math.round((centralJavaCount / totalCompanies) * 100) : 0
  const eastJavaPercent = totalCompanies > 0 ? Math.round((eastJavaCount / totalCompanies) * 100) : 0

  return (
    <div className="w-full flex flex-col gap-6 max-w-[1600px] mx-auto pb-8 animate-fade-in">
      {/* 1. Top 4 Executive KPI Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {/* Metric 1: Verification Rate */}
        <div className="p-5 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col justify-between h-28">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-stone-400 uppercase tracking-wider">
              Verification Rate
            </span>
            <Building2 className="w-4 h-4 text-stone-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-stone-900">
              {metrics.verificationRatePercent}%
            </span>
            <span className="text-[11px] text-emerald-600 font-semibold">
              {metrics.officialVerifiedCount}/{metrics.candidatesCount} Badan Usaha
            </span>
          </div>
          <p className="text-[11px] text-stone-400">Pabrik berbadan hukum resmi terverifikasi</p>
        </div>

        {/* Metric 2: ICP Qualification Rate */}
        <div className="p-5 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col justify-between h-28">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-stone-400 uppercase tracking-wider">
              ICP Qualification Rate
            </span>
            <TrendingUp className="w-4 h-4 text-[#009BAD]" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-[#009BAD]">
              {metrics.qualificationRatePercent}%
            </span>
            <span className="text-[11px] text-teal-700 font-semibold">
              {metrics.icpQualifiedCount} Qualified
            </span>
          </div>
          <p className="text-[11px] text-stone-400">Skor fit ≥ 70 poin sesuai profil solusi</p>
        </div>

        {/* Metric 3: Outreach Readiness Rate */}
        <div className="p-5 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col justify-between h-28">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-stone-400 uppercase tracking-wider">
              Outreach Readiness
            </span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-emerald-600">
              {metrics.channelEligibleCount} PIC
            </span>
            <span className="text-[11px] text-stone-500 font-semibold">
              Siap Kontak
            </span>
          </div>
          <p className="text-[11px] text-stone-400">Kanal WhatsApp & Email terverifikasi</p>
        </div>

        {/* Metric 4: Meeting Conversion */}
        <div className="p-5 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col justify-between h-28">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-stone-400 uppercase tracking-wider">
              Meeting Conversion
            </span>
            <CalendarCheck className="w-4 h-4 text-teal-600" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-teal-800">
              {metrics.meetingRequestedCount}
            </span>
            <span className="text-[11px] text-teal-700 font-semibold">
              Terjadwal
            </span>
          </div>
          <p className="text-[11px] text-stone-400">Diskusi eksplorasi teknis & demo solusi</p>
        </div>
      </div>

      {/* 2. Main Executive Grid: Geographic Distribution & Pending Follow-up Tasks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Geographic Distribution Card */}
        <div className="p-6 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col gap-5">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-teal-50 flex items-center justify-center text-[#009BAD]">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-stone-900">
                  Sebaran Geografis Kawasan Industri
                </h3>
                <p className="text-xs text-stone-400">
                  Distribusi konsentrasi pabrik target di kawasan industri strategis
                </p>
              </div>
            </div>
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-stone-100 text-stone-700">
              {totalCompanies} Target Pabrik
            </span>
          </div>

          <div className="flex flex-col gap-4 text-xs">
            {/* Zone 1: Cikarang & Bekasi */}
            <div>
              <div className="flex justify-between font-semibold text-stone-700 mb-1.5">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#009BAD]" />
                  <span>Cikarang & Bekasi (GIIC, Jababeka, MM2100)</span>
                </span>
                <span className="font-bold text-stone-900">{cikarangCount} Pabrik ({cikarangPercent}%)</span>
              </div>
              <div className="w-full h-2.5 bg-stone-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#009BAD] rounded-full transition-all duration-500"
                  style={{ width: `${cikarangPercent}%` }}
                />
              </div>
            </div>

            {/* Zone 2: Karawang */}
            <div>
              <div className="flex justify-between font-semibold text-stone-700 mb-1.5">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span>Karawang (KIIC, Surya Cipta)</span>
                </span>
                <span className="font-bold text-stone-900">{karawangCount} Pabrik ({karawangPercent}%)</span>
              </div>
              <div className="w-full h-2.5 bg-stone-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                  style={{ width: `${karawangPercent}%` }}
                />
              </div>
            </div>

            {/* Zone 3: Semarang & Kendal */}
            <div>
              <div className="flex justify-between font-semibold text-stone-700 mb-1.5">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-teal-600" />
                  <span>Jawa Tengah (Kendal KIP, Semarang Wijayakusuma)</span>
                </span>
                <span className="font-bold text-stone-900">{centralJavaCount} Pabrik ({centralJavaPercent}%)</span>
              </div>
              <div className="w-full h-2.5 bg-stone-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-teal-600 rounded-full transition-all duration-500"
                  style={{ width: `${centralJavaPercent}%` }}
                />
              </div>
            </div>

            {/* Zone 4: Surabaya & Gresik */}
            <div>
              <div className="flex justify-between font-semibold text-stone-700 mb-1.5">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-500" />
                  <span>Jawa Timur (SIER Surabaya, JIIPE Gresik)</span>
                </span>
                <span className="font-bold text-stone-900">{eastJavaCount} Pabrik ({eastJavaPercent}%)</span>
              </div>
              <div className="w-full h-2.5 bg-stone-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-amber-500 rounded-full transition-all duration-500"
                  style={{ width: `${eastJavaPercent}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Follow-up Tasks Checklist */}
        <div className="p-6 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-stone-900">
                Tugas Tindak Lanjut (Follow-Up Tasks)
              </h3>
              <p className="text-xs text-stone-400">
                Aksi prioritas tim sales untuk memproses prospek pabrik
              </p>
            </div>
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
              {state.tasks.filter((t) => !t.isCompleted).length} Tertunda
            </span>
          </div>

          <div className="flex flex-col gap-2.5">
            {state.tasks.map((task) => (
              <div
                key={task.id}
                onClick={() => handleToggleTask(task.id)}
                className={`p-3 rounded-xl border flex items-start gap-3 transition-all cursor-pointer text-xs ${
                  task.isCompleted
                    ? 'bg-stone-50/60 border-stone-200/60 text-stone-400'
                    : 'bg-white hover:bg-stone-50 border-stone-200/80 text-stone-800 shadow-2xs'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-md mt-0.5 border flex items-center justify-center shrink-0 transition-colors ${
                    task.isCompleted
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : 'border-stone-300 bg-white'
                  }`}
                >
                  {task.isCompleted && <Check className="w-3 h-3 stroke-[3]" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p
                    className={`font-semibold truncate ${
                      task.isCompleted ? 'line-through text-stone-400' : 'text-stone-800'
                    }`}
                  >
                    {task.title}
                  </p>
                  <span className="text-[10px] text-stone-400 block mt-0.5">
                    {task.companyName} • Batas: {task.dueDate}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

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

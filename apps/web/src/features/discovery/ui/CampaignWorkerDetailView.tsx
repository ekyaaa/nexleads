import React, { useState, useMemo } from 'react'
import {
  ArrowLeft,
  Terminal,
  Play,
  Square,
  CheckCircle2,
  Clock,
  Coins,
  Building2,
  ShieldCheck,
  Activity,
  Layers,
  ChevronRight,
  Users,
} from 'lucide-react'
import { usePageHeader } from '@/shared/ui'
import { useNexLeadsStore } from '@/features/store'
import { DiscoveryExecutionModal } from './DiscoveryExecutionModal'
import { getCampaignWorkerMetrics } from './CampaignWorkerMonitoring'

export interface CampaignWorkerDetailViewProps {
  campaignId?: string
  onBackToLeads: () => void
  onNavigateToCompany?: (companyId: string) => void
}

interface TaskQueueItem {
  id: string
  title: string
  targetScope: string
  step: string
  status: 'in_progress' | 'queued' | 'completed'
  progress?: number
  timeEstimate?: string
}

const INITIAL_TASK_QUEUE: TaskQueueItem[] = [
  {
    id: 'queue-01',
    title: 'Pencarian Entitas Pabrik Presisi di Kawasan GIIC',
    targetScope: 'GIIC Cikarang • Blok AA-CC (Subsektor Otomotif & Heavy Machining)',
    step: 'Tahap 3/4: Ekstraksi direktori kawasan & validasi lokasi',
    status: 'in_progress',
    progress: 78,
    timeEstimate: 'Est. 2m tersisa',
  },
  {
    id: 'queue-02',
    title: 'Cross-Check OSS & Legalitas KBLI 25920',
    targetScope: 'PT Sinar Presisi Prima • KBLI Jasa Fabrikasi Logam',
    step: 'Verifikasi Nomor Induk Berusaha (NIB) dan status badan hukum aktif',
    status: 'queued',
    timeEstimate: 'Berikutnya',
  },
  {
    id: 'queue-03',
    title: 'Identifikasi Kontak Plant Manager & Technical Buyer',
    targetScope: 'Target: PT Dharma Polimetal & PT Menara Terus Makmur',
    step: 'Ekstraksi nama pengambil keputusan & kesiapan kanal komunikasi resmi',
    status: 'queued',
    timeEstimate: 'Dalam antrean',
  },
  {
    id: 'queue-04',
    title: 'Evaluasi Pembobotan ICP Fit Score (Target ≥ 70%)',
    targetScope: 'Mesin CNC 5-Axis (35%), ISO 9001 (25%), Omzet (25%), KBLI (15%)',
    step: 'Kalkulasi multikriteria kesesuaian solusi penawaran kampanye',
    status: 'queued',
    timeEstimate: 'Dalam antrean',
  },
  {
    id: 'queue-05',
    title: 'Pemindaian Direktori Kawasan MM2100 Blok C & D',
    targetScope: 'MM2100 Industrial Town Cikarang Barat',
    step: '12 entitas pabrik berhasil diidentifikasi dan discore',
    status: 'completed',
    timeEstimate: 'Selesai 12m lalu',
  },
  {
    id: 'queue-06',
    title: 'Validasi Badan Usaha Resmi PT Dharma Polimetal Tbk',
    targetScope: 'Kawasan Industri Delta Silicon 1, Lippo Cikarang',
    step: 'Terverifikasi Official Company • KBLI 29300 • Fit Score 92/100',
    status: 'completed',
    timeEstimate: 'Selesai 24m lalu',
  },
]

interface WorkerEventLog {
  id: string
  timestamp: string
  level: 'INFO' | 'SCAN' | 'OSS' | 'ICP' | 'SUCCESS'
  message: string
}

const INITIAL_EVENT_LOGS: WorkerEventLog[] = [
  {
    id: 'log-1',
    timestamp: '18:15:02',
    level: 'INFO',
    message: 'Worker instance worker-crawl-01 diinisialisasi untuk kampanye Cikarang Precision',
  },
  {
    id: 'log-2',
    timestamp: '18:16:30',
    level: 'SCAN',
    message: 'Memindai direktori kawasan industri MM2100 & GIIC Deltamas (Cikarang Pusat)',
  },
  {
    id: 'log-3',
    timestamp: '18:18:14',
    level: 'OSS',
    message: 'Cross-check entitas PT Dharma Polimetal Tbk di registri Kemenkumham & OSS (KBLI 29300)',
  },
  {
    id: 'log-4',
    timestamp: '18:19:45',
    level: 'ICP',
    message: 'Evaluasi kriteria ICP: Mesin CNC multi-axis [VALID], ISO 9001:2015 [VALID], Omzet [MATCH]',
  },
  {
    id: 'log-5',
    timestamp: '18:20:10',
    level: 'SUCCESS',
    message: 'PT Dharma Polimetal Tbk lolos kualifikasi dengan ICP Fit Score: 92/100',
  },
  {
    id: 'log-6',
    timestamp: '18:22:18',
    level: 'SCAN',
    message: 'Memulai pemindaian tenant kawasan industri GIIC Blok AA-CC (Pabrik Komponen Otomotif)',
  },
  {
    id: 'log-7',
    timestamp: '18:24:05',
    level: 'INFO',
    message: 'Menghubungkan ke parser profil web untuk PT Sinar Presisi Prima & PT Musashi Auto Parts',
  },
  {
    id: 'log-8',
    timestamp: '18:25:40',
    level: 'SUCCESS',
    message: 'Mengekstraksi kontak decision maker (Plant Manager & Procurement) dari direktori pabrik',
  },
]

export const CampaignWorkerDetailView: React.FC<CampaignWorkerDetailViewProps> = ({
  campaignId,
  onBackToLeads,
  onNavigateToCompany,
}) => {
  const { state, toggleCampaignRunning } = useNexLeadsStore()
  const [isExecutionModalOpen, setIsExecutionModalOpen] = useState(false)
  const [logFilter, setLogFilter] = useState<'all' | 'INFO' | 'SCAN' | 'SUCCESS'>('all')

  // Find target campaign or fallback to active campaign
  const campaign = useMemo(() => {
    if (campaignId) {
      const found = state.campaigns.find((c) => c.id === campaignId)
      if (found) return found
    }
    return state.campaign
  }, [campaignId, state.campaigns, state.campaign])

  const isRunning = campaign.status === 'running' || campaign.status === 'active'
  const metrics = getCampaignWorkerMetrics(campaign.id, isRunning, state.companies.length)

  // Header configuration
  usePageHeader({
    category: 'Worker & Discovery Engine • Live Activity',
    title: `Worker Discovery: ${campaign.name}`,
    subtitle: `Pemantauan status eksekusi, antrean crawling kawasan industri, penggunaan token, dan hasil validasi prospek secara langsung.`,
    actions: (
      <div className="flex items-center gap-2 flex-wrap">
        <button
          type="button"
          onClick={onBackToLeads}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-stone-200 text-stone-700 hover:bg-stone-50 text-xs font-semibold transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali ke Leads</span>
        </button>

        {isRunning ? (
          <button
            type="button"
            onClick={() => toggleCampaignRunning(campaign.id, false)}
            title="Hentikan sementara worker ini"
            className="inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-1.5 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 transition-colors cursor-pointer shadow-2xs"
          >
            <Square className="w-3 h-3 fill-rose-600 text-rose-600" />
            <span>Stop Worker</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => toggleCampaignRunning(campaign.id, true)}
            title="Jalankan kembali worker ini"
            className="inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-1.5 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 transition-colors cursor-pointer shadow-2xs"
          >
            <Play className="w-3 h-3 fill-emerald-600 text-emerald-600" />
            <span>Jalankan Worker</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => setIsExecutionModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-stone-900 hover:bg-black text-white text-xs font-semibold transition-colors cursor-pointer shadow-xs"
        >
          <Terminal className="w-3.5 h-3.5 text-[#009BAD]" />
          <span>Buka Live Console</span>
        </button>
      </div>
    ),
  })

  const filteredLogs = useMemo(() => {
    if (logFilter === 'all') return INITIAL_EVENT_LOGS
    return INITIAL_EVENT_LOGS.filter((l) => l.level === logFilter)
  }, [logFilter])

  return (
    <div className="w-full flex flex-col gap-6 max-w-[1600px] mx-auto pb-12">
      {/* ========================================================
          ZONA 1: HEADER METRIK OPERASIONAL & LIVE STATE
         ======================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Card 1: State Worker Saat Ini */}
        <div className="p-4 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">
              State Worker Saat Ini
            </span>
            <div className="flex items-center gap-1.5">
              <span
                className={`w-2 h-2 rounded-full ${
                  isRunning ? 'bg-emerald-500 animate-ping' : 'bg-amber-400'
                }`}
              />
              <span
                className={`text-[11px] font-bold ${
                  isRunning ? 'text-emerald-700' : 'text-amber-700'
                }`}
              >
                {isRunning ? 'Aktif Berjalan' : 'Dijeda (Paused)'}
              </span>
            </div>
          </div>
          <div>
            <span className="text-base font-bold text-stone-900 line-clamp-1">
              {isRunning ? 'Crawling Kawasan GIIC & MM2100' : 'Worker Standby'}
            </span>
            <p className="text-[11px] text-stone-500 mt-0.5 line-clamp-1">
              Sub-proses: Validasi OSS NIB & Kontak PIC
            </p>
          </div>
        </div>

        {/* Card 2: Perusahaan Dicari & Kualifikasi */}
        <div className="p-4 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">
              Pabrik Ditemukan
            </span>
            <div className="w-6 h-6 rounded-lg bg-teal-50 text-[#009BAD] flex items-center justify-center">
              <Building2 className="w-3.5 h-3.5" />
            </div>
          </div>
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-bold text-stone-900">{metrics.companiesSearched}</span>
              <span className="text-[11px] text-stone-400">Pabrik & Direktori</span>
            </div>
            <p className="text-[11px] text-stone-500 mt-0.5">
              18 Lolos Kriteria ICP (Fit Score ≥ 70)
            </p>
          </div>
        </div>

        {/* Card 3: Total Kontak Ditemukan */}
        <div className="p-4 rounded-2xl bg-white border border-[#009BAD]/40 shadow-xs flex flex-col justify-between gap-3 ring-1 ring-[#009BAD]/10">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">
              Total Kontak Didapatkan
            </span>
            <div className="w-6 h-6 rounded-lg bg-teal-50 text-[#009BAD] flex items-center justify-center">
              <Users className="w-3.5 h-3.5" />
            </div>
          </div>
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-bold text-[#009BAD]">{metrics.contactsFound}</span>
              <span className="text-[11px] text-stone-400">Kontak</span>
            </div>
            <p className="text-[11px] text-stone-600 font-medium mt-0.5 truncate" title={`${metrics.waContactsCount} WhatsApp • ${metrics.emailContactsCount} Email`}>
              <span className="text-emerald-700 font-semibold">{metrics.waContactsCount} WhatsApp</span> • <span className="text-[#00636F] font-semibold">{metrics.emailContactsCount} Email</span>
            </p>
          </div>
        </div>

        {/* Card 4: Penggunaan Token LLM */}
        <div className="p-4 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">
              Konsumsi Token LLM
            </span>
            <div className="w-6 h-6 rounded-lg bg-teal-50 text-[#009BAD] flex items-center justify-center">
              <Coins className="w-3.5 h-3.5" />
            </div>
          </div>
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-bold text-stone-900">{metrics.totalTokens}</span>
              <span className="text-[11px] text-stone-400">Tokens</span>
            </div>
            <p className="text-[11px] text-stone-500 mt-0.5">
              Input: 34.1k • Output: 14.1k (92% hit)
            </p>
          </div>
        </div>

        {/* Card 5: Durasi & Throughput */}
        <div className="p-4 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">
              Durasi & Kecepatan
            </span>
            <div className="w-6 h-6 rounded-lg bg-teal-50 text-[#009BAD] flex items-center justify-center">
              <Clock className="w-3.5 h-3.5" />
            </div>
          </div>
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-bold text-stone-900">{metrics.duration}</span>
              <span className="text-[11px] text-stone-400">Runtime aktif</span>
            </div>
            <p className="text-[11px] text-stone-500 mt-0.5">
              Kecepatan: ~3.2 entitas/menit
            </p>
          </div>
        </div>
      </div>

      {/* ========================================================
          ZONA 2: TASK QUEUE & LIVE EVENT STREAM LOGS
         ======================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Kolom Kiri (7 Kolom): Task Queue (Antrean Tugas) */}
        <div className="lg:col-span-7 rounded-2xl bg-white border border-stone-200/80 shadow-xs p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-teal-50 text-[#009BAD] flex items-center justify-center">
                <Layers className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-stone-900">
                  Antrean Tugas Worker (Task Queue)
                </h3>
                <p className="text-[11px] text-stone-500">
                  Urutan eksekusi pemindaian kawasan, verifikasi entitas, dan scoring ICP
                </p>
              </div>
            </div>
            <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-600">
              6 Tugas Terdaftar
            </span>
          </div>

          <div className="flex flex-col gap-3">
            {INITIAL_TASK_QUEUE.map((item) => {
              const isInProgress = item.status === 'in_progress'
              const isCompleted = item.status === 'completed'

              return (
                <div
                  key={item.id}
                  className={`p-3.5 rounded-xl border transition-all ${
                    isInProgress
                      ? 'bg-teal-50/30 border-[#009BAD] ring-1 ring-[#009BAD]/20'
                      : isCompleted
                      ? 'bg-stone-50/50 border-stone-200/70 opacity-80'
                      : 'bg-white border-stone-200/70 hover:border-stone-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        {isInProgress ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-100 text-[#00636F]">
                            <Activity className="w-3 h-3 animate-pulse" />
                            <span>Sedang Berjalan</span>
                          </span>
                        ) : isCompleted ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Selesai</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-stone-100 text-stone-500">
                            <Clock className="w-3 h-3" />
                            <span>Dalam Antrean</span>
                          </span>
                        )}
                        <span className="text-xs font-bold text-stone-900 truncate">
                          {item.title}
                        </span>
                      </div>

                      <p className="text-[11px] text-stone-600 font-medium mt-1">
                        {item.targetScope}
                      </p>
                      <p className="text-[11px] text-stone-400 mt-0.5">
                        {item.step}
                      </p>
                    </div>

                    <span className="text-[10px] font-semibold text-stone-500 shrink-0">
                      {item.timeEstimate}
                    </span>
                  </div>

                  {isInProgress && item.progress !== undefined && (
                    <div className="mt-3">
                      <div className="flex items-center justify-between text-[10px] font-semibold text-stone-600 mb-1">
                        <span>Progress Eksekusi</span>
                        <span>{item.progress}%</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-stone-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#009BAD] transition-all duration-500"
                          style={{ width: `${item.progress}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* Kolom Kanan (5 Kolom): Live Event Feed Logs */}
        <div className="lg:col-span-5 rounded-2xl bg-stone-900 border border-stone-800 shadow-md p-5 flex flex-col gap-3 text-stone-100">
          <div className="flex items-center justify-between border-b border-stone-800 pb-3">
            <div className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-[#009BAD]" />
              <h3 className="text-xs font-bold text-white tracking-tight">
                Live Event Stream
              </h3>
            </div>
            <div className="flex items-center gap-1.5 text-[10px]">
              <button
                type="button"
                onClick={() => setLogFilter('all')}
                className={`px-2 py-0.5 rounded-md font-semibold transition-colors cursor-pointer ${
                  logFilter === 'all'
                    ? 'bg-[#009BAD] text-white'
                    : 'bg-stone-800 text-stone-400 hover:text-white'
                }`}
              >
                Semua
              </button>
              <button
                type="button"
                onClick={() => setLogFilter('SCAN')}
                className={`px-2 py-0.5 rounded-md font-semibold transition-colors cursor-pointer ${
                  logFilter === 'SCAN'
                    ? 'bg-[#009BAD] text-white'
                    : 'bg-stone-800 text-stone-400 hover:text-white'
                }`}
              >
                Scan
              </button>
              <button
                type="button"
                onClick={() => setLogFilter('SUCCESS')}
                className={`px-2 py-0.5 rounded-md font-semibold transition-colors cursor-pointer ${
                  logFilter === 'SUCCESS'
                    ? 'bg-[#009BAD] text-white'
                    : 'bg-stone-800 text-stone-400 hover:text-white'
                }`}
              >
                Hasil
              </button>
            </div>
          </div>

          {/* Console Output Terminal */}
          <div className="font-mono text-[11px] leading-relaxed flex flex-col gap-2.5 overflow-y-auto max-h-[460px] pr-1">
            {filteredLogs.map((log) => {
              let badgeColor = 'text-stone-400'
              if (log.level === 'SUCCESS') badgeColor = 'text-emerald-400 font-bold'
              else if (log.level === 'SCAN') badgeColor = 'text-cyan-300 font-bold'
              else if (log.level === 'OSS') badgeColor = 'text-amber-400 font-bold'
              else if (log.level === 'ICP') badgeColor = 'text-[#38bdf8] font-bold'

              return (
                <div key={log.id} className="flex items-start gap-2">
                  <span className="text-stone-500 shrink-0 select-none">
                    [{log.timestamp}]
                  </span>
                  <span className={`${badgeColor} shrink-0`}>
                    [{log.level}]
                  </span>
                  <span className="text-stone-300 break-words">
                    {log.message}
                  </span>
                </div>
              )
            })}
          </div>

          <div className="pt-2 border-t border-stone-800 flex items-center justify-between text-[10px] text-stone-400">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>Realtime event listener aktif</span>
            </span>
            <span>7 event terproses</span>
          </div>
        </div>
      </div>

      {/* ========================================================
          ZONA 3: TABEL HASIL PROSPEK YANG SUDAH DIBERIKAN WORKER
         ======================================================== */}
      <div className="rounded-2xl bg-white border border-stone-200/80 shadow-xs p-5 flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-100 pb-3">
          <div>
            <h3 className="text-xs font-bold text-stone-900">
              Hasil Prospek yang Ditemukan oleh Worker
            </h3>
            <p className="text-[11px] text-stone-500">
              Daftar entitas pabrik terverifikasi yang berhasil discore sesuai kriteria ICP kampanye
            </p>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-teal-50 text-[#00636F] border border-teal-200/60 self-start sm:self-auto">
            {state.companies.length} Pabrik Tersedia
          </span>
        </div>

        {/* Candidate Companies Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-stone-200 text-[11px] font-bold text-stone-400 uppercase tracking-wider">
                <th className="py-2.5 px-3">Perusahaan & Lokasi</th>
                <th className="py-2.5 px-3">Sektor & Sub-Industri</th>
                <th className="py-2.5 px-3">KBLI & Legalitas</th>
                <th className="py-2.5 px-3">ICP Fit Score</th>
                <th className="py-2.5 px-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-xs">
              {state.companies.map((company) => {
                return (
                  <tr
                    key={company.id}
                    className="hover:bg-stone-50/70 transition-colors group"
                  >
                    <td className="py-3 px-3">
                      <div className="font-bold text-stone-900 group-hover:text-[#009BAD] transition-colors">
                        {company.name}
                      </div>
                      <div className="text-[11px] text-stone-500 mt-0.5">
                        {company.location}
                      </div>
                    </td>

                    <td className="py-3 px-3">
                      <span className="font-semibold text-stone-800">
                        {company.industry}
                      </span>
                      <div className="text-[11px] text-stone-400 mt-0.5">
                        {company.subIndustry}
                      </div>
                    </td>

                    <td className="py-3 px-3">
                      <div className="inline-flex items-center gap-1 text-[11px] font-medium text-stone-700 bg-stone-100 px-2 py-0.5 rounded-md">
                        <ShieldCheck className="w-3 h-3 text-emerald-600" />
                        <span>KBLI 25920 Resmi</span>
                      </div>
                    </td>

                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-xs font-bold px-2 py-0.5 rounded-md ${
                            company.fitScore >= 80
                              ? 'bg-teal-50 text-[#00636F] border border-teal-200/80 font-bold'
                              : company.fitScore >= 70
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/80 font-bold'
                              : 'bg-amber-50 text-amber-700 border border-amber-200/80'
                          }`}
                        >
                          {company.fitScore}/100
                        </span>
                        <span className="text-[10px] text-stone-400">
                          {company.fitScore >= 70 ? 'High Fit' : 'Moderate'}
                        </span>
                      </div>
                    </td>

                    <td className="py-3 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          if (onNavigateToCompany) {
                            onNavigateToCompany(company.id)
                          }
                        }}
                        className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1 rounded-full border border-stone-200 hover:border-stone-300 hover:bg-white text-stone-700 transition-all cursor-pointer shadow-2xs"
                      >
                        <span>Lihat Profil</span>
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Discovery Live Simulation Modal */}
      <DiscoveryExecutionModal
        isOpen={isExecutionModalOpen}
        onClose={() => setIsExecutionModalOpen(false)}
        campaignName={campaign.name}
      />
    </div>
  )
}

import React, { useState, useEffect, useRef } from 'react'
import {
  Terminal,
  Minimize2,
  Maximize2,
  X,
  CheckCircle2,
  Cpu,
  Building2,
  ShieldCheck,
  UserCheck,
  Sparkles,
  ArrowRight,
} from 'lucide-react'
import { ActionButton } from '@/shared/ui'

export interface DiscoveryExecutionModalProps {
  isOpen: boolean
  onClose: () => void
  onComplete?: () => void
  mode?: 'discovery' | 'contacts'
  campaignName?: string
}

interface StepItem {
  id: number
  title: string
  desc: string
  icon: React.ElementType
}

const DISCOVERY_STEPS: StepItem[] = [
  {
    id: 1,
    title: 'Direktori Kawasan Industri',
    desc: 'Crawl direktori GIIC Cikarang, MM2100 & Karawang KIIC',
    icon: Building2,
  },
  {
    id: 2,
    title: 'Verifikasi KBLI & Legalitas OSS',
    desc: 'Validasi entitas resmi PT dan status KBLI 25920 / 28111',
    icon: ShieldCheck,
  },
  {
    id: 3,
    title: 'ICP Fit Weight Scoring',
    desc: 'Evaluasi kesesuaian kapasitas CNC, sertifikasi ISO & omzet',
    icon: Cpu,
  },
  {
    id: 4,
    title: 'Ekstraksi Decision Maker',
    desc: 'Identifikasi Plant Manager & kesiapan izin kanal WhatsApp',
    icon: UserCheck,
  },
]

const CONTACT_STEPS: StepItem[] = [
  {
    id: 1,
    title: 'Struktur Organisasi Pabrik',
    desc: 'Inspeksi hierarki manajemen produksi & workshop maintenance',
    icon: Building2,
  },
  {
    id: 2,
    title: 'Pencocokan Peran Manajerial',
    desc: 'Identifikasi posisi Plant Manager, Kepala Workshop, Procurement',
    icon: Cpu,
  },
  {
    id: 3,
    title: 'Verifikasi Nomor WhatsApp',
    desc: 'Validasi nomor aktif berbadan usaha via provider check',
    icon: ShieldCheck,
  },
  {
    id: 4,
    title: 'Consent & Dossier Generation',
    desc: 'Penyusunan bukti referensi grounding & status kepatuhan',
    icon: UserCheck,
  },
]

const DISCOVERY_LOGS = [
  { time: '00:01', text: '📡 Inisialisasi discovery agent untuk kawasan Cikarang, Bekasi & Karawang...', type: 'info' },
  { time: '00:02', text: '🔍 Membuka direktori Kawasan Industri GIIC Cikarang & MM2100...', type: 'info' },
  { time: '00:03', text: '🏢 Entitas terdeteksi: PT Cikarang Presisi Komponen (KBLI 25920: Jasa Fabrikasi Logam Presisi)', type: 'match' },
  { time: '00:04', text: '🏢 Entitas terdeteksi: PT Bekasi Mandiri Logam (KBLI 28111: Industri Komponen Mesin)', type: 'match' },
  { time: '00:05', text: '🏢 Entitas terdeteksi: PT Karawang Mold Tech (KBLI 25920: Cetakan Injeksi Presisi)', type: 'match' },
  { time: '00:06', text: '⚖️ Menghitung ICP Fit Score berbobot (Bobot Otomotif: 35%, Lokasi: 25%, Mesin CNC: 20%)...', type: 'info' },
  { time: '00:07', text: '✨ PT Cikarang Presisi Komponen: Fit 94% (HIGH FIT) • Data Confidence: HIGH', type: 'success' },
  { time: '00:08', text: '✨ PT Bekasi Mandiri Logam: Fit 88% (HIGH FIT) • Data Confidence: HIGH', type: 'success' },
  { time: '00:09', text: '✨ PT Karawang Mold Tech: Fit 82% (GOOD FIT) • Data Confidence: MEDIUM', type: 'success' },
  { time: '00:10', text: '👤 Menemukan Decision Maker: Bambang Sudiro (Plant Manager) • Status WA: ELIGIBLE', type: 'match' },
  { time: '00:11', text: '👤 Menemukan Decision Maker: Rudi Hartono (Kepala Workshop CNC) • Status WA: ELIGIBLE', type: 'match' },
  { time: '00:12', text: '🛡️ Enforce deduplikasi data: 0 duplikasi terdeteksi • 6 target valid', type: 'info' },
  { time: '00:13', text: '✅ Discovery batch selesai: 6 kandidat pabrik terverifikasi dan siap diulas!', type: 'success' },
]

export const DiscoveryExecutionModal: React.FC<DiscoveryExecutionModalProps> = ({
  isOpen,
  onClose,
  onComplete,
  mode = 'discovery',
  campaignName = 'Cikarang Precision Parts Outreach',
}) => {
  const [isMinimized, setIsMinimized] = useState(false)
  const [currentStep, setCurrentStep] = useState(1)
  const [progress, setProgress] = useState(0)
  const [candidateCount, setCandidateCount] = useState(0)
  const [logs, setLogs] = useState<typeof DISCOVERY_LOGS>([])
  const [isDone, setIsDone] = useState(false)
  const logContainerRef = useRef<HTMLDivElement>(null)

  const steps = mode === 'discovery' ? DISCOVERY_STEPS : CONTACT_STEPS

  const onCompleteRef = useRef(onComplete)
  const onCloseRef = useRef(onClose)

  useEffect(() => {
    onCompleteRef.current = onComplete
    onCloseRef.current = onClose
  }, [onComplete, onClose])

  useEffect(() => {
    if (!isOpen) {
      setCurrentStep(1)
      setProgress(0)
      setCandidateCount(0)
      setLogs([])
      setIsDone(false)
      setIsMinimized(false)
      return
    }

    // Sequence simulation
    let progressTimer: NodeJS.Timeout
    let logIndex = 0

    // Progress bar ticker
    let currentProgress = 0
    progressTimer = setInterval(() => {
      currentProgress += 2
      if (currentProgress >= 100) {
        clearInterval(progressTimer)
        setProgress(100)
        setCurrentStep(4)
        setCandidateCount(6)
        setIsDone(true)
        if (onCompleteRef.current) onCompleteRef.current()
        setTimeout(() => {
          if (onCloseRef.current) onCloseRef.current()
        }, 800)
        return
      }

      setProgress(currentProgress)

      // Update steps based on progress
      if (currentProgress >= 75) setCurrentStep(4)
      else if (currentProgress >= 50) setCurrentStep(3)
      else if (currentProgress >= 25) setCurrentStep(2)
      else setCurrentStep(1)

      // Increment candidate count
      if (currentProgress >= 30 && currentProgress < 55) setCandidateCount(2)
      else if (currentProgress >= 55 && currentProgress < 80) setCandidateCount(4)
      else if (currentProgress >= 80) setCandidateCount(6)
    }, 70)

    // Stream logs
    const logInterval = setInterval(() => {
      if (logIndex < DISCOVERY_LOGS.length) {
        const nextLog = DISCOVERY_LOGS[logIndex]
        setLogs((prev) => [...prev, nextLog])
        logIndex++
        if (logContainerRef.current) {
          logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight
        }
      } else {
        clearInterval(logInterval)
      }
    }, 380)

    return () => {
      clearInterval(progressTimer)
      clearInterval(logInterval)
    }
  }, [isOpen])

  if (!isOpen) return null

  // MINIMIZED FLOATING WIDGET
  if (isMinimized) {
    return (
      <aside aria-label="Discovery Pipeline In Progress" className="fixed bottom-6 right-6 z-50 animate-bounce-subtle">
        <div className="bg-white border border-stone-200/90 shadow-2xl rounded-2xl p-4 w-80 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center text-[#009BAD] shrink-0">
              {isDone ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              ) : (
                <Sparkles className="w-5 h-5 text-[#009BAD] animate-pulse" />
              )}
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-xs font-bold text-stone-900 truncate">
                {isDone ? 'Discovery Selesai' : 'Discovery Berjalan...'}
              </span>
              <span className="text-[11px] text-stone-500 font-medium">
                {isDone ? '6 pabrik terverifikasi' : `${progress}% • Step ${currentStep}/4`}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setIsMinimized(false)}
              className="p-1.5 rounded-lg text-stone-500 hover:text-stone-900 hover:bg-stone-100 transition-colors cursor-pointer"
              title="Perbesar"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors cursor-pointer"
              title="Tutup"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    )
  }

  // FULL MODAL OVERLAY
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 backdrop-blur-xs p-4 animate-fade-in">
      <div className="bg-white border border-stone-200 rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-stone-100 flex items-center justify-between bg-stone-50/60">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center text-[#009BAD]">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold text-[#009BAD] uppercase tracking-wider">
                  Automated Prospecting Engine
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200">
                  Live Queue
                </span>
              </div>
              <h2 className="text-base font-bold text-stone-900">
                {mode === 'discovery'
                  ? 'B2B Candidate Discovery Pipeline'
                  : 'Decision Maker & Contact Enrichment'}
              </h2>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setIsMinimized(true)}
              className="p-2 rounded-xl text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors cursor-pointer"
              title="Minimalkan ke pojok layar"
            >
              <Minimize2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors cursor-pointer"
              title="Tutup"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex flex-col gap-6">
          {/* Campaign target banner */}
          <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200/80 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 text-stone-600">
              <span className="font-semibold text-stone-900">Target Kampanye:</span>
              <span className="truncate max-w-[280px]">{campaignName}</span>
            </div>
            <div className="flex items-center gap-2 font-mono font-bold text-stone-700">
              <span>Hasil Ditemukan:</span>
              <span className="px-2 py-0.5 rounded-md bg-white border border-stone-200 text-[#009BAD] text-sm">
                {candidateCount} Pabrik
              </span>
            </div>
          </div>

          {/* Stepper (4 Stages) */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
            {steps.map((st) => {
              const isPassed = currentStep > st.id || isDone
              const isCurrent = currentStep === st.id && !isDone
              const Icon = st.icon

              return (
                <div
                  key={st.id}
                  className={`p-3 rounded-2xl border transition-all flex flex-col gap-2 ${
                    isPassed
                      ? 'bg-emerald-50/40 border-emerald-200/80'
                      : isCurrent
                      ? 'bg-teal-50/50 border-[#009BAD] shadow-xs'
                      : 'bg-stone-50/60 border-stone-200/60 opacity-60'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold ${
                        isPassed
                          ? 'bg-emerald-600 text-white'
                          : isCurrent
                          ? 'bg-[#009BAD] text-white animate-pulse'
                          : 'bg-stone-200 text-stone-600'
                      }`}
                    >
                      {isPassed ? <CheckCircle2 className="w-4 h-4" /> : <Icon className="w-3.5 h-3.5" />}
                    </div>
                    <span className="text-[10px] font-mono font-bold text-stone-400">
                      0{st.id}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-stone-900 leading-snug">
                      {st.title}
                    </h3>
                    <p className="text-[10px] text-stone-500 line-clamp-2 mt-0.5">
                      {st.desc}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Progress Bar & ETA */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-stone-700 flex items-center gap-2">
                {!isDone && <span className="w-2 h-2 rounded-full bg-[#009BAD] animate-ping" />}
                {isDone ? 'Proses Pipeline Selesai (100%)' : `Sedang Memproses Step ${currentStep} dari 4...`}
              </span>
              <span className="font-mono font-bold text-[#009BAD] text-sm">
                {progress}%
              </span>
            </div>
            <div className="w-full h-2.5 bg-stone-100 rounded-full overflow-hidden p-0.5 border border-stone-200/60">
              <div
                className="h-full bg-linear-to-r from-[#009BAD] to-teal-400 rounded-full transition-all duration-300 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* Live Terminal Log Console */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs text-stone-500 font-semibold px-1">
              <div className="flex items-center gap-1.5 text-stone-700">
                <Terminal className="w-3.5 h-3.5 text-stone-500" />
                <span>Live Scraping & Verification Log Stream</span>
              </div>
              <span className="text-[10px] font-mono text-stone-400">
                {logs.length} entries
              </span>
            </div>

            <div
              ref={logContainerRef}
              className="bg-stone-950 border border-stone-800 rounded-2xl p-3.5 font-mono text-xs text-stone-300 max-h-44 min-h-[140px] overflow-y-auto space-y-1.5 scrollbar-thin scrollbar-thumb-stone-700 shadow-inner"
            >
              {logs.length === 0 ? (
                <div className="flex items-center gap-2 text-stone-500 text-[11px] py-2">
                  <span className="w-2 h-2 rounded-full bg-teal-400 animate-ping" />
                  <span>Menginisialisasi worker connection...</span>
                </div>
              ) : (
                logs.map((lg, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-[11px] leading-relaxed">
                    <span className="text-stone-500 select-none">[{lg.time}]</span>
                    <span
                      className={
                        lg.type === 'success'
                          ? 'text-emerald-400 font-semibold'
                          : lg.type === 'match'
                          ? 'text-teal-300'
                          : 'text-stone-300'
                      }
                    >
                      {lg.text}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-stone-100 bg-stone-50/80 flex items-center justify-between">
          <div className="text-xs text-stone-500">
            {isDone ? (
              <span className="text-emerald-600 font-semibold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                Semua data tersinkronisasi ke Lead Explorer
              </span>
            ) : (
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-teal-500 animate-ping" />
                Memindai direktori industri secara asinkron...
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {!isDone ? (
              <ActionButton
                variant="secondary"
                onClick={() => setIsMinimized(true)}
              >
                Jalankan di Background
              </ActionButton>
            ) : (
              <ActionButton
                variant="brand"
                onClick={onClose}
                className="gap-2"
              >
                <span>Lihat Hasil Discovery</span>
                <ArrowRight className="w-4 h-4" />
              </ActionButton>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

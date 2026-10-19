import React, { useState, useEffect, useRef, useMemo } from 'react'
import {
  Sliders,
  Sparkles,
  ArrowRight,
  Plus,
  Trash2,
  Check,
  X,
  Play,
  Pause,
  Activity,
  Save,
  Square,
  Search,
  ChevronDown,
  MapPin,
  Users,
  Phone,
  Mail,
} from 'lucide-react'
import { useNexLeadsStore } from '@/features/store'
import type { ContactTargets } from '@/features/store/demo-store.types'
import { usePageHeader } from '@/shared/ui'
import { validateIcpWeights } from '../model/icp.rules'
import {
  INDONESIAN_INDUSTRIAL_REGIONS,
  formatRegionTag,
} from '../model/regions'

const AI_ICP_CRITERIA_SUGGESTIONS = [
  'Pabrik memiliki lini produksi permesinan presisi CNC minimal 5-axis aktif',
  'Sertifikasi standar mutu internasional aktif ISO 9001:2015 / IATF 16949',
  'Spesialisasi tier-1 atau tier-2 komponen otomotif & precision tooling',
  'Luas area workshop manufaktur > 2.000 m² dengan > 50 teknisi permesinan',
  'Adopsi sistem CAD/CAM terintegrasi (SolidWorks/Mastercam) & kontrol OEE',
]

export interface CampaignBuilderViewProps {
  onNavigateToLeads?: () => void
}

export const CampaignBuilderView: React.FC<CampaignBuilderViewProps> = ({
  onNavigateToLeads,
}) => {
  const {
    state,
    updateCampaignBrief,
    updateIcpWeights,
    approveIcp,
    switchActiveCampaign,
    createCampaignDraft,
    toggleCampaignRunning,
  } = useNexLeadsStore()

  const [brief, setBrief] = useState(state.campaign.productBrief)
  const [weights, setWeights] = useState(state.campaign.icp.weights)
  const [mustHaves, setMustHaves] = useState<string[]>(state.campaign.icp.mustHaves)
  const [newMustHave, setNewMustHave] = useState('')
  const [isSuggesting, setIsSuggesting] = useState(false)
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [saveToast, setSaveToast] = useState<string | null>(null)

  // Searchable Region state
  const [regionSearchQuery, setRegionSearchQuery] = useState('')
  const [isRegionDropdownOpen, setIsRegionDropdownOpen] = useState(false)
  const regionDropdownRef = useRef<HTMLDivElement>(null)

  const isCampaignRunning =
    state.campaign.status === 'running' || state.campaign.status === 'active'

  // Sync state when active campaign changes
  useEffect(() => {
    setBrief(state.campaign.productBrief)
    setWeights(state.campaign.icp.weights)
    setMustHaves(state.campaign.icp.mustHaves)
  }, [state.campaign.id, state.campaign])

  // Close region dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        regionDropdownRef.current &&
        !regionDropdownRef.current.contains(event.target as Node)
      ) {
        setIsRegionDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  const isWeightValid = validateIcpWeights(weights)
  const totalWeight =
    weights.industry +
    weights.productNeed +
    weights.companySize +
    weights.location +
    weights.buyingSignals

  const allFlattenedRegions = useMemo(() => {
    return INDONESIAN_INDUSTRIAL_REGIONS.flatMap((prov) =>
      prov.regencies.map((reg) => ({
        regency: reg,
        province: prov.province,
        tag: formatRegionTag(reg, prov.province),
      }))
    )
  }, [])

  const filteredRegions = useMemo(() => {
    const query = regionSearchQuery.toLowerCase().trim()
    if (!query) return allFlattenedRegions
    return allFlattenedRegions.filter(
      (item) =>
        item.regency.toLowerCase().includes(query) ||
        item.province.toLowerCase().includes(query)
    )
  }, [allFlattenedRegions, regionSearchQuery])

  const handleWeightChange = (key: keyof typeof weights, value: number) => {
    if (isCampaignRunning) return
    const updated = { ...weights, [key]: value }
    setWeights(updated)
    updateIcpWeights(updated)
  }

  const handleSaveBrief = () => {
    if (isCampaignRunning) return
    updateCampaignBrief(brief)
    setSaveToast('✓ Campaign brief saved to demo state')
    setTimeout(() => setSaveToast(null), 3000)
  }

  const handleAddRegion = (regency: string, province: string) => {
    if (isCampaignRunning || !regency) return
    const formatted = formatRegionTag(regency, province)
    if (!brief.targetRegions.includes(formatted)) {
      const updated = [...brief.targetRegions, formatted]
      setBrief((prev) => ({ ...prev, targetRegions: updated }))
      updateCampaignBrief({ targetRegions: updated })
      setSaveToast(`✓ Wilayah ditambahkan: ${formatted}`)
      setTimeout(() => setSaveToast(null), 2500)
    }
  }

  const handleRemoveRegion = (regionToRemove: string) => {
    if (isCampaignRunning) return
    const updated = brief.targetRegions.filter((r) => r !== regionToRemove)
    setBrief((prev) => ({ ...prev, targetRegions: updated }))
    updateCampaignBrief({ targetRegions: updated })
  }

  const handleContactTargetChange = (key: keyof ContactTargets, value: number) => {
    if (isCampaignRunning) return
    const current = brief.contactTargets || {
      minWhatsApp: 1,
      maxWhatsApp: 3,
      minEmail: 1,
      maxEmail: 2,
    }
    const updated = {
      ...current,
      [key]: Math.max(0, isNaN(value) ? 0 : value),
    }
    setBrief((prev) => ({ ...prev, contactTargets: updated }))
    updateCampaignBrief({ contactTargets: updated })
  }

  const handleAddMustHave = () => {
    if (isCampaignRunning || !newMustHave.trim()) return
    const updated = [...mustHaves, newMustHave.trim()]
    setMustHaves(updated)
    setNewMustHave('')
  }

  const handleRemoveMustHave = (idx: number) => {
    if (isCampaignRunning) return
    setMustHaves(mustHaves.filter((_, i) => i !== idx))
  }

  const handleSuggestIcp = async () => {
    setIsSuggesting(true)
    await new Promise((resolve) => setTimeout(resolve, 400))
    setIsSuggesting(false)
    setShowSuggestions(true)
    setSaveToast('✓ Rekomendasi kriteria ICP berhasil dimuat')
    setTimeout(() => setSaveToast(null), 3000)
  }

  const handleAddSuggestedIcp = (criterion: string) => {
    if (!mustHaves.includes(criterion)) {
      const updated = [...mustHaves, criterion]
      setMustHaves(updated)
      setSaveToast(`✓ Kriteria ditambahkan: ${criterion.slice(0, 32)}...`)
      setTimeout(() => setSaveToast(null), 2500)
    }
  }

  const handleAddAllSuggestedIcp = () => {
    const newItems = AI_ICP_CRITERIA_SUGGESTIONS.filter((item) => !mustHaves.includes(item))
    if (newItems.length > 0) {
      const updated = [...mustHaves, ...newItems]
      setMustHaves(updated)
      setSaveToast(`✓ ${newItems.length} kriteria ICP berhasil ditambahkan`)
      setTimeout(() => setSaveToast(null), 3000)
    } else {
      setSaveToast('Semua kriteria rekomendasi sudah ada di daftar')
      setTimeout(() => setSaveToast(null), 2500)
    }
  }

  const handleViewWorkerActivity = () => {
    updateCampaignBrief(brief)
    updateIcpWeights(weights)
    if (isWeightValid) {
      approveIcp()
    }
    if (onNavigateToLeads) {
      onNavigateToLeads()
    }
  }

  const handleCreateDraft = () => {
    createCampaignDraft()
    setSaveToast('✓ Draft baru berhasil dibuat dan dimuat')
    setTimeout(() => setSaveToast(null), 3000)
  }

  usePageHeader({
    category: 'Phase 1 • Campaign Setup & Target Definition',
    title: 'Campaign Builder & ICP Definition',
    subtitle:
      'Tentukan solusi produk dan kriteria Ideal Customer Profile (ICP) tertarget sebelum memulai simulasi penemuan prospek manufaktur.',
    actions: (
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={handleViewWorkerActivity}
          disabled={!isWeightValid}
          className={`inline-flex items-center gap-2 px-5 py-2 rounded-full text-xs font-bold transition-all shadow-xs cursor-pointer ${
            isWeightValid
              ? 'bg-stone-900 text-white hover:bg-black'
              : 'bg-stone-200 text-stone-400 cursor-not-allowed'
          }`}
        >
          <Activity className="w-4 h-4 text-[#009BAD]" />
          <span>Lihat Aktivitas Worker</span>
          <ArrowRight className="w-4 h-4 text-stone-300" />
        </button>
      </div>
    ),
  })

  return (
    <div className="w-full flex flex-col gap-6 max-w-[1600px] mx-auto pb-8">
      {/* 2. Main 2-Column Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left / Center Column: Brief Form & ICP Editor (8 cols on XL) */}
        <div className="xl:col-span-8 flex flex-col gap-6">
          {/* Card 1: Product Solution Brief */}
          <div className="p-6 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col gap-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-[#009BAD]/10 flex items-center justify-center text-[#009BAD]">
                  <Sliders className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-stone-900">
                    1. Solusi Produk & Lingkup Penawaran
                  </h2>
                  <p className="text-xs text-stone-500 font-medium mt-0.5">
                    Target Kampanye:{' '}
                    <span className="font-semibold text-stone-800">
                      {state.campaign.name}
                    </span>{' '}
                    • Solusi:{' '}
                    <span className="font-semibold text-[#00636F]">
                      {brief.name}
                    </span>
                  </p>
                </div>
              </div>
              <span className="text-xs text-stone-400 font-medium">Langkah 1 dari 2</span>
            </div>



            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Nama Kampanye *
                </label>
                <input
                  type="text"
                  value={state.campaign.name}
                  disabled
                  className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-xs sm:text-sm text-stone-800 font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Nama Solusi & Deskripsi Nilai B2B *
                </label>
                <input
                  type="text"
                  value={brief.name}
                  disabled={isCampaignRunning}
                  onChange={(e) => setBrief({ ...brief, name: e.target.value })}
                  placeholder="Contoh: NexFlow Predictive Maintenance Suite"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm text-stone-800 focus:outline-none focus:border-[#009BAD] focus:ring-2 focus:ring-[#009BAD]/15 transition-all mb-2 ${
                    isCampaignRunning
                      ? 'bg-stone-50 border-stone-200 cursor-not-allowed opacity-80'
                      : 'bg-white border-stone-200'
                  }`}
                />
                <textarea
                  rows={3}
                  value={brief.solutionDescription}
                  disabled={isCampaignRunning}
                  onChange={(e) =>
                    setBrief({ ...brief, solutionDescription: e.target.value })
                  }
                  className={`w-full p-3.5 rounded-xl border text-xs sm:text-sm text-stone-800 focus:outline-none focus:border-[#009BAD] focus:ring-2 focus:ring-[#009BAD]/15 transition-all leading-relaxed ${
                    isCampaignRunning
                      ? 'bg-stone-50 border-stone-200 cursor-not-allowed opacity-80'
                      : 'bg-white border-stone-200'
                  }`}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* 1. Wilayah Target Kawasan Industri with Searchable Regency Dropdown */}
                <div className="flex flex-col gap-2">
                  <label className="block text-xs font-bold text-stone-700">
                    Wilayah Target Kawasan Industri *
                  </label>

                  {!isCampaignRunning && (
                    <div ref={regionDropdownRef} className="relative">
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-400">
                          <Search className="w-3.5 h-3.5" />
                        </div>
                        <input
                          type="text"
                          value={regionSearchQuery}
                          onChange={(e) => {
                            setRegionSearchQuery(e.target.value)
                            setIsRegionDropdownOpen(true)
                          }}
                          onFocus={() => setIsRegionDropdownOpen(true)}
                          placeholder="Cari kabupaten / kota (misal: Bekasi, Karawang, Purwakarta)..."
                          className="w-full pl-9 pr-9 py-2.5 rounded-xl bg-white border border-stone-200 text-xs text-stone-800 font-medium placeholder:text-stone-400 focus:outline-none focus:border-[#009BAD] focus:ring-2 focus:ring-[#009BAD]/15 transition-all shadow-2xs"
                        />
                        <button
                          type="button"
                          onClick={() => setIsRegionDropdownOpen((prev) => !prev)}
                          className="absolute inset-y-0 right-0 pr-3 flex items-center text-stone-400 hover:text-stone-600 cursor-pointer"
                          aria-label="Toggle daftar wilayah"
                        >
                          <ChevronDown
                            className={`w-4 h-4 transition-transform duration-200 ${
                              isRegionDropdownOpen ? 'rotate-180 text-[#009BAD]' : ''
                            }`}
                          />
                        </button>
                      </div>

                      {/* Dropdown Menu */}
                      {isRegionDropdownOpen && (
                        <div className="absolute z-30 left-0 right-0 mt-1.5 max-h-56 overflow-y-auto rounded-xl bg-white border border-stone-200 shadow-lg p-1.5 flex flex-col gap-0.5 animate-fade-in">
                          {filteredRegions.length === 0 ? (
                            <div className="px-3 py-3 text-center text-xs text-stone-400 italic">
                              Tidak ada kabupaten/kota yang cocok dengan "{regionSearchQuery}"
                            </div>
                          ) : (
                            filteredRegions.map((item) => {
                              const isAdded = brief.targetRegions.includes(item.tag)
                              return (
                                <button
                                  type="button"
                                  key={item.tag}
                                  onClick={() => {
                                    if (!isAdded) {
                                      handleAddRegion(item.regency, item.province)
                                    }
                                    setRegionSearchQuery('')
                                    setIsRegionDropdownOpen(false)
                                  }}
                                  className={`w-full px-3 py-2 rounded-lg text-left text-xs flex items-center justify-between transition-colors cursor-pointer group ${
                                    isAdded
                                      ? 'bg-teal-50/50 hover:bg-teal-50 text-stone-700'
                                      : 'hover:bg-stone-50 text-stone-800'
                                  }`}
                                >
                                  <div className="flex items-center gap-2">
                                    <MapPin
                                      className={`w-3.5 h-3.5 shrink-0 ${
                                        isAdded
                                          ? 'text-[#009BAD]'
                                          : 'text-stone-400 group-hover:text-[#009BAD]'
                                      } transition-colors`}
                                    />
                                    <span className="font-semibold">{item.regency}</span>
                                  </div>
                                  <div className="flex items-center gap-1.5 shrink-0">
                                    <span className="text-[10px] font-medium text-stone-500 bg-stone-100 px-2 py-0.5 rounded-full">
                                      {item.province}
                                    </span>
                                    {isAdded && (
                                      <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-md">
                                        <Check className="w-3 h-3" />
                                        <span>Dipilih</span>
                                      </span>
                                    )}
                                  </div>
                                </button>
                              )
                            })
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Selected Region Tags with X Remove Button */}
                  <div className="flex flex-wrap gap-1.5 p-2 rounded-xl bg-stone-50 border border-stone-200/80 min-h-[46px] items-center">
                    {brief.targetRegions.length === 0 ? (
                      <span className="text-xs text-stone-400 italic">
                        Belum ada wilayah dipilih
                      </span>
                    ) : (
                      brief.targetRegions.map((region) => (
                        <span
                          key={region}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-stone-200 text-[11px] font-semibold text-stone-800 shadow-2xs transition-all"
                        >
                          <span>{region}</span>
                          {!isCampaignRunning && (
                            <button
                              type="button"
                              onClick={() => handleRemoveRegion(region)}
                              className="p-0.5 rounded-full hover:bg-stone-200/70 text-stone-400 hover:text-stone-700 transition-colors cursor-pointer"
                              title="Hapus wilayah"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          )}
                        </span>
                      ))
                    )}
                  </div>
                </div>

                {/* 2. Prioritas Kanal Outreach: strictly Whatsapp and Email labels */}
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Prioritas Kanal Outreach
                  </label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={isCampaignRunning}
                      onClick={() =>
                        setBrief({ ...brief, channelPreference: 'whatsapp_first' })
                      }
                      className={`flex-1 py-2 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                        brief.channelPreference === 'whatsapp_first'
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-800 shadow-2xs'
                          : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
                      } ${isCampaignRunning ? 'cursor-not-allowed opacity-75' : ''}`}
                    >
                      Whatsapp
                    </button>
                    <button
                      type="button"
                      disabled={isCampaignRunning}
                      onClick={() =>
                        setBrief({ ...brief, channelPreference: 'email_first' })
                      }
                      className={`flex-1 py-2 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                        brief.channelPreference === 'email_first'
                          ? 'border-[#009BAD] bg-[#009BAD]/10 text-[#00636F] shadow-2xs'
                          : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
                      } ${isCampaignRunning ? 'cursor-not-allowed opacity-75' : ''}`}
                    >
                      Email
                    </button>
                  </div>
                </div>
              </div>

              {/* 3. Target Kontak per Perusahaan (Min & Max Contact to Find) */}
              <div className="p-4 rounded-xl bg-stone-50/80 border border-stone-200/80 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-[#009BAD]" />
                    <label className="text-xs font-bold text-stone-800">
                      Target Jumlah Kontak Decision Maker per Pabrik
                    </label>
                  </div>
                  <span className="text-[10px] font-semibold text-stone-500 bg-white px-2.5 py-0.5 rounded-full border border-stone-200">
                    Batas Pencarian Worker
                  </span>
                </div>
                <p className="text-[11px] text-stone-500 leading-relaxed">
                  Tentukan batas minimum dan maksimum kontak yang harus dikumpulkan worker untuk setiap kandidat pabrik terverifikasi (Kanal WhatsApp & Email).
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  {/* WhatsApp Channel Target */}
                  <div className="p-3.5 rounded-xl bg-white border border-stone-200/80 flex flex-col gap-2.5 shadow-2xs">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                        <Phone className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Kanal WhatsApp</span>
                      </div>
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        Prioritas Utama
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[10px] font-semibold text-stone-500 mb-1">
                          Min Kontak *
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={10}
                          disabled={isCampaignRunning}
                          value={brief.contactTargets?.minWhatsApp ?? 1}
                          onChange={(e) =>
                            handleContactTargetChange('minWhatsApp', parseInt(e.target.value, 10))
                          }
                          className="w-full px-3 py-1.5 rounded-lg border border-stone-200 text-xs font-bold text-stone-800 focus:outline-none focus:border-[#009BAD] focus:ring-2 focus:ring-[#009BAD]/15 disabled:bg-stone-50 disabled:cursor-not-allowed"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-semibold text-stone-500 mb-1">
                          Max Kontak *
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={10}
                          disabled={isCampaignRunning}
                          value={brief.contactTargets?.maxWhatsApp ?? 3}
                          onChange={(e) =>
                            handleContactTargetChange('maxWhatsApp', parseInt(e.target.value, 10))
                          }
                          className="w-full px-3 py-1.5 rounded-lg border border-stone-200 text-xs font-bold text-stone-800 focus:outline-none focus:border-[#009BAD] focus:ring-2 focus:ring-[#009BAD]/15 disabled:bg-stone-50 disabled:cursor-not-allowed"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Email Channel Target */}
                  <div className="p-3.5 rounded-xl bg-white border border-stone-200/80 flex flex-col gap-2.5 shadow-2xs">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-[#00636F]">
                        <Mail className="w-3.5 h-3.5 text-[#009BAD]" />
                        <span>Kanal Email</span>
                      </div>
                      <span className="text-[10px] font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-full border border-teal-200">
                        Kanal Alternatif
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[10px] font-semibold text-stone-500 mb-1">
                          Min Kontak *
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={10}
                          disabled={isCampaignRunning}
                          value={brief.contactTargets?.minEmail ?? 1}
                          onChange={(e) =>
                            handleContactTargetChange('minEmail', parseInt(e.target.value, 10))
                          }
                          className="w-full px-3 py-1.5 rounded-lg border border-stone-200 text-xs font-bold text-stone-800 focus:outline-none focus:border-[#009BAD] focus:ring-2 focus:ring-[#009BAD]/15 disabled:bg-stone-50 disabled:cursor-not-allowed"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-semibold text-stone-500 mb-1">
                          Max Kontak *
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={10}
                          disabled={isCampaignRunning}
                          value={brief.contactTargets?.maxEmail ?? 2}
                          onChange={(e) =>
                            handleContactTargetChange('maxEmail', parseInt(e.target.value, 10))
                          }
                          className="w-full px-3 py-1.5 rounded-lg border border-stone-200 text-xs font-bold text-stone-800 focus:outline-none focus:border-[#009BAD] focus:ring-2 focus:ring-[#009BAD]/15 disabled:bg-stone-50 disabled:cursor-not-allowed"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: AI ICP Criteria & Weighting */}
          <div className="p-6 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col gap-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-teal-50 flex items-center justify-center text-[#009BAD]">
                  <Sparkles className="w-4 h-4" />
                </div>
                <h2 className="text-base font-bold text-stone-900">
                  2. Kriteria ICP & Pembobotan Fit Skor
                </h2>
              </div>

              <button
                type="button"
                onClick={handleSuggestIcp}
                disabled={isSuggesting}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer bg-teal-50 hover:bg-teal-100 text-[#00636F] border border-teal-200 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#009BAD]" />
                <span>{isSuggesting ? 'Menganalisis...' : 'Suggest ICP'}</span>
              </button>
            </div>

            {/* Form Input: Placed at the very TOP of Section 2 */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold text-stone-700">
                Tambah Kriteria ICP Baru
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newMustHave}
                  disabled={isCampaignRunning}
                  onChange={(e) => setNewMustHave(e.target.value)}
                  placeholder="Ketik kriteria ICP baru (misal: Kapasitas CNC 5-axis)..."
                  className="flex-1 px-3.5 py-2 rounded-xl bg-white border border-stone-200 text-xs text-stone-800 focus:outline-none focus:border-[#009BAD] focus:ring-2 focus:ring-[#009BAD]/15 disabled:bg-stone-50 disabled:cursor-not-allowed"
                  onKeyDown={(e) => e.key === 'Enter' && handleAddMustHave()}
                />
                <button
                  type="button"
                  onClick={handleAddMustHave}
                  disabled={isCampaignRunning || !newMustHave.trim()}
                  className="px-4 py-2 rounded-xl bg-stone-900 hover:bg-black text-white text-xs font-bold transition-colors cursor-pointer flex items-center gap-1 disabled:bg-stone-200 disabled:text-stone-400 disabled:cursor-not-allowed"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah</span>
                </button>
              </div>
            </div>

            {/* AI Suggested ICP Criteria Container (Appears directly below form when Suggest ICP is clicked) */}
            {showSuggestions && (
              <div className="p-4 rounded-xl bg-teal-50/50 border border-teal-200/60 flex flex-col gap-3 animate-fade-in">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#00636F]">
                    <Sparkles className="w-4 h-4 text-[#009BAD]" />
                    <span>Rekomendasi Kriteria ICP (AI)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleAddAllSuggestedIcp}
                      disabled={isCampaignRunning}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#009BAD] hover:bg-[#008797] text-white text-[11px] font-bold transition-colors cursor-pointer shadow-2xs disabled:opacity-50"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Tambah Semua</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowSuggestions(false)}
                      className="text-stone-400 hover:text-stone-600 p-1 rounded-md transition-colors cursor-pointer"
                      title="Tutup saran AI"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  {AI_ICP_CRITERIA_SUGGESTIONS.map((item, idx) => {
                    const isAlreadyAdded = mustHaves.includes(item)
                    return (
                      <div
                        key={idx}
                        className="text-xs text-stone-700 flex items-center justify-between gap-3 bg-white/80 p-2.5 rounded-lg border border-teal-100"
                      >
                        <div className="flex items-start gap-2 min-w-0">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#009BAD] mt-1.5 shrink-0" />
                          <span className="leading-snug">{item}</span>
                        </div>
                        {isAlreadyAdded ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md shrink-0">
                            <Check className="w-3 h-3" />
                            <span>Tersimpan</span>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleAddSuggestedIcp(item)}
                            disabled={isCampaignRunning}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-stone-100 hover:bg-stone-200 text-stone-700 text-[11px] font-bold transition-colors cursor-pointer shrink-0 disabled:opacity-50"
                          >
                            <Plus className="w-3 h-3" />
                            <span>Tambah</span>
                          </button>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Saved Must-Haves Criteria List: Displayed directly BELOW the form and suggestions */}
            <div className="flex flex-col gap-2">
              {mustHaves.length === 0 ? (
                <div className="p-4 rounded-xl border border-dashed border-stone-200 text-center text-xs text-stone-400">
                  Belum ada kriteria ICP. Tambahkan kriteria melalui form di atas atau gunakan tombol Suggest ICP.
                </div>
              ) : (
                mustHaves.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-3 rounded-xl bg-stone-50 border border-stone-200 text-xs text-stone-800"
                  >
                    <div className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{item}</span>
                    </div>
                    {!isCampaignRunning && (
                      <button
                        type="button"
                        onClick={() => handleRemoveMustHave(idx)}
                        className="text-stone-400 hover:text-rose-600 p-1 transition-colors cursor-pointer"
                        title="Hapus kriteria"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>

            {/* ICP Weights Range Sliders (Must total 100%) */}
            <div className="flex flex-col gap-4 pt-2 border-t border-stone-100">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-stone-800">
                    Bobot Penilaian Fit Skor ICP
                  </span>
                  <p className="text-[11px] text-stone-500">
                    Tentukan bobot kriteria penentu skor prospek (Total wajib 100%)
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`text-xs font-extrabold px-2.5 py-1 rounded-full ${
                      isWeightValid
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-rose-50 text-rose-700 border border-rose-200'
                    }`}
                  >
                    Total: {totalWeight}%
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-3 rounded-xl bg-stone-50 border border-stone-200/80">
                  <div className="flex justify-between text-xs font-semibold text-stone-800 mb-1">
                    <span>Industry & Sub-sektor</span>
                    <span>{weights.industry}%</span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="50"
                    step="5"
                    value={weights.industry}
                    disabled={isCampaignRunning}
                    onChange={(e) =>
                      handleWeightChange('industry', Number(e.target.value))
                    }
                    className="w-full accent-[#009BAD] cursor-pointer disabled:cursor-not-allowed"
                  />
                </div>

                <div className="p-3 rounded-xl bg-stone-50 border border-stone-200/80">
                  <div className="flex justify-between text-xs font-semibold text-stone-800 mb-1">
                    <span>Product Fit & Kebutuhan Solusi</span>
                    <span>{weights.productNeed}%</span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="50"
                    step="5"
                    value={weights.productNeed}
                    disabled={isCampaignRunning}
                    onChange={(e) =>
                      handleWeightChange('productNeed', Number(e.target.value))
                    }
                    className="w-full accent-[#009BAD] cursor-pointer disabled:cursor-not-allowed"
                  />
                </div>

                <div className="p-3 rounded-xl bg-stone-50 border border-stone-200/80">
                  <div className="flex justify-between text-xs font-semibold text-stone-800 mb-1">
                    <span>Company Size</span>
                    <span>{weights.companySize}%</span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="40"
                    step="5"
                    value={weights.companySize}
                    disabled={isCampaignRunning}
                    onChange={(e) =>
                      handleWeightChange('companySize', Number(e.target.value))
                    }
                    className="w-full accent-[#009BAD] cursor-pointer disabled:cursor-not-allowed"
                  />
                </div>

                <div className="p-3 rounded-xl bg-stone-50 border border-stone-200/80">
                  <div className="flex justify-between text-xs font-semibold text-stone-800 mb-1">
                    <span>Location Fit</span>
                    <span>{weights.location}%</span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="30"
                    step="5"
                    value={weights.location}
                    disabled={isCampaignRunning}
                    onChange={(e) =>
                      handleWeightChange('location', Number(e.target.value))
                    }
                    className="w-full accent-[#009BAD] cursor-pointer disabled:cursor-not-allowed"
                  />
                </div>

                <div className="p-3 rounded-xl bg-stone-50 border border-stone-200/80 sm:col-span-2">
                  <div className="flex justify-between text-xs font-semibold text-stone-800 mb-1">
                    <span>Buying Signals</span>
                    <span>{weights.buyingSignals}%</span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="30"
                    step="5"
                    value={weights.buyingSignals}
                    disabled={isCampaignRunning}
                    onChange={(e) =>
                      handleWeightChange('buyingSignals', Number(e.target.value))
                    }
                    className="w-full accent-[#009BAD] cursor-pointer disabled:cursor-not-allowed"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Sticky Container with Discovery Readiness & Draft Campaign List */}
        <div className="xl:col-span-4 sticky top-6 flex flex-col gap-4 max-h-[calc(100vh-140px)] min-h-[500px]">
          {/* Card 1: Discovery Readiness */}
          <div className="p-6 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col gap-4 shrink-0">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h3 className="text-sm font-bold text-stone-900">
                Discovery Readiness
              </h3>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  isCampaignRunning
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-stone-100 text-stone-600'
                }`}
              >
                {isCampaignRunning ? 'Running' : 'Standby'}
              </span>
            </div>

            <div className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-stone-500">Status ICP:</span>
                <span className="font-bold text-stone-800">
                  {state.campaign.icp.isApproved ? 'Approved ✓' : 'Awaiting Approval'}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-stone-500">Target Wilayah:</span>
                <span className="font-bold text-stone-800">
                  {brief.targetRegions.length} Kawasan
                </span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-stone-500">Validitas Bobot:</span>
                <span
                  className={`font-bold ${
                    isWeightValid ? 'text-emerald-600' : 'text-rose-600'
                  }`}
                >
                  {isWeightValid ? 'Valid (100%)' : 'Invalid'}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-2 pt-1 border-t border-stone-100">
              {isCampaignRunning ? (
                <button
                  type="button"
                  onClick={() => toggleCampaignRunning(state.campaign.id, false)}
                  className="w-full py-2.5 rounded-full text-xs font-bold bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
                >
                  <Pause className="w-3.5 h-3.5" />
                  <span>Hentikan Campaign</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => toggleCampaignRunning(state.campaign.id, true)}
                  disabled={!isWeightValid}
                  className={`w-full py-2.5 rounded-full text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs ${
                    isWeightValid
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                      : 'bg-stone-200 text-stone-400 cursor-not-allowed'
                  }`}
                >
                  <Play className="w-3.5 h-3.5 fill-white" />
                  <span>Jalankan Campaign</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleSaveBrief}
                disabled={isCampaignRunning}
                className={`w-full py-2.5 rounded-full text-xs font-bold border transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  isCampaignRunning
                    ? 'bg-stone-50 border-stone-200 text-stone-400 cursor-not-allowed'
                    : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-50 shadow-2xs'
                }`}
              >
                <Save className="w-3.5 h-3.5 text-stone-500" />
                <span>Save Draft</span>
              </button>
            </div>
          </div>

          {/* Card 2: Draft Campaign List with Internal Scrolling */}
          <div className="p-5 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col flex-1 min-h-0 overflow-hidden">
            <div className="flex items-center justify-between border-b border-stone-100 pb-2.5 mb-3 shrink-0">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-stone-900">
                  Daftar Campaign
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-stone-100 text-stone-600">
                  {state.campaigns.length}
                </span>
              </div>
              <button
                type="button"
                onClick={handleCreateDraft}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-teal-50 hover:bg-teal-100 text-[#00636F] text-[11px] font-bold border border-teal-200 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-[#009BAD]" />
                <span>Buat Draft</span>
              </button>
            </div>

            {/* Scrollable list */}
            <div className="flex-1 overflow-y-auto pr-1 flex flex-col gap-2.5">
              {state.campaigns.map((camp) => {
                const isSelected = camp.id === state.campaign.id
                const isRunning = camp.status === 'running' || camp.status === 'active'

                return (
                  <div
                    key={camp.id}
                    onClick={() => switchActiveCampaign(camp.id)}
                    className={`p-3 rounded-xl border transition-all cursor-pointer flex flex-col gap-1.5 ${
                      isSelected
                        ? 'bg-[#009BAD]/5 border-[#009BAD] shadow-2xs'
                        : 'bg-stone-50/70 hover:bg-stone-100/70 border-stone-200/70'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className={`text-xs font-bold leading-snug line-clamp-1 ${
                          isSelected ? 'text-[#00636F]' : 'text-stone-800'
                        }`}
                      >
                        {camp.name}
                      </span>
                      {isRunning ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            toggleCampaignRunning(camp.id, false)
                          }}
                          title="Hentikan campaign ini"
                          className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 shrink-0 transition-colors cursor-pointer shadow-2xs"
                        >
                          <Square className="w-2.5 h-2.5 fill-rose-600 text-rose-600" />
                          <span>Stop</span>
                        </button>
                      ) : camp.status === 'paused' ? (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 shrink-0">
                          Paused
                        </span>
                      ) : (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-stone-100 text-stone-500 shrink-0">
                          Draft
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-stone-500">
                      <span className="line-clamp-1 text-stone-400">
                        {camp.productBrief.name}
                      </span>
                      <span className="shrink-0 text-stone-400 font-medium">
                        {camp.productBrief.targetRegions.length} wilayah
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Floating Save Toast */}
      {saveToast && (
        <aside
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 px-4 py-2.5 bg-[#181A20] text-white text-xs font-semibold rounded-full shadow-xl border border-white/10 animate-fade-in"
        >
          {saveToast}
        </aside>
      )}
    </div>
  )
}

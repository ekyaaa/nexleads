import React, { useState, useEffect, useRef, useMemo } from 'react'
import { createPortal } from 'react-dom'
import {
  Sliders,
  Sparkles,
  ArrowRight,
  Plus,
  Minus,
  Trash2,
  Check,
  X,
  Pause,
  Activity,
  Save,
  Search,
  ChevronDown,
  MapPin,
  Users,
  ShieldCheck,
  Compass,
  Package,
} from 'lucide-react'
import { useNexLeadsStore } from '@/features/store'
import type { ContactTargets, Campaign } from '@/features/store/demo-store.types'
import { fetchProducts, type Product } from '@/features/products'
import { SearchableSelect, type SearchableSelectOption } from '@/shared/ui'
import { validateIcpWeights } from '../model/icp.rules'
import {
  MIN_DISCOVERY_BATCH,
  stepDiscoveryBatchCount,
  validateDiscoveryBatchInput,
} from '../model/discovery.rules'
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

export interface CampaignDetailModalProps {
  isOpen: boolean
  onClose: () => void
  campaignId?: string
  onNavigateToLeads?: () => void
}

export const CampaignDetailModal: React.FC<CampaignDetailModalProps> = ({
  isOpen,
  onClose,
  campaignId,
  onNavigateToLeads,
}) => {
  const {
    state,
    updateIcpWeights,
    approveIcp,
    toggleCampaignRunning,
    updateCampaign,
    switchActiveCampaign,
    discoverCompaniesForCampaign,
  } = useNexLeadsStore()

  // Target campaign
  const activeCamp: Campaign = useMemo(() => {
    if (campaignId) {
      const match = state.campaigns.find((c) => c.id === campaignId)
      if (match) return match
    }
    return state.campaign || state.campaigns[0]
  }, [campaignId, state.campaign, state.campaigns])

  const [campaignName, setCampaignName] = useState(activeCamp.name)
  const [brief, setBrief] = useState(activeCamp.productBrief)
  const [weights, setWeights] = useState(activeCamp.icp.weights)
  const [mustHaves, setMustHaves] = useState<string[]>(activeCamp.icp.mustHaves)
  const [newMustHave, setNewMustHave] = useState('')
  const [isSuggesting, setIsSuggesting] = useState(false)
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [saveToast, setSaveToast] = useState<string | null>(null)
  const [discoverCountInput, setDiscoverCountInput] = useState<string>(() =>
    String(
      Math.max(MIN_DISCOVERY_BATCH, activeCamp.productBrief.desiredProspectCount || 10)
    )
  )
  const [isDiscovering, setIsDiscovering] = useState(false)
  const [discoverError, setDiscoverError] = useState<string | null>(null)
  const [catalogProducts, setCatalogProducts] = useState<Product[]>([])
  const [isLoadingProducts, setIsLoadingProducts] = useState(true)
  const [productsError, setProductsError] = useState<string | null>(null)

  // Searchable Region state
  const [regionSearchQuery, setRegionSearchQuery] = useState('')
  const [isRegionDropdownOpen, setIsRegionDropdownOpen] = useState(false)
  const regionDropdownRef = useRef<HTMLDivElement>(null)

  const isCampaignRunning =
    activeCamp.status === 'running' || activeCamp.status === 'active'

  // Load products catalog from /products storage whenever modal opens
  useEffect(() => {
    if (!isOpen) return
    let active = true
    fetchProducts()
      .then((list) => {
        if (!active) return
        setCatalogProducts(list)
        setProductsError(null)
      })
      .catch((err) => {
        if (!active) return
        setProductsError(
          err instanceof Error ? err.message : 'Gagal memuat daftar produk.'
        )
      })
      .finally(() => {
        if (active) setIsLoadingProducts(false)
      })
    return () => {
      active = false
    }
  }, [isOpen])

  // Sync state whenever activeCamp changes
  useEffect(() => {
    setCampaignName(activeCamp.name)
    setBrief(activeCamp.productBrief)
    setWeights(activeCamp.icp.weights)
    setMustHaves(activeCamp.icp.mustHaves)
    setDiscoverCountInput(
      String(
        Math.max(MIN_DISCOVERY_BATCH, activeCamp.productBrief.desiredProspectCount || 10)
      )
    )
    setDiscoverError(null)
  }, [activeCamp.id, activeCamp])

  // Close dropdown on click outside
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
    updateCampaign(activeCamp.id, {
      name: campaignName,
      productBrief: brief,
    })
    setSaveToast('✓ Campaign brief saved to demo state')
    setTimeout(() => setSaveToast(null), 3000)
  }

  const matchedCatalogProduct = useMemo(
    () => catalogProducts.find((p) => p.name === brief.name),
    [catalogProducts, brief.name]
  )

  const productOptions = useMemo<SearchableSelectOption[]>(
    () =>
      catalogProducts.map((product) => ({
        value: product.id,
        label: product.name,
        description: product.description,
      })),
    [catalogProducts]
  )

  const persistBriefPatch = (patch: Partial<typeof brief>) => {
    const nextBrief = { ...brief, ...patch }
    setBrief(nextBrief)
    updateCampaign(activeCamp.id, { productBrief: nextBrief })
  }

  const handleSelectProduct = (productId: string) => {
    if (isCampaignRunning) return
    const selected = catalogProducts.find((p) => p.id === productId)
    if (!selected) return
    persistBriefPatch({
      name: selected.name,
      solutionDescription: selected.description,
    })
    setSaveToast(`✓ Produk dipilih: ${selected.name}`)
    setTimeout(() => setSaveToast(null), 2500)
  }

  const handleAddRegion = (regency: string, province: string) => {
    if (isCampaignRunning || !regency) return
    const formatted = formatRegionTag(regency, province)
    if (!brief.targetRegions.includes(formatted)) {
      const updated = [...brief.targetRegions, formatted]
      persistBriefPatch({ targetRegions: updated })
      setSaveToast(`✓ Wilayah ditambahkan: ${formatted}`)
      setTimeout(() => setSaveToast(null), 2500)
    }
  }

  const handleRemoveRegion = (regionToRemove: string) => {
    if (isCampaignRunning) return
    const updated = brief.targetRegions.filter((r) => r !== regionToRemove)
    persistBriefPatch({ targetRegions: updated })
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
    persistBriefPatch({ contactTargets: updated })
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
    await new Promise((resolve) => setTimeout(resolve, 350))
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
    }
  }

  const handleViewWorkerActivity = () => {
    handleSaveBrief()
    updateIcpWeights(weights)
    if (isWeightValid) {
      approveIcp()
    }
    if (activeCamp.id !== state.campaign.id) {
      switchActiveCampaign(activeCamp.id)
    }
    onClose()
    if (onNavigateToLeads) {
      onNavigateToLeads()
    }
  }

  const handleStepDiscoverCount = (delta: number) => {
    const next = stepDiscoveryBatchCount(discoverCountInput, delta)
    setDiscoverCountInput(String(next))
    if (discoverError) setDiscoverError(null)
  }

  const handleDiscoverFromModal = async () => {
    if (!isWeightValid) return
    const validation = validateDiscoveryBatchInput(discoverCountInput)
    if (!validation.valid) {
      setDiscoverError(validation.error)
      return
    }

    setDiscoverError(null)
    setIsDiscovering(true)
    try {
      if (activeCamp.id !== state.campaign.id) {
        switchActiveCampaign(activeCamp.id)
      }
      if (!isCampaignRunning) {
        toggleCampaignRunning(activeCamp.id, true)
      }
      const addedCount = await discoverCompaniesForCampaign(validation.count)
      setSaveToast(`✓ ${addedCount} perusahaan baru berhasil ditemukan untuk ${activeCamp.name}`)
      setTimeout(() => setSaveToast(null), 3000)
    } finally {
      setIsDiscovering(false)
    }
  }

  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Lock body scroll while modal is active
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  // Support closing with Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen || !mounted) return null

  const modalContent = (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="campaign-modal-title"
      className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-6 bg-black/70 backdrop-blur-xs animate-fade-in"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl border border-stone-200/90 shadow-2xl w-full max-w-6xl max-h-[92vh] flex flex-col overflow-hidden animate-scale-up relative z-10"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-6 py-5 border-b border-stone-200/80 flex items-start justify-between gap-4 shrink-0 bg-stone-50/50">
          <div>
            <h2 id="campaign-modal-title" className="text-xl sm:text-2xl font-bold text-stone-900 leading-tight">
              Campaign Builder & ICP Definition
            </h2>
            <p className="text-xs sm:text-sm text-stone-500 mt-1 max-w-2xl leading-relaxed">
              Tentukan produk dan kriteria ICP sebelum menjalankan discovery.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-stone-200/70 text-stone-400 hover:text-stone-700 transition-colors cursor-pointer"
            aria-label="Tutup modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body: Only Left Column Scrolls on Desktop, Right Panel Stays Stationary */}
        <div className="flex-1 min-h-0 overflow-y-auto xl:overflow-hidden grid grid-cols-1 xl:grid-cols-12">
          {/* Left Column (8 cols): Scrollable Brief Form & ICP Editor */}
          <div className="xl:col-span-8 xl:h-full xl:overflow-y-auto p-6 xl:pr-3 flex flex-col gap-6">
              {/* Card 1: Product Solution Brief */}
              <div className="p-6 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col gap-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-[#009BAD]/10 flex items-center justify-center text-[#009BAD] shrink-0">
                      <Sliders className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-stone-900">
                        1. Solusi Produk & Lingkup Penawaran
                      </h3>
                      <p className="text-xs text-stone-500 font-medium mt-0.5">
                        Atur nama kampanye, pilih produk dari katalog, serta tentukan wilayah dan kanal.
                      </p>
                    </div>
                  </div>
                  <span className="text-xs text-stone-500 font-medium shrink-0 whitespace-nowrap">Langkah 1 dari 2</span>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Nama Kampanye *
                    </label>
                    <input
                      type="text"
                      value={campaignName}
                      disabled={isCampaignRunning}
                      onChange={(e) => setCampaignName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-stone-200 text-xs sm:text-sm text-stone-800 font-medium focus:outline-none focus:border-[#009BAD]"
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="campaign-product-select"
                        className="block text-xs font-bold text-stone-700"
                      >
                        Pilih Produk *
                      </label>
                      <a
                        href="/products"
                        className="text-[11px] font-semibold text-[#00636F] hover:text-[#009BAD] hover:underline"
                      >
                        Kelola Produk
                      </a>
                    </div>

                    {isLoadingProducts ? (
                      <div
                        className="h-[44px] w-full rounded-xl bg-stone-200/70 animate-pulse"
                        aria-label="Memuat daftar produk"
                      />
                    ) : productsError ? (
                      <p
                        role="alert"
                        className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700"
                      >
                        {productsError}
                      </p>
                    ) : catalogProducts.length === 0 ? (
                      <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200/80">
                        <p className="text-xs text-stone-600">
                          Belum ada produk di katalog{' '}
                          <a href="/products" className="font-bold text-[#00636F] hover:underline">
                            /products
                          </a>
                          . Tambahkan produk terlebih dahulu agar dapat dipilih di sini.
                        </p>
                      </div>
                    ) : (
                      <>
                        <SearchableSelect
                          id="campaign-product-select"
                          value={matchedCatalogProduct?.id ?? ''}
                          options={productOptions}
                          disabled={isCampaignRunning}
                          placeholder="Pilih produk dari /products..."
                          searchPlaceholder="Cari nama atau deskripsi produk..."
                          emptyMessage="Produk tidak ditemukan"
                          onChange={handleSelectProduct}
                        />

                        {matchedCatalogProduct && (
                          <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200/80 flex items-start gap-2.5">
                            <Package className="w-4 h-4 text-[#009BAD] shrink-0 mt-0.5" aria-hidden="true" />
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-stone-900">
                                {matchedCatalogProduct.name}
                              </p>
                              <p className="text-xs text-stone-600 leading-relaxed mt-0.5">
                                {matchedCatalogProduct.description}
                              </p>
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Wilayah Target Kawasan Industri with Searchable Regency Dropdown */}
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

                    {/* Prioritas Kanal Outreach: strictly Whatsapp and Email labels */}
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

                  {/* Target Kontak per Perusahaan */}
                  <div className="p-4 rounded-xl bg-stone-50/80 border border-stone-200/80 flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-[#009BAD]" />
                        <span className="text-xs font-bold text-stone-800">
                          Target Kontak per Perusahaan
                        </span>
                      </div>
                      <span className="text-[10px] text-stone-400 font-medium">
                        Min & Max PIC yang dicari
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div className="flex items-center justify-between bg-white p-2.5 rounded-lg border border-stone-200/80">
                        <span className="font-semibold text-stone-700">Nomor WhatsApp:</span>
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            min="0"
                            max="5"
                            value={brief.contactTargets?.minWhatsApp ?? 1}
                            disabled={isCampaignRunning}
                            onChange={(e) =>
                              handleContactTargetChange('minWhatsApp', parseInt(e.target.value))
                            }
                            className="w-10 h-7 text-center rounded border border-stone-200 text-xs font-bold"
                          />
                          <span className="text-stone-400">-</span>
                          <input
                            type="number"
                            min="1"
                            max="10"
                            value={brief.contactTargets?.maxWhatsApp ?? 3}
                            disabled={isCampaignRunning}
                            onChange={(e) =>
                              handleContactTargetChange('maxWhatsApp', parseInt(e.target.value))
                            }
                            className="w-10 h-7 text-center rounded border border-stone-200 text-xs font-bold"
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between bg-white p-2.5 rounded-lg border border-stone-200/80">
                        <span className="font-semibold text-stone-700">Alamat Email:</span>
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            min="0"
                            max="5"
                            value={brief.contactTargets?.minEmail ?? 1}
                            disabled={isCampaignRunning}
                            onChange={(e) =>
                              handleContactTargetChange('minEmail', parseInt(e.target.value))
                            }
                            className="w-10 h-7 text-center rounded border border-stone-200 text-xs font-bold"
                          />
                          <span className="text-stone-400">-</span>
                          <input
                            type="number"
                            min="1"
                            max="10"
                            value={brief.contactTargets?.maxEmail ?? 2}
                            disabled={isCampaignRunning}
                            onChange={(e) =>
                              handleContactTargetChange('maxEmail', parseInt(e.target.value))
                            }
                            className="w-10 h-7 text-center rounded border border-stone-200 text-xs font-bold"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card 2: ICP Definition & Scoring Weights */}
              <div className="p-6 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col gap-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-[#009BAD]/10 flex items-center justify-center text-[#009BAD]">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-stone-900">
                        2. Kriteria ICP & Target Industri
                      </h3>
                      <p className="text-xs text-stone-500 font-medium mt-0.5">
                        Tentukan syarat wajib dan bobot scoring kandidat pabrik.
                      </p>
                    </div>
                  </div>
                  <span className="text-xs text-stone-400 font-medium">Langkah 2 dari 2</span>
                </div>

                {/* Must-Haves Criteria Section */}
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-stone-700">
                      Kriteria Wajib *
                    </label>
                    <button
                      type="button"
                      onClick={handleSuggestIcp}
                      disabled={isSuggesting || isCampaignRunning}
                      className="inline-flex items-center gap-1.5 text-xs text-[#00636F] hover:text-[#009BAD] font-bold bg-teal-50 hover:bg-teal-100 border border-teal-200 px-3 py-1 rounded-full transition-colors cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#009BAD]" />
                      <span>{isSuggesting ? 'Menganalisis...' : 'Suggest ICP'}</span>
                    </button>
                  </div>

                  {/* AI Suggestions Box */}
                  {showSuggestions && (
                    <div className="p-4 rounded-xl bg-teal-50/50 border border-teal-200 flex flex-col gap-2.5 animate-fade-in">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#00636F] flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Rekomendasi Kriteria ICP (AI)</span>
                        </span>
                        <button
                          type="button"
                          onClick={handleAddAllSuggestedIcp}
                          className="text-[11px] font-bold text-[#00636F] hover:underline cursor-pointer"
                        >
                          + Ambil Semua Rekomendasi
                        </button>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        {AI_ICP_CRITERIA_SUGGESTIONS.map((item, i) => (
                          <div
                            key={i}
                            className="flex items-center justify-between bg-white p-2 rounded-lg border border-teal-100 text-xs text-stone-800"
                          >
                            <span className="line-clamp-1 pr-2">{item}</span>
                            <button
                              type="button"
                              onClick={() => handleAddSuggestedIcp(item)}
                              disabled={mustHaves.includes(item)}
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full transition-colors shrink-0 cursor-pointer ${
                                mustHaves.includes(item)
                                  ? 'bg-stone-100 text-stone-400 cursor-not-allowed'
                                  : 'bg-[#009BAD] text-white hover:bg-[#007B8A]'
                              }`}
                            >
                              {mustHaves.includes(item) ? 'Sudah Ada' : '+ Tambah'}
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Must-Haves List */}
                  <div className="flex flex-col gap-2">
                    {mustHaves.map((mh, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between p-2.5 rounded-xl bg-stone-50 border border-stone-200 text-xs text-stone-800"
                      >
                        <span className="flex-1 pr-2">{mh}</span>
                        {!isCampaignRunning && (
                          <button
                            type="button"
                            onClick={() => handleRemoveMustHave(idx)}
                            className="p-1 hover:bg-stone-200 text-stone-400 hover:text-stone-700 rounded-md transition-colors cursor-pointer"
                            title="Hapus kriteria"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}

                    {!isCampaignRunning && (
                      <div className="flex gap-2 mt-1">
                        <input
                          type="text"
                          value={newMustHave}
                          onChange={(e) => setNewMustHave(e.target.value)}
                          placeholder="Tambah kriteria wajib lainnya..."
                          className="flex-1 px-3 py-2 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none focus:border-[#009BAD]"
                        />
                        <button
                          type="button"
                          onClick={handleAddMustHave}
                          className="px-4 py-2 rounded-xl bg-stone-900 hover:bg-black text-white text-xs font-bold transition-colors cursor-pointer"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* ICP Scoring Weights Sliders */}
                <div className="flex flex-col gap-3 pt-4 border-t border-stone-100">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-stone-700">
                      Bobot Scoring Kesesuaian
                    </label>
                    <span
                      className={`text-xs font-bold ${
                        isWeightValid ? 'text-emerald-600' : 'text-rose-600'
                      }`}
                    >
                      Total: {totalWeight}%
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-xl bg-stone-50 border border-stone-200/80">
                      <div className="flex justify-between text-xs font-semibold text-stone-800 mb-1">
                        <span>Industry Relevance</span>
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
                        className="w-full accent-[#009BAD] cursor-pointer"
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
                        className="w-full accent-[#009BAD] cursor-pointer"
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
                        className="w-full accent-[#009BAD] cursor-pointer"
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
                        className="w-full accent-[#009BAD] cursor-pointer"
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
                        className="w-full accent-[#009BAD] cursor-pointer"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column (4 cols): Fixed Discovery Readiness & Tips Panel (Never Scrolls With Left Form) */}
            <div className="xl:col-span-4 xl:h-full p-5 xl:pl-3 flex flex-col gap-3 xl:overflow-hidden">
              <div className="p-4 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col gap-3">
                <div className="border-b border-stone-100 pb-2.5">
                  <h4 className="text-sm font-bold text-stone-900">
                    Discovery Readiness
                  </h4>
                </div>

                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-stone-500">Status ICP:</span>
                    <span className="font-bold text-stone-800">
                      {activeCamp.icp.isApproved ? 'Approved ✓' : 'Awaiting Approval'}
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

                {/* Discover Count Input & Actions */}
                <div className="flex flex-col gap-2.5 pt-2 border-t border-stone-100">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex flex-col">
                      <label
                        htmlFor="modal-discover-count"
                        className="text-xs font-semibold text-stone-700"
                      >
                        Jumlah Discover
                      </label>
                      <span id="modal-discover-hint" className="text-[11px] text-stone-500">
                        Bebas, min. {MIN_DISCOVERY_BATCH} perusahaan
                      </span>
                    </div>

                    <div className="inline-flex items-center h-9 rounded-xl bg-stone-50 border border-stone-200 px-1 shrink-0 focus-within:border-[#009BAD] focus-within:ring-2 focus-within:ring-[#009BAD]/15">
                      <button
                        type="button"
                        onClick={() => handleStepDiscoverCount(-1)}
                        disabled={isDiscovering || Number(discoverCountInput) <= MIN_DISCOVERY_BATCH}
                        aria-label="Kurangi jumlah discover"
                        className="w-7 h-7 rounded-lg inline-flex items-center justify-center text-stone-600 hover:bg-stone-200/70 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#009BAD]"
                      >
                        <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <input
                        id="modal-discover-count"
                        type="number"
                        min={MIN_DISCOVERY_BATCH}
                        step={1}
                        value={discoverCountInput}
                        onChange={(e) => {
                          setDiscoverCountInput(e.target.value)
                          if (discoverError) setDiscoverError(null)
                        }}
                        disabled={isDiscovering}
                        aria-describedby={discoverError ? 'modal-discover-error' : 'modal-discover-hint'}
                        className="w-11 h-7 bg-transparent text-center text-xs font-bold text-stone-900 focus:outline-none disabled:opacity-60 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleStepDiscoverCount(1)}
                        disabled={isDiscovering}
                        aria-label="Tambah jumlah discover"
                        className="w-7 h-7 rounded-lg inline-flex items-center justify-center text-stone-600 hover:bg-stone-200/70 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#009BAD]"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {discoverError && (
                    <p id="modal-discover-error" role="alert" className="text-[11px] font-medium text-rose-700">
                      {discoverError}
                    </p>
                  )}

                  {isDiscovering && (
                    <div
                      className="w-full h-1.5 rounded-full bg-stone-200/70 overflow-hidden"
                      aria-label="Sedang melakukan discover perusahaan"
                    >
                      <div className="h-full w-2/3 bg-[#009BAD] animate-pulse rounded-full" />
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleDiscoverFromModal}
                    disabled={!isWeightValid || isDiscovering}
                    className={`w-full py-2.5 rounded-full text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#009BAD] focus-visible:ring-offset-2 ${
                      isWeightValid && !isDiscovering
                        ? 'bg-[#009BAD] hover:bg-[#007B8A] text-white'
                        : 'bg-stone-200 text-stone-500 cursor-not-allowed'
                    }`}
                  >
                    <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {isDiscovering ? 'Menjalankan Discover...' : 'Discover'}
                    </span>
                  </button>

                  {isCampaignRunning && (
                    <button
                      type="button"
                      onClick={() => toggleCampaignRunning(activeCamp.id, false)}
                      className="w-full py-2 rounded-full text-xs font-bold bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
                    >
                      <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Hentikan Campaign</span>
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

              {/* Tips & Instructions Panel */}
              <div className="p-3.5 rounded-2xl bg-teal-50/50 border border-teal-100 flex flex-col gap-1.5 text-xs text-[#00636F]">
                <div className="flex items-center gap-2 font-bold">
                  <ShieldCheck className="w-4 h-4 text-[#009BAD]" />
                  <span>Petunjuk Kriteria ICP</span>
                </div>
                <p className="leading-relaxed text-[11px] text-stone-600">
                  Perubahan bobot scoring akan langsung mengkalkulasi ulang skor kesesuaian seluruh kandidat pabrik pada Lead Explorer secara real-time.
                </p>
              </div>
            </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-stone-200/80 bg-stone-50/70 flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-full border border-stone-200 bg-white text-stone-700 text-xs font-bold hover:bg-stone-100 transition-colors cursor-pointer"
          >
            Tutup
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSaveBrief}
              disabled={isCampaignRunning}
              className={`px-5 py-2.5 rounded-full border border-stone-300 bg-white text-stone-800 text-xs font-bold transition-all shadow-2xs cursor-pointer ${
                isCampaignRunning ? 'opacity-60 cursor-not-allowed' : 'hover:bg-stone-50'
              }`}
            >
              Simpan Perubahan
            </button>

            <button
              type="button"
              onClick={handleViewWorkerActivity}
              disabled={!isWeightValid}
              className={`inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs font-bold transition-all shadow-xs cursor-pointer ${
                isWeightValid
                  ? 'bg-stone-900 text-white hover:bg-black'
                  : 'bg-stone-200 text-stone-400 cursor-not-allowed'
              }`}
            >
              <Activity className="w-4 h-4 text-[#009BAD]" />
              <span>Buka Lead Explorer</span>
              <ArrowRight className="w-4 h-4 text-stone-300" />
            </button>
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

  return createPortal(modalContent, document.body)
}

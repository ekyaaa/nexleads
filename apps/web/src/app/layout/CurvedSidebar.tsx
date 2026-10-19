import React, { useState, useRef, useLayoutEffect, useEffect, useCallback } from 'react'
import {
  LayoutGrid,
  Sliders,
  Building2,
  Send,
  Settings,
  LogOut,
  PanelLeftClose,
  PanelLeft,
  RotateCcw,
  MessageSquare,
} from 'lucide-react'
import clsx from 'clsx'
import { useNexLeadsStore } from '@/features/store'

export interface NavItem {
  id: string
  label: string
  icon: React.ElementType
}

export interface CurvedSidebarProps {
  activeNavId: string
  onSelectNav: (id: string) => void
}

export const CurvedSidebar: React.FC<CurvedSidebarProps> = ({
  activeNavId,
  onSelectNav,
}) => {
  const isCompanyDetail = activeNavId === 'company'

  const topNavItems: NavItem[] = [
    { id: 'dashboard', label: 'Overview', icon: LayoutGrid },
    { id: 'campaign', label: 'Campaign Builder', icon: Sliders },
    {
      id: 'leads',
      label: isCompanyDetail ? 'Company Discovery' : 'Lead Explorer',
      icon: Building2,
    },
    { id: 'outreach', label: 'Outreach Studio', icon: Send },
    { id: 'inbox', label: 'Sales Inbox', icon: MessageSquare },
  ]

  const bottomNavItems: NavItem[] = [
    { id: 'settings', label: 'Settings', icon: Settings },
  ]

  // Sidebar active/pinned state & hover expansion
  const [isPinned, setIsPinned] = useState<boolean>(() => {
    try {
      return localStorage.getItem('nexleads_sidebar_pinned') === 'true'
    } catch {
      return false
    }
  })
  const [isHovered, setIsHovered] = useState<boolean>(false)
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState<boolean>(false)
  const { resetDemoData } = useNexLeadsStore()
  const isOpen = isPinned || isHovered

  const handleTogglePin = (e: React.MouseEvent) => {
    e.stopPropagation()
    setIsPinned((prev) => {
      const next = !prev
      try {
        localStorage.setItem('nexleads_sidebar_pinned', String(next))
      } catch {}
      return next
    })
  }

  // Ref tracking for sliding active indicator
  const itemRefs = useRef<Record<string, HTMLDivElement | null>>({})
  const [indicatorStyle, setIndicatorStyle] = useState<{
    top: number
    height: number
    ready: boolean
  }>({
    top: 0,
    height: 52,
    ready: false,
  })

  const updateIndicator = useCallback(() => {
    const activeKey = activeNavId === 'company' ? 'leads' : activeNavId
    const el = itemRefs.current[activeKey]
    if (el) {
      setIndicatorStyle({
        top: el.offsetTop,
        height: el.offsetHeight,
        ready: true,
      })
    }
  }, [activeNavId])

  useLayoutEffect(() => {
    updateIndicator()
  }, [updateIndicator, isOpen])

  useEffect(() => {
    window.addEventListener('resize', updateIndicator)
    return () => window.removeEventListener('resize', updateIndicator)
  }, [updateIndicator])

  const renderNavItem = (item: NavItem) => {
    const Icon = item.icon
    const isActive = activeNavId === item.id || (item.id === 'leads' && isCompanyDetail)

    return (
      <div
        key={item.id}
        ref={(el) => {
          itemRefs.current[item.id] = el
        }}
        className="relative w-auto lg:w-full h-[52px] flex items-center justify-center lg:justify-start"
      >
        <button
          type="button"
          onClick={() => onSelectNav(item.id)}
          title={item.label}
          aria-label={item.label}
          className="group relative z-20 w-auto lg:w-full h-full flex items-center px-1.5 lg:pl-[18px] lg:pr-3 select-none text-left cursor-pointer"
        >
          {/* Icon Container: Clean without colored box, black on active */}
          <div
            className={clsx(
              'relative w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-all duration-300',
              isActive
                ? 'text-[#121417] scale-105'
                : 'text-white/45 group-hover:text-white group-hover:bg-white/5 scale-100'
            )}
          >
            <Icon className="w-5 h-5 stroke-[2] transition-colors" />
          </div>

          {/* Label Container: Strictly synchronized with sidebar expansion, zero wrapping */}
          <div
            className={clsx(
              'hidden lg:flex ml-3.5 flex-1 min-w-0 transition-all duration-300 ease-[cubic-bezier(0.2,0,0,1)] overflow-hidden',
              isOpen
                ? 'opacity-100 max-w-[160px] translate-x-0'
                : 'opacity-0 max-w-0 -translate-x-3 pointer-events-none'
            )}
          >
            <div className="flex items-center justify-between gap-1.5 w-full">
              <span
                className={clsx(
                  'block truncate text-sm whitespace-nowrap transition-colors duration-200',
                  isActive
                    ? 'font-bold text-[#121417]'
                    : 'font-medium text-white/60 group-hover:text-white'
                )}
              >
                {item.label}
              </span>
            </div>
          </div>
        </button>
      </div>
    )
  }

  return (
    <aside
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={clsx(
        'w-full h-16 shrink-0 flex flex-row items-center justify-between px-3.5 py-2 select-none z-30',
        'lg:h-full lg:flex-col lg:items-start lg:pt-4 lg:pb-4 lg:px-0',
        'transition-[width] duration-300 ease-[cubic-bezier(0.2,0,0,1)]',
        isOpen ? 'lg:w-[240px]' : 'lg:w-[76px]'
      )}
    >
      {/* Brand Logo with Venturo Glyph & Smooth Revealing Title + Lock Icon */}
      <div className="w-auto lg:w-full flex items-center pt-0 lg:pt-1 pb-0 lg:pb-1">
        <div className="relative w-auto lg:w-full h-11 flex items-center pl-0 lg:pl-[18px] pr-0 lg:pr-3 select-none">
          <div className="flex items-center w-full min-w-0">
            <button
              type="button"
              onClick={() => onSelectNav('dashboard')}
              title="NexLeads - Powered by Venturo"
              className="relative w-10 h-10 rounded-2xl bg-gradient-to-br from-[#181C24] to-[#101217] border border-white/10 flex items-center justify-center shadow-lg transition-transform hover:scale-105 active:scale-95 shrink-0 cursor-pointer"
            >
              <span className="font-extrabold text-2xl tracking-tighter bg-gradient-to-r from-[#009BAD] via-[#48CAE4] to-[#A4D977] bg-clip-text text-transparent">
                Q
              </span>
              <span className="absolute -bottom-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-[#009BAD] shadow-glow" />
            </button>

            <div
              className={clsx(
                'hidden lg:flex ml-3 flex-1 min-w-0 items-center justify-between transition-all duration-300 ease-[cubic-bezier(0.2,0,0,1)] overflow-hidden',
                isOpen
                  ? 'opacity-100 max-w-[170px] translate-x-0'
                  : 'opacity-0 max-w-0 -translate-x-3 pointer-events-none'
              )}
            >
              <div
                onClick={() => onSelectNav('dashboard')}
                className="flex flex-col cursor-pointer min-w-0 pr-1"
              >
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-white text-base tracking-tight whitespace-nowrap">
                    NexLeads
                  </span>
                </div>
                <span className="text-[10px] text-white/40 tracking-wider uppercase font-semibold whitespace-nowrap">
                  by Venturo
                </span>
              </div>

              {/* Sidebar Lock / Pin Button: Icon only, directly to the right of title */}
              <button
                type="button"
                onClick={handleTogglePin}
                title={isPinned ? 'Collapse sidebar (unpin)' : 'Lock sidebar open (pin)'}
                aria-label={isPinned ? 'Collapse sidebar' : 'Lock sidebar open'}
                className={clsx(
                  'w-7 h-7 rounded-lg flex items-center justify-center transition-all cursor-pointer shrink-0 ml-1',
                  isPinned
                    ? 'bg-[#009BAD]/20 text-[#009BAD] hover:bg-[#009BAD]/30'
                    : 'text-white/40 hover:text-white hover:bg-white/10'
                )}
              >
                {isPinned ? (
                  <PanelLeftClose className="w-4 h-4 stroke-[2]" />
                ) : (
                  <PanelLeft className="w-4 h-4 stroke-[2]" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Navigation Stack with Hardware-Accelerated Sliding Indicator */}
      <nav className="relative flex flex-row lg:flex-col items-center lg:items-start gap-1.5 w-auto lg:w-full my-0 lg:my-auto">
        {/* Sliding Active Tab Background (Desktop Only) */}
        <div
          className="hidden lg:block absolute left-0 right-0 -mr-[2px] pointer-events-none z-10"
          style={{
            transform: `translateY(${indicatorStyle.top}px)`,
            height: `${indicatorStyle.height}px`,
            opacity: indicatorStyle.ready ? 1 : 0,
            transition: indicatorStyle.ready
              ? 'transform 320ms cubic-bezier(0.2, 0, 0, 1), opacity 200ms ease, height 200ms ease'
              : 'opacity 200ms ease',
          }}
        >
          {/* Active protruding background container seamlessly matching canvas with pure white border */}
          <div className="w-full h-full bg-white rounded-l-[26px] rounded-r-none relative shadow-[0_-1px_0_0_#ffffff,0_1px_0_0_#ffffff] border-y border-white">
            {/* Top concave fillet curve connecting tab to canvas */}
            <div className="absolute -top-[29.5px] right-0 w-[30px] h-[30px] pointer-events-none">
              <svg
                viewBox="0 0 30 30"
                className="w-full h-full fill-white stroke-white"
                style={{ strokeWidth: 0.5 }}
                preserveAspectRatio="none"
              >
                <path d="M30 0 V30 H0 C 17 30, 30 17, 30 0 Z" />
              </svg>
            </div>

            {/* Bottom concave fillet curve connecting tab to canvas */}
            <div className="absolute -bottom-[29.5px] right-0 w-[30px] h-[30px] pointer-events-none">
              <svg
                viewBox="0 0 30 30"
                className="w-full h-full fill-white stroke-white"
                style={{ strokeWidth: 0.5 }}
                preserveAspectRatio="none"
              >
                <path d="M30 30 V0 H0 C 17 0, 30 13, 30 30 Z" />
              </svg>
            </div>
          </div>
        </div>

        {/* Top Nav Items */}
        {topNavItems.map(renderNavItem)}

        {/* Divider separator - smoothly hidden when adjacent to active tab to eliminate awkward borders */}
        <div
          className={clsx(
            'h-[1px] bg-white/10 my-1.5 hidden lg:block transition-all duration-300',
            (activeNavId === 'inbox' || activeNavId === 'outreach' || activeNavId === 'settings') ? 'opacity-0 pointer-events-none' : 'opacity-100',
            isOpen ? 'w-[204px] ml-[18px]' : 'w-6 ml-[26px]'
          )}
        />

        {/* Bottom Nav Items */}
        {bottomNavItems.map(renderNavItem)}
      </nav>

      {/* Bottom Profile & Logout Integration */}
      <div className="w-auto lg:w-full pt-0 lg:pt-2 border-t-0 lg:border-t border-white/5 relative">
        <div className="relative w-full">
          {/* Main profile row */}
          <div
            onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
            title="User Profile & Settings"
            className="w-full h-11 flex items-center justify-between px-1.5 lg:px-2 rounded-2xl hover:bg-white/5 transition-all cursor-pointer group"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {/* Avatar circle with Venturo gradient ring */}
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#009BAD] to-[#A4D977] p-[1.5px] shrink-0 shadow-xs">
                <div className="w-full h-full rounded-full bg-[#0A0B0E] flex items-center justify-center overflow-hidden">
                  <span className="text-[11px] font-bold text-white tracking-tight">JD</span>
                </div>
              </div>

              {/* User details (Visible when sidebar is expanded) */}
              <div
                className={clsx(
                  'hidden lg:flex flex-col min-w-0 transition-all duration-300 ease-[cubic-bezier(0.2,0,0,1)] overflow-hidden',
                  isOpen
                    ? 'opacity-100 max-w-[130px] translate-x-0'
                    : 'opacity-0 max-w-0 -translate-x-3 pointer-events-none'
                )}
              >
                <span className="block truncate text-xs font-bold text-white group-hover:text-[#009BAD] transition-colors">
                  John Doe
                </span>
                <span className="block truncate text-[10px] text-white/50 leading-tight">
                  B2B Sales Lead
                </span>
              </div>
            </div>

            {/* Logout button (Visible when sidebar is expanded) */}
            {isOpen && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  onSelectNav('logout')
                }}
                title="Sign Out"
                aria-label="Sign Out"
                className="w-8 h-8 rounded-xl flex items-center justify-center text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-all shrink-0 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Profile Popup Menu */}
          {isProfileMenuOpen && (
            <div className="absolute bottom-full left-1 mb-2 w-56 rounded-2xl bg-white shadow-2xl border border-stone-200/90 p-2 z-50 text-stone-900 text-xs animate-fade-in">
              <div className="px-3 py-2 border-b border-stone-100">
                <p className="font-bold text-stone-900 text-xs">John Doe</p>
                <p className="text-[10px] text-stone-400">demo-sales@nexleads.example</p>
                <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-teal-50 text-[#00636F] text-[9px] font-bold border border-teal-200">
                  B2B Sales Lead
                </span>
              </div>

              <div className="py-1">
                <button
                  type="button"
                  onClick={() => {
                    resetDemoData()
                    setIsProfileMenuOpen(false)
                    alert('Demo state restored to baseline')
                  }}
                  className="w-full px-3 py-2 text-left hover:bg-stone-50 flex items-center gap-2 text-stone-700 font-medium rounded-xl transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-stone-500" />
                  <span>Reset Demo Baseline</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsProfileMenuOpen(false)
                    onSelectNav('logout')
                  }}
                  className="w-full px-3 py-2 text-left hover:bg-rose-50 flex items-center gap-2 text-rose-600 font-medium rounded-xl transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5 text-rose-500" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </aside>
  )
}

import React, { useEffect, useId, useMemo, useRef, useState } from 'react'
import { Check, ChevronDown, Search, X } from 'lucide-react'

export interface SearchableSelectOption {
  value: string
  label: string
  description?: string
  meta?: string
}

export interface SearchableSelectProps {
  id?: string
  label?: string
  ariaLabel?: string
  value: string
  options: SearchableSelectOption[]
  onChange: (value: string) => void
  placeholder?: string
  searchPlaceholder?: string
  emptyMessage?: string
  disabled?: boolean
  required?: boolean
  containerClassName?: string
}

/**
 * Accessible searchable dropdown select styled with Venturo tokens.
 * Supports keyboard navigation (ArrowUp/Down, Enter, Escape) and filtering by label, description, or meta.
 */
export const SearchableSelect: React.FC<SearchableSelectProps> = ({
  id,
  label,
  ariaLabel,
  value,
  options,
  onChange,
  placeholder = 'Pilih opsi...',
  searchPlaceholder = 'Cari...',
  emptyMessage = 'Tidak ada hasil yang cocok.',
  disabled = false,
  required = false,
  containerClassName = '',
}) => {
  const generatedId = useId()
  const triggerId = id ?? generatedId
  const listboxId = `${triggerId}-listbox`
  const searchInputId = `${triggerId}-search`

  const [isOpen, setIsOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [highlightedIndex, setHighlightedIndex] = useState(0)

  const containerRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([])

  const selectedOption = useMemo(
    () => options.find((opt) => opt.value === value) ?? null,
    [options, value]
  )

  const filteredOptions = useMemo(() => {
    const normalized = searchQuery.trim().toLowerCase()
    if (!normalized) return options
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(normalized) ||
        (opt.description?.toLowerCase().includes(normalized) ?? false) ||
        (opt.meta?.toLowerCase().includes(normalized) ?? false)
    )
  }, [options, searchQuery])

  const closeDropdown = (restoreFocus: boolean) => {
    setIsOpen(false)
    setSearchQuery('')
    if (restoreFocus) {
      window.requestAnimationFrame(() => {
        triggerRef.current?.focus()
      })
    }
  }

  const openDropdown = () => {
    if (disabled) return
    const currentIdx = options.findIndex((opt) => opt.value === value)
    setHighlightedIndex(currentIdx >= 0 ? currentIdx : 0)
    setIsOpen(true)
  }

  useEffect(() => {
    if (!isOpen) return
    const timer = window.requestAnimationFrame(() => {
      searchInputRef.current?.focus()
    })
    return () => window.cancelAnimationFrame(timer)
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        closeDropdown(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [isOpen])

  // Capture Escape before parent modal listeners so closing the dropdown keeps the modal open.
  useEffect(() => {
    if (!isOpen) return
    const handleCaptureEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        closeDropdown(true)
      }
    }
    window.addEventListener('keydown', handleCaptureEscape, true)
    return () => window.removeEventListener('keydown', handleCaptureEscape, true)
  }, [isOpen])

  const effectiveHighlightedIndex =
    filteredOptions.length === 0
      ? -1
      : highlightedIndex >= 0 && highlightedIndex < filteredOptions.length
        ? highlightedIndex
        : 0

  useEffect(() => {
    if (!isOpen || effectiveHighlightedIndex < 0) return
    optionRefs.current[effectiveHighlightedIndex]?.scrollIntoView({ block: 'nearest' })
  }, [effectiveHighlightedIndex, isOpen])

  const handleSelectOption = (optionValue: string) => {
    onChange(optionValue)
    closeDropdown(true)
  }

  const handleSearchKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      if (filteredOptions.length === 0) return
      setHighlightedIndex((effectiveHighlightedIndex + 1) % filteredOptions.length)
      return
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      if (filteredOptions.length === 0) return
      setHighlightedIndex(
        (effectiveHighlightedIndex - 1 + filteredOptions.length) %
          filteredOptions.length
      )
      return
    }
    if (event.key === 'Enter') {
      event.preventDefault()
      if (
        effectiveHighlightedIndex >= 0 &&
        filteredOptions[effectiveHighlightedIndex]
      ) {
        handleSelectOption(filteredOptions[effectiveHighlightedIndex].value)
      }
    }
  }

  const handleTriggerKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      openDropdown()
    }
  }

  const activeDescendantId =
    isOpen &&
    effectiveHighlightedIndex >= 0 &&
    filteredOptions[effectiveHighlightedIndex]
      ? `${triggerId}-option-${effectiveHighlightedIndex}`
      : undefined

  return (
    <div ref={containerRef} className={`relative flex flex-col gap-1.5 w-full ${containerClassName}`}>
      {label && (
        <label
          htmlFor={triggerId}
          className="text-xs font-bold text-stone-700 select-none"
        >
          {label}
          {required && (
            <span className="text-red-700 ml-1" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}

      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        disabled={disabled}
        aria-label={label ? undefined : ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        onClick={() => (isOpen ? closeDropdown(false) : openDropdown())}
        onKeyDown={handleTriggerKeyDown}
        className={[
          'w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border text-left text-xs sm:text-sm font-medium',
          'flex items-center justify-between gap-2 transition-colors',
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#009BAD] focus-visible:ring-offset-1',
          disabled
            ? 'bg-stone-100 border-stone-300 text-stone-600 cursor-not-allowed'
            : isOpen
              ? 'bg-white border-[#007B8A] text-stone-900 cursor-pointer ring-2 ring-[#009BAD]/15'
              : 'bg-white border-stone-500 hover:border-stone-700 text-stone-900 cursor-pointer',
        ].join(' ')}
      >
        <span
          className={`truncate ${
            selectedOption ? 'text-stone-900' : 'text-stone-500'
          }`}
        >
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          className={`w-4 h-4 shrink-0 text-stone-600 transition-transform duration-150 ${
            isOpen ? 'rotate-180 text-[#00636F]' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div className="absolute z-40 left-0 right-0 top-full mt-1.5 rounded-xl bg-white border border-stone-300 shadow-lg overflow-hidden">
          <div className="p-2 border-b border-stone-200 bg-stone-50/70">
            <div className="relative flex items-center">
              <Search
                className="w-4 h-4 text-stone-500 absolute left-3 pointer-events-none"
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                id={searchInputId}
                type="text"
                role="combobox"
                aria-expanded={isOpen}
                aria-controls={listboxId}
                aria-autocomplete="list"
                aria-activedescendant={activeDescendantId}
                aria-label={searchPlaceholder}
                value={searchQuery}
                onChange={(event) => {
                  setSearchQuery(event.target.value)
                  setHighlightedIndex(0)
                }}
                onKeyDown={handleSearchKeyDown}
                placeholder={searchPlaceholder}
                className="w-full min-h-[44px] pl-9 pr-11 py-2 rounded-lg bg-white border border-stone-400 text-xs sm:text-sm text-stone-900 placeholder:text-stone-500 focus:outline-none focus-visible:border-[#007B8A] focus-visible:ring-2 focus-visible:ring-[#009BAD]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('')
                    setHighlightedIndex(0)
                    searchInputRef.current?.focus()
                  }}
                  aria-label="Hapus pencarian"
                  className="absolute right-0 min-w-[44px] min-h-[44px] flex items-center justify-center text-stone-600 hover:text-stone-900 cursor-pointer rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#009BAD]"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          <div
            id={listboxId}
            role="listbox"
            aria-label={label ?? ariaLabel ?? placeholder}
            className="max-h-60 overflow-y-auto p-1.5 flex flex-col gap-1"
          >
            {filteredOptions.length === 0 ? (
              <div className="px-3 py-4 text-center flex flex-col items-center gap-2">
                <p className="text-xs text-stone-600">
                  {emptyMessage}
                  {searchQuery.trim() ? ` ("${searchQuery.trim()}")` : ''}
                </p>
                {searchQuery.trim() && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('')
                      setHighlightedIndex(0)
                      searchInputRef.current?.focus()
                    }}
                    className="min-h-[44px] px-3 text-xs font-semibold text-[#00636F] hover:underline cursor-pointer rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#009BAD]"
                  >
                    Reset pencarian
                  </button>
                )}
              </div>
            ) : (
              filteredOptions.map((option, index) => {
                const isSelected = option.value === value
                const isHighlighted = index === effectiveHighlightedIndex
                return (
                  <button
                    key={option.value}
                    ref={(el) => {
                      optionRefs.current[index] = el
                    }}
                    id={`${triggerId}-option-${index}`}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => setHighlightedIndex(index)}
                    onClick={() => handleSelectOption(option.value)}
                    className={[
                      'w-full min-h-[44px] px-3 py-2 rounded-lg text-left flex items-start justify-between gap-2.5 transition-colors cursor-pointer',
                      'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#009BAD]',
                      isSelected
                        ? 'bg-[#E0F4F6] text-[#00636F]'
                        : isHighlighted
                          ? 'bg-stone-100 text-stone-900'
                          : 'bg-white text-stone-900 hover:bg-stone-100',
                    ].join(' ')}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-xs sm:text-sm font-semibold truncate ${
                            isSelected ? 'text-[#00636F]' : 'text-stone-900'
                          }`}
                        >
                          {option.label}
                        </span>
                        {option.meta && (
                          <span className="text-[11px] font-medium text-stone-600 shrink-0">
                            {option.meta}
                          </span>
                        )}
                      </div>
                      {option.description && (
                        <p
                          className={`text-xs line-clamp-1 mt-0.5 ${
                            isSelected ? 'text-[#00636F]' : 'text-stone-600'
                          }`}
                        >
                          {option.description}
                        </p>
                      )}
                    </div>

                    {isSelected && (
                      <Check
                        className="w-4 h-4 shrink-0 mt-0.5 text-[#00636F]"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                )
              })
            )}
          </div>
        </div>
      )}
    </div>
  )
}

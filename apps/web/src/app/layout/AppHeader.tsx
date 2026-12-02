import { usePageHeaderValue } from './PageHeaderContext'

export interface AppHeaderProps {
  className?: string
}

export const AppHeader: React.FC<AppHeaderProps> = ({ className = '' }) => {
  const header = usePageHeaderValue()

  if (!header) {
    return (
      <header className={`px-5 sm:px-7 lg:px-9 pt-6 lg:pt-9 pb-4 sm:pb-5 flex items-center justify-between shrink-0 bg-transparent border-b border-stone-100/90 z-10 ${className}`} />
    )
  }

  return (
    <header
      className={`px-5 sm:px-7 lg:px-9 pt-6 lg:pt-9 pb-4 sm:pb-5 shrink-0 bg-transparent border-b border-stone-100/90 z-10 ${className}`}
    >
      <div className="w-full max-w-[1600px] mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* 1. Left: Dynamic Page Context & Phase Hierarchy */}
        <div className="min-w-0">
          {header.category && (
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-bold text-[#009BAD] uppercase tracking-wider">
                {header.category}
              </span>
            </div>
          )}
          <h1 className="text-xl sm:text-2xl font-bold text-stone-900 tracking-tight">
            {header.title}
          </h1>
          {header.subtitle && (
            <p className="text-xs sm:text-sm text-stone-500 mt-1 max-w-2xl leading-relaxed">
              {header.subtitle}
            </p>
          )}
        </div>

        {/* 2. Right: Page-Specific Workflow Actions & Controls */}
        {header.actions && (
          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            {header.actions}
          </div>
        )}
      </div>
    </header>
  )
}

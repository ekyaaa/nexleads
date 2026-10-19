import React, { createContext, useContext, useState, useEffect } from 'react'

export interface PageHeaderConfig {
  category?: string
  title: string
  subtitle?: string
  actions?: React.ReactNode
}

const PageHeaderStateContext = createContext<PageHeaderConfig | null>(null)
const PageHeaderDispatchContext = createContext<((config: PageHeaderConfig | null) => void) | null>(null)

export const PageHeaderProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [header, setHeader] = useState<PageHeaderConfig | null>(null)

  return (
    <PageHeaderDispatchContext.Provider value={setHeader}>
      <PageHeaderStateContext.Provider value={header}>
        {children}
      </PageHeaderStateContext.Provider>
    </PageHeaderDispatchContext.Provider>
  )
}

export function usePageHeaderValue(): PageHeaderConfig | null {
  return useContext(PageHeaderStateContext)
}

export function usePageHeader(config?: PageHeaderConfig) {
  const setHeader = useContext(PageHeaderDispatchContext)
  if (!setHeader) {
    throw new Error('usePageHeader must be used within PageHeaderProvider')
  }

  const category = config?.category
  const title = config?.title
  const subtitle = config?.subtitle
  const actions = config?.actions

  useEffect(() => {
    if (title !== undefined) {
      setHeader({ category, title, subtitle, actions })
    }
  }, [category, title, subtitle, actions, setHeader])

  return { setHeader }
}

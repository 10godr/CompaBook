import type { ReactNode } from 'react'

import { RecentContext } from './recentContext'
import { useConceptList } from './useConceptList'

const RECENT = 30

// Una sola lista de conceptos recientes para toda la estructura con sesión: la barra lateral y el
// Inicio la comparten, así no se piden ni se consultan dos veces mientras algo se genera.
export function RecentConceptsProvider({ children }: { children: ReactNode }) {
  const list = useConceptList('', RECENT)
  return <RecentContext.Provider value={list}>{children}</RecentContext.Provider>
}

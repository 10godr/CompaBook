import { createContext, useContext } from 'react'

import type { useConceptList } from './useConceptList'

export type RecentList = ReturnType<typeof useConceptList>

export const RecentContext = createContext<RecentList | null>(null)

// La lista de conceptos recientes que reparte RecentConceptsProvider (Layout).
export function useRecentConcepts(): RecentList {
  const list = useContext(RecentContext)
  if (!list) throw new Error('useRecentConcepts va dentro de RecentConceptsProvider')
  return list
}

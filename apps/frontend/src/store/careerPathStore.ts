import { create } from 'zustand'
import type { CareerItemSuggestion, CareerPath, CareerSubtopicSuggestion } from '@eduplay/schemas'
import {
  fetchCareerItemSuggestions,
  fetchCareerSubtopicSuggestions,
} from '../api/useCareerSuggestions'

/**
 * Steps of the Grow Career wizard:
 *   search-items -> search-subtopics -> review
 */
export type CareerWizardStep = 'search-items' | 'search-subtopics' | 'review'

/** Phases mirror gameStore's style: idle/editing while the wizard is live, saving/error around the save call. */
export type CareerWizardPhase = 'idle' | 'editing' | 'saving' | 'error'

export interface CareerWizardItem {
  localId: string
  name: string
  aiGenerated: boolean
}

export interface CareerWizardSubtopic {
  localId: string
  name: string
  rationale?: string
  aiGenerated: boolean
}

interface CareerPathState {
  pathId: string | null
  step: CareerWizardStep
  phase: CareerWizardPhase
  error: string | null

  selectedItems: CareerWizardItem[]
  subtopicsByItem: Record<string, CareerWizardSubtopic[]>
  activeItemLocalId: string | null
  title: string

  itemSearchQuery: string
  itemSearchResults: CareerItemSuggestion[]
  itemSearchLoading: boolean
  itemSearchError: string | null

  subtopicSearchQuery: string
  subtopicSearchResults: CareerSubtopicSuggestion[]
  subtopicSearchLoading: boolean
  subtopicSearchError: string | null

  startNewPath: () => void
  startEditPath: (path: CareerPath) => void
  toggleItem: (item: { name: string; aiGenerated: boolean }) => void
  goToStep: (step: CareerWizardStep) => void
  setActiveItem: (localId: string | null) => void
  toggleSubtopic: (
    itemLocalId: string,
    subtopic: { name: string; rationale?: string; aiGenerated: boolean },
  ) => void
  addSubtopic: (itemLocalId: string, name: string) => void
  setTitle: (title: string) => void
  setItemSearchQuery: (query: string) => void
  setSubtopicSearchQuery: (query: string) => void
  runItemSearch: (query: string) => Promise<void>
  runSubtopicSearch: (itemName: string, query: string) => Promise<void>
  startSaving: () => void
  setSaveError: (message: string) => void
  saveSucceeded: () => void
  reset: () => void
}

const initial = {
  pathId: null as string | null,
  step: 'search-items' as CareerWizardStep,
  phase: 'idle' as CareerWizardPhase,
  error: null as string | null,

  selectedItems: [] as CareerWizardItem[],
  subtopicsByItem: {} as Record<string, CareerWizardSubtopic[]>,
  activeItemLocalId: null as string | null,
  title: '',

  itemSearchQuery: '',
  itemSearchResults: [] as CareerItemSuggestion[],
  itemSearchLoading: false,
  itemSearchError: null as string | null,

  subtopicSearchQuery: '',
  subtopicSearchResults: [] as CareerSubtopicSuggestion[],
  subtopicSearchLoading: false,
  subtopicSearchError: null as string | null,
}

export const useCareerPathStore = create<CareerPathState>((set, get) => ({
  ...initial,

  startNewPath: () =>
    set({ ...initial, phase: 'editing', step: 'search-items', pathId: null }),

  startEditPath: (path) => {
    const selectedItems: CareerWizardItem[] = path.items.map((item) => ({
      localId: item.id,
      name: item.name,
      aiGenerated: item.aiGenerated,
    }))
    const subtopicsByItem: Record<string, CareerWizardSubtopic[]> = {}
    for (const item of path.items) {
      subtopicsByItem[item.id] = item.subtopics.map((subtopic) => ({
        localId: subtopic.id,
        name: subtopic.name,
        rationale: subtopic.rationale,
        aiGenerated: subtopic.aiGenerated,
      }))
    }
    set({
      ...initial,
      pathId: path.id,
      title: path.title,
      selectedItems,
      subtopicsByItem,
      phase: 'editing',
      step: 'review',
    })
  },

  toggleItem: (item) => {
    const { selectedItems, subtopicsByItem } = get()
    const existing = selectedItems.find((i) => i.name === item.name)
    if (existing) {
      const nextSubtopicsByItem = { ...subtopicsByItem }
      delete nextSubtopicsByItem[existing.localId]
      set({
        selectedItems: selectedItems.filter((i) => i.localId !== existing.localId),
        subtopicsByItem: nextSubtopicsByItem,
      })
    } else {
      const localId = crypto.randomUUID()
      set({
        selectedItems: [
          ...selectedItems,
          { localId, name: item.name, aiGenerated: item.aiGenerated },
        ],
      })
    }
  },

  goToStep: (step) => set({ step }),

  setActiveItem: (localId) =>
    set({
      activeItemLocalId: localId,
      subtopicSearchQuery: initial.subtopicSearchQuery,
      subtopicSearchResults: initial.subtopicSearchResults,
      subtopicSearchError: initial.subtopicSearchError,
    }),

  toggleSubtopic: (itemLocalId, subtopic) => {
    const { subtopicsByItem } = get()
    const current = subtopicsByItem[itemLocalId] ?? []
    const existing = current.find((s) => s.name === subtopic.name)
    const next = existing
      ? current.filter((s) => s.localId !== existing.localId)
      : [
          ...current,
          {
            localId: crypto.randomUUID(),
            name: subtopic.name,
            rationale: subtopic.rationale,
            aiGenerated: subtopic.aiGenerated,
          },
        ]
    set({ subtopicsByItem: { ...subtopicsByItem, [itemLocalId]: next } })
  },

  addSubtopic: (itemLocalId, name) => {
    const trimmed = name.trim()
    if (!trimmed) return
    const { subtopicsByItem } = get()
    const current = subtopicsByItem[itemLocalId] ?? []
    if (current.some((s) => s.name.toLowerCase() === trimmed.toLowerCase())) return
    set({
      subtopicsByItem: {
        ...subtopicsByItem,
        [itemLocalId]: [...current, { localId: crypto.randomUUID(), name: trimmed, aiGenerated: false }],
      },
    })
  },

  setTitle: (title) => set({ title }),
  setItemSearchQuery: (query) => set({ itemSearchQuery: query }),
  setSubtopicSearchQuery: (query) => set({ subtopicSearchQuery: query }),

  runItemSearch: async (query) => {
    if (get().itemSearchLoading) return
    set({ itemSearchLoading: true, itemSearchError: null })
    try {
      const result = await fetchCareerItemSuggestions(query)
      set({ itemSearchResults: result.items })
    } catch (err) {
      set({ itemSearchError: (err as Error).message })
    } finally {
      set({ itemSearchLoading: false })
    }
  },

  runSubtopicSearch: async (itemName, query) => {
    if (get().subtopicSearchLoading) return
    set({ subtopicSearchLoading: true, subtopicSearchError: null })
    try {
      const result = await fetchCareerSubtopicSuggestions(itemName, query)
      set({ subtopicSearchResults: result.subtopics })
    } catch (err) {
      set({ subtopicSearchError: (err as Error).message })
    } finally {
      set({ subtopicSearchLoading: false })
    }
  },

  startSaving: () => set({ phase: 'saving', error: null }),
  setSaveError: (message) => set({ phase: 'error', error: message }),
  // Terminal success marker; the calling component follows this with reset()
  // once it has navigated away, so this just clears the saving flag.
  saveSucceeded: () => set({ phase: 'idle' }),

  reset: () => set({ ...initial }),
}))

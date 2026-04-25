import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export type Priority = 'low' | 'medium' | 'high'
export type TagName = 'design' | 'dev' | 'bug' | 'feature' | 'urgent'

export interface Card {
  id: string
  title: string
  desc: string
  tags: TagName[]
  priority: Priority
}

export interface Column {
  id: string
  name: string
  cards: Card[]
}

export const useKanbanStore = defineStore('kanban', () => {
  const columns = ref<Column[]>([
    {
      id: 'backlog',
      name: 'Backlog',
      cards: [
        { id: 'c1', title: 'Research competitor pricing models', desc: 'Analyze top 5 competitors for pricing benchmarks.', tags: ['feature'], priority: 'low' },
        { id: 'c2', title: 'Redesign onboarding flow', desc: 'Simplify the 4-step process to 2 steps max.', tags: ['design', 'feature'], priority: 'medium' },
        { id: 'c3', title: 'Write API documentation', desc: '', tags: ['dev'], priority: 'low' },
      ],
    },
    {
      id: 'todo',
      name: 'To Do',
      cards: [
        { id: 'c4', title: 'Fix payment gateway timeout bug', desc: 'Users report session drops after 30s idle.', tags: ['bug', 'urgent'], priority: 'high' },
        { id: 'c5', title: 'Set up CI/CD pipeline for staging', desc: '', tags: ['dev'], priority: 'medium' },
      ],
    },
    {
      id: 'inprogress',
      name: 'In Progress',
      cards: [
        { id: 'c6', title: 'Implement dark mode toggle', desc: 'CSS variable approach, persist in localStorage.', tags: ['design', 'dev'], priority: 'medium' },
        { id: 'c7', title: 'Dashboard analytics charts', desc: '', tags: ['dev', 'feature'], priority: 'high' },
      ],
    },
    {
      id: 'done',
      name: 'Done',
      cards: [
        { id: 'c8', title: 'Initial project setup & Vite config', desc: '', tags: ['dev'], priority: 'low' },
        { id: 'c9', title: 'Brand color system & typography', desc: '', tags: ['design'], priority: 'medium' },
      ],
    },
  ])

  const totalTasks = computed(() => columns.value.reduce((s, c) => s + c.cards.length, 0))
  const completedTasks = computed(() => columns.value.find(c => c.id === 'done')?.cards.length ?? 0)

  function addCard(colId: string, card: Omit<Card, 'id'>) {
    const col = columns.value.find(c => c.id === colId)
    if (!col) return
    col.cards.push({ ...card, id: 'c' + Date.now() })
  }

  function deleteCard(colId: string, cardId: string) {
    const col = columns.value.find(c => c.id === colId)
    if (!col) return
    col.cards = col.cards.filter(c => c.id !== cardId)
  }

  function moveCard(fromColId: string, toColId: string, cardId: string, toIndex: number) {
    const fromCol = columns.value.find(c => c.id === fromColId)
    const toCol = columns.value.find(c => c.id === toColId)
    if (!fromCol || !toCol) return
    const cardIndex = fromCol.cards.findIndex(c => c.id === cardId)
    if (cardIndex === -1) return
    const [card] = fromCol.cards.splice(cardIndex, 1)
    toCol.cards.splice(toIndex, 0, card)
  }

  return { columns, totalTasks, completedTasks, addCard, deleteCard, moveCard }
})

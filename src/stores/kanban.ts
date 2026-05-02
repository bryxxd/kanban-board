import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { supabase } from '../lib/supabase'

export type Priority = 'low' | 'medium' | 'high'
export type TagName = 'design' | 'dev' | 'bug' | 'feature' | 'urgent'

export interface Card {
  id: string
  column_id: string
  title: string
  desc: string
  tags: TagName[]
  priority: Priority
  position: number
}

export interface Column {
  id: string
  name: string
  position: number
  cards: Card[]
}

export const useKanbanStore = defineStore('kanban', () => {
  const columns = ref<Column[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  const totalTasks = computed(() => columns.value.reduce((s, c) => s + c.cards.length, 0))
  const completedTasks = computed(() => {
    const done = columns.value.find(c => c.name === 'Done')
    return done?.cards.length ?? 0
  })

  // ── Fetch all columns and their cards ──────────────────────────────────────
  async function fetchBoard() {
    loading.value = true
    error.value = null

    try {
      const { data: cols, error: colErr } = await supabase
        .from('columns')
        .select('*')
        .order('position')

      if (colErr) throw colErr

      const { data: cards, error: cardErr } = await supabase
        .from('cards')
        .select('*')
        .order('position')

      if (cardErr) throw cardErr

      columns.value = (cols ?? []).map(col => ({
        ...col,
        cards: (cards ?? [])
          .filter(c => c.column_id === col.id)
          .map(c => ({
            id: c.id,
            column_id: c.column_id,
            title: c.title,
            desc: c.description,
            tags: c.tags ?? [],
            priority: c.priority,
            position: c.position,
          })),
      }))

      // Seed default columns if board is empty
      if (columns.value.length === 0) {
        await seedDefaultColumns()
      }
    } catch (err: any) {
      error.value = err.message
    } finally {
      loading.value = false
    }
  }

  // ── Seed default columns on first run ──────────────────────────────────────
  async function seedDefaultColumns() {
    const defaults = ['Backlog', 'To Do', 'In Progress', 'Done']

    const { data, error: err } = await supabase
      .from('columns')
      .insert(defaults.map((name, i) => ({ name, position: i })))
      .select()

    if (err) throw err

    columns.value = (data ?? []).map(col => ({ ...col, cards: [] }))
  }

  // ── Add a card ─────────────────────────────────────────────────────────────
  async function addCard(
    colId: string,
    card: { title: string; desc: string; tags: TagName[]; priority: Priority }
  ) {
    const col = columns.value.find(c => c.id === colId)
    if (!col) return

    const position = col.cards.length

    const { data, error: err } = await supabase
      .from('cards')
      .insert({
        column_id: colId,
        title: card.title,
        description: card.desc,
        tags: card.tags,
        priority: card.priority,
        position,
      })
      .select()
      .single()

    if (err) { error.value = err.message; return }

    col.cards.push({
      id: data.id,
      column_id: colId,
      title: data.title,
      desc: data.description,
      tags: data.tags,
      priority: data.priority,
      position: data.position,
    })
  }

  // ── Delete a card ──────────────────────────────────────────────────────────
  async function deleteCard(colId: string, cardId: string) {
    const { error: err } = await supabase.from('cards').delete().eq('id', cardId)
    if (err) { error.value = err.message; return }

    const col = columns.value.find(c => c.id === colId)
    if (col) col.cards = col.cards.filter(c => c.id !== cardId)
  }

  // ── Move a card (drag & drop) ──────────────────────────────────────────────
  async function moveCard(
    fromColId: string,
    toColId: string,
    cardId: string,
    toIndex: number
  ) {
    const fromCol = columns.value.find(c => c.id === fromColId)
    const toCol = columns.value.find(c => c.id === toColId)
    if (!fromCol || !toCol) return

    const cardIndex = fromCol.cards.findIndex(c => c.id === cardId)
    if (cardIndex === -1) return

    // Optimistic update
    const [card] = fromCol.cards.splice(cardIndex, 1)
    card.column_id = toColId
    toCol.cards.splice(toIndex, 0, card)

    // Persist to Supabase
    const { error: err } = await supabase
      .from('cards')
      .update({ column_id: toColId, position: toIndex })
      .eq('id', cardId)

    if (err) {
      error.value = err.message
      // Rollback optimistic update on failure
      toCol.cards.splice(toIndex, 1)
      card.column_id = fromColId
      fromCol.cards.splice(cardIndex, 0, card)
      return
    }

    // Update positions for all cards in the destination column
    await Promise.all(
      toCol.cards.map((c, i) =>
        supabase.from('cards').update({ position: i }).eq('id', c.id)
      )
    )
  }

  // ── Realtime subscription ──────────────────────────────────────────────────
  function subscribeRealtime() {
    supabase
      .channel('kanban-board')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'cards' }, payload => {
        const newCard = payload.new as any
        const col = columns.value.find(c => c.id === newCard.column_id)
        if (col && !col.cards.find(c => c.id === newCard.id)) {
          col.cards.push({
            id: newCard.id,
            column_id: newCard.column_id,
            title: newCard.title,
            desc: newCard.description,
            tags: newCard.tags ?? [],
            priority: newCard.priority,
            position: newCard.position,
          })
        }
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'cards' }, payload => {
        const updated = payload.new as any
        columns.value.forEach(col => {
          const card = col.cards.find(c => c.id === updated.id)
          if (card) {
            card.title = updated.title
            card.desc = updated.description
            card.tags = updated.tags
            card.priority = updated.priority
            card.position = updated.position
            if (card.column_id !== updated.column_id) {
              col.cards = col.cards.filter(c => c.id !== updated.id)
              const newCol = columns.value.find(c => c.id === updated.column_id)
              if (newCol) {
                card.column_id = updated.column_id
                newCol.cards.splice(updated.position, 0, card)
              }
            }
          }
        })
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'cards' }, payload => {
        const deleted = payload.old as any
        columns.value.forEach(col => {
          col.cards = col.cards.filter(c => c.id !== deleted.id)
        })
      })
      .subscribe()
  }

  return {
    columns,
    loading,
    error,
    totalTasks,
    completedTasks,
    fetchBoard,
    addCard,
    deleteCard,
    moveCard,
    subscribeRealtime,
  }
})
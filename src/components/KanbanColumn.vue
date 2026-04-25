<script setup lang="ts">
import { onMounted, ref } from 'vue'
import type { Column } from '../stores/kanban'
import KanbanCard from './KanbanCard.vue'

const props = defineProps<{
  column: Column
  colorIndex: number
}>()

const emit = defineEmits<{
  (e: 'add-card'): void
  (e: 'delete-card', cardId: string): void
  (e: 'move-card', fromColId: string, toColId: string, cardId: string, toIndex: number): void
}>()

const listEl = ref<HTMLElement | null>(null)

onMounted(async () => {
  // Dynamically import Sortable to avoid SSR issues
  const { default: Sortable } = await import('sortablejs')
  if (!listEl.value) return

  new Sortable(listEl.value, {
    group: 'kanban',
    animation: 150,
    ghostClass: 'sortable-ghost',
    dragClass: 'sortable-drag',
    filter: '.empty-state',
    onEnd(evt) {
      const fromColId = (evt.from as HTMLElement).dataset.colId!
      const toColId = (evt.to as HTMLElement).dataset.colId!
      const cardId = (evt.item as HTMLElement).dataset.cardId!
      emit('move-card', fromColId, toColId, cardId, evt.newIndex ?? 0)
    },
  })
})
</script>

<template>
  <div :class="['column', `col-${colorIndex}`]">
    <!-- Column Header -->
    <div class="column-header">
      <div class="col-title">
        <span class="col-dot"></span>
        <span class="col-name">{{ column.name }}</span>
      </div>
      <div class="col-actions">
        <span class="col-badge">{{ column.cards.length }}</span>
        <button class="col-add-btn" @click="$emit('add-card')" title="Add card">＋</button>
      </div>
    </div>

    <!-- Card List -->
    <div
      ref="listEl"
      class="card-list"
      :data-col-id="column.id"
    >
      <div v-if="column.cards.length === 0" class="empty-state">— no tasks —</div>

      <KanbanCard
        v-for="card in column.cards"
        :key="card.id"
        :card="card"
        @delete="$emit('delete-card', card.id)"
      />
    </div>

    <!-- Column Footer -->
    <div class="col-footer">
      <button class="col-footer-btn" @click="$emit('add-card')">+ Add a card</button>
    </div>
  </div>
</template>

<style scoped>
.column {
  flex: 0 0 290px;
  display: flex;
  flex-direction: column;
  animation: slideUp 0.4s ease both;
}

.col-0 { animation-delay: 0.05s; }
.col-1 { animation-delay: 0.10s; }
.col-2 { animation-delay: 0.15s; }
.col-3 { animation-delay: 0.20s; }

@keyframes slideUp {
  from { opacity: 0; transform: translateY(24px); }
  to   { opacity: 1; transform: translateY(0); }
}

/* ── Column Header ── */
.column-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px 12px;
  border: 1px solid var(--border);
  border-bottom: none;
  background: var(--surface);
  position: relative;
}

.column-header::before {
  content: '';
  position: absolute;
  top: 0; left: 0; right: 0;
  height: 3px;
}

.col-0 .column-header::before { background: var(--col0); }
.col-1 .column-header::before { background: var(--col1); }
.col-2 .column-header::before { background: var(--col2); }
.col-3 .column-header::before { background: var(--col3); }

.col-title {
  display: flex;
  align-items: center;
  gap: 10px;
}

.col-dot {
  width: 8px; height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.col-0 .col-dot { background: var(--col0); box-shadow: 0 0 6px var(--col0); }
.col-1 .col-dot { background: var(--col1); box-shadow: 0 0 6px var(--col1); }
.col-2 .col-dot { background: var(--col2); box-shadow: 0 0 6px var(--col2); }
.col-3 .col-dot { background: var(--col3); box-shadow: 0 0 6px var(--col3); }

.col-name {
  font-family: 'DM Mono', monospace;
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 2px;
  text-transform: uppercase;
  color: var(--text);
}

.col-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.col-badge {
  font-family: 'DM Mono', monospace;
  font-size: 11px;
  padding: 2px 8px;
  background: var(--surface2);
  border: 1px solid var(--border);
  color: var(--muted);
}

.col-add-btn {
  background: none;
  border: none;
  color: var(--muted);
  cursor: pointer;
  font-size: 18px;
  line-height: 1;
  padding: 0 2px;
  transition: color 0.2s;
}

.col-add-btn:hover { color: var(--accent); }

/* ── Card List ── */
.card-list {
  min-height: 80px;
  display: flex;
  flex-direction: column;
  gap: 1px;
  border: 1px solid var(--border);
  border-top: none;
  background: var(--border);
  padding: 1px;
  transition: background 0.2s, border-color 0.2s;
}

.card-list.sortable-over {
  background: rgba(245, 197, 66, 0.08);
  border-color: rgba(245, 197, 66, 0.3);
}

.empty-state {
  padding: 24px 16px;
  text-align: center;
  color: var(--muted);
  font-family: 'DM Mono', monospace;
  font-size: 11px;
  letter-spacing: 1px;
  background: var(--surface);
}

/* ── Column Footer ── */
.col-footer {
  padding: 10px 14px;
  border: 1px solid var(--border);
  border-top: none;
  background: var(--surface);
  display: flex;
  justify-content: center;
}

.col-footer-btn {
  background: none;
  border: 1px dashed var(--border2);
  color: var(--muted);
  font-family: 'DM Sans', sans-serif;
  font-size: 12px;
  padding: 6px 16px;
  cursor: pointer;
  width: 100%;
  transition: all 0.2s;
}

.col-footer-btn:hover {
  border-color: var(--accent);
  color: var(--accent);
  background: rgba(245, 197, 66, 0.04);
}
</style>

<!-- Global drag styles (not scoped) -->
<style>
.sortable-ghost {
  opacity: 0.3 !important;
  background: var(--surface2) !important;
}
.sortable-drag {
  opacity: 0.95 !important;
  transform: rotate(1deg) scale(1.02) !important;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.6) !important;
  cursor: grabbing !important;
}
</style>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useKanbanStore } from '../stores/kanban'
import AppHeader from './AppHeader.vue'
import KanbanColumn from './KanbanColumn.vue'
import AddTaskModal from './AddTaskModal.vue'

const store = useKanbanStore()

const showModal = ref(false)
const defaultColId = ref('')

function openModal(colId?: string) {
  defaultColId.value = colId ?? store.columns[0]?.id ?? ''
  showModal.value = true
}

onMounted(async () => {
  await store.fetchBoard()
  store.subscribeRealtime()
  defaultColId.value = store.columns[0]?.id ?? ''
})
</script>

<template>
  <div class="board-root">
    <AppHeader
      :total-tasks="store.totalTasks"
      :completed-tasks="store.completedTasks"
      @add-task="openModal()"
    />

    <!-- Loading State -->
    <div v-if="store.loading" class="state-screen">
      <div class="spinner"></div>
      <p>Loading board...</p>
    </div>

    <!-- Error State -->
    <div v-else-if="store.error" class="state-screen error">
      <p>⚠️ {{ store.error }}</p>
      <button @click="store.fetchBoard()">Retry</button>
    </div>

    <!-- Board -->
    <main v-else class="board">
      <KanbanColumn
        v-for="(col, ci) in store.columns"
        :key="col.id"
        :column="col"
        :color-index="ci"
        @add-card="openModal(col.id)"
        @delete-card="(cardId) => store.deleteCard(col.id, cardId)"
        @move-card="store.moveCard"
      />
    </main>

    <AddTaskModal
      v-if="showModal"
      :columns="store.columns"
      :default-col-id="defaultColId"
      @submit="(colId, card) => { store.addCard(colId, card); showModal = false }"
      @close="showModal = false"
    />
  </div>
</template>

<style scoped>
.board-root {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.board {
  position: relative;
  z-index: 1;
  display: flex;
  gap: 20px;
  padding: 28px 32px;
  flex: 1;
  align-items: flex-start;
  overflow-x: auto;
}

/* ── Loading / Error ── */
.state-screen {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  color: var(--muted);
  font-family: 'DM Mono', monospace;
  font-size: 13px;
  letter-spacing: 1px;
  min-height: calc(100vh - 70px);
}

.state-screen.error { color: var(--accent2); }

.state-screen button {
  margin-top: 8px;
  padding: 8px 20px;
  background: none;
  border: 1px solid var(--border2);
  color: var(--text);
  font-family: 'DM Sans', sans-serif;
  font-size: 13px;
  cursor: pointer;
  transition: border-color 0.2s;
}

.state-screen button:hover { border-color: var(--accent); color: var(--accent); }

.spinner {
  width: 28px;
  height: 28px;
  border: 2px solid var(--border2);
  border-top-color: var(--accent);
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}

@keyframes spin { to { transform: rotate(360deg); } }
</style>
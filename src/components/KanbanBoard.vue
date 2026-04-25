<script setup lang="ts">
import { ref } from 'vue'
import { useKanbanStore } from '../stores/kanban'
import AppHeader from './AppHeader.vue'
import KanbanColumn from './KanbanColumn.vue'
import AddTaskModal from './AddTaskModal.vue'

const store = useKanbanStore()

const showModal = ref(false)
const defaultColId = ref('backlog')

function openModal(colId?: string) {
  defaultColId.value = colId ?? store.columns[0].id
  showModal.value = true
}
</script>

<template>
  <div class="board-root">
    <AppHeader
      :total-tasks="store.totalTasks"
      :completed-tasks="store.completedTasks"
      @add-task="openModal()"
    />

    <main class="board">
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
  overflow-x: auto;
  flex: 1;
  align-items: flex-start;
}
</style>

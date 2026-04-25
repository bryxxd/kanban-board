<script setup lang="ts">
defineProps<{ totalTasks: number; completedTasks: number }>()
defineEmits<{ (e: 'add-task'): void }>()
</script>

<template>
  <header class="header">
    <div class="logo">Kan<span>Flow</span></div>

    <div class="header-meta">
      <span class="task-count">
        <strong>{{ totalTasks }}</strong> tasks &nbsp;·&nbsp;
        <strong>{{ completedTasks }}</strong> done
      </span>
      <button class="add-task-btn" @click="$emit('add-task')">＋ Add Task</button>
    </div>
  </header>
</template>

<style scoped>
.header {
  position: relative;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18px 32px;
  border-bottom: 1px solid var(--border);
  background: rgba(14, 14, 15, 0.85);
  backdrop-filter: blur(12px);
}

.logo {
  font-family: 'Bebas Neue', sans-serif;
  font-size: 28px;
  letter-spacing: 3px;
  color: var(--accent);
  text-shadow: 0 0 20px rgba(245, 197, 66, 0.3);
}

.logo span { color: var(--text); }

.header-meta {
  display: flex;
  align-items: center;
  gap: 20px;
}

.task-count {
  font-family: 'DM Mono', monospace;
  font-size: 11px;
  color: var(--muted);
  letter-spacing: 1px;
  text-transform: uppercase;
}

.task-count strong { color: var(--accent); }

.add-task-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 18px;
  background: var(--accent);
  color: #0e0e0f;
  border: none;
  font-family: 'DM Sans', sans-serif;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  clip-path: polygon(0 0, calc(100% - 8px) 0, 100% 8px, 100% 100%, 8px 100%, 0 calc(100% - 8px));
  transition: all 0.2s;
  letter-spacing: 0.5px;
}

.add-task-btn:hover {
  background: #ffd760;
  transform: translateY(-1px);
  box-shadow: 0 4px 20px rgba(245, 197, 66, 0.3);
}
</style>

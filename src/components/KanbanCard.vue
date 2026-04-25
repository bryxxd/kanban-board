<script setup lang="ts">
import type { Card, TagName } from '../stores/kanban'

defineProps<{ card: Card }>()
defineEmits<{ (e: 'delete'): void }>()

const tagClass: Record<TagName, string> = {
  design:  'tag-design',
  dev:     'tag-dev',
  bug:     'tag-bug',
  feature: 'tag-feature',
  urgent:  'tag-urgent',
}
</script>

<template>
  <div class="card" :data-card-id="card.id">
    <div class="card-top">
      <div class="card-title">{{ card.title }}</div>
      <button class="card-menu-btn" @click.stop="$emit('delete')" title="Delete card">✕</button>
    </div>
    <div v-if="card.desc" class="card-desc">{{ card.desc }}</div>
    <div class="card-footer">
      <div class="card-tags">
        <span
          v-for="tag in card.tags"
          :key="tag"
          :class="['tag', tagClass[tag]]"
        >{{ tag }}</span>
      </div>
      <span :class="['card-priority', `priority-${card.priority}`]">
        {{ card.priority }}
      </span>
    </div>
  </div>
</template>

<style scoped>
.card {
  background: var(--surface);
  padding: 14px 15px;
  cursor: grab;
  position: relative;
  transition: background 0.15s, transform 0.15s, box-shadow 0.15s;
  user-select: none;
  animation: cardIn 0.25s ease both;
}

@keyframes cardIn {
  from { opacity: 0; transform: translateX(-8px); }
  to   { opacity: 1; transform: translateX(0); }
}

.card:hover {
  background: var(--surface2);
  transform: translateX(3px);
  box-shadow: -3px 0 0 var(--accent), 0 4px 20px rgba(0, 0, 0, 0.4);
}

.card:active { cursor: grabbing; }

/* ── Card Top ── */
.card-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
}

.card-title {
  font-size: 13.5px;
  font-weight: 500;
  line-height: 1.45;
  color: var(--text);
  flex: 1;
}

.card-menu-btn {
  background: none;
  border: none;
  color: var(--muted);
  cursor: pointer;
  padding: 0;
  font-size: 14px;
  opacity: 0;
  transition: opacity 0.15s, color 0.15s;
  flex-shrink: 0;
  line-height: 1;
}

.card:hover .card-menu-btn { opacity: 1; }
.card-menu-btn:hover { color: var(--accent2); }

/* ── Card Body ── */
.card-desc {
  font-size: 12px;
  color: var(--muted);
  line-height: 1.5;
  margin-bottom: 12px;
}

/* ── Card Footer ── */
.card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.card-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.tag {
  font-family: 'DM Mono', monospace;
  font-size: 9px;
  font-weight: 500;
  padding: 2px 7px;
  text-transform: uppercase;
  letter-spacing: 0.8px;
}

.tag-design  { background: rgba(245,197,66,0.12); color: var(--col0); border: 1px solid rgba(245,197,66,0.25); }
.tag-dev     { background: rgba(91,156,246,0.12);  color: var(--col1); border: 1px solid rgba(91,156,246,0.25); }
.tag-bug     { background: rgba(232,88,58,0.12);   color: var(--col2); border: 1px solid rgba(232,88,58,0.25); }
.tag-feature { background: rgba(79,207,142,0.12);  color: var(--col3); border: 1px solid rgba(79,207,142,0.25); }
.tag-urgent  { background: rgba(232,88,58,0.18);   color: var(--col2); border: 1px solid rgba(232,88,58,0.4); }

.card-priority {
  font-family: 'DM Mono', monospace;
  font-size: 9px;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: var(--muted);
}

.priority-high   { color: var(--col2); }
.priority-medium { color: var(--col0); }
.priority-low    { color: var(--col3); }
</style>

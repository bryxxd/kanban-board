<script setup lang="ts">
import { ref } from 'vue'
import type { Column, TagName, Priority } from '../stores/kanban'

const props = defineProps<{
  columns: Column[]
  defaultColId: string
}>()

const emit = defineEmits<{
  (e: 'submit', colId: string, card: { title: string; desc: string; tags: TagName[]; priority: Priority }): void
  (e: 'close'): void
}>()

const allTags: TagName[] = ['design', 'dev', 'bug', 'feature', 'urgent']

const title = ref('')
const desc = ref('')
const colId = ref(props.defaultColId)
const priority = ref<Priority>('medium')
const tags = ref<TagName[]>([])

function submit() {
  if (!title.value.trim()) return
  emit('submit', colId.value, {
    title: title.value.trim(),
    desc: desc.value.trim(),
    tags: [...tags.value],
    priority: priority.value,
  })
}
</script>

<template>
  <div class="modal-backdrop" @click.self="$emit('close')">
    <div class="modal">
      <button class="modal-close" @click="$emit('close')">✕</button>
      <div class="modal-title">New Task</div>

      <div class="form-group">
        <label class="form-label">Title *</label>
        <input
          class="form-input"
          v-model="title"
          placeholder="What needs to be done?"
          @keydown.enter="submit"
          autofocus
        />
      </div>

      <div class="form-group">
        <label class="form-label">Description</label>
        <textarea
          class="form-textarea"
          v-model="desc"
          placeholder="Optional details..."
        ></textarea>
      </div>

      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Column</label>
          <select class="form-select" v-model="colId">
            <option v-for="col in columns" :key="col.id" :value="col.id">
              {{ col.name }}
            </option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Priority</label>
          <select class="form-select" v-model="priority">
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
      </div>

      <div class="form-group">
        <label class="form-label">Tags</label>
        <div class="tag-grid">
          <label class="tag-check" v-for="t in allTags" :key="t">
            <input type="checkbox" :value="t" v-model="tags" />
            <span :class="['tag-pill', `tag-${t}`]">{{ t }}</span>
          </label>
        </div>
      </div>

      <div class="modal-actions">
        <button class="btn-cancel" @click="$emit('close')">Cancel</button>
        <button class="btn-submit" @click="submit">Add Task</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(4px);
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: fadeIn 0.15s ease;
}

@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }

.modal {
  background: var(--surface);
  border: 1px solid var(--border2);
  padding: 28px;
  width: 420px;
  max-width: 95vw;
  position: relative;
  animation: modalIn 0.2s ease;
  clip-path: polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 12px 100%, 0 calc(100% - 12px));
}

@keyframes modalIn {
  from { opacity: 0; transform: scale(0.95) translateY(10px); }
  to   { opacity: 1; transform: scale(1) translateY(0); }
}

.modal-title {
  font-family: 'Bebas Neue', sans-serif;
  font-size: 22px;
  letter-spacing: 2px;
  color: var(--accent);
  margin-bottom: 20px;
}

.modal-close {
  position: absolute;
  top: 14px; right: 14px;
  background: none;
  border: none;
  color: var(--muted);
  font-size: 16px;
  cursor: pointer;
  padding: 4px;
  transition: color 0.2s;
}

.modal-close:hover { color: var(--accent2); }

/* ── Form ── */
.form-group { margin-bottom: 16px; }

.form-label {
  display: block;
  font-family: 'DM Mono', monospace;
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 1.5px;
  color: var(--muted);
  margin-bottom: 7px;
}

.form-input,
.form-select,
.form-textarea {
  width: 100%;
  background: var(--surface2);
  border: 1px solid var(--border2);
  color: var(--text);
  font-family: 'DM Sans', sans-serif;
  font-size: 13px;
  padding: 10px 12px;
  outline: none;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.form-input:focus,
.form-select:focus,
.form-textarea:focus {
  border-color: var(--accent);
  box-shadow: 0 0 0 2px rgba(245, 197, 66, 0.08);
}

.form-textarea { resize: vertical; min-height: 70px; }
.form-select   { appearance: none; cursor: pointer; }

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

/* ── Tags ── */
.tag-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.tag-check { display: flex; align-items: center; cursor: pointer; }
.tag-check input { display: none; }

.tag-pill {
  font-family: 'DM Mono', monospace;
  font-size: 9px;
  padding: 4px 10px;
  text-transform: uppercase;
  letter-spacing: 0.8px;
  border: 1px solid var(--border2);
  color: var(--muted);
  cursor: pointer;
  transition: all 0.15s;
  user-select: none;
}

.tag-pill:hover { border-color: var(--muted); color: var(--text); }

.tag-check input:checked + .tag-pill.tag-design  { background: rgba(245,197,66,0.12); color: var(--col0); border-color: rgba(245,197,66,0.4); }
.tag-check input:checked + .tag-pill.tag-dev     { background: rgba(91,156,246,0.12);  color: var(--col1); border-color: rgba(91,156,246,0.4); }
.tag-check input:checked + .tag-pill.tag-bug     { background: rgba(232,88,58,0.12);   color: var(--col2); border-color: rgba(232,88,58,0.4); }
.tag-check input:checked + .tag-pill.tag-feature { background: rgba(79,207,142,0.12);  color: var(--col3); border-color: rgba(79,207,142,0.4); }
.tag-check input:checked + .tag-pill.tag-urgent  { background: rgba(232,88,58,0.18);   color: var(--col2); border-color: rgba(232,88,58,0.5); }

/* ── Actions ── */
.modal-actions {
  display: flex;
  gap: 10px;
  margin-top: 22px;
  justify-content: flex-end;
}

.btn-cancel {
  padding: 9px 20px;
  background: none;
  border: 1px solid var(--border2);
  color: var(--muted);
  font-family: 'DM Sans', sans-serif;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-cancel:hover { border-color: var(--muted); color: var(--text); }

.btn-submit {
  padding: 9px 22px;
  background: var(--accent);
  border: none;
  color: #0e0e0f;
  font-family: 'DM Sans', sans-serif;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  clip-path: polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 6px 100%, 0 calc(100% - 6px));
  transition: background 0.2s;
}

.btn-submit:hover { background: #ffd760; }
</style>

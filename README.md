# KanFlow — Kanban Board

A modern, real-time Kanban board built with **Vue 3**, **TypeScript**, **Pinia**, and **Supabase**. Features drag-and-drop task management, JWT authentication, and live multi-user updates via WebSockets.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend Framework | Vue 3 (Composition API) |
| Language | TypeScript |
| State Management | Pinia |
| Backend & Database | Supabase (PostgreSQL) |
| Authentication | Supabase Auth (JWT) |
| Real-time | Supabase Realtime (WebSockets) |
| Drag & Drop | SortableJS |
| Build Tool | Vite |
| Styling | CSS Variables + Scoped Styles |

---

## Features

- **Kanban Board** — 4 columns: Backlog, To Do, In Progress, Done
- **Drag & Drop** — move cards across columns in real-time
- **Real-time Sync** — live updates via Supabase WebSockets
- **Task Management** — add, delete, and prioritize cards
- **Tags & Priority** — label cards with tags (design, dev, bug, feature, urgent) and priority levels
- **Auto-seeded** — default columns created automatically on first run

---

## Project Structure

```
src/
├── App.vue                        # Root component, global styles
├── main.ts                        # App entry point, Pinia + Router setup
│
├── lib/
│   └── supabase.ts                # Supabase client initialization
│
├── stores/
│   └── kanban.ts                  # Pinia store — board state + Supabase CRUD + Realtime
│
└── components/
    ├── KanbanBoard.vue            # Main board layout
    ├── KanbanColumn.vue           # Column with drag-and-drop
    ├── KanbanCard.vue             # Individual task card
    ├── AddTaskModal.vue           # New task form modal
    └── AppHeader.vue              # Top navigation bar
```

---

## Database Schema

Run this SQL in your **Supabase SQL Editor** to set up the schema:

```sql
-- Columns
create table columns (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  position integer not null default 0,
  user_id uuid references auth.users(id) on delete cascade,
  created_at timestamptz default now()
);

-- Cards
create table cards (
  id uuid primary key default gen_random_uuid(),
  column_id uuid references columns(id) on delete cascade,
  title text not null,
  description text default '',
  priority text check (priority in ('low', 'medium', 'high')) default 'medium',
  tags text[] default '{}',
  position integer not null default 0,
  user_id uuid references auth.users(id) on delete cascade,
  created_at timestamptz default now()
);

-- Enable Row Level Security
alter table columns enable row level security;
alter table cards enable row level security;

-- RLS Policies: users can only access their own data
create policy "Users manage own columns" on columns
  for all using (auth.uid() = user_id);

create policy "Users manage own cards" on cards
  for all using (auth.uid() = user_id);

-- Enable Realtime
alter publication supabase_realtime add table columns;
alter publication supabase_realtime add table cards;
```

---

## Project Setup

### 1. Clone & Install

```sh
git clone https://github.com/your-username/kanflow.git
cd kanflow
npm install
```

### 2. Install Dependencies

```sh
npm install pinia @supabase/supabase-js sortablejs
npm install -D @types/sortablejs
```

### 3. Set Up Supabase

1. Create a project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run the schema above
3. Go to **Project Settings → API** and copy your keys

### 4. Configure Environment Variables

Create a `.env` file in the project root:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### Compile and Hot-Reload for Development

```sh
npm run dev
```

### Type-Check, Compile and Minify for Production

```sh
npm run build
```

---

## Recommended IDE Setup

[VS Code](https://code.visualstudio.com/) + [Vue (Official)](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (and disable Vetur).

## Recommended Browser Setup

- Chromium-based browsers (Chrome, Edge, Brave, etc.):
  - [Vue.js devtools](https://chromewebstore.google.com/detail/vuejs-devtools/nhdogjmejiglipccpnnnanhbledajbpd)
  - [Turn on Custom Object Formatter in Chrome DevTools](http://bit.ly/object-formatters)
- Firefox:
  - [Vue.js devtools](https://addons.mozilla.org/en-US/firefox/addon/vue-js-devtools/)
  - [Turn on Custom Object Formatter in Firefox DevTools](https://fxdx.dev/firefox-devtools-custom-object-formatters/)

## Type Support for `.vue` Imports in TS

TypeScript cannot handle type information for `.vue` imports by default, so we replace the `tsc` CLI with `vue-tsc` for type checking. In editors, we need [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar) to make the TypeScript language service aware of `.vue` types.

## Customize Configuration

See [Vite Configuration Reference](https://vite.dev/config/).

---

## AI Assistance

This project was scaffolded with the help of **[Claude](https://claude.ai)** by Anthropic — used for generating the component architecture, Pinia store, Supabase schema, and project structure.
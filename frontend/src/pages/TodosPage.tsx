import { useState } from 'react';
import AmbientBackground from '../components/AmbientBackground';
import AppHeader from '../components/AppHeader';
import Pagination from '../components/Pagination';
import TodoList from '../components/TodoList';
import TodoModals from '../components/TodoModals';
import ToolsPanel from '../components/ToolsPanel';
import { useAuth } from '../context/AuthContext';
import { useFlash } from '../hooks/useFlash';
import { useTheme } from '../hooks/useTheme';
import { useTodoFilters } from '../hooks/useTodoFilters';
import { useTodoSelection } from '../hooks/useTodoSelection';
import { useTodos } from '../hooks/useTodos';
import type { Todo, TodoFormData } from '../types/todo';

export default function TodosPage() {
  const { user, token, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { flash, showFlash } = useFlash();
  const { todos, loading, busyId, createTodo, updateTodo, toggleTodo, deleteTodos } =
    useTodos(token, showFlash);
  const {
    filter,
    query,
    sort,
    pageSize,
    pagination,
    setFilter,
    setQuery,
    setSort,
    setPageSize,
    setPage,
  } = useTodoFilters(todos);
  const {
    selectMode,
    selectedIds,
    toggleSelectMode,
    toggleSelect,
    selectIds,
    clearSelection,
    removeFromSelection,
  } = useTodoSelection();

  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<Todo | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Todo[] | null>(null);

  async function handleCreate(data: TodoFormData) {
    await createTodo(data);
    setCreating(false);
  }

  async function handleUpdate(data: TodoFormData) {
    if (!editing) return;
    await updateTodo(editing.id, data);
    setEditing(null);
  }

  async function handleConfirmDelete() {
    if (!pendingDelete) return;

    const deletedIds = await deleteTodos(pendingDelete);
    removeFromSelection(deletedIds);

    if (editing && deletedIds.includes(editing.id)) {
      setEditing(null);
    }

    setPendingDelete(null);
  }

  return (
    <>
      <AmbientBackground />
      <div className="app-shell">
        <div className="app-shell__inner">
          <AppHeader
            userName={user?.nombre}
            theme={theme}
            onToggleTheme={toggleTheme}
            onLogout={logout}
          />

          {flash && (
            <div className={`flash flash--${flash.type}`} role="status">
              {flash.text}
            </div>
          )}

          <div className="app-layout">
            <ToolsPanel
              query={query}
              filter={filter}
              sort={sort}
              selectMode={selectMode}
              selectedCount={selectedIds.size}
              onQueryChange={setQuery}
              onFilterChange={setFilter}
              onSortChange={setSort}
              onCreate={() => setCreating(true)}
              onToggleSelectMode={toggleSelectMode}
              onSelectAll={() => selectIds(pagination.items.map((todo) => todo.id))}
              onClearSelection={clearSelection}
              onDeleteSelected={() => {
                const selected = todos.filter((todo) => selectedIds.has(todo.id));
                if (selected.length > 0) setPendingDelete(selected);
              }}
            />

            <section className="app-layout__main">
              {loading ? (
                <p className="loading">Cargando tareas…</p>
              ) : (
                <>
                  <TodoList
                    todos={pagination.items}
                    selectMode={selectMode}
                    selectedIds={selectedIds}
                    busyId={busyId}
                    onToggleSelect={toggleSelect}
                    onToggle={toggleTodo}
                    onEdit={setEditing}
                    onDelete={(todo) => setPendingDelete([todo])}
                  />
                  <Pagination
                    page={pagination.page}
                    totalPages={pagination.totalPages}
                    total={pagination.total}
                    pageSize={pageSize}
                    onChange={setPage}
                    onPageSizeChange={setPageSize}
                  />
                </>
              )}
            </section>
          </div>
        </div>
      </div>

      <TodoModals
        token={token}
        creating={creating}
        editing={editing}
        pendingDelete={pendingDelete}
        onCloseCreate={() => setCreating(false)}
        onCloseEdit={() => setEditing(null)}
        onCloseDelete={() => setPendingDelete(null)}
        onCreate={handleCreate}
        onUpdate={handleUpdate}
        onConfirmDelete={() => void handleConfirmDelete()}
      />
    </>
  );
}

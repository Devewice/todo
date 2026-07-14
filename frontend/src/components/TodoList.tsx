import type { Todo } from '../types/todo';
import TodoItem from './TodoItem';

interface TodoListProps {
  todos: Todo[];
  selectMode: boolean;
  selectedIds: Set<number>;
  onToggleSelect: (todo: Todo) => void;
  onToggle: (todo: Todo) => void;
  onEdit: (todo: Todo) => void;
  onDelete: (todo: Todo) => void;
  busyId?: number | null;
}

export default function TodoList({
  todos,
  selectMode,
  selectedIds,
  onToggleSelect,
  onToggle,
  onEdit,
  onDelete,
  busyId = null,
}: TodoListProps) {
  if (todos.length === 0) {
    return (
      <div className="empty-state glass-card">
        <p>No hay tareas en este filtro.</p>
      </div>
    );
  }

  return (
    <ul className="todo-list">
      {todos.map((todo) => (
        <TodoItem
          key={todo.id}
          todo={todo}
          selectMode={selectMode}
          selected={selectedIds.has(todo.id)}
          busy={busyId === todo.id}
          onToggleSelect={onToggleSelect}
          onToggle={onToggle}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
}

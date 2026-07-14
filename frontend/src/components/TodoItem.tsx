import type { Todo } from '../types/todo';
import { formatDate } from '../utils/date';

interface TodoItemProps {
  todo: Todo;
  selectMode: boolean;
  selected: boolean;
  onToggleSelect: (todo: Todo) => void;
  onToggle: (todo: Todo) => void;
  onEdit: (todo: Todo) => void;
  onDelete: (todo: Todo) => void;
  busy?: boolean;
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m5 12 4 4L19 6" />
    </svg>
  );
}

function UndoIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M9 7 4 12l5 5" />
      <path d="M5 12h8a6 6 0 0 1 6 6" />
    </svg>
  );
}

function EditIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m14 5 5 5" />
      <path d="M4 20h4L19 9a2.1 2.1 0 0 0-4-4L4 16v4Z" />
    </svg>
  );
}

function DeleteIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 7h16" />
      <path d="M9 7V4h6v3" />
      <path d="m6 7 1 13h10l1-13" />
      <path d="M10 11v5M14 11v5" />
    </svg>
  );
}

export default function TodoItem({
  todo,
  selectMode,
  selected,
  onToggleSelect,
  onToggle,
  onEdit,
  onDelete,
  busy = false,
}: TodoItemProps) {
  const done = todo.estado === 'COMPLETADA';

  return (
    <li
      className={`todo-item glass-card ${done ? 'todo-item--done' : ''} ${
        selected ? 'todo-item--selected' : ''
      }`}
    >
      <div className="todo-item__top">
        <div className="todo-item__title-row">
          {selectMode && (
            <input
              type="checkbox"
              className="todo-item__check"
              checked={selected}
              onChange={() => onToggleSelect(todo)}
              aria-label={`Seleccionar ${todo.titulo}`}
            />
          )}
          <h3 className="todo-item__title">{todo.titulo}</h3>
        </div>
        <span className={`tag-pill ${done ? 'tag-pill--done' : 'tag-pill--pending'}`}>
          {done ? 'Completada' : 'Pendiente'}
        </span>
      </div>

      {todo.descripcion && <p className="todo-item__desc">{todo.descripcion}</p>}

      <p className="todo-item__meta">
        Creada {formatDate(todo.fechaCreacion)} · Actualizada{' '}
        {formatDate(todo.fechaActualizacion)}
      </p>

      {!selectMode && (
        <div className="todo-item__actions">
          <button
            type="button"
            className={`btn btn--icon ${done ? 'btn--warning' : 'btn--soft'}`}
            disabled={busy}
            onClick={() => onToggle(todo)}
            aria-label={done ? 'Marcar como pendiente' : 'Marcar como completada'}
            title={done ? 'Marcar como pendiente' : 'Marcar como completada'}
          >
            {done ? <UndoIcon /> : <CheckIcon />}
          </button>
          <button
            type="button"
            className="btn btn--icon"
            disabled={busy}
            onClick={() => onEdit(todo)}
            aria-label="Editar tarea"
            title="Editar tarea"
          >
            <EditIcon />
          </button>
          <button
            type="button"
            className="btn btn--danger btn--icon"
            disabled={busy}
            onClick={() => onDelete(todo)}
            aria-label="Eliminar tarea"
            title="Eliminar tarea"
          >
            <DeleteIcon />
          </button>
        </div>
      )}

      <span className="todo-item__id">#{todo.id}</span>
    </li>
  );
}

import Modal from './Modal';
import TodoForm from './TodoForm';
import { useTodoDetail } from '../hooks/useTodoDetail';
import type { Todo, TodoFormData, TodoHistoryEntry } from '../types/todo';
import { formatDate } from '../utils/date';

interface TodoModalsProps {
  token: string | null;
  creating: boolean;
  editing: Todo | null;
  pendingDelete: Todo[] | null;
  onCloseCreate: () => void;
  onCloseEdit: () => void;
  onCloseDelete: () => void;
  onCreate: (data: TodoFormData) => Promise<void>;
  onUpdate: (data: TodoFormData) => Promise<void>;
  onConfirmDelete: () => void;
}

function deleteMessage(targets: Todo[] | null) {
  if (!targets?.length) return '';
  if (targets.length === 1) return `Eliminar "${targets[0].titulo}"?`;
  return `Eliminar ${targets.length} tareas seleccionadas?`;
}

function historyLabel(entry: TodoHistoryEntry) {
  if (entry.accion === 'CREACION') {
    return 'Tarea creada';
  }

  if (entry.accion === 'CAMBIO_ESTADO') {
    return `Estado: ${entry.valorAnterior ?? '—'} → ${entry.valorNuevo ?? '—'}`;
  }

  if (entry.accion === 'ACTUALIZACION') {
    return 'Titulo o descripcion actualizados';
  }

  return entry.accion;
}

function EditTodoModal({
  token,
  editing,
  onCloseEdit,
  onUpdate,
}: {
  token: string | null;
  editing: Todo;
  onCloseEdit: () => void;
  onUpdate: (data: TodoFormData) => Promise<void>;
}) {
  const { detail, history, loading, error } = useTodoDetail(token, editing);
  const todo = detail ?? editing;

  return (
    <Modal
      title="Editar tarea"
      subtitle={`Ultima modificacion: ${formatDate(todo.fechaActualizacion)} · #${todo.id}`}
      open
      onClose={onCloseEdit}
    >
      <TodoForm initial={todo} onSubmit={onUpdate} onCancel={onCloseEdit} />

      <section className="todo-history">
        <h3 className="todo-history__title">Historial de cambios</h3>
        {loading && <p className="todo-history__status">Cargando historial…</p>}
        {!loading && error && <p className="todo-history__status todo-history__status--error">{error}</p>}
        {!loading && !error && history.length === 0 && (
          <p className="todo-history__status">Sin historial disponible.</p>
        )}
        {!loading && !error && history.length > 0 && (
          <ul className="todo-history__list">
            {history.map((entry) => (
              <li key={entry.id} className="todo-history__item">
                <span className="todo-history__action">{historyLabel(entry)}</span>
                <span className="todo-history__date">{formatDate(entry.fecha)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </Modal>
  );
}

export default function TodoModals({
  token,
  creating,
  editing,
  pendingDelete,
  onCloseCreate,
  onCloseEdit,
  onCloseDelete,
  onCreate,
  onUpdate,
  onConfirmDelete,
}: TodoModalsProps) {
  return (
    <>
      <Modal title="Crear tarea" open={creating} onClose={onCloseCreate}>
        <TodoForm onSubmit={onCreate} onCancel={onCloseCreate} />
      </Modal>

      {editing && (
        <EditTodoModal
          token={token}
          editing={editing}
          onCloseEdit={onCloseEdit}
          onUpdate={onUpdate}
        />
      )}

      <Modal
        title="Confirmar eliminacion"
        open={pendingDelete !== null}
        onClose={onCloseDelete}
      >
        <p className="confirm-text">{deleteMessage(pendingDelete)}</p>
        <div className="todo-form__actions">
          <button type="button" className="btn btn--danger" onClick={onConfirmDelete}>
            Eliminar
          </button>
          <button type="button" className="btn" onClick={onCloseDelete}>
            Cancelar
          </button>
        </div>
      </Modal>
    </>
  );
}

import { useEffect, useState, type FormEvent } from 'react';
import type { Todo, TodoFormData } from '../types/todo';
import { getErrorMessage } from '../utils/errors';

interface TodoFormProps {
  initial?: Todo | null;
  onSubmit: (data: TodoFormData) => Promise<void>;
  onCancel?: () => void;
}

export default function TodoForm({ initial = null, onSubmit, onCancel }: TodoFormProps) {
  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  useEffect(() => {
    setTitulo(initial?.titulo ?? '');
    setDescripcion(initial?.descripcion ?? '');
    setError('');
  }, [initial]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    if (!titulo.trim()) {
      setError('El titulo es obligatorio');
      return;
    }

    setError('');
    setPending(true);

    try {
      await onSubmit({
        titulo: titulo.trim(),
        descripcion: descripcion.trim(),
      });

      if (!initial) {
        setTitulo('');
        setDescripcion('');
      }
    } catch (error) {
      setError(getErrorMessage(error, 'No se pudo guardar'));
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="todo-form" onSubmit={handleSubmit}>
      <label className="field">
        Titulo
        <input
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
          placeholder="Nombre breve de la tarea"
          required
        />
      </label>

      <label className="field">
        Descripcion
        <textarea
          value={descripcion}
          onChange={(e) => setDescripcion(e.target.value)}
          placeholder="Detalle opcional"
        />
      </label>

      {error && <p className="form-error">{error}</p>}

      <div className="todo-form__actions">
        <button type="submit" className="btn btn--primary" disabled={pending}>
          {pending ? 'Guardando…' : initial ? 'Actualizar' : 'Crear tarea'}
        </button>
        {onCancel && (
          <button type="button" className="btn" disabled={pending} onClick={onCancel}>
            Cancelar
          </button>
        )}
      </div>
    </form>
  );
}

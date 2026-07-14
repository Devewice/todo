import { useEffect, useState } from 'react';
import * as todoApi from '../services/todoApi';
import type { Todo, TodoHistoryEntry } from '../types/todo';
import { getErrorMessage } from '../utils/errors';

export function useTodoDetail(token: string | null, todo: Todo | null) {
  const [detail, setDetail] = useState<Todo | null>(todo);
  const [history, setHistory] = useState<TodoHistoryEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token || !todo) {
      setDetail(null);
      setHistory([]);
      setError('');
      setLoading(false);
      return;
    }

    let cancelled = false;
    setDetail(todo);
    setLoading(true);
    setError('');

    void Promise.all([
      todoApi.getTodoById(token, todo.id),
      todoApi.listTodoHistory(token, todo.id),
    ])
      .then(([fresh, entries]) => {
        if (cancelled) return;
        setDetail(fresh);
        setHistory(entries);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(getErrorMessage(err, 'No se pudo cargar el detalle'));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [token, todo]);

  return { detail, history, loading, error };
}

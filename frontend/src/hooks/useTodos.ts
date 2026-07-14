import { useCallback, useEffect, useState } from 'react';
import * as todoApi from '../services/todoApi';
import type { Todo, TodoFormData } from '../types/todo';
import { getErrorMessage } from '../utils/errors';
import type { FlashMessage } from './useFlash';

type ShowFlash = (type: FlashMessage['type'], text: string) => void;

export function useTodos(token: string | null, showFlash: ShowFlash) {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);

  const loadTodos = useCallback(async () => {
    if (!token) return;

    setLoading(true);
    try {
      const data = await todoApi.listTodos(token);
      setTodos(data);
    } catch (error) {
      showFlash('error', getErrorMessage(error, 'No se pudieron cargar las tareas'));
    } finally {
      setLoading(false);
    }
  }, [token, showFlash]);

  useEffect(() => {
    void loadTodos();
  }, [loadTodos]);

  async function createTodo(data: TodoFormData) {
    if (!token) return;

    const created = await todoApi.createTodo(token, {
      titulo: data.titulo,
      descripcion: data.descripcion || undefined,
    });
    setTodos((prev) => [created, ...prev]);
    showFlash('success', 'Tarea creada');
  }

  async function updateTodo(id: number, data: TodoFormData) {
    if (!token) return;

    const updated = await todoApi.updateTodo(token, id, {
      titulo: data.titulo,
      descripcion: data.descripcion,
    });
    setTodos((prev) => prev.map((todo) => (todo.id === updated.id ? updated : todo)));
    showFlash('success', 'Tarea actualizada');
  }

  async function toggleTodo(todo: Todo) {
    if (!token) return;

    setBusyId(todo.id);
    try {
      const updated = await todoApi.updateTodo(token, todo.id, {
        estado: todo.estado === 'PENDIENTE' ? 'COMPLETADA' : 'PENDIENTE',
      });
      setTodos((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      showFlash('success', 'Estado actualizado');
    } catch (error) {
      showFlash('error', getErrorMessage(error, 'No se pudo actualizar'));
    } finally {
      setBusyId(null);
    }
  }

  async function deleteTodos(targets: Todo[]) {
    if (!token || targets.length === 0) return [] as number[];

    setBusyId(targets[0].id);
    try {
      await Promise.all(targets.map((todo) => todoApi.deleteTodo(token, todo.id)));
      const ids = targets.map((todo) => todo.id);
      const idSet = new Set(ids);
      setTodos((prev) => prev.filter((item) => !idSet.has(item.id)));
      showFlash('success', targets.length === 1 ? 'Tarea eliminada' : 'Tareas eliminadas');
      return ids;
    } catch (error) {
      showFlash('error', getErrorMessage(error, 'No se pudo eliminar'));
      return [] as number[];
    } finally {
      setBusyId(null);
    }
  }

  return {
    todos,
    loading,
    busyId,
    createTodo,
    updateTodo,
    toggleTodo,
    deleteTodos,
  };
}

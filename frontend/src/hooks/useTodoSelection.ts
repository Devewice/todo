import { useState } from 'react';
import type { Todo } from '../types/todo';

export function useTodoSelection() {
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());

  function toggleSelectMode() {
    setSelectMode((value) => !value);
    setSelectedIds(new Set());
  }

  function toggleSelect(todo: Todo) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(todo.id)) next.delete(todo.id);
      else next.add(todo.id);
      return next;
    });
  }

  function selectIds(ids: number[]) {
    setSelectedIds(new Set(ids));
  }

  function clearSelection() {
    setSelectedIds(new Set());
  }

  function removeFromSelection(ids: number[]) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      ids.forEach((id) => next.delete(id));
      return next;
    });
  }

  return {
    selectMode,
    selectedIds,
    toggleSelectMode,
    toggleSelect,
    selectIds,
    clearSelection,
    removeFromSelection,
  };
}

import type { Todo, TodoEstado } from '../types/todo';

export type TodoFilter = 'TODAS' | TodoEstado;
export type TodoSort = 'newest' | 'oldest';

export function filterTodos(
  todos: Todo[],
  filter: TodoFilter,
  query: string
): Todo[] {
  const normalized = query.trim().toLowerCase();
  const idMatch = normalized.match(/^#(\d+)$/);
  const exactId = idMatch ? Number(idMatch[1]) : null;

  return todos.filter((todo) => {
    const matchesFilter = filter === 'TODAS' || todo.estado === filter;

    if (!matchesFilter) {
      return false;
    }

    if (normalized.length === 0) {
      return true;
    }

    if (exactId !== null) {
      return todo.id === exactId;
    }

    return todo.titulo.toLowerCase().includes(normalized);
  });
}

export function sortTodos(todos: Todo[], sort: TodoSort): Todo[] {
  const direction = sort === 'newest' ? -1 : 1;

  return [...todos].sort((a, b) => {
    const diff =
      new Date(a.fechaCreacion).getTime() - new Date(b.fechaCreacion).getTime();

    if (diff !== 0) {
      return diff * direction;
    }

    return (a.id - b.id) * direction;
  });
}

export function paginateTodos<T>(items: T[], page: number, pageSize: number) {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const currentPage = Math.min(Math.max(page, 1), totalPages);
  const start = (currentPage - 1) * pageSize;

  return {
    items: items.slice(start, start + pageSize),
    page: currentPage,
    totalPages,
    total: items.length,
  };
}

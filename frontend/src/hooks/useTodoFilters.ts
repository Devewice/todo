import { useEffect, useMemo, useState } from 'react';
import type { Todo } from '../types/todo';
import {
  filterTodos,
  paginateTodos,
  sortTodos,
  type TodoFilter,
  type TodoSort,
} from '../utils/todos';

export const PAGE_SIZE_OPTIONS = [6, 12, 24, 48] as const;
export type PageSize = (typeof PAGE_SIZE_OPTIONS)[number];

export function useTodoFilters(todos: Todo[]) {
  const [filter, setFilter] = useState<TodoFilter>('TODAS');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<TodoSort>('newest');
  const [pageSize, setPageSize] = useState<PageSize>(6);
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [filter, query, sort, pageSize]);

  const filtered = useMemo(
    () => sortTodos(filterTodos(todos, filter, query), sort),
    [todos, filter, query, sort]
  );

  const pagination = useMemo(
    () => paginateTodos(filtered, page, pageSize),
    [filtered, page, pageSize]
  );

  useEffect(() => {
    if (page !== pagination.page) {
      setPage(pagination.page);
    }
  }, [page, pagination.page]);

  return {
    filter,
    query,
    sort,
    pageSize,
    page,
    pagination,
    setFilter,
    setQuery,
    setSort,
    setPageSize,
    setPage,
  };
}

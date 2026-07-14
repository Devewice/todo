import { describe, expect, it } from 'vitest';
import { filterTodos, paginateTodos, sortTodos } from '../utils/todos';
import type { Todo } from '../types/todo';

const sample: Todo[] = [
  {
    id: 1,
    titulo: 'Configurar PostgreSQL',
    descripcion: null,
    estado: 'PENDIENTE',
    fechaCreacion: '2026-01-01T10:00:00.000Z',
    fechaActualizacion: '2026-01-01T10:00:00.000Z',
  },
  {
    id: 2,
    titulo: 'Definir modelo de datos',
    descripcion: null,
    estado: 'COMPLETADA',
    fechaCreacion: '2026-01-03T10:00:00.000Z',
    fechaActualizacion: '2026-01-03T10:00:00.000Z',
  },
  {
    id: 3,
    titulo: 'Crear tests basicos',
    descripcion: null,
    estado: 'PENDIENTE',
    fechaCreacion: '2026-01-02T10:00:00.000Z',
    fechaActualizacion: '2026-01-02T10:00:00.000Z',
  },
];

describe('filterTodos', () => {
  it('filtra por estado', () => {
    expect(filterTodos(sample, 'PENDIENTE', '')).toHaveLength(2);
    expect(filterTodos(sample, 'COMPLETADA', '')).toHaveLength(1);
  });

  it('busca por titulo sin importar mayusculas', () => {
    const result = filterTodos(sample, 'TODAS', 'postgres');
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(1);
  });

  it('combina filtro y busqueda', () => {
    const result = filterTodos(sample, 'PENDIENTE', 'tests');
    expect(result).toHaveLength(1);
    expect(result[0].titulo).toContain('tests');
  });

  it('busca por #ID exacto', () => {
    const result = filterTodos(sample, 'TODAS', '#2');
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(2);
  });

  it('respeta espacios al buscar por #ID', () => {
    const result = filterTodos(sample, 'TODAS', '  #2  ');
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(2);
  });

  it('combina filtro de estado con #ID', () => {
    expect(filterTodos(sample, 'PENDIENTE', '#2')).toHaveLength(0);
    expect(filterTodos(sample, 'COMPLETADA', '#2')).toHaveLength(1);
  });

  it('ignora consulta # invalida para busqueda por ID', () => {
    expect(filterTodos(sample, 'TODAS', '#abc')).toHaveLength(0);
  });
});

describe('sortTodos', () => {
  it('ordena por fecha de creacion descendente', () => {
    const result = sortTodos(sample, 'newest');
    expect(result.map((todo) => todo.id)).toEqual([2, 3, 1]);
  });

  it('ordena por fecha de creacion ascendente', () => {
    const result = sortTodos(sample, 'oldest');
    expect(result.map((todo) => todo.id)).toEqual([1, 3, 2]);
  });
});

describe('paginateTodos', () => {
  it('pagina de forma simple', () => {
    const page1 = paginateTodos(sample, 1, 2);
    expect(page1.items).toHaveLength(2);
    expect(page1.totalPages).toBe(2);
    expect(page1.page).toBe(1);

    const page2 = paginateTodos(sample, 2, 2);
    expect(page2.items).toHaveLength(1);
    expect(page2.page).toBe(2);
  });

  it('corrige paginas fuera de rango', () => {
    expect(paginateTodos(sample, 99, 2).page).toBe(2);
    expect(paginateTodos(sample, 0, 2).page).toBe(1);
  });
});

import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppError } from '../utils/errors';

const {
  findFirst,
  findManyTarea,
  findManyHistorial,
  findUniqueEstado,
  createTarea,
  createHistorial,
  updateTarea,
  deleteMany,
  transaction,
} = vi.hoisted(() => ({
  findFirst: vi.fn(),
  findManyTarea: vi.fn(),
  findManyHistorial: vi.fn(),
  findUniqueEstado: vi.fn(),
  createTarea: vi.fn(),
  createHistorial: vi.fn(),
  updateTarea: vi.fn(),
  deleteMany: vi.fn(),
  transaction: vi.fn(),
}));

vi.mock('../db/prisma', () => ({
  default: {
    tarea: {
      findFirst,
      findMany: findManyTarea,
      create: createTarea,
      update: updateTarea,
      deleteMany,
    },
    historialTarea: {
      findMany: findManyHistorial,
      create: createHistorial,
    },
    estadoTarea: {
      findUnique: findUniqueEstado,
    },
    $transaction: transaction,
  },
}));

import * as todoService from './todo.service';

const sampleTodo = {
  id: 7,
  titulo: 'Detalle',
  descripcion: 'Demo',
  fechaCreacion: new Date('2026-01-01T10:00:00.000Z'),
  fechaActualizacion: new Date('2026-01-02T10:00:00.000Z'),
  estado: { codigo: 'PENDIENTE' },
};

describe('todo.service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('devuelve el detalle de una tarea del usuario', async () => {
    findFirst.mockResolvedValue(sampleTodo);

    const todo = await todoService.getTodoById(1, 7);

    expect(findFirst).toHaveBeenCalledWith({
      where: { id: 7, usuarioId: 1 },
      include: { estado: true },
    });
    expect(todo).toEqual({
      id: 7,
      titulo: 'Detalle',
      descripcion: 'Demo',
      estado: 'PENDIENTE',
      fechaCreacion: sampleTodo.fechaCreacion,
      fechaActualizacion: sampleTodo.fechaActualizacion,
    });
  });

  it('lanza 404 si la tarea no existe', async () => {
    findFirst.mockResolvedValue(null);

    await expect(todoService.getTodoById(1, 99)).rejects.toMatchObject({
      statusCode: 404,
      message: 'Tarea no encontrada',
    } satisfies Partial<AppError>);
  });

  it('lista historial solo despues de validar propiedad', async () => {
    findFirst.mockResolvedValue(sampleTodo);
    findManyHistorial.mockResolvedValue([
      {
        id: 1,
        tareaId: 7,
        accion: 'CREACION',
        valorAnterior: null,
        valorNuevo: 'PENDIENTE',
        fecha: new Date('2026-01-01T10:00:00.000Z'),
      },
    ]);

    const history = await todoService.listTodoHistorial(1, 7);

    expect(findFirst).toHaveBeenCalled();
    expect(findManyHistorial).toHaveBeenCalledWith({
      where: { tareaId: 7 },
      orderBy: { fecha: 'desc' },
    });
    expect(history[0].accion).toBe('CREACION');
  });

  it('propaga error al consultar historial de tarea inexistente', async () => {
    findFirst.mockResolvedValue(null);

    await expect(todoService.listTodoHistorial(1, 99)).rejects.toBeInstanceOf(AppError);
    expect(findManyHistorial).not.toHaveBeenCalled();
  });
});

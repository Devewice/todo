import prisma from '../db/prisma';
import { AppError } from '../utils/errors';

interface CreateTodoInput {
  titulo: string;
  descripcion?: string;
}

interface UpdateTodoInput {
  titulo?: string;
  descripcion?: string;
  estado?: string;
}

type TodoWithEstado = {
  id: number;
  titulo: string;
  descripcion: string | null;
  fechaCreacion: Date;
  fechaActualizacion: Date;
  estado: { codigo: string };
};

function mapTodo(row: TodoWithEstado) {
  return {
    id: row.id,
    titulo: row.titulo,
    descripcion: row.descripcion,
    estado: row.estado.codigo,
    fechaCreacion: row.fechaCreacion,
    fechaActualizacion: row.fechaActualizacion,
  };
}

function mapHistorial(entry: {
  id: number;
  tareaId: number;
  accion: string;
  valorAnterior: string | null;
  valorNuevo: string | null;
  fecha: Date;
}) {
  return {
    id: entry.id,
    tareaId: entry.tareaId,
    accion: entry.accion,
    valorAnterior: entry.valorAnterior,
    valorNuevo: entry.valorNuevo,
    fecha: entry.fecha,
  };
}

async function getEstadoId(codigo: string) {
  const estado = await prisma.estadoTarea.findUnique({
    where: { codigo },
  });

  if (!estado) {
    throw new AppError(400, 'Estado invalido');
  }

  return estado.id;
}

export async function listTodos(userId: number) {
  const rows = await prisma.tarea.findMany({
    where: { usuarioId: userId },
    include: { estado: true },
    orderBy: { fechaCreacion: 'desc' },
  });

  return rows.map(mapTodo);
}

export async function getTodoById(userId: number, id: number) {
  const row = await prisma.tarea.findFirst({
    where: { id, usuarioId: userId },
    include: { estado: true },
  });

  if (!row) {
    throw new AppError(404, 'Tarea no encontrada');
  }

  return mapTodo(row);
}

export async function listTodoHistorial(userId: number, id: number) {
  await getTodoById(userId, id);

  const rows = await prisma.historialTarea.findMany({
    where: { tareaId: id },
    orderBy: { fecha: 'desc' },
  });

  return rows.map(mapHistorial);
}

export async function createTodo(userId: number, input: CreateTodoInput) {
  const estadoId = await getEstadoId('PENDIENTE');

  const tarea = await prisma.$transaction(async (tx) => {
    const created = await tx.tarea.create({
      data: {
        usuarioId: userId,
        estadoId,
        titulo: input.titulo,
        descripcion: input.descripcion ?? null,
      },
    });

    await tx.historialTarea.create({
      data: {
        tareaId: created.id,
        accion: 'CREACION',
        valorNuevo: 'PENDIENTE',
      },
    });

    return created;
  });

  return getTodoById(userId, tarea.id);
}

export async function updateTodo(userId: number, id: number, input: UpdateTodoInput) {
  const current = await getTodoById(userId, id);

  const data: {
    titulo?: string;
    descripcion?: string;
    estadoId?: number;
  } = {};

  if (input.titulo !== undefined) data.titulo = input.titulo;
  if (input.descripcion !== undefined) data.descripcion = input.descripcion;
  if (input.estado !== undefined) data.estadoId = await getEstadoId(input.estado);

  if (Object.keys(data).length === 0) {
    throw new AppError(400, 'No hay datos para actualizar');
  }

  const estadoCambio = input.estado !== undefined && input.estado !== current.estado;
  const datosCambio = input.titulo !== undefined || input.descripcion !== undefined;

  await prisma.$transaction(async (tx) => {
    await tx.tarea.update({
      where: { id },
      data,
    });

    if (estadoCambio) {
      await tx.historialTarea.create({
        data: {
          tareaId: id,
          accion: 'CAMBIO_ESTADO',
          valorAnterior: current.estado,
          valorNuevo: input.estado,
        },
      });
    } else if (datosCambio) {
      await tx.historialTarea.create({
        data: {
          tareaId: id,
          accion: 'ACTUALIZACION',
        },
      });
    }
  });

  return getTodoById(userId, id);
}

export async function deleteTodo(userId: number, id: number) {
  const deleted = await prisma.tarea.deleteMany({
    where: { id, usuarioId: userId },
  });

  if (!deleted.count) {
    throw new AppError(404, 'Tarea no encontrada');
  }
}

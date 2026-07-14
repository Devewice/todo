import { Request, Response } from 'express';
import { AppError } from '../utils/errors';
import * as todoService from '../services/todo.service';

const ESTADOS_VALIDOS = ['PENDIENTE', 'COMPLETADA'];

function validateTitulo(titulo: unknown) {
  if (typeof titulo !== 'string' || !titulo.trim()) {
    throw new AppError(400, 'El titulo es obligatorio');
  }
  return titulo.trim();
}

function validateEstado(estado: unknown) {
  if (typeof estado !== 'string' || !ESTADOS_VALIDOS.includes(estado)) {
    throw new AppError(400, 'Estado invalido');
  }
  return estado;
}

function parseId(value: string) {
  const id = Number(value);

  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(400, 'ID invalido');
  }

  return id;
}

function getParam(value: string | string[]) {
  return Array.isArray(value) ? value[0] : value;
}

export async function list(req: Request, res: Response) {
  const todos = await todoService.listTodos(req.userId!);
  res.json(todos);
}

export async function getById(req: Request, res: Response) {
  const todo = await todoService.getTodoById(
    req.userId!,
    parseId(getParam(req.params.id))
  );
  res.json(todo);
}

export async function historial(req: Request, res: Response) {
  const entries = await todoService.listTodoHistorial(
    req.userId!,
    parseId(getParam(req.params.id))
  );
  res.json(entries);
}

export async function create(req: Request, res: Response) {
  const titulo = validateTitulo(req.body.titulo);
  const descripcion =
    typeof req.body.descripcion === 'string' ? req.body.descripcion.trim() : undefined;

  const todo = await todoService.createTodo(req.userId!, { titulo, descripcion });
  res.status(201).json(todo);
}

export async function update(req: Request, res: Response) {
  const data: {
    titulo?: string;
    descripcion?: string;
    estado?: string;
  } = {};

  if (req.body.titulo !== undefined) {
    data.titulo = validateTitulo(req.body.titulo);
  }

  if (req.body.descripcion !== undefined) {
    data.descripcion =
      typeof req.body.descripcion === 'string' ? req.body.descripcion.trim() : '';
  }

  if (req.body.estado !== undefined) {
    data.estado = validateEstado(req.body.estado);
  }

  const todo = await todoService.updateTodo(
    req.userId!,
    parseId(getParam(req.params.id)),
    data
  );
  res.json(todo);
}

export async function remove(req: Request, res: Response) {
  await todoService.deleteTodo(req.userId!, parseId(getParam(req.params.id)));
  res.status(204).send();
}

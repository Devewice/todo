export type TodoEstado = 'PENDIENTE' | 'COMPLETADA';

export interface Todo {
  id: number;
  titulo: string;
  descripcion: string | null;
  estado: TodoEstado;
  fechaCreacion: string;
  fechaActualizacion: string;
}

export type TodoHistoryAction = 'CREACION' | 'ACTUALIZACION' | 'CAMBIO_ESTADO' | string;

export interface TodoHistoryEntry {
  id: number;
  tareaId: number;
  accion: TodoHistoryAction;
  valorAnterior: string | null;
  valorNuevo: string | null;
  fecha: string;
}

export interface TodoFormData {
  titulo: string;
  descripcion: string;
}

export interface CreateTodoPayload {
  titulo: string;
  descripcion?: string;
}

export interface UpdateTodoPayload {
  titulo?: string;
  descripcion?: string;
  estado?: TodoEstado;
}

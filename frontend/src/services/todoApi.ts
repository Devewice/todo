import { apiRequest } from './api';
import type {
  CreateTodoPayload,
  Todo,
  TodoHistoryEntry,
  UpdateTodoPayload,
} from '../types/todo';

export function listTodos(token: string) {
  return apiRequest<Todo[]>('/api/todos', { token });
}

export function getTodoById(token: string, id: number) {
  return apiRequest<Todo>(`/api/todos/${id}`, { token });
}

export function listTodoHistory(token: string, id: number) {
  return apiRequest<TodoHistoryEntry[]>(`/api/todos/${id}/historial`, { token });
}

export function createTodo(token: string, payload: CreateTodoPayload) {
  return apiRequest<Todo>('/api/todos', {
    method: 'POST',
    body: payload,
    token,
  });
}

export function updateTodo(token: string, id: number, payload: UpdateTodoPayload) {
  return apiRequest<Todo>(`/api/todos/${id}`, {
    method: 'PATCH',
    body: payload,
    token,
  });
}

export function deleteTodo(token: string, id: number) {
  return apiRequest<void>(`/api/todos/${id}`, {
    method: 'DELETE',
    token,
  });
}

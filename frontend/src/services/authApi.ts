import { apiRequest } from './api';
import type { AuthResponse, LoginPayload } from '../types/auth';

export function login(payload: LoginPayload) {
  return apiRequest<AuthResponse>('/api/auth/login', {
    method: 'POST',
    body: payload,
  });
}

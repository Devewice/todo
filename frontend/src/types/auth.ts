export interface User {
  id: number;
  nombre: string;
  email: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

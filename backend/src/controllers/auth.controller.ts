import { Request, Response } from 'express';
import { AppError } from '../utils/errors';
import * as authService from '../services/auth.service';

function validateEmail(email: unknown) {
  if (typeof email !== 'string' || !email.trim()) {
    throw new AppError(400, 'El email es obligatorio');
  }
  return email.trim().toLowerCase();
}

function validatePassword(password: unknown) {
  if (typeof password !== 'string' || password.length < 6) {
    throw new AppError(400, 'La contrasena debe tener al menos 6 caracteres');
  }
  return password;
}

function validateNombre(nombre: unknown) {
  if (typeof nombre !== 'string' || !nombre.trim()) {
    throw new AppError(400, 'El nombre es obligatorio');
  }
  return nombre.trim();
}

export async function register(req: Request, res: Response) {
  const nombre = validateNombre(req.body.nombre);
  const email = validateEmail(req.body.email);
  const password = validatePassword(req.body.password);

  const result = await authService.registerUser({ nombre, email, password });
  res.status(201).json(result);
}

export async function login(req: Request, res: Response) {
  const email = validateEmail(req.body.email);
  const password = validatePassword(req.body.password);

  const result = await authService.loginUser({ email, password });
  res.json(result);
}

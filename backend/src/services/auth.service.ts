import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../db/prisma';
import { AppError } from '../utils/errors';

interface RegisterInput {
  nombre: string;
  email: string;
  password: string;
}

interface LoginInput {
  email: string;
  password: string;
}

export async function registerUser(input: RegisterInput) {
  const existing = await prisma.usuario.findUnique({
    where: { email: input.email },
  });

  if (existing) {
    throw new AppError(400, 'El email ya esta registrado');
  }

  const password = await bcrypt.hash(input.password, 10);

  const user = await prisma.usuario.create({
    data: {
      nombre: input.nombre,
      email: input.email,
      password,
    },
    select: {
      id: true,
      nombre: true,
      email: true,
    },
  });

  return {
    user,
    token: createToken(user.id),
  };
}

export async function loginUser(input: LoginInput) {
  const user = await prisma.usuario.findUnique({
    where: { email: input.email },
  });

  if (!user) {
    throw new AppError(401, 'Credenciales invalidas');
  }

  const valid = await bcrypt.compare(input.password, user.password);

  if (!valid) {
    throw new AppError(401, 'Credenciales invalidas');
  }

  return {
    user: {
      id: user.id,
      nombre: user.nombre,
      email: user.email,
    },
    token: createToken(user.id),
  };
}

function createToken(userId: number) {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new AppError(500, 'Configuracion invalida');
  }

  return jwt.sign({ userId }, secret, { expiresIn: '7d' });
}

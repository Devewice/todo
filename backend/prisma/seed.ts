import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client';

const ADMIN_EMAIL = 'admin@todo.local';
const TOTAL_TAREAS = 40;

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});
const prisma = new PrismaClient({ adapter });

async function main() {
  await prisma.estadoTarea.createMany({
    data: [
      { codigo: 'PENDIENTE', nombre: 'Pendiente' },
      { codigo: 'COMPLETADA', nombre: 'Completada' },
    ],
    skipDuplicates: true,
  });

  const estados = await prisma.estadoTarea.findMany();
  const estadoMap = Object.fromEntries(estados.map((estado) => [estado.codigo, estado.id]));

  let admin = await prisma.usuario.findUnique({ where: { email: ADMIN_EMAIL } });

  if (!admin) {
    admin = await prisma.usuario.create({
      data: {
        nombre: 'Admin',
        email: ADMIN_EMAIL,
        password: await bcrypt.hash('admin123', 10),
      },
    });
  }

  const existingCount = await prisma.tarea.count({
    where: {
      usuarioId: admin.id,
      titulo: { startsWith: 'Ejemplo Tarea ' },
    },
  });

  if (existingCount < TOTAL_TAREAS) {
    await prisma.tarea.createMany({
      data: Array.from({ length: TOTAL_TAREAS }, (_, index) => {
        const n = index + 1;
        const estado = n % 3 === 0 ? 'COMPLETADA' : 'PENDIENTE';

        return {
          usuarioId: admin!.id,
          estadoId: estadoMap[estado],
          titulo: `Ejemplo Tarea ${n}`,
          descripcion: `Descripcion de ejemplo para la tarea ${n}`,
        };
      }),
    });
  }

  const tareas = await prisma.tarea.findMany({
    where: {
      usuarioId: admin.id,
      titulo: { startsWith: 'Ejemplo Tarea ' },
    },
    include: { estado: true },
  });

  for (const tarea of tareas) {
    const creation = await prisma.historialTarea.findFirst({
      where: {
        tareaId: tarea.id,
        accion: 'CREACION',
        valorNuevo: 'PENDIENTE',
      },
    });

    if (!creation) {
      await prisma.historialTarea.create({
        data: {
          tareaId: tarea.id,
          accion: 'CREACION',
          valorNuevo: 'PENDIENTE',
        },
      });
    }

    if (tarea.estado.codigo === 'COMPLETADA') {
      const change = await prisma.historialTarea.findFirst({
        where: {
          tareaId: tarea.id,
          accion: 'CAMBIO_ESTADO',
          valorNuevo: 'COMPLETADA',
        },
      });

      if (!change) {
        await prisma.historialTarea.create({
          data: {
            tareaId: tarea.id,
            accion: 'CAMBIO_ESTADO',
            valorAnterior: 'PENDIENTE',
            valorNuevo: 'COMPLETADA',
          },
        });
      }
    }
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });

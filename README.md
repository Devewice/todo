# TODO System

Aplicación web Full Stack para la administración de tareas personales.

## Descripción

Sistema TODO que permite crear, visualizar, actualizar, completar y eliminar tareas mediante una interfaz web conectada a una API REST, con autenticación de usuario.

## Tecnologías

| Capa | Tecnología |
|------|------------|
| Frontend | React + Vite + TypeScript |
| Backend | Node.js + Express + TypeScript |
| ORM / BD | Prisma + PostgreSQL |

## Estructura del proyecto

```
TODO_system/
├── docker-compose.yml       # PostgreSQL local
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma    # Modelos Prisma
│   │   ├── migrations/      # Migraciones versionadas
│   │   └── seed.ts          # Datos iniciales
│   ├── prisma.config.ts
│   └── src/
│       ├── db/              # Cliente Prisma
│       ├── controllers/
│       ├── middleware/
│       ├── routes/
│       └── services/
└── frontend/
    └── src/
        ├── components/
        ├── hooks/
        ├── services/
        └── types/
```

## Modelo de datos

```mermaid
erDiagram
    USUARIO ||--o{ TAREA : posee
    ESTADO_TAREA ||--o{ TAREA : tiene
    TAREA ||--o{ HISTORIAL_TAREA : registra

    USUARIO {
        int id PK
        string nombre
        string email UK
        string password
        datetime fecha_creacion
    }

    ESTADO_TAREA {
        int id PK
        string codigo UK
        string nombre
    }

    TAREA {
        int id PK
        int usuario_id FK
        int estado_id FK
        string titulo
        string descripcion
        datetime fecha_creacion
        datetime fecha_actualizacion
    }

    HISTORIAL_TAREA {
        int id PK
        int tarea_id FK
        string accion
        string valor_anterior
        string valor_nuevo
        datetime fecha
    }
```

## URLs locales

| Servicio | URL |
|----------|-----|
| Frontend | http://localhost:5173 |
| Backend (API) | http://localhost:3000 |
| Swagger | http://localhost:3000/api/docs |
| Health check | http://localhost:3000/api/health |
| PostgreSQL | `localhost:5433` |

## Requisitos previos

- Node.js 18+
- npm
- [Docker Desktop](https://www.docker.com/products/docker-desktop/)

## Variables de entorno

Las variables necesarias para ejecutar el proyecto ya están definidas en [`backend/.env.example`](backend/.env.example).

Al usar `services.bat` / `services.py`, si `backend/.env` no existe se crea automaticamente desde `.env.example`.

También se puede crear manualmente:

```bash
cd backend
cp .env.example .env
```

En Windows (PowerShell):

```powershell
cd backend
Copy-Item .env.example .env
```

| Variable | Descripción | Valor de ejemplo |
|----------|-------------|------------------|
| `DATABASE_URL` | Conexión a PostgreSQL local | `postgresql://todo_user:todo_pass@localhost:5433/todo_db` |
| `PORT` | Puerto del backend | `3000` |
| `JWT_SECRET` | Secreto para firmar tokens JWT | `todo_jwt_secret_dev_7f3a9c2e1b8d4a6f` |

El frontend no requiere `.env`.

## Instalación

### Arranque completo (recomendado para validar la prueba)

Doble clic en `services.bat` en la raíz del proyecto. Usa `services.py` para levantar PostgreSQL, generar cliente Prisma, migraciones, seed, backend y frontend. Al cerrar la ventana, detiene todo.

Requiere Python instalado. Si no está, el `.bat` muestra `Falta Python.`

Si no existe `backend/.env`, el script lo crea automaticamente a partir de `backend/.env.example`.

Manualmente:

```bash
docker compose up -d
docker compose down
```

### Backend

```bash
cd backend
npm install
cp .env.example .env
npm run db:generate
npm run db:migrate
npm run db:seed
```

### Frontend

```bash
cd frontend
npm install
```

## Comandos de base de datos

| Comando | Descripción |
|---------|-------------|
| `npm run db:up` | Levanta PostgreSQL con Docker |
| `npm run db:down` | Detiene PostgreSQL |
| `npm run db:generate` | Genera el cliente Prisma |
| `npm run db:migrate` | Aplica migraciones pendientes |
| `npm run db:migrate:dev` | Crea/aplica migraciones en desarrollo |
| `npm run db:seed` | Inserta datos iniciales |
| `npm run db:reset` | Recrea la base + aplica migraciones |

Después de `db:reset`, ejecutar también `npm run db:seed`.

## Ejecución manual

### Backend

```bash
cd backend
npm run dev
```

### Frontend

```bash
cd frontend
npm run dev
```

## Endpoints de la API

### Auth

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/api/auth/register` | Registro de usuario |
| POST | `/api/auth/login` | Inicio de sesión |

### Tareas (requieren token JWT)

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/todos` | Lista todas las tareas |
| GET | `/api/todos/:id` | Obtiene una tarea por ID |
| GET | `/api/todos/:id/historial` | Historial de cambios de la tarea |
| POST | `/api/todos` | Crea una nueva tarea |
| PATCH | `/api/todos/:id` | Actualiza parcialmente una tarea |
| DELETE | `/api/todos/:id` | Elimina una tarea |

Header para rutas protegidas: `Authorization: Bearer <token>`

### Frontend

- Login con JWT y credenciales de prueba visibles en pantalla
- Panel de herramientas: crear, buscar, filtrar, ordenar y seleccionar tareas
- Búsqueda por título o `#ID` (ejemplo: `#12`)
- Ordenamiento por fecha de creación: más recientes / más antiguas
- Paginación con selector de cantidad (6, 12, 24 o 48 por página)
- Modo claro / oscuro
- Confirmación antes de eliminar (individual o múltiple)
- `#ID` visible en cada card
- Modal de edición con última modificación e historial de cambios

### Backend

- API REST con capas: routes → controllers → services
- Autenticación JWT (`/api/auth/login`, `/api/auth/register`)
- CRUD de tareas con validaciones
- Historial de cambios por tarea (`CREACION`, `ACTUALIZACION`, `CAMBIO_ESTADO`)
- Swagger/OpenAPI en `/api/docs`
- Seeds con usuario admin y 40 tareas de ejemplo

## Decisiones técnicas

- **PostgreSQL**: base relacional robusta, ideal para esquemas normalizados con FK e índices.
- **Prisma**: ORM tipado con migraciones, seed y consultas mantenibles sobre el modelo de dominio.
- **4 tablas**: `usuarios`, `estados_tarea`, `tareas`, `historial_tarea` para auth, catálogo de estados y trazabilidad.
- **`@updatedAt`**: actualiza `fecha_actualizacion` automáticamente desde Prisma.
- **Swagger/OpenAPI**: documentacion interactiva en `/api/docs`.
- **TypeScript**: tipado en ambas capas.

## Usuario de prueba (seed)

Las credenciales se muestran en la pantalla de login.

## Ejecutar

1. Ejecutar `services.bat` (crea `backend/.env` desde `.env.example` si no existe)
2. Abrir http://localhost:5173 (si el puerto está ocupado, Vite puede usar `5174`)
3. Iniciar sesión con `admin@todo.local` / `admin123`
4. Crear, editar, completar y eliminar una tarea
5. Probar búsqueda por `#ID` y ordenamiento por fecha
6. Revisar Swagger en http://localhost:3000/api/docs

## Estado del proyecto

Base de datos (Prisma), API REST completa del CRUD, historial por tarea, Swagger y frontend implementados.

Visual inspirado en jeisson.pro.

Extras: panel de herramientas, filtros, ordenamiento por fecha de creacion, busqueda por titulo o `#ID`, seleccion, paginacion, modo claro/oscuro, confirmacion al eliminar, historial en edicion, `#ID` en cards.

## Tests

```bash
cd backend
npm test

cd ../frontend
npm test
```

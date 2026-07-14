import { apiRoutes } from '../routes/definitions';

const ref = (name: string) => ({ $ref: `#/components/schemas/${name}` });

const json = (schema: object) => ({
  'application/json': { schema },
});

const response = (description: string, schema?: object) => ({
  description,
  ...(schema ? { content: json(schema) } : {}),
});

const requestBody = (schema: string) => ({
  required: true,
  content: json(ref(schema)),
});

const idParameter = {
  name: 'id',
  in: 'path',
  required: true,
  schema: { type: 'integer' },
};

const secured = {
  security: [{ bearerAuth: [] }],
};

const commonErrors = {
  400: response('Datos invalidos', ref('Error')),
  401: response('No autorizado', ref('Error')),
};

const notFound = {
  404: response('Tarea no encontrada', ref('Error')),
};

const schemas = {
  Error: {
    type: 'object',
    properties: {
      error: { type: 'string' },
    },
  },
  Usuario: {
    type: 'object',
    properties: {
      id: { type: 'integer' },
      nombre: { type: 'string' },
      email: { type: 'string', format: 'email' },
    },
  },
  AuthResponse: {
    type: 'object',
    properties: {
      user: ref('Usuario'),
      token: { type: 'string' },
    },
  },
  RegisterRequest: {
    type: 'object',
    required: ['nombre', 'email', 'password'],
    properties: {
      nombre: { type: 'string', example: 'Admin' },
      email: { type: 'string', format: 'email', example: 'admin@todo.local' },
      password: { type: 'string', minLength: 6, example: 'admin123' },
    },
  },
  LoginRequest: {
    type: 'object',
    required: ['email', 'password'],
    properties: {
      email: { type: 'string', format: 'email', example: 'admin@todo.local' },
      password: { type: 'string', minLength: 6, example: 'admin123' },
    },
  },
  Todo: {
    type: 'object',
    properties: {
      id: { type: 'integer' },
      titulo: { type: 'string' },
      descripcion: { type: 'string', nullable: true },
      estado: {
        type: 'string',
        enum: ['PENDIENTE', 'COMPLETADA'],
      },
      fechaCreacion: { type: 'string', format: 'date-time' },
      fechaActualizacion: { type: 'string', format: 'date-time' },
    },
  },
  HistorialTarea: {
    type: 'object',
    properties: {
      id: { type: 'integer' },
      tareaId: { type: 'integer' },
      accion: {
        type: 'string',
        enum: ['CREACION', 'ACTUALIZACION', 'CAMBIO_ESTADO'],
      },
      valorAnterior: { type: 'string', nullable: true },
      valorNuevo: { type: 'string', nullable: true },
      fecha: { type: 'string', format: 'date-time' },
    },
  },
  CreateTodoRequest: {
    type: 'object',
    required: ['titulo'],
    properties: {
      titulo: { type: 'string', example: 'Nueva tarea' },
      descripcion: { type: 'string', example: 'Detalle opcional' },
    },
  },
  UpdateTodoRequest: {
    type: 'object',
    properties: {
      titulo: { type: 'string' },
      descripcion: { type: 'string' },
      estado: {
        type: 'string',
        enum: ['PENDIENTE', 'COMPLETADA'],
      },
    },
  },
};

const routeDocs = [
  {
    route: apiRoutes.health,
    operation: {
      tags: ['Health'],
      summary: 'Estado del servidor',
      responses: {
        200: response('Servidor activo', {
          type: 'object',
          properties: {
            status: { type: 'string', example: 'ok' },
          },
        }),
      },
    },
  },
  {
    route: apiRoutes.register,
    operation: {
      tags: ['Auth'],
      summary: 'Registrar usuario',
      requestBody: requestBody('RegisterRequest'),
      responses: {
        201: response('Usuario creado', ref('AuthResponse')),
        400: response('Datos invalidos o email ya registrado', ref('Error')),
      },
    },
  },
  {
    route: apiRoutes.login,
    operation: {
      tags: ['Auth'],
      summary: 'Iniciar sesion',
      requestBody: requestBody('LoginRequest'),
      responses: {
        200: response('Sesion iniciada', ref('AuthResponse')),
        401: response('Credenciales invalidas', ref('Error')),
      },
    },
  },
  {
    route: apiRoutes.todosList,
    operation: {
      tags: ['Todos'],
      summary: 'Listar tareas',
      ...secured,
      responses: {
        200: response('Lista de tareas', {
          type: 'array',
          items: ref('Todo'),
        }),
        401: commonErrors[401],
      },
    },
  },
  {
    route: apiRoutes.todosCreate,
    operation: {
      tags: ['Todos'],
      summary: 'Crear tarea',
      ...secured,
      requestBody: requestBody('CreateTodoRequest'),
      responses: {
        201: response('Tarea creada', ref('Todo')),
        ...commonErrors,
      },
    },
  },
  {
    route: apiRoutes.todosGetById,
    operation: {
      tags: ['Todos'],
      summary: 'Obtener tarea por ID',
      ...secured,
      parameters: [idParameter],
      responses: {
        200: response('Tarea encontrada', ref('Todo')),
        401: commonErrors[401],
        ...notFound,
      },
    },
  },
  {
    route: apiRoutes.todosHistorial,
    operation: {
      tags: ['Todos'],
      summary: 'Historial de cambios de una tarea',
      ...secured,
      parameters: [idParameter],
      responses: {
        200: response('Historial de la tarea', {
          type: 'array',
          items: ref('HistorialTarea'),
        }),
        401: commonErrors[401],
        ...notFound,
      },
    },
  },
  {
    route: apiRoutes.todosUpdate,
    operation: {
      tags: ['Todos'],
      summary: 'Actualizar parcialmente una tarea',
      ...secured,
      parameters: [idParameter],
      requestBody: requestBody('UpdateTodoRequest'),
      responses: {
        200: response('Tarea actualizada', ref('Todo')),
        ...commonErrors,
        ...notFound,
      },
    },
  },
  {
    route: apiRoutes.todosDelete,
    operation: {
      tags: ['Todos'],
      summary: 'Eliminar tarea',
      ...secured,
      parameters: [idParameter],
      responses: {
        204: response('Tarea eliminada'),
        401: commonErrors[401],
        ...notFound,
      },
    },
  },
];

const paths = routeDocs.reduce<Record<string, Record<string, object>>>(
  (result, { route, operation }) => {
    result[route.openApiPath] ??= {};
    result[route.openApiPath][route.method] = operation;
    return result;
  },
  {}
);

export const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'TODO System API',
    version: '1.0.0',
    description: 'API REST para administración de tareas personales',
  },
  servers: [
    {
      url: 'http://localhost:3000',
      description: 'Desarrollo local',
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
    schemas,
  },
  paths,
};

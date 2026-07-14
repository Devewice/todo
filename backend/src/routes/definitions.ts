export const apiRoutes = {
  health: { method: 'get', expressPath: '/api/health', openApiPath: '/api/health' },
  register: {
    method: 'post',
    expressPath: '/register',
    openApiPath: '/api/auth/register',
  },
  login: {
    method: 'post',
    expressPath: '/login',
    openApiPath: '/api/auth/login',
  },
  todosList: { method: 'get', expressPath: '/', openApiPath: '/api/todos' },
  todosCreate: { method: 'post', expressPath: '/', openApiPath: '/api/todos' },
  todosGetById: {
    method: 'get',
    expressPath: '/:id',
    openApiPath: '/api/todos/{id}',
  },
  todosUpdate: {
    method: 'patch',
    expressPath: '/:id',
    openApiPath: '/api/todos/{id}',
  },
  todosDelete: {
    method: 'delete',
    expressPath: '/:id',
    openApiPath: '/api/todos/{id}',
  },
  todosHistorial: {
    method: 'get',
    expressPath: '/:id/historial',
    openApiPath: '/api/todos/{id}/historial',
  },
} as const;

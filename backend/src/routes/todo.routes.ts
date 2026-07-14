import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import * as todoController from '../controllers/todo.controller';
import { asyncHandler } from '../utils/asyncHandler';
import { apiRoutes } from './definitions';

const router = Router();

router.use(authMiddleware);

router.get(apiRoutes.todosList.expressPath, asyncHandler(todoController.list));
router.post(apiRoutes.todosCreate.expressPath, asyncHandler(todoController.create));
router.get(apiRoutes.todosHistorial.expressPath, asyncHandler(todoController.historial));
router.get(apiRoutes.todosGetById.expressPath, asyncHandler(todoController.getById));
router.patch(apiRoutes.todosUpdate.expressPath, asyncHandler(todoController.update));
router.delete(apiRoutes.todosDelete.expressPath, asyncHandler(todoController.remove));

export default router;

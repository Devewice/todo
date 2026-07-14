import { Router } from 'express';
import * as authController from '../controllers/auth.controller';
import { asyncHandler } from '../utils/asyncHandler';
import { apiRoutes } from './definitions';

const router = Router();

router.post(apiRoutes.register.expressPath, asyncHandler(authController.register));
router.post(apiRoutes.login.expressPath, asyncHandler(authController.login));

export default router;

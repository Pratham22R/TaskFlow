import { Router } from 'express';
import { TeamController } from '../controllers/team.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/users', TeamController.getAllUsers);
router.get('/users/:id', TeamController.getUserDetails);
router.post('/project-member', TeamController.addMemberToProject);

export default router;

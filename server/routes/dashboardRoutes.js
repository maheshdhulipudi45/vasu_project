import express from 'express';
import {
  getStudentDashboard,
  getAdminDashboard,
  getPrincipalDashboard
} from '../controllers/dashboardController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/student', protect, authorize('student'), getStudentDashboard);
router.get('/admin', protect, authorize('admin'), getAdminDashboard);
router.get('/principal', protect, authorize('principal'), getPrincipalDashboard);

export default router;

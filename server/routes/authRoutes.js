import express from 'express';
import {
  registerStudent,
  loginStudent,
  loginAdmin,
  loginPrincipal,
  getMe,
  createAdmin,
  getAdmins,
  deleteAdmin
} from '../controllers/authController.js';
import {
  registerStudentValidator,
  studentLoginValidator,
  staffLoginValidator,
  validateResult
} from '../validators/inputValidators.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.post('/student/register', registerStudentValidator, validateResult, registerStudent);
router.post('/student/login', studentLoginValidator, validateResult, loginStudent);
router.post('/admin/login', staffLoginValidator, validateResult, loginAdmin);
router.post('/principal/login', staffLoginValidator, validateResult, loginPrincipal);
router.get('/me', protect, getMe);

// Principal Admin Management
router.post('/admin/register', protect, authorize('principal'), createAdmin);
router.get('/admins', protect, authorize('principal'), getAdmins);
router.delete('/admin/:id', protect, authorize('principal'), deleteAdmin);

export default router;


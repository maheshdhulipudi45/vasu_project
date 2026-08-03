import express from 'express';
import {
  createComplaint,
  getComplaints,
  getComplaintById,
  updateComplaintStatus,
  supportComplaint,
  revealStudentIdentity,
  getPublicStats,
  getPublicFeed
} from '../controllers/complaintController.js';
import { protect, authorize } from '../middleware/auth.js';
import { createComplaintValidator, updateStatusValidator, validateResult } from '../validators/inputValidators.js';

const router = express.Router();

// Public Routes (Unprotected)
router.get('/public/stats', getPublicStats);
router.get('/public/feed', getPublicFeed);

// Student-only: File a complaint
router.post('/', protect, authorize('student'), createComplaintValidator, validateResult, createComplaint);

// All roles: Get complaints list (internally filtered by roles)
router.get('/', protect, getComplaints);

// All roles: Get details of a single complaint
router.get('/:id', protect, getComplaintById);

// Admin/Principal: Update status
router.put('/:id/status', protect, authorize('admin', 'principal'), updateStatusValidator, validateResult, updateComplaintStatus);

// Student-only: Support/Vote for a complaint
router.post('/:id/support', protect, authorize('student'), supportComplaint);

// Principal-only: Reveal student identity
router.get('/:id/reveal', protect, authorize('principal'), revealStudentIdentity);

export default router;

import express from 'express';
import {
  createAnnouncement,
  getAnnouncements,
  updateAnnouncement,
  deleteAnnouncement
} from '../controllers/announcementController.js';
import { protect, authorize } from '../middleware/auth.js';
import { announcementValidator, validateResult } from '../validators/inputValidators.js';

const router = express.Router();

router.post('/', protect, authorize('admin', 'principal'), announcementValidator, validateResult, createAnnouncement);
router.get('/', protect, getAnnouncements);
router.put('/:id', protect, authorize('admin', 'principal'), announcementValidator, validateResult, updateAnnouncement);
router.delete('/:id', protect, authorize('admin', 'principal'), deleteAnnouncement);

export default router;

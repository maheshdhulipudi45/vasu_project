import express from 'express';
import { addReply, getReplies } from '../controllers/replyController.js';
import { protect, authorize } from '../middleware/auth.js';
import { replyValidator, validateResult } from '../validators/inputValidators.js';

const router = express.Router();

router.post('/:complaintId', protect, authorize('admin', 'principal'), replyValidator, validateResult, addReply);
router.get('/:complaintId', protect, getReplies);

export default router;

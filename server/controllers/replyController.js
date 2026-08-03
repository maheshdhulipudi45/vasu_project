import ComplaintReply from '../models/ComplaintReply.js';
import Complaint from '../models/Complaint.js';
import Notification from '../models/Notification.js';

// @desc    Add a reply to a complaint
// @route   POST /api/replies/:complaintId
// @access  Private (Admin, Principal only)
export const addReply = async (req, res) => {
  try {
    const { complaintId } = req.params;
    const { reply } = req.body;
    const { id: senderId, role: senderModel, name: senderName } = req.user;

    const complaint = await Complaint.findById(complaintId);
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    const newReply = new ComplaintReply({
      complaintId,
      senderId,
      senderModel: senderModel === 'admin' ? 'Admin' : 'Principal',
      senderName,
      reply
    });

    await newReply.save();

    // Notify the student about the reply
    const studentNotification = new Notification({
      studentId: complaint.studentId,
      message: `An official reply has been posted on your complaint ${complaint.complaintId}.`
    });
    await studentNotification.save();

    res.status(201).json({
      success: true,
      message: 'Reply added successfully.',
      reply: newReply
    });
  } catch (error) {
    console.error('Add Reply Error:', error);
    res.status(500).json({ success: false, message: 'Server error adding reply' });
  }
};

// @desc    Get all replies for a complaint
// @route   GET /api/replies/:complaintId
// @access  Private (Student, Admin, Principal)
export const getReplies = async (req, res) => {
  try {
    const { complaintId } = req.params;

    // First check if the complaint exists
    const complaint = await Complaint.findById(complaintId);
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    // Students can only view replies to their own complaints OR complaints they support
    // (Actually, if they are browsing other complaints, they might want to see if it's already replied to. Let's allow viewing replies since there are no personal details in replies).
    const replies = await ComplaintReply.find({ complaintId }).sort({ createdAt: 1 });

    res.status(200).json({
      success: true,
      count: replies.length,
      replies
    });
  } catch (error) {
    console.error('Get Replies Error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching replies' });
  }
};

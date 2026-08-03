import Complaint from '../models/Complaint.js';
import Student from '../models/Student.js';
import ComplaintSupport from '../models/ComplaintSupport.js';
import Notification from '../models/Notification.js';
import { findSimilarComplaint } from '../services/similarityService.js';
import { 
  notifyAdminsNewComplaint,
  notifyStudentNewComplaint,
  notifyStudentStatusUpdate,
  notifyStudentComplaintResolved
} from '../services/mailService.js';

// Helper to generate unique Complaint ID: CGMS-YYYY-XXXX
const generateComplaintId = async () => {
  const currentYear = new Date().getFullYear();
  const prefix = `CGMS-${currentYear}-`;

  // Find the highest sequence number for the current year
  const lastComplaint = await Complaint.findOne({
    complaintId: new RegExp(`^${prefix}`)
  }).sort({ complaintId: -1 });

  let sequenceNum = 1;
  if (lastComplaint) {
    const parts = lastComplaint.complaintId.split('-');
    const lastSeq = parseInt(parts[2]);
    if (!isNaN(lastSeq)) {
      sequenceNum = lastSeq + 1;
    }
  }

  return `${prefix}${String(sequenceNum).padStart(4, '0')}`;
};

// @desc    Create a new complaint
// @route   POST /api/complaints
// @access  Private (Student only)
export const createComplaint = async (req, res) => {
  try {
    const { category, priority, title, description, skipDuplicateCheck } = req.body;
    const studentId = req.user.id;

    // 1. Run Duplicate Complaint Detection (unless skipped by student request)
    if (!skipDuplicateCheck) {
      const checkResult = await findSimilarComplaint(category, title, description);
      if (checkResult.similar) {
        return res.status(200).json({
          success: true,
          duplicateDetected: true,
          similarComplaint: checkResult.complaint
        });
      }
    }

    // 2. Generate unique Complaint ID
    const complaintId = await generateComplaintId();

    // 3. Save Complaint
    const newComplaint = new Complaint({
      complaintId,
      studentId,
      category,
      priority,
      title,
      description
    });

    await newComplaint.save();

    // 4. Send email notification to Admin (does not contain student details)
    await notifyAdminsNewComplaint(newComplaint);

    // Send email notification to Student
    await notifyStudentNewComplaint({
      name: req.user.name,
      email: req.user.email
    }, newComplaint);

    // 5. Create a self-notification for the student
    const studentNotification = new Notification({
      studentId,
      message: `Your complaint ${complaintId} has been successfully submitted.`
    });
    await studentNotification.save();

    res.status(201).json({
      success: true,
      message: 'Complaint submitted successfully.',
      complaint: newComplaint
    });
  } catch (error) {
    console.error('Create Complaint Error:', error);
    res.status(500).json({ success: false, message: 'Server error creating complaint' });
  }
};

// @desc    Get complaints list with search and filters (role based view)
// @route   GET /api/complaints
// @access  Private (Student, Admin, Principal)
export const getComplaints = async (req, res) => {
  try {
    const { role, id } = req.user;
    const { category, priority, status, search } = req.query;

    // Base query filter
    let queryFilter = {};

    // Apply filters if provided
    if (category) queryFilter.category = category;
    if (priority) queryFilter.priority = priority;
    if (status) queryFilter.status = status;

    // Search matches either Title or Description
    if (search) {
      queryFilter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Role-based restrictions
    let complaintsQuery;
    if (role === 'student') {
      // Students can view their own complaints, or search others' to support them
      const viewType = req.query.view || 'own';

      if (viewType === 'all') {
        // Retrieve open complaints (from other students too) so they can browse & support
        // Omit personal student detail for privacy
        complaintsQuery = Complaint.find(queryFilter).select('-studentId');
      } else {
        // Default: only return student's own complaints
        queryFilter.studentId = id;
        complaintsQuery = Complaint.find(queryFilter);
      }
    } else if (role === 'admin') {
      // Admins see all complaints but WITHOUT student details
      complaintsQuery = Complaint.find(queryFilter).select('-studentId');
    } else if (role === 'principal') {
      // Principal sees all complaints with student details
      complaintsQuery = Complaint.find(queryFilter).populate('studentId', 'name rollNumber email department');
    }

    const complaints = await complaintsQuery.sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: complaints.length,
      complaints
    });
  } catch (error) {
    console.error('Get Complaints Error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching complaints' });
  }
};

// @desc    Get single complaint details
// @route   GET /api/complaints/:id
// @access  Private
export const getComplaintById = async (req, res) => {
  try {
    const { role, id: userId } = req.user;
    const { id } = req.params;

    let complaint;

    if (role === 'student') {
      complaint = await Complaint.findById(id);
      if (!complaint) {
        return res.status(404).json({ success: false, message: 'Complaint not found' });
      }

      // If this is another student's complaint, hide the student identity
      if (complaint.studentId.toString() !== userId.toString()) {
        const leanComplaint = complaint.toObject();
        delete leanComplaint.studentId;
        return res.status(200).json({ success: true, complaint: leanComplaint });
      }
    } else if (role === 'admin') {
      // Exclude student profile
      complaint = await Complaint.findById(id).select('-studentId');
    } else if (role === 'principal') {
      // Populated details
      complaint = await Complaint.findById(id).populate('studentId', 'name rollNumber email department');
    }

    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    res.status(200).json({ success: true, complaint });
  } catch (error) {
    console.error('Get Complaint By ID Error:', error);
    res.status(500).json({ success: false, message: 'Server error retrieving complaint' });
  }
};

// @desc    Update complaint status
// @route   PUT /api/complaints/:id/status
// @access  Private (Admin, Principal only)
export const updateComplaintStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, remarks } = req.body;
    const { name, role } = req.user;

    const complaint = await Complaint.findById(id);
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    // Update status and push to timeline
    complaint.status = status;
    complaint.timeline.push({
      status,
      updatedBy: `${name} (${role})`,
      remarks: remarks || 'No remarks provided.'
    });

    await complaint.save();

    // Query student email and details
    const student = await Student.findById(complaint.studentId);
    if (student) {
      if (status === 'Resolved') {
        await notifyStudentComplaintResolved(student, complaint, remarks);
      } else {
        await notifyStudentStatusUpdate(student, complaint, status, remarks);
      }
    }

    // Notify Student
    const studentNotification = new Notification({
      studentId: complaint.studentId,
      message: `Your complaint ${complaint.complaintId} status has been updated to "${status}".`
    });
    await studentNotification.save();

    res.status(200).json({
      success: true,
      message: `Complaint status updated to ${status}.`,
      complaint
    });
  } catch (error) {
    console.error('Update Status Error:', error);
    res.status(500).json({ success: false, message: 'Server error updating status' });
  }
};

// @desc    Support (vote) for an existing complaint
// @route   POST /api/complaints/:id/support
// @access  Private (Student only)
export const supportComplaint = async (req, res) => {
  try {
    const { id } = req.params;
    const studentId = req.user.id;

    const complaint = await Complaint.findById(id);
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    if (complaint.studentId.toString() === studentId.toString()) {
      return res.status(400).json({ success: false, message: 'You cannot support your own complaint.' });
    }

    if (complaint.status === 'Closed' || complaint.status === 'Resolved') {
      return res.status(400).json({ success: false, message: 'Cannot support a resolved or closed complaint.' });
    }

    // Try creating a ComplaintSupport record
    try {
      const support = new ComplaintSupport({
        complaintId: id,
        studentId
      });
      await support.save();
    } catch (err) {
      if (err.code === 11000) { // Unique Index conflict
        return res.status(400).json({ success: false, message: 'You are already supporting this complaint.' });
      }
      throw err;
    }

    // Increment Support count
    complaint.supportCount += 1;
    await complaint.save();

    res.status(200).json({
      success: true,
      message: 'Support added successfully.',
      supportCount: complaint.supportCount
    });
  } catch (error) {
    console.error('Support Complaint Error:', error);
    res.status(500).json({ success: false, message: 'Server error supporting complaint' });
  }
};

// @desc    Reveal student identity (Principal only)
// @route   GET /api/complaints/:id/reveal
// @access  Private (Principal only)
export const revealStudentIdentity = async (req, res) => {
  try {
    const { id } = req.params;

    const complaint = await Complaint.findById(id).populate('studentId', 'name rollNumber email department');
    if (!complaint) {
      return res.status(404).json({ success: false, message: 'Complaint not found' });
    }

    res.status(200).json({
      success: true,
      student: complaint.studentId
    });
  } catch (error) {
    console.error('Reveal Student Identity Error:', error);
    res.status(500).json({ success: false, message: 'Server error revealing identity' });
  }
};

// @desc    Get public counts and statistics for landing page
// @route   GET /api/complaints/public/stats
// @access  Public
export const getPublicStats = async (req, res) => {
  try {
    const totalStudents = await Student.countDocuments();
    const totalComplaints = await Complaint.countDocuments();
    const pendingComplaints = await Complaint.countDocuments({ status: 'Submitted' });
    const resolvedComplaints = await Complaint.countDocuments({ status: 'Resolved' });
    
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayComplaints = await Complaint.countDocuments({ createdAt: { $gte: todayStart } });

    res.status(200).json({
      success: true,
      stats: {
        totalStudents,
        totalComplaints,
        pendingComplaints,
        resolvedComplaints,
        todayComplaints
      }
    });
  } catch (error) {
    console.error('Get Public Stats Error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching public statistics' });
  }
};

// @desc    Get recent complaints anonymously for landing page live feed
// @route   GET /api/complaints/public/feed
// @access  Public
export const getPublicFeed = async (req, res) => {
  try {
    const feed = await Complaint.find({})
      .sort({ createdAt: -1 })
      .limit(10)
      .select('complaintId category status priority createdAt');

    res.status(200).json({
      success: true,
      feed
    });
  } catch (error) {
    console.error('Get Public Feed Error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching public feed' });
  }
};

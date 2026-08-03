import mongoose from 'mongoose';
import Complaint from '../models/Complaint.js';
import Student from '../models/Student.js';
import Admin from '../models/Admin.js';
import Announcement from '../models/Announcement.js';
import Notification from '../models/Notification.js';

// Helper to get start of today
const getStartOfToday = () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
};

// Helper for past 6 months names
const getPastMonthsLabels = () => {
  const months = [];
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    months.push({
      name: monthNames[d.getMonth()],
      year: d.getFullYear(),
      monthIndex: d.getMonth()
    });
  }
  return months;
};

// @desc    Get Student Dashboard metrics
// @route   GET /api/dashboard/student
// @access  Private (Student only)
export const getStudentDashboard = async (req, res) => {
  try {
    const studentId = req.user.id;

    // Get count for each status
    const counts = await Complaint.aggregate([
      { $match: { studentId: new mongoose.Types.ObjectId(studentId) } },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    // Format counts
    const statusCounts = {
      Total: 0,
      Submitted: 0,
      'Under Review': 0,
      'In Progress': 0,
      Resolved: 0,
      Closed: 0
    };

    counts.forEach(c => {
      statusCounts[c._id] = c.count;
      statusCounts.Total += c.count;
    });

    // Fetch recent complaints (limit 5)
    const recentComplaints = await Complaint.find({ studentId })
      .sort({ createdAt: -1 })
      .limit(5);

    // Fetch recent announcements (limit 5)
    const recentAnnouncements = await Announcement.find({})
      .sort({ createdAt: -1 })
      .limit(5);

    // Fetch student's notifications (limit 10)
    const notifications = await Notification.find({ studentId })
      .sort({ createdAt: -1 })
      .limit(10);

    res.status(200).json({
      success: true,
      counts: statusCounts,
      recentComplaints,
      announcements: recentAnnouncements,
      notifications
    });
  } catch (error) {
    console.error('Student Dashboard Error:', error);
    res.status(500).json({ success: false, message: 'Server error loading student dashboard' });
  }
};

// @desc    Get Admin Dashboard metrics and charts data
// @route   GET /api/dashboard/admin
// @access  Private (Admin only)
export const getAdminDashboard = async (req, res) => {
  try {
    // 1. Core counters
    const totalComplaints = await Complaint.countDocuments();
    const pendingComplaints = await Complaint.countDocuments({ status: 'Submitted' });
    const highPriorityComplaints = await Complaint.countDocuments({
      priority: 'High',
      status: { $in: ['Submitted', 'Under Review', 'In Progress'] }
    });
    const todayComplaints = await Complaint.countDocuments({
      createdAt: { $gte: getStartOfToday() }
    });

    // 2. Chart data: Complaints by Category
    const categoryCounts = await Complaint.aggregate([
      { $group: { _id: '$category', value: { $sum: 1 } } }
    ]);
    const categories = [
      'Academic', 'Faculty', 'Library', 'Laboratory', 'Hostel',
      'Transport', 'Sports', 'Canteen', 'Infrastructure', 'Other'
    ];
    const categoryData = categories.map(cat => {
      const match = categoryCounts.find(c => c._id === cat);
      return { name: cat, count: match ? match.value : 0 };
    });

    // 3. Chart data: Complaints by Priority
    const priorityCounts = await Complaint.aggregate([
      { $group: { _id: '$priority', value: { $sum: 1 } } }
    ]);
    const priorities = ['Low', 'Medium', 'High'];
    const priorityData = priorities.map(pri => {
      const match = priorityCounts.find(p => p._id === pri);
      return { name: pri, count: match ? match.value : 0 };
    });

    // 4. Chart data: Monthly Complaints (Past 6 Months)
    const pastMonths = getPastMonthsLabels();
    const monthlyData = [];

    for (const m of pastMonths) {
      const startOfMonth = new Date(m.year, m.monthIndex, 1);
      const endOfMonth = new Date(m.year, m.monthIndex + 1, 0, 23, 59, 59, 999);

      const count = await Complaint.countDocuments({
        createdAt: { $gte: startOfMonth, $lte: endOfMonth }
      });

      monthlyData.push({
        name: m.name,
        count
      });
    }

    res.status(200).json({
      success: true,
      counts: {
        total: totalComplaints,
        pending: pendingComplaints,
        highPriority: highPriorityComplaints,
        today: todayComplaints
      },
      charts: {
        categoryData,
        priorityData,
        monthlyData
      }
    });
  } catch (error) {
    console.error('Admin Dashboard Error:', error);
    res.status(500).json({ success: false, message: 'Server error loading admin dashboard' });
  }
};

// @desc    Get Principal Dashboard analytics and details
// @route   GET /api/dashboard/principal
// @access  Private (Principal only)
export const getPrincipalDashboard = async (req, res) => {
  try {
    // 1. Core counters
    const totalStudents = await Student.countDocuments();
    const totalAdmins = await Admin.countDocuments();
    const totalComplaints = await Complaint.countDocuments();
    const escalatedComplaints = await Complaint.countDocuments({
      escalated: true,
      status: { $in: ['Submitted', 'Under Review', 'In Progress'] }
    });

    // 2. Category Analysis (Breakdown of all complaints)
    const categoryCounts = await Complaint.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);

    // 3. Resolution Rate & Average Resolution Time
    const resolvedComplaints = await Complaint.find({
      status: { $in: ['Resolved', 'Closed'] }
    });

    const totalResolved = resolvedComplaints.length;
    const resolutionRate = totalComplaints > 0 
      ? Math.round((totalResolved / totalComplaints) * 100) 
      : 0;

    let averageResolutionTimeHours = 0; // Default 0
    if (totalResolved > 0) {
      let totalDiffMs = 0;
      resolvedComplaints.forEach(comp => {
        // Find the first occurrence of "Resolved" status in timeline
        const resolveTimeline = comp.timeline.find(t => t.status === 'Resolved');
        const resolvedAt = resolveTimeline ? resolveTimeline.updatedAt : comp.updatedAt;
        const diffMs = new Date(resolvedAt) - new Date(comp.createdAt);
        totalDiffMs += diffMs;
      });

      const averageDiffMs = totalDiffMs / totalResolved;
      averageResolutionTimeHours = Math.round((averageDiffMs / (1000 * 60 * 60)) * 10) / 10; // 1 decimal place
    }

    // 4. Monthly Complaints & Monthly Resolutions (Past 6 Months)
    const pastMonths = getPastMonthsLabels();
    const performanceData = [];

    for (const m of pastMonths) {
      const startOfMonth = new Date(m.year, m.monthIndex, 1);
      const endOfMonth = new Date(m.year, m.monthIndex + 1, 0, 23, 59, 59, 999);

      const submitted = await Complaint.countDocuments({
        createdAt: { $gte: startOfMonth, $lte: endOfMonth }
      });

      // Find complaints resolved within this month
      // (Using updatedBy/timeline or simply updatedAt as a proxy for date resolved)
      const resolved = await Complaint.countDocuments({
        status: { $in: ['Resolved', 'Closed'] },
        updatedAt: { $gte: startOfMonth, $lte: endOfMonth }
      });

      performanceData.push({
        name: m.name,
        submitted,
        resolved
      });
    }

    res.status(200).json({
      success: true,
      counts: {
        totalStudents,
        totalAdmins,
        totalComplaints,
        escalatedComplaints
      },
      analytics: {
        resolutionRate,
        averageResolutionTimeHours,
        categoryCounts,
        performanceData
      }
    });
  } catch (error) {
    console.error('Principal Dashboard Error:', error);
    res.status(500).json({ success: false, message: 'Server error loading principal dashboard' });
  }
};

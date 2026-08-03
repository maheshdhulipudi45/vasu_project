import Announcement from '../models/Announcement.js';
import Student from '../models/Student.js';
import Notification from '../models/Notification.js';

// @desc    Create a new announcement
// @route   POST /api/announcements
// @access  Private (Admin, Principal only)
export const createAnnouncement = async (req, res) => {
  try {
    const { title, description } = req.body;
    const { id: creatorId, role: creatorModel, name: creatorName } = req.user;

    const announcement = new Announcement({
      title,
      description,
      creatorId,
      creatorModel: creatorModel === 'admin' ? 'Admin' : 'Principal',
      creatorName
    });

    await announcement.save();

    // Notify all registered students
    const students = await Student.find({}).select('_id');
    const notifications = students.map(student => ({
      studentId: student._id,
      message: `New Announcement: "${title}" has been published by ${creatorName}.`
    }));

    if (notifications.length > 0) {
      await Notification.insertMany(notifications);
    }

    res.status(201).json({
      success: true,
      message: 'Announcement published successfully.',
      announcement
    });
  } catch (error) {
    console.error('Create Announcement Error:', error);
    res.status(500).json({ success: false, message: 'Server error publishing announcement' });
  }
};

// @desc    Get all announcements
// @route   GET /api/announcements
// @access  Private (Student, Admin, Principal)
export const getAnnouncements = async (req, res) => {
  try {
    const announcements = await Announcement.find({}).sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: announcements.length,
      announcements
    });
  } catch (error) {
    console.error('Get Announcements Error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching announcements' });
  }
};

// @desc    Update an announcement
// @route   PUT /api/announcements/:id
// @access  Private (Admin, Principal only)
export const updateAnnouncement = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description } = req.body;

    const announcement = await Announcement.findById(id);
    if (!announcement) {
      return res.status(404).json({ success: false, message: 'Announcement not found' });
    }

    announcement.title = title || announcement.title;
    announcement.description = description || announcement.description;

    await announcement.save();

    res.status(200).json({
      success: true,
      message: 'Announcement updated successfully.',
      announcement
    });
  } catch (error) {
    console.error('Update Announcement Error:', error);
    res.status(500).json({ success: false, message: 'Server error updating announcement' });
  }
};

// @desc    Delete an announcement
// @route   DELETE /api/announcements/:id
// @access  Private (Admin, Principal only)
export const deleteAnnouncement = async (req, res) => {
  try {
    const { id } = req.params;

    const announcement = await Announcement.findByIdAndDelete(id);
    if (!announcement) {
      return res.status(404).json({ success: false, message: 'Announcement not found' });
    }

    res.status(200).json({
      success: true,
      message: 'Announcement deleted successfully.'
    });
  } catch (error) {
    console.error('Delete Announcement Error:', error);
    res.status(500).json({ success: false, message: 'Server error deleting announcement' });
  }
};

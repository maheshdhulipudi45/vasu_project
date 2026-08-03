import jwt from 'jsonwebtoken';
import CollegeStudent from '../models/CollegeStudent.js';
import Student from '../models/Student.js';
import Admin from '../models/Admin.js';
import Principal from '../models/Principal.js';
import { notifyStudentRegistration } from '../services/mailService.js';

// Helper to sign JWT
const generateToken = (user, role) => {
  return jwt.sign(
    {
      id: user._id,
      role: role,
      name: user.name,
      email: user.email || '',
      rollNumber: user.rollNumber || ''
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE || process.env.JWT_EXPIRES_IN || '7d' }
  );
};

// @desc    Register a new student
// @route   POST /api/auth/student/register
// @access  Public
export const registerStudent = async (req, res) => {
  try {
    const { rollNumber, name, email, department, password } = req.body;

    // 1. Verify roll number from CollegeStudents (master registry)
    const verifiedStudent = await CollegeStudent.findOne({
      rollNumber: rollNumber.toUpperCase().trim()
    });

    if (!verifiedStudent) {
      return res.status(400).json({
        success: false,
        message: 'You are not a valid college student.'
      });
    }

    // 2. Check if student already registered in the system
    const existingStudent = await Student.findOne({
      rollNumber: rollNumber.toUpperCase().trim()
    });

    if (existingStudent) {
      return res.status(400).json({
        success: false,
        message: 'A student with this roll number is already registered.'
      });
    }

    const existingEmail = await Student.findOne({ email: email.toLowerCase().trim() });
    if (existingEmail) {
      return res.status(400).json({
        success: false,
        message: 'A student with this email is already registered.'
      });
    }

    // 3. Register Student
    const newStudent = new Student({
      rollNumber: rollNumber.toUpperCase().trim(),
      name: name.trim(),
      email: email.toLowerCase().trim(),
      department: department.trim(),
      password
    });

    await newStudent.save();

    // Send email notification to Student
    await notifyStudentRegistration(newStudent);

    res.status(201).json({
      success: true,
      message: 'Registration successful! You can now log in.'
    });
  } catch (error) {
    console.error('Student Registration Error:', error);
    res.status(500).json({ success: false, message: 'Server error during registration' });
  }
};

// @desc    Student login
// @route   POST /api/auth/student/login
// @access  Public
export const loginStudent = async (req, res) => {
  try {
    const { rollNumber, password } = req.body;

    const student = await Student.findOne({ rollNumber: rollNumber.toUpperCase().trim() });
    if (!student) {
      return res.status(401).json({ success: false, message: 'Invalid Roll Number or Password' });
    }

    const isMatch = await student.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid Roll Number or Password' });
    }

    const token = generateToken(student, 'student');

    res.status(200).json({
      success: true,
      token,
      user: {
        id: student._id,
        name: student.name,
        rollNumber: student.rollNumber,
        email: student.email,
        department: student.department,
        role: 'student'
      }
    });
  } catch (error) {
    console.error('Student Login Error:', error);
    res.status(500).json({ success: false, message: 'Server error during login' });
  }
};

// @desc    Admin login
// @route   POST /api/auth/admin/login
// @access  Public
export const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    const admin = await Admin.findOne({ email: email.toLowerCase().trim() });
    if (!admin) {
      return res.status(401).json({ success: false, message: 'Invalid Email or Password' });
    }

    const isMatch = await admin.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid Email or Password' });
    }

    const token = generateToken(admin, 'admin');

    res.status(200).json({
      success: true,
      token,
      user: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: 'admin'
      }
    });
  } catch (error) {
    console.error('Admin Login Error:', error);
    res.status(500).json({ success: false, message: 'Server error during login' });
  }
};

// @desc    Principal login
// @route   POST /api/auth/principal/login
// @access  Public
export const loginPrincipal = async (req, res) => {
  try {
    const { email, password } = req.body;

    const principal = await Principal.findOne({ email: email.toLowerCase().trim() });
    if (!principal) {
      return res.status(401).json({ success: false, message: 'Invalid Email or Password' });
    }

    const isMatch = await principal.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid Email or Password' });
    }

    const token = generateToken(principal, 'principal');

    res.status(200).json({
      success: true,
      token,
      user: {
        id: principal._id,
        name: principal.name,
        email: principal.email,
        role: 'principal'
      }
    });
  } catch (error) {
    console.error('Principal Login Error:', error);
    res.status(500).json({ success: false, message: 'Server error during login' });
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
export const getMe = async (req, res) => {
  try {
    const { id, role } = req.user;

    let userDetails = null;

    if (role === 'student') {
      userDetails = await Student.findById(id).select('-password');
    } else if (role === 'admin') {
      userDetails = await Admin.findById(id).select('-password');
    } else if (role === 'principal') {
      userDetails = await Principal.findById(id).select('-password');
    }

    if (!userDetails) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.status(200).json({
      success: true,
      user: {
        ...userDetails.toObject(),
        role
      }
    });
  } catch (error) {
    console.error('Get Me Error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching user details' });
  }
};

// @desc    Register a new Admin (Principal only)
// @route   POST /api/auth/admin/register
// @access  Private (Principal only)
export const createAdmin = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const existingAdmin = await Admin.findOne({ email: email.toLowerCase().trim() });
    if (existingAdmin) {
      return res.status(400).json({ success: false, message: 'An Admin with this email is already registered.' });
    }

    const newAdmin = new Admin({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password
    });

    await newAdmin.save();

    res.status(201).json({
      success: true,
      message: 'Admin account created successfully.',
      admin: {
        id: newAdmin._id,
        name: newAdmin.name,
        email: newAdmin.email,
        role: 'admin'
      }
    });
  } catch (error) {
    console.error('Create Admin Error:', error);
    res.status(500).json({ success: false, message: 'Server error creating admin account' });
  }
};

// @desc    Get all Admins (Principal only)
// @route   GET /api/auth/admins
// @access  Private (Principal only)
export const getAdmins = async (req, res) => {
  try {
    const admins = await Admin.find({}).select('-password');
    res.status(200).json({
      success: true,
      admins
    });
  } catch (error) {
    console.error('Get Admins Error:', error);
    res.status(500).json({ success: false, message: 'Server error retrieving admin accounts' });
  }
};

// @desc    Delete an Admin (Principal only)
// @route   DELETE /api/auth/admin/:id
// @access  Private (Principal only)
export const deleteAdmin = async (req, res) => {
  try {
    const { id } = req.params;

    const admin = await Admin.findByIdAndDelete(id);
    if (!admin) {
      return res.status(404).json({ success: false, message: 'Admin not found' });
    }

    res.status(200).json({
      success: true,
      message: 'Admin account deleted successfully.'
    });
  } catch (error) {
    console.error('Delete Admin Error:', error);
    res.status(500).json({ success: false, message: 'Server error deleting admin account' });
  }
};


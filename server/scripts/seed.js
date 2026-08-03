import mongoose from 'mongoose';
import dotenv from 'dotenv';
import CollegeStudent from '../models/CollegeStudent.js';
import Admin from '../models/Admin.js';
import Principal from '../models/Principal.js';
import Student from '../models/Student.js';
import Complaint from '../models/Complaint.js';
import ComplaintReply from '../models/ComplaintReply.js';
import ComplaintSupport from '../models/ComplaintSupport.js';
import Notification from '../models/Notification.js';
import Announcement from '../models/Announcement.js';

dotenv.config({ path: '../.env' }); // Load from root directory

const validStudents = [
  { rollNumber: '22A91A0501', name: 'Mahesh Kumar', department: 'Computer Science', year: 4 },
  { rollNumber: '22A91A0502', name: 'Anjali Devi', department: 'Computer Science', year: 4 },
  { rollNumber: '22A91A0503', name: 'Suresh Babu', department: 'Computer Science', year: 4 },
  { rollNumber: '22A91A0504', name: 'Ramya Sree', department: 'Computer Science', year: 4 },
  { rollNumber: '22A91A0505', name: 'Dinesh Raju', department: 'Computer Science', year: 4 },
];

const seedDB = async () => {
  try {
    const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/college-grievance';
    console.log(`Connecting to database at ${uri}...`);
    await mongoose.connect(uri);
    console.log('Database connected successfully.');

    // 1. Seed CollegeStudent master list
    await CollegeStudent.deleteMany({});
    console.log('Cleared CollegeStudents collection.');
    const seededCollStudents = await CollegeStudent.insertMany(validStudents);
    console.log(`Seeded ${seededCollStudents.length} CollegeStudents in BVC master registry.`);

    // 2. Seed Default Admin
    await Admin.deleteMany({});
    console.log('Cleared Admins collection.');
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@bvc.in';
    const defaultAdmin = new Admin({
      name: 'BVC Maintenance Cell',
      email: adminEmail,
      password: 'Mahesh@45' // Password as requested
    });
    await defaultAdmin.save();
    console.log(`Seeded default Admin: ${adminEmail} / Mahesh@45`);

    // 3. Seed Default Principal
    await Principal.deleteMany({});
    console.log('Cleared Principal collection.');
    const principalEmail = process.env.PRINCIPAL_EMAIL || 'principal@bvc.in';
    const defaultPrincipal = new Principal({
      name: 'Dr. Mahesh Dhulipudi',
      email: principalEmail,
      password: 'Mahesh@45' // Password as requested
    });
    await defaultPrincipal.save();
    console.log(`Seeded default Principal: ${principalEmail} / Mahesh@45`);

    // 4. Clear transactional tables
    await Student.deleteMany({});
    await Complaint.deleteMany({});
    await ComplaintReply.deleteMany({});
    await ComplaintSupport.deleteMany({});
    await Notification.deleteMany({});
    await Announcement.deleteMany({});
    console.log('Cleared other transactional collections for reset.');

    console.log('Database seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
};

seedDB();

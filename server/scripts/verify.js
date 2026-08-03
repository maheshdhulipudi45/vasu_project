import mongoose from 'mongoose';
import dotenv from 'dotenv';
import CollegeStudent from '../models/CollegeStudent.js';
import Admin from '../models/Admin.js';
import Principal from '../models/Principal.js';
import Complaint from '../models/Complaint.js';
import { findSimilarComplaint } from '../services/similarityService.js';

dotenv.config({ path: '../.env' });

const verifySystem = async () => {
  try {
    const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/college-grievance';
    console.log(`Connecting to MONGODB at ${uri}...`);
    await mongoose.connect(uri);
    console.log('Database connected successfully.');

    // 1. Verify seed data
    console.log('\n--- 1. Checking Database Seed Data ---');
    const masterStudents = await CollegeStudent.find({});
    console.log(`Verified Students in College registry: ${masterStudents.length}`);
    masterStudents.forEach(s => console.log(`  - Roll: ${s.rollNumber} | Name: ${s.name} | Dept: ${s.department}`));

    const admin = await Admin.findOne({ email: 'admin@bvc.in' });
    console.log(`Verified Admin account: ${admin ? 'PRESENT' : 'MISSING'} (${admin?.email})`);

    const principal = await Principal.findOne({ email: 'principal@bvc.in' });
    console.log(`Verified Principal account: ${principal ? 'PRESENT' : 'MISSING'} (${principal?.email})`);

    // 2. Test Duplicate Detection Algorithm
    console.log('\n--- 2. Testing Jaccard Similarity / Duplicate Detection ---');
    
    // Create a temporary mock complaint
    const mockStudentId = new mongoose.Types.ObjectId();
    const activeComplaint = new Complaint({
      complaintId: 'CGMS-2026-TEST',
      studentId: mockStudentId,
      category: 'Laboratory',
      priority: 'High',
      title: 'Broken computers in Laboratory 4',
      description: 'Multiple computer terminals in Laboratory 4 are non-functional since last Wednesday, delaying the MCA laboratory coursework.'
    });
    
    await activeComplaint.save();
    console.log('Saved baseline test complaint: "Broken computers in Laboratory 4"');

    // Scenario A: Highly similar complaint draft
    const draftTitleA = 'Broken computer terminals in Laboratory 4';
    const draftDescA = 'Multiple computer terminals in Laboratory 4 are non-functional, delaying the MCA coursework.';
    
    const checkA = await findSimilarComplaint('Laboratory', draftTitleA, draftDescA, 0.35);
    console.log(`Result: Similar detected? ${checkA.similar}`);
    console.log(`Similarity Score: ${checkA.score?.toFixed(4)}`);
    console.log(`Matched Complaint ID: ${checkA.complaint?.complaintId}`);

    // Scenario B: Completely different complaint draft
    console.log('\nChecking Scenario B: Distinct complaint...');
    const draftTitleB = 'Hostel Wi-Fi slow connection';
    const draftDescB = 'Internet connectivity in Hostel Block B is extremely slow during late evenings, making study difficult.';
    
    const checkB = await findSimilarComplaint('Laboratory', draftTitleB, draftDescB, 0.35);
    console.log(`Result: Similar detected? ${checkB.similar}`);

    // Clean up test complaint
    await Complaint.deleteOne({ complaintId: 'CGMS-2026-TEST' });
    console.log('\nCleaned up mock baseline complaint.');

    console.log('\nProgrammatic verification checks completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Verification failed:', error);
    process.exit(1);
  }
};

verifySystem();

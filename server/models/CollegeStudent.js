import mongoose from 'mongoose';

const collegeStudentSchema = new mongoose.Schema({
  rollNumber: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true,
    index: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  department: {
    type: String,
    required: true,
    trim: true
  },
  year: {
    type: Number,
    required: true
  }
}, {
  timestamps: true
});

const CollegeStudent = mongoose.model('CollegeStudent', collegeStudentSchema);
export default CollegeStudent;

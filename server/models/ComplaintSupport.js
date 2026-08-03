import mongoose from 'mongoose';

const complaintSupportSchema = new mongoose.Schema({
  complaintId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Complaint',
    required: true
  },
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true
  }
}, {
  timestamps: true
});

// Ensure a student can only support a complaint once
complaintSupportSchema.index({ complaintId: 1, studentId: 1 }, { unique: true });

const ComplaintSupport = mongoose.model('ComplaintSupport', complaintSupportSchema);
export default ComplaintSupport;

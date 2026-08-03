import mongoose from 'mongoose';

const timelineSchema = new mongoose.Schema({
  status: {
    type: String,
    required: true
  },
  updatedBy: {
    type: String,
    required: true
  },
  remarks: {
    type: String,
    default: ''
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, { _id: false });

const complaintSchema = new mongoose.Schema({
  complaintId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true
  },
  category: {
    type: String,
    required: true,
    enum: [
      'Academic',
      'Faculty',
      'Library',
      'Laboratory',
      'Hostel',
      'Transport',
      'Sports',
      'Canteen',
      'Infrastructure',
      'Other'
    ]
  },
  priority: {
    type: String,
    required: true,
    enum: ['Low', 'Medium', 'High']
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  status: {
    type: String,
    required: true,
    enum: ['Submitted', 'Under Review', 'In Progress', 'Resolved', 'Closed'],
    default: 'Submitted'
  },
  supportCount: {
    type: Number,
    default: 0
  },
  escalated: {
    type: Boolean,
    default: false
  },
  escalatedAt: {
    type: Date
  },
  timeline: [timelineSchema]
}, {
  timestamps: true
});

// Auto initialize the timeline array with the initial "Submitted" event on save
complaintSchema.pre('save', function(next) {
  if (this.isNew && this.timeline.length === 0) {
    this.timeline.push({
      status: 'Submitted',
      updatedBy: 'Student',
      remarks: 'Complaint filed successfully.',
      updatedAt: this.createdAt || new Date()
    });
  }
  next();
});

const Complaint = mongoose.model('Complaint', complaintSchema);
export default Complaint;

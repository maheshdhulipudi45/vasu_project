import mongoose from 'mongoose';

const complaintReplySchema = new mongoose.Schema({
  complaintId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Complaint',
    required: true,
    index: true
  },
  senderId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    refPath: 'senderModel'
  },
  senderModel: {
    type: String,
    required: true,
    enum: ['Admin', 'Principal']
  },
  senderName: {
    type: String,
    required: true
  },
  reply: {
    type: String,
    required: true,
    trim: true
  }
}, {
  timestamps: true
});

const ComplaintReply = mongoose.model('ComplaintReply', complaintReplySchema);
export default ComplaintReply;

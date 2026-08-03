import cron from 'node-cron';
import Complaint from '../models/Complaint.js';
import Notification from '../models/Notification.js';
import Student from '../models/Student.js';
import {
  notifyStudentComplaintEscalated,
  notifyPrincipalComplaintEscalated
} from '../services/mailService.js';

/**
 * Initializes the escalation cron job.
 * Runs once every hour to look for unresolved complaints that exceed the escalation threshold.
 */
export const initEscalationCron = () => {
  // Cron expression: runs every hour ('0 * * * *')
  cron.schedule('0 * * * *', async () => {
    console.log('[CRON] Running automatic complaint escalation checks...');
    await runEscalation();
  });
  console.log('Escalation Cron Job scheduled to run hourly.');
};

/**
 * Main escalation logic
 */
export const runEscalation = async () => {
  try {
    const escalationDays = parseInt(process.env.ESCALATION_DAYS) || 7;
    const thresholdDate = new Date();
    thresholdDate.setDate(thresholdDate.getDate() - escalationDays);

    // Find complaints that:
    // 1. Are NOT Resolved or Closed
    // 2. Are NOT already escalated
    // 3. Were created before the threshold date
    const complaintsToEscalate = await Complaint.find({
      status: { $nin: ['Resolved', 'Closed'] },
      escalated: false,
      createdAt: { $lte: thresholdDate }
    });

    if (complaintsToEscalate.length === 0) {
      console.log('[CRON] No complaints require escalation at this time.');
      return;
    }

    console.log(`[CRON] Found ${complaintsToEscalate.length} complaints to escalate. Processing...`);

    for (const complaint of complaintsToEscalate) {
      complaint.escalated = true;
      complaint.escalatedAt = new Date();
      complaint.timeline.push({
        status: complaint.status,
        updatedBy: 'System (Cron)',
        remarks: `Complaint automatically escalated to Principal (unresolved for ${escalationDays} days).`
      });

      await complaint.save();

      // Query student detail to send email notification
      const student = await Student.findById(complaint.studentId);
      if (student) {
        await notifyStudentComplaintEscalated(student, complaint);
      }

      // Email Principal warning details
      await notifyPrincipalComplaintEscalated(complaint);

      // Notify the student inside the system
      const studentNotification = new Notification({
        studentId: complaint.studentId,
        message: `Your complaint ${complaint.complaintId} has been escalated to the Principal for urgent review.`
      });
      await studentNotification.save();

      console.log(`[CRON] Escalated complaint: ${complaint.complaintId}`);
    }

    console.log('[CRON] Escalation processing completed.');
  } catch (error) {
    console.error('[CRON] Error during complaint escalation:', error);
  }
};

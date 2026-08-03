import nodemailer from 'nodemailer';
import Admin from '../models/Admin.js';
import Principal from '../models/Principal.js';

let transporter;

const getTransporter = async () => {
  if (transporter) return transporter;

  const isConfigured = 
    process.env.EMAIL_HOST && 
    process.env.EMAIL_USER && 
    process.env.EMAIL_PASS;

  if (isConfigured) {
    transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: parseInt(process.env.EMAIL_PORT) || 587,
      secure: process.env.EMAIL_PORT === '465',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });
    console.log('Nodemailer SMTP Transporter configured.');
  } else {
    transporter = {
      sendMail: async (mailOptions) => {
        console.log('\n--- [MOCK EMAIL SENT] ---');
        console.log(`To: ${mailOptions.to}`);
        console.log(`Subject: ${mailOptions.subject}`);
        console.log('Body:');
        console.log(mailOptions.text || mailOptions.html);
        console.log('-------------------------\n');
        return { messageId: 'mock-id-' + Date.now() };
      }
    };
    console.log('Nodemailer Mock Transporter configured (SMTP credentials missing).');
  }

  return transporter;
};

// 1. Notify Student Registration Successful
export const notifyStudentRegistration = async (student) => {
  try {
    const mailOptions = {
      from: '"College Grievance System" <no-reply@college.edu>',
      to: student.email,
      subject: 'Welcome to CGMS - Registration Successful',
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; line-height: 1.6; color: #333;">
          <h2 style="color: #1d4ed8;">Welcome to College Grievance & Facility Portal</h2>
          <p>Hello <strong>${student.name}</strong>,</p>
          <p>Your student profile has been registered and verified successfully. Below are your account details:</p>
          <div style="background-color: #f3f4f6; padding: 15px; border-radius: 8px; margin: 15px 0;">
            <p style="margin: 4px 0;"><strong>Name:</strong> ${student.name}</p>
            <p style="margin: 4px 0;"><strong>Roll Number:</strong> ${student.rollNumber}</p>
            <p style="margin: 4px 0;"><strong>Department:</strong> ${student.department}</p>
          </div>
          <p>You can now log in using your Roll Number and Password to submit grievances and support peer requests.</p>
          <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;" />
          <p style="font-size: 0.8em; color: #888;">This is an automated system notification. Please do not reply directly.</p>
        </div>
      `
    };
    const clientTransporter = await getTransporter();
    await clientTransporter.sendMail(mailOptions);
  } catch (error) {
    console.error('Failed to send student registration email:', error);
  }
};

// 2. Notify Student Complaint Submitted
export const notifyStudentNewComplaint = async (student, complaint) => {
  try {
    const mailOptions = {
      from: '"College Grievance System" <no-reply@college.edu>',
      to: student.email,
      subject: `Complaint Submitted: ${complaint.complaintId}`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; line-height: 1.6; color: #333;">
          <h2 style="color: #1d4ed8;">Grievance Filed Successfully</h2>
          <p>Hello <strong>${student.name}</strong>,</p>
          <p>Your grievance has been registered. You can monitor the progress on your student portal dashboard.</p>
          <div style="background-color: #f3f4f6; padding: 15px; border-radius: 8px; margin: 15px 0;">
            <p style="margin: 4px 0;"><strong>Complaint ID:</strong> ${complaint.complaintId}</p>
            <p style="margin: 4px 0;"><strong>Category:</strong> ${complaint.category}</p>
            <p style="margin: 4px 0;"><strong>Title:</strong> ${complaint.title}</p>
            <p style="margin: 4px 0;"><strong>Priority:</strong> ${complaint.priority}</p>
          </div>
          <p>Our administrative staff will review the request and post updates shortly.</p>
          <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;" />
          <p style="font-size: 0.8em; color: #888;">This is an automated notification.</p>
        </div>
      `
    };
    const clientTransporter = await getTransporter();
    await clientTransporter.sendMail(mailOptions);
  } catch (error) {
    console.error('Failed to send student complaint confirmation email:', error);
  }
};

// 3. Notify Admins New Complaint (Student remains Anonymous)
export const notifyAdminsNewComplaint = async (complaint) => {
  try {
    const admins = await Admin.find({});
    if (admins.length === 0) return;

    const adminEmails = admins.map(a => a.email).join(', ');
    const mailOptions = {
      from: '"College Grievance System" <no-reply@college.edu>',
      to: adminEmails,
      subject: `New Grievance Lodge: ${complaint.complaintId}`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; line-height: 1.6; color: #333;">
          <h2 style="color: #1e40af;">New Complaint Lodged</h2>
          <p>A new grievance has been lodged in the system. Student identity is hidden per system security policy.</p>
          <table style="border-collapse: collapse; width: 100%; margin-top: 15px;">
            <tr style="background-color: #f3f4f6;">
              <th style="border: 1px solid #ddd; padding: 8px; text-align: left;">Field</th>
              <th style="border: 1px solid #ddd; padding: 8px; text-align: left;">Value</th>
            </tr>
            <tr>
              <td style="border: 1px solid #ddd; padding: 8px; font-weight: bold;">Complaint ID</td>
              <td style="border: 1px solid #ddd; padding: 8px; color: #1d4ed8; font-weight: bold;">${complaint.complaintId}</td>
            </tr>
            <tr>
              <td style="border: 1px solid #ddd; padding: 8px; font-weight: bold;">Category</td>
              <td style="border: 1px solid #ddd; padding: 8px;">${complaint.category}</td>
            </tr>
            <tr>
              <td style="border: 1px solid #ddd; padding: 8px; font-weight: bold;">Priority</td>
              <td style="border: 1px solid #ddd; padding: 8px;">${complaint.priority}</td>
            </tr>
            <tr>
              <td style="border: 1px solid #ddd; padding: 8px; font-weight: bold;">Title</td>
              <td style="border: 1px solid #ddd; padding: 8px;">${complaint.title}</td>
            </tr>
          </table>
          <p style="margin-top: 20px;">Log in to the Admin Dashboard to review and action this complaint.</p>
          <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;" />
          <p style="font-size: 0.8em; color: #888;">This is an automated message. Student identity is anonymous.</p>
        </div>
      `
    };
    const clientTransporter = await getTransporter();
    await clientTransporter.sendMail(mailOptions);
  } catch (error) {
    console.error('Failed to send admin email notification:', error);
  }
};

// 4. Notify Student Status Updated
export const notifyStudentStatusUpdate = async (student, complaint, status, remarks) => {
  try {
    const mailOptions = {
      from: '"College Grievance System" <no-reply@college.edu>',
      to: student.email,
      subject: `Complaint ${complaint.complaintId} status Updated: ${status}`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; line-height: 1.6; color: #333;">
          <h2 style="color: #1d4ed8;">Complaint Status Update</h2>
          <p>Hello <strong>${student.name}</strong>,</p>
          <p>The status of your complaint <strong>${complaint.complaintId}</strong> has been updated.</p>
          <div style="background-color: #f3f4f6; padding: 15px; border-radius: 8px; margin: 15px 0;">
            <p style="margin: 4px 0;"><strong>Complaint:</strong> ${complaint.title}</p>
            <p style="margin: 4px 0;"><strong>New Status:</strong> <span style="color: #2563eb; font-weight: bold;">${status}</span></p>
            <p style="margin: 4px 0;"><strong>Remarks:</strong> <em>"${remarks || 'No remarks provided.'}"</em></p>
          </div>
          <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;" />
          <p style="font-size: 0.8em; color: #888;">Automated system notice.</p>
        </div>
      `
    };
    const clientTransporter = await getTransporter();
    await clientTransporter.sendMail(mailOptions);
  } catch (error) {
    console.error('Failed to send status update email:', error);
  }
};

// 5. Notify Student Complaint Resolved
export const notifyStudentComplaintResolved = async (student, complaint, remarks) => {
  try {
    const mailOptions = {
      from: '"College Grievance System" <no-reply@college.edu>',
      to: student.email,
      subject: `Complaint RESOLVED: ${complaint.complaintId}`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; line-height: 1.6; color: #333;">
          <h2 style="color: #16a34a;">Complaint Resolved successfully</h2>
          <p>Hello <strong>${student.name}</strong>,</p>
          <p>We are pleased to inform you that your grievance <strong>${complaint.complaintId}</strong> has been marked as <strong>Resolved</strong>.</p>
          <div style="background-color: #f0fdf4; padding: 15px; border: 1px solid #bbf7d0; border-radius: 8px; margin: 15px 0;">
            <p style="margin: 4px 0;"><strong>Grievance:</strong> ${complaint.title}</p>
            <p style="margin: 4px 0;"><strong>Remarks/Action Taken:</strong> <em>"${remarks || 'Issue resolved.'}"</em></p>
          </div>
          <p>If you are satisfied with this action, you can close the grievance. Otherwise, please contact the cell.</p>
          <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;" />
          <p style="font-size: 0.8em; color: #888;">Automated notification system.</p>
        </div>
      `
    };
    const clientTransporter = await getTransporter();
    await clientTransporter.sendMail(mailOptions);
  } catch (error) {
    console.error('Failed to send complaint resolution email:', error);
  }
};

// 6. Notify Student Complaint Escalated
export const notifyStudentComplaintEscalated = async (student, complaint) => {
  try {
    const mailOptions = {
      from: '"College Grievance System" <no-reply@college.edu>',
      to: student.email,
      subject: `Complaint Escalated: ${complaint.complaintId}`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; line-height: 1.6; color: #333;">
          <h2 style="color: #dc2626;">Grievance Escalation Alert</h2>
          <p>Hello <strong>${student.name}</strong>,</p>
          <p>Your complaint <strong>${complaint.complaintId}</strong> has been automatically escalated to the Principal because it remained unresolved by the staff admins beyond standard days.</p>
          <p>The Principal will review this matter directly and take appropriate actions.</p>
          <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;" />
          <p style="font-size: 0.8em; color: #888;">Automated system escalation alert.</p>
        </div>
      `
    };
    const clientTransporter = await getTransporter();
    await clientTransporter.sendMail(mailOptions);
  } catch (error) {
    console.error('Failed to send student escalation notification:', error);
  }
};

// 7. Notify Principal on Escalation (Student Name details kept anonymous or populated?)
// The Principal dashboard allows revealing, so we can send the detailed complaint email
export const notifyPrincipalComplaintEscalated = async (complaint) => {
  try {
    const principals = await Principal.find({});
    if (principals.length === 0) return;

    const principalEmails = principals.map(p => p.email).join(', ');
    const mailOptions = {
      from: '"College Grievance System" <no-reply@college.edu>',
      to: principalEmails,
      subject: `ESCALATION WARNING: Complaint ${complaint.complaintId}`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; line-height: 1.6; color: #333;">
          <h2 style="color: #dc2626; border-bottom: 2px solid #dc2626; padding-bottom: 10px;">Escalated Grievance Alert</h2>
          <p>Attention Principal,</p>
          <p>A grievance has been automatically escalated to your office as it remained unresolved by the administrative staff within the mandated resolution timeline.</p>
          <div style="background-color: #fef2f2; padding: 15px; border-left: 5px solid #dc2626; border-radius: 4px; margin: 15px 0;">
            <p style="margin: 4px 0;"><strong>Complaint ID:</strong> ${complaint.complaintId}</p>
            <p style="margin: 4px 0;"><strong>Category:</strong> ${complaint.category}</p>
            <p style="margin: 4px 0;"><strong>Title:</strong> ${complaint.title}</p>
            <p style="margin: 4px 0;"><strong>Description:</strong> ${complaint.description}</p>
            <p style="margin: 4px 0;"><strong>Priority:</strong> ${complaint.priority}</p>
          </div>
          <p>Please log in to the Principal Dashboard to review this issue and coordinate resolution with admins.</p>
          <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;" />
          <p style="font-size: 0.8em; color: #888;">This is an automated escalation warning sent to College Executives.</p>
        </div>
      `
    };
    const clientTransporter = await getTransporter();
    await clientTransporter.sendMail(mailOptions);
  } catch (error) {
    console.error('Failed to send principal escalation email:', error);
  }
};

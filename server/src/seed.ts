import { User } from './models/User.js';
import { Report } from './models/Report.js';
import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/student-career-guidance';

let adminId: mongoose.Types.ObjectId;
let teacherId: mongoose.Types.ObjectId;
let studentId: mongoose.Types.ObjectId;
let parentId: mongoose.Types.ObjectId;

const demoUsers = [
  {
    email: 'admin@eduguide.com',
    password: 'password',
    firstName: 'Admin',
    lastName: 'User',
    role: 'ADMIN',
  },
  {
    email: 'teacher@eduguide.com',
    password: 'password',
    firstName: 'John',
    lastName: 'Teacher',
    role: 'TEACHER',
    subjects: ['Mathematics', 'Physics'],
    classes: ['Class 10-A', 'Class 10-B'],
  },
  {
    email: 'student@eduguide.com',
    password: 'password',
    firstName: 'Jane',
    lastName: 'Student',
    role: 'STUDENT',
    grade: 10,
    subjects: ['Mathematics', 'Physics', 'Chemistry', 'English'],
  },
  {
    email: 'parent@eduguide.com',
    password: 'password',
    firstName: 'Parent',
    lastName: 'User',
    role: 'PARENT',
    studentId: undefined,
  },
];

const sampleReports = [
  {
    title: 'Quarterly Progress Report - Q1 2024',
    description: 'This report contains the academic performance analysis for all students in the first quarter.',
    status: 'PENDING',
    generatedBy: 'ADMIN',
  },
  {
    title: 'Mid-Term Examination Schedule',
    description: 'Notice regarding the mid-term examination schedule for classes 8-12.',
    status: 'SENT_TO_TEACHER',
    generatedBy: 'ADMIN',
  },
  {
    title: 'Annual Sports Day Announcement',
    description: 'Details about the upcoming annual sports day event and participation guidelines.',
    status: 'SENT_TO_RECIPIENTS',
    generatedBy: 'ADMIN',
    feedback: 'Approved for distribution to all students and parents.',
  },
  {
    title: 'Parent-Teacher Meeting Notice',
    description: 'Schedule for the upcoming parent-teacher meeting to discuss student progress.',
    status: 'SENT_TO_RECIPIENTS',
    generatedBy: 'ADMIN',
    feedback: 'All clear for sending to parents.',
  },
  {
    title: 'Science Fair Registration',
    description: 'Information about the upcoming science fair and registration details.',
    status: 'REJECTED',
    generatedBy: 'ADMIN',
    feedback: '',
    rejectionReason: 'The dates conflict with the annual examination schedule. Please reschedule.',
  },
  {
    title: 'Holiday Homework Assignment',
    description: 'Holiday homework for the upcoming vacation period.',
    status: 'REJECTED',
    generatedBy: 'ADMIN',
    feedback: '',
    rejectionReason: 'Please reduce the workload as per CBSE guidelines.',
  },
];

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing demo users and reports
    const emails = demoUsers.map(u => u.email);
    await User.deleteMany({ email: { $in: emails } });
    await Report.deleteMany({});
    console.log('Cleared existing demo users and reports');

    // Create demo users and store IDs
    const createdUsers = [];
    for (const userData of demoUsers) {
      const user = new User(userData);
      await user.save();
      createdUsers.push(user);
      console.log(`Created user: ${userData.email} (${userData.role})`);
    }

    adminId = createdUsers[0]._id;
    teacherId = createdUsers[1]._id;
    studentId = createdUsers[2]._id;
    parentId = createdUsers[3]._id;

    // Link parent to student
    await User.findByIdAndUpdate(parentId, { studentId: studentId });

    // Create sample reports
    for (const reportData of sampleReports) {
      const report = new Report({
        ...reportData,
        adminId,
        teacherIds: [teacherId],
        studentIds: [studentId],
        parentIds: [parentId],
        sentToTeacherAt: new Date(),
        teacherActionAt: reportData.status === 'SENT_TO_RECIPIENTS' || reportData.status === 'REJECTED' ? new Date() : undefined,
        sentToStudentAt: reportData.status === 'SENT_TO_RECIPIENTS' ? new Date() : undefined,
        sentToParentAt: reportData.status === 'SENT_TO_RECIPIENTS' ? new Date() : undefined,
      });
      await report.save();
      console.log(`Created report: ${reportData.title} (${reportData.status})`);
    }

    console.log('\nDemo data seeded successfully!');
    console.log('Login credentials:');
    console.log('  Admin: admin@eduguide.com / password');
    console.log('  Teacher: teacher@eduguide.com / password');
    console.log('  Student: student@eduguide.com / password');
    console.log('  Parent: parent@eduguide.com / password');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding:', error);
    process.exit(1);
  }
}

seed();

const http = require('http');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');

const PORT = process.env.PORT || 3000;
const DB_PATH = path.join(__dirname, 'db.json');

function pad(num) {
  return String(num).padStart(2, '0');
}

function toDateString(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function toDateTimeString(date) {
  return `${toDateString(date)} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function shiftDays(days, hours = 9, minutes = 0) {
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  date.setDate(date.getDate() + days);
  return date;
}

function currentAcademicSession() {
  const now = new Date();
  const year = now.getFullYear();
  const startYear = now.getMonth() >= 6 ? year : year - 1;
  return `${startYear}-${String(startYear + 1).slice(-2)}`;
}

const ACTIVE_SESSION = currentAcademicSession();
const TODAY = shiftDays(0);

const defaultDb = {
  teachers: [
    { id: 't1', name: 'Prof. Anjali Mehta', empId: 'EMP101', email: 'anjali@school.com', phone: '9876543211', dept: 'Computer Science', type: 'full', salary: 3200, subjects: ['Data Structures', 'Algorithms'], status: 'approved' },
    { id: 't2', name: 'Prof. Vikram Singh', empId: 'EMP102', email: 'vikram@school.com', phone: '9876543212', dept: 'Computer Science', type: 'part', salary: 1800, subjects: ['Database Management'], status: 'approved' },
    { id: 't3', name: 'Prof. Priya Patel', empId: 'EMP103', email: 'priya@school.com', phone: '9876543213', dept: 'Computer Science', type: 'full', salary: 3200, subjects: ['Operating Systems', 'Networks'], status: 'approved' },
    { id: 't4', name: 'Mr. Rohit Kumar', empId: 'EMP104', email: 'rohit@school.com', phone: '9876543214', dept: 'Computer Science', type: 'part', salary: 1800, subjects: ['Web Technology'], status: 'pending' },
    { id: 't5', name: 'Prof. Kavita Rao', empId: 'EMP105', email: 'kavita@school.com', phone: '9876543215', dept: 'Management', type: 'full', salary: 3000, subjects: ['Marketing Management', 'Organizational Behaviour'], status: 'approved' },
    { id: 't6', name: 'Prof. Arjun Das', empId: 'EMP106', email: 'arjun@school.com', phone: '9876543216', dept: 'Commerce', type: 'full', salary: 3000, subjects: ['Financial Accounting', 'Economics'], status: 'approved' },
    { id: 't7', name: 'Prof. Meera Nair', empId: 'EMP107', email: 'meera@school.com', phone: '9876543217', dept: 'Humanities', type: 'full', salary: 2800, subjects: ['Business Communication', 'English Literature'], status: 'approved' }
  ],
  students: [
    { id: 's1', rollNo: 'MCA2024001', name: 'Aakash Gupta', class: 'MCA', section: 'A', session: ACTIVE_SESSION, teacherId: 't1', phone: '9988776655', status: 'approved' },
    { id: 's2', rollNo: 'MCA2024002', name: 'Prerna Sharma', class: 'MCA', section: 'A', session: ACTIVE_SESSION, teacherId: 't1', phone: '9988776644', status: 'approved' },
    { id: 's3', rollNo: 'MCA2024003', name: 'Rahul Verma', class: 'MCA', section: 'B', session: ACTIVE_SESSION, teacherId: 't2', phone: '9988776633', status: 'approved' },
    { id: 's4', rollNo: 'BCA2024001', name: 'Simran Kaur', class: 'BCA', section: 'A', session: ACTIVE_SESSION, teacherId: 't3', phone: '9988776622', status: 'approved' },
    { id: 's5', rollNo: 'BCA2024002', name: 'Dev Patel', class: 'BCA', section: 'A', session: ACTIVE_SESSION, teacherId: 't3', phone: '9988776611', status: 'pending' },
    { id: 's6', rollNo: 'MCA2024004', name: 'Nisha Joshi', class: 'MCA', section: 'A', session: ACTIVE_SESSION, teacherId: 't1', phone: '9988776600', status: 'pending' },
    { id: 's7', rollNo: 'BBA2024001', name: 'Riya Malhotra', class: 'BBA', section: 'A', session: ACTIVE_SESSION, teacherId: 't5', phone: '9988776599', status: 'approved' },
    { id: 's8', rollNo: 'BCOM2024001', name: 'Harsh Jain', class: 'BCom', section: 'A', session: ACTIVE_SESSION, teacherId: 't6', phone: '9988776598', status: 'approved' },
    { id: 's9', rollNo: 'BSCIT2024001', name: 'Sneha Iyer', class: 'BSc IT', section: 'B', session: ACTIVE_SESSION, teacherId: 't3', phone: '9988776597', status: 'approved' },
    { id: 's10', rollNo: 'MBA2024001', name: 'Karan Sethi', class: 'MBA', section: 'A', session: ACTIVE_SESSION, teacherId: 't5', phone: '9988776596', status: 'approved' }
  ],
  rooms: [
    { id: 'r1', number: '101', type: 'Classroom', capacity: 60, floor: 1, status: 'available', features: ['Projector', 'AC'] },
    { id: 'r2', number: '102', type: 'Classroom', capacity: 60, floor: 1, status: 'available', features: ['Projector', 'AC'] },
    { id: 'r3', number: '201', type: 'Lab', capacity: 30, floor: 2, status: 'available', features: ['Computers', 'AC', 'Projector'] },
    { id: 'r4', number: '202', type: 'Seminar Hall', capacity: 120, floor: 2, status: 'available', features: ['Smart Board', 'AC', 'Mic System'] },
    { id: 'r5', number: 'Staff-01', type: 'Staff Room', capacity: 20, floor: 0, status: 'available', features: ['AC'] }
  ],
  timetable: [
    { id: 'tt1', class: 'MCA', section: 'A', day: 'Monday', period: 1, time: '9:00-10:00', subject: 'Data Structures', teacherId: 't1', roomId: 'r1', approved: true },
    { id: 'tt2', class: 'MCA', section: 'A', day: 'Monday', period: 2, time: '10:00-11:00', subject: 'Algorithms', teacherId: 't1', roomId: 'r1', approved: true },
    { id: 'tt3', class: 'MCA', section: 'A', day: 'Tuesday', period: 1, time: '9:00-10:00', subject: 'Database Management', teacherId: 't2', roomId: 'r2', approved: true },
    { id: 'tt4', class: 'MCA', section: 'A', day: 'Wednesday', period: 1, time: '9:00-10:00', subject: 'Data Structures', teacherId: 't1', roomId: 'r1', approved: true },
    { id: 'tt5', class: 'BCA', section: 'A', day: 'Monday', period: 1, time: '9:00-10:00', subject: 'Operating Systems', teacherId: 't3', roomId: 'r2', approved: true },
    { id: 'tt6', class: 'BCA', section: 'A', day: 'Tuesday', period: 1, time: '9:00-10:00', subject: 'Networks', teacherId: 't3', roomId: 'r2', approved: true },
    { id: 'tt7', class: 'MCA', section: 'A', day: 'Thursday', period: 1, time: '9:00-10:00', subject: 'Algorithms', teacherId: 't1', roomId: 'r1', approved: false },
    { id: 'tt8', class: 'MCA', section: 'B', day: 'Monday', period: 1, time: '9:00-10:00', subject: 'Web Technology', teacherId: 't2', roomId: 'r3', approved: true }
  ],
  attendance: [
    { id: 'a1', date: toDateString(shiftDays(-2)), teacherId: 't1', timetableId: 'tt1', studentId: 's1', status: 'present', class: 'MCA', section: 'A' },
    { id: 'a2', date: toDateString(shiftDays(-2)), teacherId: 't1', timetableId: 'tt1', studentId: 's2', status: 'present', class: 'MCA', section: 'A' },
    { id: 'a3', date: toDateString(shiftDays(-2)), teacherId: 't1', timetableId: 'tt1', studentId: 's3', status: 'absent', class: 'MCA', section: 'A' },
    { id: 'a4', date: toDateString(shiftDays(-1)), teacherId: 't1', timetableId: 'tt2', studentId: 's1', status: 'present', class: 'MCA', section: 'A' },
    { id: 'a5', date: toDateString(shiftDays(-1)), teacherId: 't1', timetableId: 'tt2', studentId: 's2', status: 'absent', class: 'MCA', section: 'A' }
  ],
  teacherAttendance: [
    { id: 'ta1', date: toDateString(shiftDays(-2)), teacherId: 't1', periodsCount: 3, salary: 1200, status: 'approved', submittedAt: toDateTimeString(shiftDays(-2, 17, 0)) },
    { id: 'ta2', date: toDateString(shiftDays(-1)), teacherId: 't1', periodsCount: 4, salary: 1600, status: 'pending', submittedAt: toDateTimeString(shiftDays(-1, 17, 0)) }
  ],
  announcements: [
    { id: 'an1', from: 'hod1', fromName: 'Dr. Rajesh Sharma', role: 'hod', to: 'all', title: 'Mid-term Exam Schedule', body: 'Mid-term examinations begin next week. Please ensure syllabus completion and hall readiness by Friday.', date: toDateTimeString(shiftDays(-2, 10, 0)), pinned: true },
    { id: 'an2', from: 't1', fromName: 'Prof. Anjali Mehta', role: 'teacher', to: 'MCA-A', title: 'Assignment Submission Deadline', body: 'Data Structures assignment must be submitted before the end of this week. Late submissions require faculty approval.', date: toDateTimeString(shiftDays(-1, 14, 0)), pinned: false },
    { id: 'an3', from: 'hod1', fromName: 'Dr. Rajesh Sharma', role: 'hod', to: 'teachers', title: 'Faculty Meeting', body: 'All faculty members are requested to attend the monthly academic review meeting this Saturday at 10 AM in Conference Room.', date: toDateTimeString(shiftDays(-3, 9, 0)), pinned: false }
  ],
  studentPerformance: [
    { id: 'sp1', studentId: 's1', marksAverage: 78, assignmentsSubmitted: 8, assignmentsPending: 1, punctuality: 92, engagement: 84 },
    { id: 'sp2', studentId: 's2', marksAverage: 59, assignmentsSubmitted: 5, assignmentsPending: 4, punctuality: 68, engagement: 61 },
    { id: 'sp3', studentId: 's3', marksAverage: 64, assignmentsSubmitted: 6, assignmentsPending: 3, punctuality: 72, engagement: 66 },
    { id: 'sp4', studentId: 's4', marksAverage: 88, assignmentsSubmitted: 9, assignmentsPending: 0, punctuality: 95, engagement: 90 }
  ],
  fees: [
    { id: 'f1', studentId: 's1', term: 'Semester 1', totalAmount: 60000, paidAmount: 60000, dueAmount: 0, dueDate: toDateString(shiftDays(3)), status: 'paid', scholarshipAmount: 5000, receiptNo: 'RCPT-24001', paymentMode: 'online', paymentStatus: 'success' },
    { id: 'f2', studentId: 's2', term: 'Semester 1', totalAmount: 60000, paidAmount: 35000, dueAmount: 25000, dueDate: toDateString(shiftDays(3)), status: 'partial', scholarshipAmount: 0, receiptNo: 'RCPT-24002', paymentMode: 'bank', paymentStatus: 'pending' },
    { id: 'f3', studentId: 's3', term: 'Semester 1', totalAmount: 58000, paidAmount: 20000, dueAmount: 38000, dueDate: toDateString(shiftDays(1)), status: 'due', scholarshipAmount: 3000, receiptNo: 'RCPT-24003', paymentMode: 'online', paymentStatus: 'pending' },
    { id: 'f4', studentId: 's4', term: 'Semester 1', totalAmount: 52000, paidAmount: 52000, dueAmount: 0, dueDate: toDateString(shiftDays(5)), status: 'paid', scholarshipAmount: 6000, receiptNo: 'RCPT-24004', paymentMode: 'online', paymentStatus: 'success' }
  ],
  exams: [
    { id: 'ex1', title: 'Mid Term', class: 'MCA', section: 'A', subject: 'Data Structures', date: toDateString(shiftDays(5)), startTime: '09:00', endTime: '11:00', roomId: 'r1', invigilatorId: 't2', hallTicketPublished: true },
    { id: 'ex2', title: 'Mid Term', class: 'MCA', section: 'A', subject: 'Algorithms', date: toDateString(shiftDays(7)), startTime: '09:00', endTime: '11:00', roomId: 'r2', invigilatorId: 't3', hallTicketPublished: true },
    { id: 'ex3', title: 'Mid Term', class: 'BCA', section: 'A', subject: 'Operating Systems', date: toDateString(shiftDays(8)), startTime: '10:00', endTime: '12:00', roomId: 'r4', invigilatorId: 't1', hallTicketPublished: false }
  ],
  examResults: [
    { id: 'er1', studentId: 's1', examId: 'ex1', subject: 'Data Structures', marksObtained: 42, maxMarks: 50, grade: 'A' },
    { id: 'er2', studentId: 's1', examId: 'ex2', subject: 'Algorithms', marksObtained: 39, maxMarks: 50, grade: 'A' },
    { id: 'er3', studentId: 's2', examId: 'ex1', subject: 'Data Structures', marksObtained: 28, maxMarks: 50, grade: 'C' },
    { id: 'er4', studentId: 's4', examId: 'ex3', subject: 'Operating Systems', marksObtained: 45, maxMarks: 50, grade: 'A+' }
  ],
  assignments: [
    { id: 'as1', title: 'Linked List Lab', subject: 'Data Structures', class: 'MCA', section: 'A', teacherId: 't1', dueDate: toDateString(shiftDays(1)), description: 'Implement singly and doubly linked list operations.', totalMarks: 20, studyMaterial: 'Lecture notes + lab reference sheet' },
    { id: 'as2', title: 'Normalization Case Study', subject: 'Database Management', class: 'MCA', section: 'A', teacherId: 't2', dueDate: toDateString(shiftDays(3)), description: 'Analyze schema design and convert to 3NF.', totalMarks: 20, studyMaterial: 'DBMS slides and worksheet' },
    { id: 'as3', title: 'Network Topology Chart', subject: 'Networks', class: 'BCA', section: 'A', teacherId: 't3', dueDate: toDateString(shiftDays(4)), description: 'Create a visual network topology comparison.', totalMarks: 15, studyMaterial: 'Reference PDF and lab guide' }
  ],
  assignmentSubmissions: [
    { id: 'sub1', assignmentId: 'as1', studentId: 's1', submittedAt: toDateTimeString(shiftDays(-2, 17, 40)), status: 'graded', marks: 18, feedback: 'Well structured implementation.' },
    { id: 'sub2', assignmentId: 'as1', studentId: 's2', submittedAt: toDateTimeString(shiftDays(-1, 8, 15)), status: 'submitted' },
    { id: 'sub3', assignmentId: 'as2', studentId: 's1', submittedAt: '', status: 'pending' },
    { id: 'sub4', assignmentId: 'as3', studentId: 's4', submittedAt: toDateTimeString(shiftDays(-2, 16, 0)), status: 'graded', marks: 14, feedback: 'Good use of diagrams.' }
  ],
  notifications: [
    { id: 'n1', title: 'Fee Reminder', body: `Semester fee due for MCA A students on ${toDateString(shiftDays(3))}.`, audience: 'students', type: 'warning', sentAt: toDateTimeString(shiftDays(-1, 9, 0)), fromName: 'Finance Office' },
    { id: 'n2', title: 'Exam Hall Ticket Published', body: 'Hall tickets for Mid Term exams are now available.', audience: 'MCA-A', type: 'info', sentAt: toDateTimeString(shiftDays(-1, 10, 15)), fromName: 'Exam Cell' },
    { id: 'n3', title: 'Payroll Review Pending', body: 'Two salary records are awaiting HOD approval.', audience: 'hod', type: 'danger', sentAt: toDateTimeString(shiftDays(-1, 11, 30)), fromName: 'Payroll Desk' }
  ],
  complaints: [
    { id: 'c1', raisedById: 's2', raisedByName: 'Prerna Sharma', category: 'Library', title: 'Book issue delay', description: 'Reserved book is still not available at the desk.', status: 'open', priority: 'medium', createdAt: toDateTimeString(shiftDays(-2, 14, 20)) },
    { id: 'c2', raisedById: 't1', raisedByName: 'Prof. Anjali Mehta', category: 'Classroom', title: 'Projector not working', description: 'Room 101 projector flickers during lectures.', status: 'in_progress', priority: 'high', createdAt: toDateTimeString(shiftDays(-3, 10, 5)) }
  ],
  libraryBooks: [
    { id: 'b1', title: 'Introduction to Algorithms', author: 'Cormen', category: 'Algorithms', availableCopies: 4, totalCopies: 6, finePerDay: 10 },
    { id: 'b2', title: 'Database System Concepts', author: 'Silberschatz', category: 'Database', availableCopies: 2, totalCopies: 5, finePerDay: 8 },
    { id: 'b3', title: 'Computer Networks', author: 'Tanenbaum', category: 'Networks', availableCopies: 3, totalCopies: 4, finePerDay: 8 }
  ],
  libraryIssues: [
    { id: 'li1', bookId: 'b1', userId: 's1', issuedOn: toDateString(shiftDays(-7)), dueOn: toDateString(shiftDays(0)), fineAmount: 0 },
    { id: 'li2', bookId: 'b2', userId: 's2', issuedOn: toDateString(shiftDays(-12)), dueOn: toDateString(shiftDays(-5)), returnedOn: toDateString(shiftDays(-3)), fineAmount: 16 }
  ],
  hostelRecords: [
    { id: 'h1', studentId: 's1', block: 'A', roomNo: 'A-204', bedNo: '2', feeDue: 15000, messPlan: 'Standard' },
    { id: 'h2', studentId: 's3', block: 'B', roomNo: 'B-112', bedNo: '1', feeDue: 12000, messPlan: 'Premium' }
  ],
  transportRecords: [
    { id: 'tr1', studentId: 's2', routeName: 'North Route', vehicleNo: 'MH12AB1234', pickupPoint: 'Sector 9', feeDue: 4500 },
    { id: 'tr2', studentId: 's4', routeName: 'City Route', vehicleNo: 'MH12AB4567', pickupPoint: 'Main Square', feeDue: 0 }
  ],
  certificateRequests: [
    { id: 'cr1', studentId: 's1', type: 'bonafide', status: 'pending', requestedAt: toDateTimeString(shiftDays(-1, 9, 10)) },
    { id: 'cr2', studentId: 's3', type: 'migration', status: 'approved', requestedAt: toDateTimeString(shiftDays(-3, 15, 40)) }
  ],
  events: [
    { id: 'ev1', title: 'AI in Education Summit', type: 'seminar', date: toDateString(shiftDays(11)), venue: 'Seminar Hall 202', registrations: 120 },
    { id: 'ev2', title: 'Web Development Bootcamp', type: 'workshop', date: toDateString(shiftDays(15)), venue: 'Lab 201', registrations: 48 }
  ],
  placements: [
    { id: 'pl1', company: 'Infosys', role: 'Graduate Engineer Trainee', eligibleCourses: ['MCA', 'BCA'], driveDate: '2026-05-06', shortlisted: 24 },
    { id: 'pl2', company: 'TCS', role: 'Developer', eligibleCourses: ['MCA', 'BSc CS'], driveDate: '2026-05-12', shortlisted: 31 }
  ],
  payroll: [
    { id: 'pr1', teacherId: 't1', month: 'April 2026', baseSalary: 64000, deductions: 2000, bonus: 3000, netSalary: 65000, status: 'approved', payslipNo: 'PAY-APR-001' },
    { id: 'pr2', teacherId: 't2', month: 'April 2026', baseSalary: 36000, deductions: 1000, bonus: 0, netSalary: 35000, status: 'pending', payslipNo: 'PAY-APR-002' },
    { id: 'pr3', teacherId: 't3', month: 'April 2026', baseSalary: 64000, deductions: 2500, bonus: 1500, netSalary: 63000, status: 'pending', payslipNo: 'PAY-APR-003' }
  ],
  lessonPlans: [
    { id: 'lp1', teacherId: 't1', date: toDateString(TODAY), class: 'MCA', section: 'A', subject: 'Data Structures', topic: 'Stacks and Queues', objectives: 'Explain operations and solve two implementation problems.', status: 'planned' },
    { id: 'lp2', teacherId: 't1', date: toDateString(shiftDays(-2)), class: 'MCA', section: 'A', subject: 'Algorithms', topic: 'Greedy Strategy', objectives: 'Discuss greedy choice property with examples.', status: 'completed' }
  ],
  leaveRequests: [
    { id: 'lr1', requesterId: 't2', requesterName: 'Prof. Vikram Singh', role: 'teacher', fromDate: toDateString(shiftDays(0)), toDate: toDateString(shiftDays(1)), reason: 'Medical leave', status: 'pending', submittedAt: toDateTimeString(shiftDays(-1, 9, 30)) },
    { id: 'lr2', requesterId: 's2', requesterName: 'Prerna Sharma', role: 'student', fromDate: toDateString(shiftDays(1)), toDate: toDateString(shiftDays(1)), reason: 'Family function', status: 'approved', submittedAt: toDateTimeString(shiftDays(-2, 12, 10)), reviewerNote: 'Approved for one day' }
  ],
  roomAllocations: [
    { id: 'ra1', roomId: 'r1', teacherId: 't1', class: 'MCA', section: 'A', date: toDateString(shiftDays(0)), startTime: '09:00', endTime: '11:00', purpose: 'Lecture', approved: true },
    { id: 'ra2', roomId: 'r3', teacherId: 't2', class: 'MCA', section: 'B', date: toDateString(shiftDays(0)), startTime: '11:00', endTime: '13:00', purpose: 'Lab Session', approved: true },
    { id: 'ra3', roomId: 'r2', teacherId: 't3', class: 'BCA', section: 'A', date: toDateString(shiftDays(1)), startTime: '09:00', endTime: '10:00', purpose: 'Lecture', approved: false }
  ],
  accounts: [
    { id: 'acc-admin', role: 'admin', loginId: 'admin@campus.com', password: 'admin123', name: 'Campus Admin', email: 'admin@campus.com', empId: 'ADM001', active: true },
    { id: 'acc-hod', role: 'hod', loginId: 'hod@gmail.com', password: 'hod12345', name: 'Dr. Rajesh Sharma', email: 'hod@gmail.com', empId: 'HOD001', active: true },
    { id: 'acc-t1', role: 'teacher', loginId: 'anjali@school.com', password: 'teacher123', name: 'Prof. Anjali Mehta', email: 'anjali@school.com', empId: 'EMP101', linkedTeacherId: 't1', active: true },
    { id: 'acc-s1', role: 'student', loginId: 'MCA2024001', password: 'MCA2024001', name: 'Aakash Gupta', email: 'MCA2024001', rollNo: 'MCA2024001', linkedStudentId: 's1', class: 'MCA', section: 'A', active: true },
    { id: 'acc-parent', role: 'parent', loginId: 'parent@campus.com', password: 'parent123', name: 'Neha Gupta', email: 'parent@campus.com', childId: 's1', active: true }
  ],
  accessRequests: [
    { id: 'req1', role: 'teacher', loginId: 'faculty.request@school.com', password: 'Temp@123', name: 'Prof. Sana Ali', phone: '9988776501', dept: 'Management', empId: 'EMP120', status: 'pending', submittedAt: toDateTimeString(shiftDays(-1, 10, 15)) },
    { id: 'req2', role: 'student', loginId: 'BCA2024015', password: 'Temp@123', name: 'Yashika Verma', phone: '9988776502', class: 'BCA', section: 'B', session: ACTIVE_SESSION, teacherId: 't3', status: 'pending', submittedAt: toDateTimeString(shiftDays(-1, 12, 40)) },
    { id: 'req3', role: 'hod', loginId: 'newhod@campus.com', password: 'Temp@123', name: 'Dr. Manish Kulkarni', phone: '9988776503', dept: 'Commerce', empId: 'HOD002', status: 'pending', submittedAt: toDateTimeString(shiftDays(-1, 15, 5)) }
  ],
  roleAccess: [
    { key: 'admin', name: 'Admin', icon: '🧭', access: ['User management', 'Role control', 'Audit logs', 'Backup & restore'] },
    { key: 'hod', name: 'HOD', icon: '👔', access: ['Approvals', 'Timetable', 'Payroll approvals', 'Reports'] },
    { key: 'teacher', name: 'Teacher', icon: '👨‍🏫', access: ['Attendance', 'Assignments', 'Rooms', 'Lesson planner'] },
    { key: 'student', name: 'Student', icon: '👨‍🎓', access: ['Attendance', 'Fees', 'Assignments', 'Complaints'] },
    { key: 'parent', name: 'Parent', icon: '👨‍👩‍👧', access: ['Child attendance', 'Fees', 'Results', 'Progress reports'] }
  ],
  catalog: {
    classes: ['BCA', 'BBA', 'BCom', 'BA English', 'BA Economics', 'BSc IT', 'BSc CS', 'BSc Mathematics', 'MCA', 'MBA', 'MCom', 'MSc CS', 'MSc Mathematics'],
    sessions: Array.from(new Set(['2024-25', '2025-26', ACTIVE_SESSION, '2027-28'])),
    sections: ['A', 'B', 'C', 'D'],
    departments: ['Administration', 'Academic Affairs', 'Computer Science', 'Information Technology', 'Management', 'Commerce', 'Humanities', 'Mathematics'],
    subjects: ['Data Structures', 'Algorithms', 'Database Management', 'Operating Systems', 'Networks', 'Web Technology', 'Software Engineering', 'Computer Graphics', 'AI/ML', 'Cloud Computing', 'Business Communication', 'Financial Accounting', 'Marketing Management', 'Organizational Behaviour', 'Economics', 'Statistics', 'Discrete Mathematics', 'English Literature'],
    roomPurposes: ['Lecture', 'Lab Session', 'Exam', 'Meeting', 'Seminar', 'Workshop', 'Event'],
    roomTypes: ['Classroom', 'Lab', 'Seminar Hall', 'Staff Room', 'Conference Room', 'Auditorium'],
    announcementAudiences: ['all', 'teachers', 'students', 'BCA-A', 'BCA-B', 'BBA-A', 'BCom-A', 'BSc IT-B', 'BSc CS-A', 'MCA-A', 'MCA-B', 'MBA-A', 'MCom-A']
  },
  permissions: {
    teacher: { viewStudents: true, takeAttendance: true, viewAttendance: true, makeAnnouncements: true, viewTimetable: true, requestRoom: true, markSalary: true },
    student: { viewTimetable: true, viewAttendance: true, viewAnnouncements: true }
  }
};

function ensureDb() {
  if (!fs.existsSync(DB_PATH)) {
    fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
    fs.writeFileSync(DB_PATH, JSON.stringify(defaultDb, null, 2));
  }
}

function readDb() {
  ensureDb();
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
}

function writeDb(db) {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
}

function send(res, status, payload) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,PUT,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  });
  res.end(JSON.stringify(payload));
}

function collectBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', chunk => { raw += chunk; });
    req.on('end', () => {
      if (!raw) {
        resolve(null);
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch (error) {
        reject(error);
      }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  if (!req.url) {
    send(res, 400, { error: 'Missing URL' });
    return;
  }

  if (req.method === 'OPTIONS') {
    send(res, 200, { ok: true });
    return;
  }

  const url = new URL(req.url, `http://127.0.0.1:${PORT}`);
  const db = readDb();

  if (req.method === 'GET' && url.pathname === '/api/bootstrap') {
    send(res, 200, db);
    return;
  }

  const resourceMatch = url.pathname.match(/^\/api\/resource\/([a-zA-Z0-9_-]+)$/);
  if (resourceMatch && req.method === 'PUT') {
    const key = resourceMatch[1];
    if (!(key in db)) {
      send(res, 404, { error: 'Unknown resource' });
      return;
    }
    try {
      const body = await collectBody(req);
      db[key] = body;
      writeDb(db);
      send(res, 200, { ok: true });
    } catch (error) {
      send(res, 400, { error: 'Invalid JSON body' });
    }
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/reset') {
    writeDb(defaultDb);
    send(res, 200, { ok: true });
    return;
  }

  send(res, 404, { error: 'Not found' });
});

server.listen(PORT, '127.0.0.1', () => {
  ensureDb();
  console.log(`Smart Campus API running on http://127.0.0.1:${PORT}`);
});

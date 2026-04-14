// src/app/shared/services/data.service.ts
import { Injectable, effect, signal } from '@angular/core';
import {
  Teacher, Student, TimetableEntry, Room, RoomAllocation,
  AttendanceRecord, TeacherAttendance, Announcement, Permissions, LeaveRequest, StudentPerformance, FeeRecord,
  ExamSchedule, ExamResult, Assignment, AssignmentSubmission, NotificationItem, ComplaintTicket,
  LibraryBook, LibraryIssue, HostelRecord, TransportRecord, CertificateRequest, EventItem,
  PlacementDrive, PayrollRecord, LessonPlan
} from '../models/models';

function uid(): string { return 'id' + Math.random().toString(36).substr(2, 9); }
export function today(): string { return new Date().toISOString().split('T')[0]; }
export function nowStr(): string { return new Date().toLocaleString(); }
export function initials(name: string): string { return name.split(' ').map(w => w[0]).join('').substr(0, 2).toUpperCase(); }
export function avatarColor(name: string): string {
  const colors = ['#e94560','#00b4d8','#06d6a0','#f5a623','#7b2d8b','#0f3460'];
  return colors[name.charCodeAt(0) % colors.length];
}

export const DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
export const PERIODS = [1,2,3,4,5,6];
export const PERIOD_TIMES: Record<number,string> = {1:'9:00-10:00',2:'10:00-11:00',3:'11:00-12:00',4:'12:00-13:00',5:'14:00-15:00',6:'15:00-16:00'};
export const CLASSES = ['MCA','BCA','BSc CS','MCA (Lateral)','MSc CS'];
export const SESSIONS = ['2023-24','2024-25','2025-26'];
export const SUBJECTS = ['Data Structures','Algorithms','Database Management','Operating Systems','Networks','Web Technology','Software Engineering','Computer Graphics','AI/ML','Cloud Computing'];
export const TT_COLORS = ['#1a3a5c','#1a4a3c','#4a1a3c','#3a3a1a','#1a1a4a','#4a1a1a','#2a1a4a','#4a2a1a'];
const STORAGE_PREFIX = 'smart-campus:';
const API_BASE = 'http://127.0.0.1:3000/api';

@Injectable({ providedIn: 'root' })
export class DataService {

  teachers = signal<Teacher[]>([
    {id:'t1',name:'Prof. Anjali Mehta',empId:'EMP101',email:'anjali@school.com',phone:'9876543211',dept:'Computer Science',type:'full',salary:3200,subjects:['Data Structures','Algorithms'],status:'approved'},
    {id:'t2',name:'Prof. Vikram Singh',empId:'EMP102',email:'vikram@school.com',phone:'9876543212',dept:'Computer Science',type:'part',salary:1800,subjects:['Database Management'],status:'approved'},
    {id:'t3',name:'Prof. Priya Patel',empId:'EMP103',email:'priya@school.com',phone:'9876543213',dept:'Computer Science',type:'full',salary:3200,subjects:['Operating Systems','Networks'],status:'approved'},
    {id:'t4',name:'Mr. Rohit Kumar',empId:'EMP104',email:'rohit@school.com',phone:'9876543214',dept:'Computer Science',type:'part',salary:1800,subjects:['Web Technology'],status:'pending'},
  ]);

  students = signal<Student[]>([
    {id:'s1',rollNo:'MCA2024001',name:'Aakash Gupta',class:'MCA',section:'A',session:'2024-25',teacherId:'t1',phone:'9988776655',status:'approved'},
    {id:'s2',rollNo:'MCA2024002',name:'Prerna Sharma',class:'MCA',section:'A',session:'2024-25',teacherId:'t1',phone:'9988776644',status:'approved'},
    {id:'s3',rollNo:'MCA2024003',name:'Rahul Verma',class:'MCA',section:'B',session:'2024-25',teacherId:'t2',phone:'9988776633',status:'approved'},
    {id:'s4',rollNo:'BCA2024001',name:'Simran Kaur',class:'BCA',section:'A',session:'2024-25',teacherId:'t3',phone:'9988776622',status:'approved'},
    {id:'s5',rollNo:'BCA2024002',name:'Dev Patel',class:'BCA',section:'A',session:'2024-25',teacherId:'t3',phone:'9988776611',status:'pending'},
    {id:'s6',rollNo:'MCA2024004',name:'Nisha Joshi',class:'MCA',section:'A',session:'2024-25',teacherId:'t1',phone:'9988776600',status:'pending'},
  ]);

  rooms = signal<Room[]>([
    {id:'r1',number:'101',type:'Classroom',capacity:60,floor:1,status:'available',features:['Projector','AC']},
    {id:'r2',number:'102',type:'Classroom',capacity:60,floor:1,status:'available',features:['Projector','AC']},
    {id:'r3',number:'201',type:'Lab',capacity:30,floor:2,status:'available',features:['Computers','AC','Projector']},
    {id:'r4',number:'202',type:'Seminar Hall',capacity:120,floor:2,status:'available',features:['Smart Board','AC','Mic System']},
    {id:'r5',number:'Staff-01',type:'Staff Room',capacity:20,floor:0,status:'available',features:['AC']},
  ]);

  timetable = signal<TimetableEntry[]>([
    {id:'tt1',class:'MCA',section:'A',day:'Monday',period:1,time:'9:00-10:00',subject:'Data Structures',teacherId:'t1',roomId:'r1',approved:true},
    {id:'tt2',class:'MCA',section:'A',day:'Monday',period:2,time:'10:00-11:00',subject:'Algorithms',teacherId:'t1',roomId:'r1',approved:true},
    {id:'tt3',class:'MCA',section:'A',day:'Tuesday',period:1,time:'9:00-10:00',subject:'Database Management',teacherId:'t2',roomId:'r2',approved:true},
    {id:'tt4',class:'MCA',section:'A',day:'Wednesday',period:1,time:'9:00-10:00',subject:'Data Structures',teacherId:'t1',roomId:'r1',approved:true},
    {id:'tt5',class:'BCA',section:'A',day:'Monday',period:1,time:'9:00-10:00',subject:'Operating Systems',teacherId:'t3',roomId:'r2',approved:true},
    {id:'tt6',class:'BCA',section:'A',day:'Tuesday',period:1,time:'9:00-10:00',subject:'Networks',teacherId:'t3',roomId:'r2',approved:true},
    {id:'tt7',class:'MCA',section:'A',day:'Thursday',period:1,time:'9:00-10:00',subject:'Algorithms',teacherId:'t1',roomId:'r1',approved:false},
    {id:'tt8',class:'MCA',section:'B',day:'Monday',period:1,time:'9:00-10:00',subject:'Web Technology',teacherId:'t2',roomId:'r3',approved:true},
  ]);

  attendance = signal<AttendanceRecord[]>([
    {id:'a1',date:'2024-01-15',teacherId:'t1',timetableId:'tt1',studentId:'s1',status:'present',class:'MCA',section:'A'},
    {id:'a2',date:'2024-01-15',teacherId:'t1',timetableId:'tt1',studentId:'s2',status:'present',class:'MCA',section:'A'},
    {id:'a3',date:'2024-01-15',teacherId:'t1',timetableId:'tt1',studentId:'s3',status:'absent',class:'MCA',section:'A'},
    {id:'a4',date:'2024-01-16',teacherId:'t1',timetableId:'tt2',studentId:'s1',status:'present',class:'MCA',section:'A'},
    {id:'a5',date:'2024-01-16',teacherId:'t1',timetableId:'tt2',studentId:'s2',status:'absent',class:'MCA',section:'A'},
  ]);

  teacherAttendance = signal<TeacherAttendance[]>([
    {id:'ta1',date:'2024-01-15',teacherId:'t1',periodsCount:3,salary:1200,status:'approved',submittedAt:'2024-01-15 17:00'},
    {id:'ta2',date:'2024-01-16',teacherId:'t1',periodsCount:4,salary:1600,status:'pending',submittedAt:'2024-01-16 17:00'},
  ]);

  announcements = signal<Announcement[]>([
    {id:'an1',from:'hod1',fromName:'Dr. Rajesh Sharma',role:'hod',to:'all',title:'Mid-term Exam Schedule',body:'Mid-term examinations will be held from Feb 10-15. Please ensure syllabus is completed before the exams.',date:'2024-01-15 10:00',pinned:true},
    {id:'an2',from:'t1',fromName:'Prof. Anjali Mehta',role:'teacher',to:'MCA-A',title:'Assignment Submission Deadline',body:'Data Structures assignment must be submitted by Friday. Late submissions will not be accepted.',date:'2024-01-14 14:00',pinned:false},
    {id:'an3',from:'hod1',fromName:'Dr. Rajesh Sharma',role:'hod',to:'teachers',title:'Faculty Meeting',body:'All faculty members are requested to attend the monthly meeting on Saturday at 10 AM in Conference Room.',date:'2024-01-13 09:00',pinned:false},
  ]);

  studentPerformance = signal<StudentPerformance[]>([
    { id:'sp1', studentId:'s1', marksAverage:78, assignmentsSubmitted:8, assignmentsPending:1, punctuality:92, engagement:84 },
    { id:'sp2', studentId:'s2', marksAverage:59, assignmentsSubmitted:5, assignmentsPending:4, punctuality:68, engagement:61 },
    { id:'sp3', studentId:'s3', marksAverage:64, assignmentsSubmitted:6, assignmentsPending:3, punctuality:72, engagement:66 },
    { id:'sp4', studentId:'s4', marksAverage:88, assignmentsSubmitted:9, assignmentsPending:0, punctuality:95, engagement:90 },
  ]);

  fees = signal<FeeRecord[]>([
    { id:'f1', studentId:'s1', term:'Semester 1', totalAmount:60000, paidAmount:60000, dueAmount:0, dueDate:'2026-04-20', status:'paid', scholarshipAmount:5000, receiptNo:'RCPT-24001', paymentMode:'online', paymentStatus:'success' },
    { id:'f2', studentId:'s2', term:'Semester 1', totalAmount:60000, paidAmount:35000, dueAmount:25000, dueDate:'2026-04-20', status:'partial', scholarshipAmount:0, receiptNo:'RCPT-24002', paymentMode:'bank', paymentStatus:'pending' },
    { id:'f3', studentId:'s3', term:'Semester 1', totalAmount:58000, paidAmount:20000, dueAmount:38000, dueDate:'2026-04-18', status:'due', scholarshipAmount:3000, receiptNo:'RCPT-24003', paymentMode:'online', paymentStatus:'pending' },
    { id:'f4', studentId:'s4', term:'Semester 1', totalAmount:52000, paidAmount:52000, dueAmount:0, dueDate:'2026-04-22', status:'paid', scholarshipAmount:6000, receiptNo:'RCPT-24004', paymentMode:'online', paymentStatus:'success' },
  ]);

  exams = signal<ExamSchedule[]>([
    { id:'ex1', title:'Mid Term', class:'MCA', section:'A', subject:'Data Structures', date:'2026-04-22', startTime:'09:00', endTime:'11:00', roomId:'r1', invigilatorId:'t2', hallTicketPublished:true },
    { id:'ex2', title:'Mid Term', class:'MCA', section:'A', subject:'Algorithms', date:'2026-04-24', startTime:'09:00', endTime:'11:00', roomId:'r2', invigilatorId:'t3', hallTicketPublished:true },
    { id:'ex3', title:'Mid Term', class:'BCA', section:'A', subject:'Operating Systems', date:'2026-04-25', startTime:'10:00', endTime:'12:00', roomId:'r4', invigilatorId:'t1', hallTicketPublished:false },
  ]);

  examResults = signal<ExamResult[]>([
    { id:'er1', studentId:'s1', examId:'ex1', subject:'Data Structures', marksObtained:42, maxMarks:50, grade:'A' },
    { id:'er2', studentId:'s1', examId:'ex2', subject:'Algorithms', marksObtained:39, maxMarks:50, grade:'A' },
    { id:'er3', studentId:'s2', examId:'ex1', subject:'Data Structures', marksObtained:28, maxMarks:50, grade:'C' },
    { id:'er4', studentId:'s4', examId:'ex3', subject:'Operating Systems', marksObtained:45, maxMarks:50, grade:'A+' },
  ]);

  assignments = signal<Assignment[]>([
    { id:'as1', title:'Linked List Lab', subject:'Data Structures', class:'MCA', section:'A', teacherId:'t1', dueDate:'2026-04-18', description:'Implement singly and doubly linked list operations.', totalMarks:20, studyMaterial:'Lecture notes + sample code' },
    { id:'as2', title:'Normalization Case Study', subject:'Database Management', class:'MCA', section:'A', teacherId:'t2', dueDate:'2026-04-20', description:'Analyze schema design and convert to 3NF.', totalMarks:20, studyMaterial:'DBMS slides and worksheet' },
    { id:'as3', title:'Network Topology Chart', subject:'Networks', class:'BCA', section:'A', teacherId:'t3', dueDate:'2026-04-21', description:'Create a visual network topology comparison.', totalMarks:15, studyMaterial:'Reference PDF and lab guide' },
  ]);

  assignmentSubmissions = signal<AssignmentSubmission[]>([
    { id:'sub1', assignmentId:'as1', studentId:'s1', submittedAt:'2026-04-13 17:40', status:'graded', marks:18, feedback:'Well structured implementation.' },
    { id:'sub2', assignmentId:'as1', studentId:'s2', submittedAt:'2026-04-14 08:15', status:'submitted' },
    { id:'sub3', assignmentId:'as2', studentId:'s1', submittedAt:'', status:'pending' },
    { id:'sub4', assignmentId:'as3', studentId:'s4', submittedAt:'2026-04-13 16:00', status:'graded', marks:14, feedback:'Good use of diagrams.' },
  ]);

  notifications = signal<NotificationItem[]>([
    { id:'n1', title:'Fee Reminder', body:'Semester fee due for MCA A students on April 20.', audience:'students', type:'warning', sentAt:'2026-04-14 09:00', fromName:'Finance Office' },
    { id:'n2', title:'Exam Hall Ticket Published', body:'Hall tickets for Mid Term exams are now available.', audience:'MCA-A', type:'info', sentAt:'2026-04-14 10:15', fromName:'Exam Cell' },
    { id:'n3', title:'Payroll Review Pending', body:'Two salary records are awaiting HOD approval.', audience:'hod', type:'danger', sentAt:'2026-04-14 11:30', fromName:'Payroll Desk' },
  ]);

  complaints = signal<ComplaintTicket[]>([
    { id:'c1', raisedById:'s2', raisedByName:'Prerna Sharma', category:'Library', title:'Book issue delay', description:'Reserved book is still not available at the desk.', status:'open', priority:'medium', createdAt:'2026-04-13 14:20' },
    { id:'c2', raisedById:'t1', raisedByName:'Prof. Anjali Mehta', category:'Classroom', title:'Projector not working', description:'Room 101 projector flickers during lectures.', status:'in_progress', priority:'high', createdAt:'2026-04-12 10:05' },
  ]);

  libraryBooks = signal<LibraryBook[]>([
    { id:'b1', title:'Introduction to Algorithms', author:'Cormen', category:'Algorithms', availableCopies:4, totalCopies:6, finePerDay:10 },
    { id:'b2', title:'Database System Concepts', author:'Silberschatz', category:'Database', availableCopies:2, totalCopies:5, finePerDay:8 },
    { id:'b3', title:'Computer Networks', author:'Tanenbaum', category:'Networks', availableCopies:3, totalCopies:4, finePerDay:8 },
  ]);

  libraryIssues = signal<LibraryIssue[]>([
    { id:'li1', bookId:'b1', userId:'s1', issuedOn:'2026-04-10', dueOn:'2026-04-17', fineAmount:0 },
    { id:'li2', bookId:'b2', userId:'s2', issuedOn:'2026-04-01', dueOn:'2026-04-08', returnedOn:'2026-04-10', fineAmount:16 },
  ]);

  hostelRecords = signal<HostelRecord[]>([
    { id:'h1', studentId:'s1', block:'A', roomNo:'A-204', bedNo:'2', feeDue:15000, messPlan:'Standard' },
    { id:'h2', studentId:'s3', block:'B', roomNo:'B-112', bedNo:'1', feeDue:12000, messPlan:'Premium' },
  ]);

  transportRecords = signal<TransportRecord[]>([
    { id:'tr1', studentId:'s2', routeName:'North Route', vehicleNo:'MH12AB1234', pickupPoint:'Sector 9', feeDue:4500 },
    { id:'tr2', studentId:'s4', routeName:'City Route', vehicleNo:'MH12AB4567', pickupPoint:'Main Square', feeDue:0 },
  ]);

  certificateRequests = signal<CertificateRequest[]>([
    { id:'cr1', studentId:'s1', type:'bonafide', status:'pending', requestedAt:'2026-04-14 09:10' },
    { id:'cr2', studentId:'s3', type:'migration', status:'approved', requestedAt:'2026-04-12 15:40' },
  ]);

  events = signal<EventItem[]>([
    { id:'ev1', title:'AI in Education Summit', type:'seminar', date:'2026-04-28', venue:'Seminar Hall 202', registrations:120 },
    { id:'ev2', title:'Web Development Bootcamp', type:'workshop', date:'2026-05-02', venue:'Lab 201', registrations:48 },
  ]);

  placements = signal<PlacementDrive[]>([
    { id:'pl1', company:'Infosys', role:'Graduate Engineer Trainee', eligibleCourses:['MCA', 'BCA'], driveDate:'2026-05-06', shortlisted:24 },
    { id:'pl2', company:'TCS', role:'Developer', eligibleCourses:['MCA', 'BSc CS'], driveDate:'2026-05-12', shortlisted:31 },
  ]);

  payroll = signal<PayrollRecord[]>([
    { id:'pr1', teacherId:'t1', month:'April 2026', baseSalary:64000, deductions:2000, bonus:3000, netSalary:65000, status:'approved', payslipNo:'PAY-APR-001' },
    { id:'pr2', teacherId:'t2', month:'April 2026', baseSalary:36000, deductions:1000, bonus:0, netSalary:35000, status:'pending', payslipNo:'PAY-APR-002' },
    { id:'pr3', teacherId:'t3', month:'April 2026', baseSalary:64000, deductions:2500, bonus:1500, netSalary:63000, status:'pending', payslipNo:'PAY-APR-003' },
  ]);

  lessonPlans = signal<LessonPlan[]>([
    { id:'lp1', teacherId:'t1', date:'2026-04-15', class:'MCA', section:'A', subject:'Data Structures', topic:'Stacks and Queues', objectives:'Explain operations and solve two implementation problems.', status:'planned' },
    { id:'lp2', teacherId:'t1', date:'2026-04-13', class:'MCA', section:'A', subject:'Algorithms', topic:'Greedy Strategy', objectives:'Discuss greedy choice property with examples.', status:'completed' },
  ]);

  leaveRequests = signal<LeaveRequest[]>([
    { id:'lr1', requesterId:'t2', requesterName:'Prof. Vikram Singh', role:'teacher', fromDate:'2026-04-15', toDate:'2026-04-16', reason:'Medical leave', status:'pending', submittedAt:'2026-04-14 09:30' },
    { id:'lr2', requesterId:'s2', requesterName:'Prerna Sharma', role:'student', fromDate:'2026-04-17', toDate:'2026-04-17', reason:'Family function', status:'approved', submittedAt:'2026-04-13 12:10', reviewerNote:'Approved for one day' },
  ]);

  roomAllocations = signal<RoomAllocation[]>([
    {id:'ra1',roomId:'r1',teacherId:'t1',class:'MCA',section:'A',date:'2024-01-15',startTime:'09:00',endTime:'11:00',purpose:'Lecture',approved:true},
    {id:'ra2',roomId:'r3',teacherId:'t2',class:'MCA',section:'B',date:'2024-01-15',startTime:'11:00',endTime:'13:00',purpose:'Lab Session',approved:true},
    {id:'ra3',roomId:'r2',teacherId:'t3',class:'BCA',section:'A',date:'2024-01-16',startTime:'09:00',endTime:'10:00',purpose:'Lecture',approved:false},
  ]);

  permissions = signal<Permissions>({
    teacher: { viewStudents:true, takeAttendance:true, viewAttendance:true, makeAnnouncements:true, viewTimetable:true, requestRoom:true, markSalary:true },
    student: { viewTimetable:true, viewAttendance:true, viewAnnouncements:true },
  });

  constructor() {
    this.hydrateSignal('teachers', this.teachers);
    this.hydrateSignal('students', this.students);
    this.hydrateSignal('timetable', this.timetable);
    this.hydrateSignal('attendance', this.attendance);
    this.hydrateSignal('teacherAttendance', this.teacherAttendance);
    this.hydrateSignal('announcements', this.announcements);
    this.hydrateSignal('studentPerformance', this.studentPerformance);
    this.hydrateSignal('fees', this.fees);
    this.hydrateSignal('exams', this.exams);
    this.hydrateSignal('examResults', this.examResults);
    this.hydrateSignal('assignments', this.assignments);
    this.hydrateSignal('assignmentSubmissions', this.assignmentSubmissions);
    this.hydrateSignal('notifications', this.notifications);
    this.hydrateSignal('complaints', this.complaints);
    this.hydrateSignal('certificateRequests', this.certificateRequests);
    this.hydrateSignal('leaveRequests', this.leaveRequests);
    this.hydrateSignal('payroll', this.payroll);
    this.hydrateSignal('lessonPlans', this.lessonPlans);

    this.persistSignal('teachers', this.teachers);
    this.persistSignal('students', this.students);
    this.persistSignal('timetable', this.timetable);
    this.persistSignal('attendance', this.attendance);
    this.persistSignal('teacherAttendance', this.teacherAttendance);
    this.persistSignal('announcements', this.announcements);
    this.persistSignal('studentPerformance', this.studentPerformance);
    this.persistSignal('fees', this.fees);
    this.persistSignal('exams', this.exams);
    this.persistSignal('examResults', this.examResults);
    this.persistSignal('assignments', this.assignments);
    this.persistSignal('assignmentSubmissions', this.assignmentSubmissions);
    this.persistSignal('notifications', this.notifications);
    this.persistSignal('complaints', this.complaints);
    this.persistSignal('certificateRequests', this.certificateRequests);
    this.persistSignal('leaveRequests', this.leaveRequests);
    this.persistSignal('payroll', this.payroll);
    this.persistSignal('lessonPlans', this.lessonPlans);
    void this.loadFromBackend();
  }

  // ---- Helpers ----
  getTeacher(id: string) { return this.teachers().find(t => t.id === id); }
  getRoom(id: string)    { return this.rooms().find(r => r.id === id); }
  getStudent(id: string) { return this.students().find(s => s.id === id); }

  approvedTeachers() { return this.teachers().filter(t => t.status === 'approved'); }
  approvedStudents() { return this.students().filter(s => s.status === 'approved'); }
  pendingStudents()  { return this.students().filter(s => s.status === 'pending'); }
  pendingTeachers()  { return this.teachers().filter(t => t.status === 'pending'); }
  pendingTT()        { return this.timetable().filter(t => !t.approved); }
  pendingRooms()     { return this.roomAllocations().filter(r => !r.approved); }
  pendingSalary()    { return this.teacherAttendance().filter(a => a.status === 'pending'); }
  pendingLeaves()    { return this.leaveRequests().filter(r => r.status === 'pending'); }
  totalPending()     { return this.pendingStudents().length + this.pendingTeachers().length + this.pendingTT().length + this.pendingRooms().length + this.pendingSalary().length + this.pendingLeaves().length; }

  // ---- Actions ----
  approveStudent(id: string) { this.students.update(arr => arr.map(s => s.id === id ? {...s, status:'approved'} : s)); this.syncResource('students', this.students()); }
  rejectStudent(id: string)  { this.students.update(arr => arr.filter(s => s.id !== id)); this.syncResource('students', this.students()); }
  approveTeacher(id: string) { this.teachers.update(arr => arr.map(t => t.id === id ? {...t, status:'approved'} : t)); this.syncResource('teachers', this.teachers()); }
  rejectTeacher(id: string)  { this.teachers.update(arr => arr.filter(t => t.id !== id)); this.syncResource('teachers', this.teachers()); }
  approveTT(id: string)      { this.timetable.update(arr => arr.map(t => t.id === id ? {...t, approved:true} : t)); this.syncResource('timetable', this.timetable()); }
  rejectTT(id: string)       { this.timetable.update(arr => arr.filter(t => t.id !== id)); this.syncResource('timetable', this.timetable()); }
  deleteTT(id: string)       { this.timetable.update(arr => arr.filter(t => t.id !== id)); this.syncResource('timetable', this.timetable()); }
  approveRoom(id: string)    { this.roomAllocations.update(arr => arr.map(r => r.id === id ? {...r, approved:true} : r)); this.syncResource('roomAllocations', this.roomAllocations()); }
  rejectRoom(id: string)     { this.roomAllocations.update(arr => arr.filter(r => r.id !== id)); this.syncResource('roomAllocations', this.roomAllocations()); }
  approveSalary(id: string)  { this.teacherAttendance.update(arr => arr.map(a => a.id === id ? {...a, status:'approved'} : a)); this.syncResource('teacherAttendance', this.teacherAttendance()); }
  rejectSalary(id: string)   { this.teacherAttendance.update(arr => arr.map(a => a.id === id ? {...a, status:'rejected'} : a)); this.syncResource('teacherAttendance', this.teacherAttendance()); }
  approveLeave(id: string, reviewerNote = 'Approved') {
    this.leaveRequests.update(arr => arr.map(r => r.id === id ? { ...r, status:'approved', reviewerNote } : r));
    this.syncResource('leaveRequests', this.leaveRequests());
  }
  rejectLeave(id: string, reviewerNote = 'Rejected') {
    this.leaveRequests.update(arr => arr.map(r => r.id === id ? { ...r, status:'rejected', reviewerNote } : r));
    this.syncResource('leaveRequests', this.leaveRequests());
  }

  addStudent(data: Omit<Student,'id'>) { this.students.update(arr => [...arr, {...data, id:uid()}]); this.syncResource('students', this.students()); }
  addTeacher(data: Omit<Teacher,'id'>) { this.teachers.update(arr => [...arr, {...data, id:uid()}]); this.syncResource('teachers', this.teachers()); }
  addTimetable(data: Omit<TimetableEntry,'id'>) { this.timetable.update(arr => [...arr, {...data, id:uid()}]); this.syncResource('timetable', this.timetable()); }
  addRoom(data: Omit<Room,'id'>) { this.rooms.update(arr => [...arr, {...data, id:uid()}]); this.syncResource('rooms', this.rooms()); }
  addRoomAllocation(data: Omit<RoomAllocation,'id'>) { this.roomAllocations.update(arr => [...arr, {...data, id:uid()}]); this.syncResource('roomAllocations', this.roomAllocations()); }
  addAnnouncement(data: Omit<Announcement,'id'>) { this.announcements.update(arr => [{...data, id:uid()}, ...arr]); this.syncResource('announcements', this.announcements()); }
  addLeaveRequest(data: Omit<LeaveRequest,'id'|'submittedAt'|'status'>) {
    this.leaveRequests.update(arr => [{ ...data, id: uid(), submittedAt: nowStr(), status: 'pending' }, ...arr]);
    this.syncResource('leaveRequests', this.leaveRequests());
  }
  addNotification(data: Omit<NotificationItem,'id'|'sentAt'>) {
    this.notifications.update(arr => [{ ...data, id: uid(), sentAt: nowStr() }, ...arr]);
    this.syncResource('notifications', this.notifications());
  }
  addComplaint(data: Omit<ComplaintTicket,'id'|'createdAt'|'status'>) {
    this.complaints.update(arr => [{ ...data, id: uid(), createdAt: nowStr(), status: 'open' }, ...arr]);
    this.syncResource('complaints', this.complaints());
  }
  updateComplaintStatus(id: string, status: ComplaintTicket['status']) {
    this.complaints.update(arr => arr.map(item => item.id === id ? { ...item, status } : item));
    this.syncResource('complaints', this.complaints());
  }
  addCertificateRequest(data: Omit<CertificateRequest,'id'|'requestedAt'|'status'>) {
    this.certificateRequests.update(arr => [{ ...data, id: uid(), requestedAt: nowStr(), status: 'pending' }, ...arr]);
    this.syncResource('certificateRequests', this.certificateRequests());
  }
  updateCertificateStatus(id: string, status: CertificateRequest['status']) {
    this.certificateRequests.update(arr => arr.map(item => item.id === id ? { ...item, status } : item));
    this.syncResource('certificateRequests', this.certificateRequests());
  }
  addLessonPlan(data: Omit<LessonPlan,'id'>) {
    this.lessonPlans.update(arr => [{ ...data, id: uid() }, ...arr]);
    this.syncResource('lessonPlans', this.lessonPlans());
  }
  updateLessonPlanStatus(id: string, status: LessonPlan['status']) {
    this.lessonPlans.update(arr => arr.map(item => item.id === id ? { ...item, status } : item));
    this.syncResource('lessonPlans', this.lessonPlans());
  }
  makeFeePayment(id: string, amount: number, paymentMode: FeeRecord['paymentMode']) {
    this.fees.update(arr => arr.map(item => {
      if (item.id !== id) {
        return item;
      }
      const safeAmount = Math.min(Math.max(amount, 0), item.dueAmount);
      const dueAmount = Math.max(item.dueAmount - safeAmount, 0);
      return {
        ...item,
        paidAmount: item.paidAmount + safeAmount,
        dueAmount,
        status: dueAmount === 0 ? 'paid' : 'partial',
        paymentMode,
        paymentStatus: 'success',
        receiptNo: `RCPT-${Math.random().toString().slice(2, 8)}`
      };
    }));

    const updatedRecord = this.fees().find(item => item.id === id);
    if (updatedRecord) {
      const student = this.getStudent(updatedRecord.studentId);
      this.addNotification({
        title: 'Fee Payment Received',
        body: `Payment of Rs ${amount} recorded for ${updatedRecord.term}. Receipt ${updatedRecord.receiptNo}.`,
        audience: student ? `${student.class}-${student.section}` : 'students',
        type: 'success',
        fromName: 'Finance Office',
      });
      this.syncResource('fees', this.fees());
    }
  }

  updateFeeScholarship(id: string, scholarshipAmount: number) {
    this.fees.update(arr => arr.map(item => {
      if (item.id !== id) {
        return item;
      }
      const safeScholarship = Math.max(scholarshipAmount, 0);
      const dueAmount = Math.max(item.totalAmount - safeScholarship - item.paidAmount, 0);
      return {
        ...item,
        scholarshipAmount: safeScholarship,
        dueAmount,
        status: dueAmount === 0 ? 'paid' : item.paidAmount > 0 ? 'partial' : 'due',
      };
    }));
    this.syncResource('fees', this.fees());
  }

  sendFeeReminder(studentId: string, term: string, amount: number) {
    const student = this.getStudent(studentId);
    const audience = student ? `${student.class}-${student.section}` : 'students';
    this.addNotification({
      title: 'Fee Reminder',
      body: `Pending due of Rs ${amount} for ${term}. Please complete payment before the due date.`,
      audience,
      type: 'warning',
      fromName: 'Finance Office',
    });
  }

  getFeeCollectionSummary() {
    return this.fees().reduce((summary, item) => ({
      total: summary.total + item.totalAmount,
      paid: summary.paid + item.paidAmount,
      due: summary.due + item.dueAmount,
      scholarship: summary.scholarship + (item.scholarshipAmount || 0),
      paidCount: summary.paidCount + (item.status === 'paid' ? 1 : 0),
      dueCount: summary.dueCount + (item.dueAmount > 0 ? 1 : 0),
    }), { total: 0, paid: 0, due: 0, scholarship: 0, paidCount: 0, dueCount: 0 });
  }

  updateTeacherSalary(id: string, salary: number) { this.teachers.update(arr => arr.map(t => t.id === id ? {...t, salary} : t)); }
  updatePermission(role: 'teacher'|'student', key: string, val: boolean) {
    this.permissions.update(p => ({...p, [role]: {...p[role], [key]: val}}));
  }

  submitStudentAttendance(records: Omit<AttendanceRecord,'id'>[]) {
    this.attendance.update(arr => [...arr, ...records.map(r => ({...r, id:uid()}))]);
  }

  submitTeacherPeriod(teacherId: string, periods: number, salary: number) {
    this.teacherAttendance.update(arr => [...arr, {
      id: uid(), date: today(), teacherId, periodsCount: periods,
      salary, status: 'pending', submittedAt: nowStr()
    }]);
  }

  getTimetableFor(cls: string, section: string, approvedOnly = true) {
    return this.timetable().filter(tt => tt.class === cls && tt.section === section && (!approvedOnly || tt.approved));
  }

  getStudentsFor(cls: string, section: string) {
    return this.students().filter(s => s.class === cls && s.section === section && s.status === 'approved');
  }

  getAttendanceStats(studentId: string) {
    const records = this.attendance().filter(a => a.studentId === studentId);
    const present = records.filter(a => a.status === 'present').length;
    const absent  = records.filter(a => a.status === 'absent').length;
    const rate    = records.length > 0 ? Math.round(present / records.length * 100) : 0;
    return { present, absent, total: records.length, rate };
  }

  getTeacherEarnings(teacherId: string) {
    const approved = this.teacherAttendance().filter(ta => ta.teacherId === teacherId && ta.status === 'approved');
    return approved.reduce((sum, ta) => sum + ta.salary, 0);
  }

  getTodayPeriods(teacherId: string) {
    return this.teacherAttendance().filter(ta => ta.teacherId === teacherId && ta.date === today())
               .reduce((sum, ta) => sum + ta.periodsCount, 0);
  }

  getStudentPerformance(studentId: string) {
    return this.studentPerformance().find(item => item.studentId === studentId);
  }

  getFeeSummary(studentId: string) {
    const records = this.fees().filter(item => item.studentId === studentId);
    return records.reduce((summary, record) => ({
      total: summary.total + record.totalAmount,
      paid: summary.paid + record.paidAmount,
      due: summary.due + record.dueAmount,
      recordsCount: summary.recordsCount + 1,
    }), { total: 0, paid: 0, due: 0, recordsCount: 0 });
  }

  getExamResultsForStudent(studentId: string) {
    return this.examResults().filter(item => item.studentId === studentId);
  }

  getAssignmentsForClass(cls: string, section: string) {
    return this.assignments().filter(item => item.class === cls && item.section === section);
  }

  getSubmissionsForAssignment(assignmentId: string) {
    return this.assignmentSubmissions().filter(item => item.assignmentId === assignmentId);
  }

  getStudentAssignmentView(studentId: string) {
    const student = this.getStudent(studentId);
    if (!student) {
      return [];
    }

    return this.getAssignmentsForClass(student.class, student.section).map(assignment => {
      const submission = this.assignmentSubmissions().find(item => item.assignmentId === assignment.id && item.studentId === studentId);
      return { assignment, submission };
    });
  }

  getUpcomingExamsFor(cls: string, section: string) {
    return this.exams()
      .filter(item => item.class === cls && item.section === section)
      .sort((a, b) => `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`));
  }

  getTeacherExamDuties(teacherId: string) {
    return this.exams().filter(item => item.invigilatorId === teacherId);
  }

  getNotificationsFor(audience: string[]) {
    return this.notifications().filter(item => audience.includes(item.audience) || item.audience === 'all');
  }

  getPayrollSummary() {
    const records = this.payroll();
    return records.reduce((summary, record) => ({
      base: summary.base + record.baseSalary,
      deductions: summary.deductions + record.deductions,
      bonus: summary.bonus + record.bonus,
      net: summary.net + record.netSalary,
      pending: summary.pending + (record.status === 'pending' ? 1 : 0),
    }), { base: 0, deductions: 0, bonus: 0, net: 0, pending: 0 });
  }

  getTeacherPayroll(teacherId: string) {
    return this.payroll().filter(item => item.teacherId === teacherId);
  }

  getTeacherClassSummary(teacherId: string) {
    const classes = this.timetable().filter(item => item.teacherId === teacherId && item.approved);
    const uniqueGroups = new Set(classes.map(item => `${item.class}-${item.section}`));
    return {
      totalPeriods: classes.length,
      classesHandled: uniqueGroups.size,
      subjects: new Set(classes.map(item => item.subject)).size,
    };
  }

  getTeacherLessonPlans(teacherId: string) {
    return this.lessonPlans().filter(item => item.teacherId === teacherId)
      .sort((a, b) => `${b.date}${b.subject}`.localeCompare(`${a.date}${a.subject}`));
  }

  private storageAvailable() {
    return typeof window !== 'undefined' && !!window.localStorage;
  }

  private hydrateSignal<T>(key: string, store: { set: (value: T) => void }) {
    if (!this.storageAvailable()) {
      return;
    }

    const saved = window.localStorage.getItem(`${STORAGE_PREFIX}${key}`);
    if (!saved) {
      return;
    }

    try {
      store.set(JSON.parse(saved));
    } catch {
      window.localStorage.removeItem(`${STORAGE_PREFIX}${key}`);
    }
  }

  private persistSignal<T>(key: string, store: () => T) {
    if (!this.storageAvailable()) {
      return;
    }

    effect(() => {
      window.localStorage.setItem(`${STORAGE_PREFIX}${key}`, JSON.stringify(store()));
    });
  }

  private async loadFromBackend() {
    if (typeof fetch === 'undefined') {
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/bootstrap`);
      if (!response.ok) {
        return;
      }
      const db = await response.json();
      this.applyBackendState(db);
    } catch {
      // Fall back to locally persisted state when backend is not running.
    }
  }

  private applyBackendState(db: Record<string, unknown>) {
    if (db['teachers']) this.teachers.set(db['teachers'] as Teacher[]);
    if (db['students']) this.students.set(db['students'] as Student[]);
    if (db['rooms']) this.rooms.set(db['rooms'] as Room[]);
    if (db['timetable']) this.timetable.set(db['timetable'] as TimetableEntry[]);
    if (db['attendance']) this.attendance.set(db['attendance'] as AttendanceRecord[]);
    if (db['teacherAttendance']) this.teacherAttendance.set(db['teacherAttendance'] as TeacherAttendance[]);
    if (db['announcements']) this.announcements.set(db['announcements'] as Announcement[]);
    if (db['studentPerformance']) this.studentPerformance.set(db['studentPerformance'] as StudentPerformance[]);
    if (db['fees']) this.fees.set(db['fees'] as FeeRecord[]);
    if (db['exams']) this.exams.set(db['exams'] as ExamSchedule[]);
    if (db['examResults']) this.examResults.set(db['examResults'] as ExamResult[]);
    if (db['assignments']) this.assignments.set(db['assignments'] as Assignment[]);
    if (db['assignmentSubmissions']) this.assignmentSubmissions.set(db['assignmentSubmissions'] as AssignmentSubmission[]);
    if (db['notifications']) this.notifications.set(db['notifications'] as NotificationItem[]);
    if (db['complaints']) this.complaints.set(db['complaints'] as ComplaintTicket[]);
    if (db['libraryBooks']) this.libraryBooks.set(db['libraryBooks'] as LibraryBook[]);
    if (db['libraryIssues']) this.libraryIssues.set(db['libraryIssues'] as LibraryIssue[]);
    if (db['hostelRecords']) this.hostelRecords.set(db['hostelRecords'] as HostelRecord[]);
    if (db['transportRecords']) this.transportRecords.set(db['transportRecords'] as TransportRecord[]);
    if (db['certificateRequests']) this.certificateRequests.set(db['certificateRequests'] as CertificateRequest[]);
    if (db['events']) this.events.set(db['events'] as EventItem[]);
    if (db['placements']) this.placements.set(db['placements'] as PlacementDrive[]);
    if (db['payroll']) this.payroll.set(db['payroll'] as PayrollRecord[]);
    if (db['lessonPlans']) this.lessonPlans.set(db['lessonPlans'] as LessonPlan[]);
    if (db['leaveRequests']) this.leaveRequests.set(db['leaveRequests'] as LeaveRequest[]);
    if (db['roomAllocations']) this.roomAllocations.set(db['roomAllocations'] as RoomAllocation[]);
    if (db['permissions']) this.permissions.set(db['permissions'] as Permissions);
  }

  private async syncResource(key: string, value: unknown) {
    if (typeof fetch === 'undefined') {
      return;
    }

    try {
      await fetch(`${API_BASE}/resource/${key}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(value),
      });
    } catch {
      // Keep local state working even if backend is not running.
    }
  }
}

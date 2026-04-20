// src/app/shared/services/data.service.ts
import { Injectable, effect, signal } from '@angular/core';
import {
  Teacher, Student, TimetableEntry, Room, RoomAllocation,
  AttendanceRecord, TeacherAttendance, Announcement, Permissions, LeaveRequest, StudentPerformance, FeeRecord,
  ExamSchedule, ExamResult, Assignment, AssignmentSubmission, NotificationItem, ComplaintTicket,
  LibraryBook, LibraryIssue, HostelRecord, TransportRecord, CertificateRequest, EventItem,
  PlacementDrive, PayrollRecord, LessonPlan, CampusAccount, AccessRole, CampusCatalog, CampusAccessRequest
  , AdmissionApplication
  , InstitutionProfile, PortalSettings
} from '../models/models';
import { environment } from '../../../environments/environment';
import { FirebaseDbService } from './firebase-db.service';
import { FirebaseAuthService } from './firebase-auth.service';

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
export const TT_COLORS = ['#1a3a5c','#1a4a3c','#4a1a3c','#3a3a1a','#1a1a4a','#4a1a1a','#2a1a4a','#4a2a1a'];
const DEFAULT_CATALOG: CampusCatalog = {
  classes: ['BCA', 'BBA', 'BCom', 'BA English', 'BA Economics', 'BSc IT', 'BSc CS', 'BSc Mathematics', 'MCA', 'MBA', 'MCom', 'MSc CS', 'MSc Mathematics'],
  sessions: ['2023-24', '2024-25', '2025-26', '2026-27'],
  sections: ['A', 'B', 'C', 'D'],
  departments: ['Administration', 'Academic Affairs', 'Computer Science', 'Information Technology', 'Management', 'Commerce', 'Humanities', 'Mathematics'],
  subjects: ['Data Structures', 'Algorithms', 'Database Management', 'Operating Systems', 'Networks', 'Web Technology', 'Software Engineering', 'Computer Graphics', 'AI/ML', 'Cloud Computing', 'Business Communication', 'Financial Accounting', 'Marketing Management', 'Organizational Behaviour', 'Economics', 'Statistics', 'Discrete Mathematics', 'English Literature'],
  roomPurposes: ['Lecture', 'Lab Session', 'Exam', 'Meeting', 'Seminar', 'Workshop', 'Event'],
  roomTypes: ['Classroom', 'Lab', 'Seminar Hall', 'Staff Room', 'Conference Room', 'Auditorium'],
  announcementAudiences: ['all', 'teachers', 'students', 'BCA-A', 'BCA-B', 'BBA-A', 'BCom-A', 'BSc CS-A', 'MCA-A', 'MBA-A'],
};
const DEFAULT_INSTITUTION_PROFILE: InstitutionProfile = {
  name: 'Smart Classroom Institute of Technology',
  shortName: 'SCIT',
  code: 'SCIT-01',
  email: 'admin@smartclassroom.edu',
  phone: '+91 98765 43210',
  city: 'Pune',
};
const DEFAULT_PORTAL_SETTINGS: PortalSettings = {
  notifications: true,
  feeAlerts: true,
  autoBackup: false,
  maintenanceMode: false,
};
const STORAGE_PREFIX = 'smart-campus:';
const API_BASE = environment.apiBase;

@Injectable({ providedIn: 'root' })
export class DataService {

  teachers = signal<Teacher[]>([]);
  students = signal<Student[]>([]);
  rooms = signal<Room[]>([]);
  timetable = signal<TimetableEntry[]>([]);
  attendance = signal<AttendanceRecord[]>([]);
  teacherAttendance = signal<TeacherAttendance[]>([]);
  announcements = signal<Announcement[]>([]);
  studentPerformance = signal<StudentPerformance[]>([]);
  fees = signal<FeeRecord[]>([]);
  exams = signal<ExamSchedule[]>([]);
  examResults = signal<ExamResult[]>([]);
  assignments = signal<Assignment[]>([]);
  assignmentSubmissions = signal<AssignmentSubmission[]>([]);
  notifications = signal<NotificationItem[]>([]);
  complaints = signal<ComplaintTicket[]>([]);
  libraryBooks = signal<LibraryBook[]>([]);
  libraryIssues = signal<LibraryIssue[]>([]);
  hostelRecords = signal<HostelRecord[]>([]);
  transportRecords = signal<TransportRecord[]>([]);
  certificateRequests = signal<CertificateRequest[]>([]);
  events = signal<EventItem[]>([]);
  placements = signal<PlacementDrive[]>([]);
  payroll = signal<PayrollRecord[]>([]);
  lessonPlans = signal<LessonPlan[]>([]);
  leaveRequests = signal<LeaveRequest[]>([]);
  roomAllocations = signal<RoomAllocation[]>([]);
  accounts = signal<CampusAccount[]>([]);
  accessRequests = signal<CampusAccessRequest[]>([]);
  admissionApplications = signal<AdmissionApplication[]>([]);
  roleAccess = signal<AccessRole[]>([
    { key: 'admin', name: 'Admin', icon: '🧭', access: ['User management', 'Role control', 'Audit logs', 'Backup & restore'] },
    { key: 'hod', name: 'HOD', icon: '👔', access: ['Approvals', 'Timetable', 'Payroll approvals', 'Reports'] },
    { key: 'teacher', name: 'Teacher', icon: '👨‍🏫', access: ['Attendance', 'Assignments', 'Rooms', 'Lesson planner'] },
    { key: 'student', name: 'Student', icon: '👨‍🎓', access: ['Attendance', 'Fees', 'Assignments', 'Complaints'] },
    { key: 'parent', name: 'Parent', icon: '👨‍👩‍👧', access: ['Child attendance', 'Fees', 'Results', 'Progress reports'] },
  ]);
  catalog = signal<CampusCatalog>(DEFAULT_CATALOG);
  institutionProfile = signal<InstitutionProfile>(DEFAULT_INSTITUTION_PROFILE);
  portalSettings = signal<PortalSettings>(DEFAULT_PORTAL_SETTINGS);

  permissions = signal<Permissions>({
    teacher: { viewStudents:true, takeAttendance:true, viewAttendance:true, makeAnnouncements:true, viewTimetable:true, requestRoom:true, markSalary:true },
    student: { viewTimetable:true, viewAttendance:true, viewAnnouncements:true },
  });

  constructor(
    private firebaseDb: FirebaseDbService,
    private firebaseAuth: FirebaseAuthService,
  ) {
    this.hydrateSignal('teachers', this.teachers);
    this.hydrateSignal('students', this.students);
    this.hydrateSignal('rooms', this.rooms);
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
    this.hydrateSignal('libraryBooks', this.libraryBooks);
    this.hydrateSignal('libraryIssues', this.libraryIssues);
    this.hydrateSignal('hostelRecords', this.hostelRecords);
    this.hydrateSignal('transportRecords', this.transportRecords);
    this.hydrateSignal('certificateRequests', this.certificateRequests);
    this.hydrateSignal('events', this.events);
    this.hydrateSignal('placements', this.placements);
    this.hydrateSignal('leaveRequests', this.leaveRequests);
    this.hydrateSignal('payroll', this.payroll);
    this.hydrateSignal('lessonPlans', this.lessonPlans);
    this.hydrateSignal('roomAllocations', this.roomAllocations);
    this.hydrateSignal('accounts', this.accounts);
    this.hydrateSignal('accessRequests', this.accessRequests);
    this.hydrateSignal('admissionApplications', this.admissionApplications);
    this.hydrateSignal('roleAccess', this.roleAccess);
    this.hydrateSignal('catalog', this.catalog);
    this.hydrateSignal('institutionProfile', this.institutionProfile);
    this.hydrateSignal('portalSettings', this.portalSettings);

    this.persistSignal('teachers', this.teachers);
    this.persistSignal('students', this.students);
    this.persistSignal('rooms', this.rooms);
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
    this.persistSignal('libraryBooks', this.libraryBooks);
    this.persistSignal('libraryIssues', this.libraryIssues);
    this.persistSignal('hostelRecords', this.hostelRecords);
    this.persistSignal('transportRecords', this.transportRecords);
    this.persistSignal('certificateRequests', this.certificateRequests);
    this.persistSignal('events', this.events);
    this.persistSignal('placements', this.placements);
    this.persistSignal('leaveRequests', this.leaveRequests);
    this.persistSignal('payroll', this.payroll);
    this.persistSignal('lessonPlans', this.lessonPlans);
    this.persistSignal('roomAllocations', this.roomAllocations);
    this.persistSignal('accounts', this.accounts);
    this.persistSignal('accessRequests', this.accessRequests);
    this.persistSignal('admissionApplications', this.admissionApplications);
    this.persistSignal('roleAccess', this.roleAccess);
    this.persistSignal('catalog', this.catalog);
    this.persistSignal('institutionProfile', this.institutionProfile);
    this.persistSignal('portalSettings', this.portalSettings);
    void this.loadRemoteState();
  }

  refreshRemoteState() {
    return this.loadRemoteState();
  }

  // ---- Helpers ----
  getTeacher(id: string) { return this.teachers().find(t => t.id === id); }
  getRoom(id: string)    { return this.rooms().find(r => r.id === id); }
  getStudent(id: string) { return this.students().find(s => s.id === id); }
  getAccount(loginId: string, role: CampusAccount['role']) { return this.accounts().find(account => account.active && account.role === role && account.loginId === loginId); }
  getAccessRequest(id: string) { return this.accessRequests().find(item => item.id === id); }

  classes() {
    const merged = new Set([
      ...(this.catalog().classes ?? []),
      ...this.students().map(item => item.class),
      ...this.timetable().map(item => item.class),
      ...this.exams().map(item => item.class),
      ...this.assignments().map(item => item.class),
    ]);
    return Array.from(merged).filter(Boolean).sort();
  }

  sessions() {
    const merged = new Set([...(this.catalog().sessions ?? []), ...this.students().map(item => item.session)]);
    return Array.from(merged).filter(Boolean).sort();
  }

  sections() {
    const merged = new Set([
      ...(this.catalog().sections ?? []),
      ...this.students().map(item => item.section),
      ...this.timetable().map(item => item.section),
      ...this.exams().map(item => item.section),
      ...this.assignments().map(item => item.section),
    ]);
    return Array.from(merged).filter(Boolean).sort();
  }

  departments() {
    const merged = new Set([
      ...(this.catalog().departments ?? []),
      ...this.teachers().map(item => item.dept),
      'Administration',
      'Academic Affairs',
    ]);
    return Array.from(merged).filter(Boolean).sort();
  }

  sectionsForClass(cls: string) {
    const sections = new Set(
      this.students()
        .filter(item => !cls || item.class === cls)
        .map(item => item.section)
        .concat(
          this.timetable()
            .filter(item => !cls || item.class === cls)
            .map(item => item.section),
        ),
    );
    if (sections.size === 0) {
      (this.catalog().sections ?? []).forEach(section => sections.add(section));
    }
    return Array.from(sections).filter(Boolean).sort();
  }

  subjects() {
    const merged = new Set([
      ...(this.catalog().subjects ?? []),
      ...this.timetable().map(item => item.subject),
      ...this.assignments().map(item => item.subject),
      ...this.exams().map(item => item.subject),
      ...this.teachers().flatMap(item => item.subjects),
    ]);
    return Array.from(merged).filter(Boolean).sort();
  }

  roomPurposes() {
    return (this.catalog().roomPurposes ?? []).length > 0 ? this.catalog().roomPurposes : DEFAULT_CATALOG.roomPurposes;
  }

  roomTypes() {
    const merged = new Set([...(this.catalog().roomTypes ?? []), ...this.rooms().map(item => item.type)]);
    return Array.from(merged).filter(Boolean).sort();
  }

  announcementTargets(role: 'hod' | 'teacher' = 'hod') {
    const merged = new Set<string>(this.catalog().announcementAudiences ?? []);
    merged.add('all');
    if (role === 'hod') {
      merged.add('teachers');
      merged.add('students');
    }
    this.classes().forEach(cls => {
      this.sectionsForClass(cls).forEach(section => merged.add(`${cls}-${section}`));
    });
    return Array.from(merged).filter(Boolean).sort((a, b) => a.localeCompare(b));
  }

  approvedTeachers() { return this.teachers().filter(t => t.status === 'approved'); }
  approvedStudents() { return this.students().filter(s => s.status === 'approved'); }
  pendingStudents()  { return this.students().filter(s => s.status === 'pending'); }
  pendingTeachers()  { return this.teachers().filter(t => t.status === 'pending'); }
  pendingAccessRequests() { return this.accessRequests().filter(item => item.status === 'pending'); }
  pendingAdmissions() { return this.admissionApplications().filter(item => item.status === 'pending'); }
  pendingTT()        { return this.timetable().filter(t => !t.approved); }
  pendingRooms()     { return this.roomAllocations().filter(r => !r.approved); }
  pendingSalary()    { return this.teacherAttendance().filter(a => a.status === 'pending'); }
  pendingLeaves()    { return this.leaveRequests().filter(r => r.status === 'pending'); }
  totalPending()     { return this.pendingStudents().length + this.pendingTeachers().length + this.pendingAccessRequests().length + this.pendingAdmissions().length + this.pendingTT().length + this.pendingRooms().length + this.pendingSalary().length + this.pendingLeaves().length; }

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
    this.complaints.update(arr => [{ ...data, id: uid(), createdAt: nowStr(), status: 'open', updatedAt: nowStr() }, ...arr]);
    this.syncResource('complaints', this.complaints());
  }
  updateComplaintStatus(id: string, status: ComplaintTicket['status']) {
    this.complaints.update(arr => arr.map(item => item.id === id ? { ...item, status, updatedAt: nowStr() } : item));
    this.syncResource('complaints', this.complaints());
  }
  assignComplaint(id: string, assignedDepartment: string) {
    this.complaints.update(arr => arr.map(item => item.id === id ? { ...item, assignedDepartment, status: 'in_progress', updatedAt: nowStr() } : item));
    this.syncResource('complaints', this.complaints());
  }
  resolveComplaint(id: string, resolutionNote: string) {
    this.complaints.update(arr => arr.map(item => item.id === id ? { ...item, status: 'resolved', resolutionNote, updatedAt: nowStr() } : item));
    this.syncResource('complaints', this.complaints());
  }
  reopenComplaint(id: string) {
    this.complaints.update(arr => arr.map(item => item.id === id ? { ...item, status: 'open', updatedAt: nowStr() } : item));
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
  addTransportRecord(data: Omit<TransportRecord, 'id'>) {
    this.transportRecords.update(arr => [{ ...data, id: uid() }, ...arr]);
    this.syncResource('transportRecords', this.transportRecords());
  }
  updateTransportRecord(id: string, changes: Partial<Omit<TransportRecord, 'id' | 'studentId'>>) {
    this.transportRecords.update(arr => arr.map(item => item.id === id ? { ...item, ...changes } : item));
    this.syncResource('transportRecords', this.transportRecords());
  }
  removeTransportRecord(id: string) {
    this.transportRecords.update(arr => arr.filter(item => item.id !== id));
    this.syncResource('transportRecords', this.transportRecords());
  }
  addLibraryBook(data: Omit<LibraryBook, 'id'>) {
    this.libraryBooks.update(arr => [{ ...data, id: uid() }, ...arr]);
    this.syncResource('libraryBooks', this.libraryBooks());
  }
  issueLibraryBook(bookId: string, userId: string, dueOn: string) {
    const book = this.libraryBooks().find(item => item.id === bookId);
    if (!book) {
      return { ok: false, message: 'Selected book was not found.' };
    }
    if (book.availableCopies <= 0) {
      return { ok: false, message: 'No copies are available for issue.' };
    }
    if (this.libraryIssues().some(item => item.bookId === bookId && item.userId === userId && !item.returnedOn)) {
      return { ok: false, message: 'This student already has an active issue for the selected book.' };
    }
    this.libraryIssues.update(arr => [{
      id: uid(),
      bookId,
      userId,
      issuedOn: today(),
      dueOn,
      fineAmount: 0,
    }, ...arr]);
    this.libraryBooks.update(arr => arr.map(item => item.id === bookId ? { ...item, availableCopies: Math.max(item.availableCopies - 1, 0) } : item));
    this.syncResource('libraryIssues', this.libraryIssues());
    this.syncResource('libraryBooks', this.libraryBooks());
    return { ok: true, message: 'Book issued successfully.' };
  }
  returnLibraryBook(issueId: string) {
    const issue = this.libraryIssues().find(item => item.id === issueId);
    if (!issue || issue.returnedOn) {
      return { ok: false, message: 'This issue record is already closed.' };
    }
    const book = this.libraryBooks().find(item => item.id === issue.bookId);
    const returnedOn = today();
    let fineAmount = issue.fineAmount;
    if (book) {
      const due = new Date(issue.dueOn).getTime();
      const returned = new Date(returnedOn).getTime();
      const overdueDays = Number.isFinite(due) && Number.isFinite(returned) ? Math.max(Math.ceil((returned - due) / 86400000), 0) : 0;
      fineAmount = overdueDays * book.finePerDay;
      this.libraryBooks.update(arr => arr.map(item => item.id === issue.bookId ? { ...item, availableCopies: Math.min(item.availableCopies + 1, item.totalCopies) } : item));
      this.syncResource('libraryBooks', this.libraryBooks());
    }
    this.libraryIssues.update(arr => arr.map(item => item.id === issueId ? { ...item, returnedOn, fineAmount } : item));
    this.syncResource('libraryIssues', this.libraryIssues());
    return { ok: true, message: fineAmount > 0 ? `Book returned with fine Rs ${fineAmount}.` : 'Book returned successfully.' };
  }
  updateLibraryFine(issueId: string, fineAmount: number) {
    this.libraryIssues.update(arr => arr.map(item => item.id === issueId ? { ...item, fineAmount: Math.max(Number(fineAmount) || 0, 0) } : item));
    this.syncResource('libraryIssues', this.libraryIssues());
  }
  addHostelRecord(data: Omit<HostelRecord, 'id'>) {
    this.hostelRecords.update(arr => [{ ...data, id: uid() }, ...arr]);
    this.syncResource('hostelRecords', this.hostelRecords());
  }
  updateHostelRecord(id: string, changes: Partial<Omit<HostelRecord, 'id' | 'studentId'>>) {
    this.hostelRecords.update(arr => arr.map(item => item.id === id ? { ...item, ...changes } : item));
    this.syncResource('hostelRecords', this.hostelRecords());
  }
  removeHostelRecord(id: string) {
    this.hostelRecords.update(arr => arr.filter(item => item.id !== id));
    this.syncResource('hostelRecords', this.hostelRecords());
  }
  addAdmissionApplication(data: Omit<AdmissionApplication, 'id' | 'status' | 'submittedAt'>) {
    this.admissionApplications.update(arr => [{
      ...data,
      id: uid(),
      status: 'pending',
      submittedAt: nowStr(),
    }, ...arr]);
    this.syncResource('admissionApplications', this.admissionApplications());
  }
  approveAdmissionApplication(id: string, reviewerNote = 'Admission approved') {
    const application = this.admissionApplications().find(item => item.id === id);
    if (!application || application.status !== 'pending') {
      return;
    }
    const teacherId = this.approvedTeachers().find(item => item.dept === application.preferredCourse || item.subjects.includes(application.preferredCourse))?.id || this.approvedTeachers()[0]?.id || '';
    const rollNo = `${application.preferredCourse.replace(/\s+/g, '').toUpperCase().slice(0, 4)}${new Date().getFullYear()}${String(this.approvedStudents().length + 1).padStart(3, '0')}`;
    this.students.update(arr => [{
      id: uid(),
      rollNo,
      name: application.name,
      class: application.preferredCourse,
      section: application.preferredSection,
      session: application.session,
      teacherId,
      phone: application.phone,
      status: 'approved',
    }, ...arr]);
    this.syncResource('students', this.students());
    this.admissionApplications.update(arr => arr.map(item => item.id === id ? { ...item, status: 'approved', reviewerNote, allocatedRollNo: rollNo } : item));
    this.syncResource('admissionApplications', this.admissionApplications());
    this.addNotification({
      title: 'Admission Approved',
      body: `${application.name} has been admitted to ${application.preferredCourse} ${application.preferredSection}. Roll number ${rollNo} created.`,
      audience: 'admin',
      type: 'success',
      fromName: 'Admissions Office',
    });
  }
  rejectAdmissionApplication(id: string, reviewerNote = 'Admission rejected') {
    this.admissionApplications.update(arr => arr.map(item => item.id === id ? { ...item, status: 'rejected', reviewerNote } : item));
    this.syncResource('admissionApplications', this.admissionApplications());
  }
  addLessonPlan(data: Omit<LessonPlan,'id'>) {
    this.lessonPlans.update(arr => [{ ...data, id: uid() }, ...arr]);
    this.syncResource('lessonPlans', this.lessonPlans());
  }
  addAccessRequest(data: Omit<CampusAccessRequest, 'id' | 'status' | 'submittedAt'>) {
    const request = { ...data, id: uid(), status: 'pending' as const, submittedAt: nowStr() };
    this.accessRequests.update(arr => [request, ...arr]);
    void this.syncAccessRequest(request);
  }
  addCatalogValue(key: keyof CampusCatalog, value: string) {
    const trimmed = value.trim();
    if (!trimmed) {
      return;
    }
    this.catalog.update(current => {
      const next = new Set([...(current[key] ?? []), trimmed]);
      return { ...current, [key]: Array.from(next).sort() };
    });
    this.syncResource('catalog', this.catalog());
  }
  async createManagedAccount(data: {
    role: CampusAccount['role'];
    loginId: string;
    password: string;
    name: string;
    phone?: string;
    empId?: string;
    dept?: string;
    class?: string;
    section?: string;
    session?: string;
    teacherId?: string;
    childRollNo?: string;
  }) {
    const role = data.role;
    const loginId = data.loginId.trim();
    const name = data.name.trim();
    const password = data.password.trim();

    if (!role || !loginId || !name || !password) {
      return { ok: false, message: 'Role, login ID, name, and password are required.' };
    }

    if (password.length < 6) {
      return { ok: false, message: 'Password must be at least 6 characters long.' };
    }

    if (this.accounts().some(account => account.role === role && account.loginId === loginId)) {
      return { ok: false, message: 'An active account already exists with this login ID.' };
    }

    let linkedTeacherId = '';
    let linkedStudentId = '';
    let childId = '';

    if (role === 'teacher') {
      const existingTeacher = this.teachers().find(item => item.email === loginId);
      linkedTeacherId = existingTeacher?.id || uid();
      if (!existingTeacher) {
        this.teachers.update(arr => [...arr, {
          id: linkedTeacherId,
          name,
          empId: data.empId || `EMP${Date.now().toString().slice(-4)}`,
          email: loginId,
          phone: data.phone || '',
          dept: data.dept || this.departments()[0] || 'Computer Science',
          type: 'full',
          salary: 0,
          subjects: [],
          status: 'approved',
        }]);
        await this.syncResource('teachers', this.teachers());
      } else if (existingTeacher.status !== 'approved') {
        this.approveTeacher(existingTeacher.id);
      }
    }

    if (role === 'student') {
      const existingStudent = this.students().find(item => item.rollNo === loginId);
      linkedStudentId = existingStudent?.id || uid();
      if (!existingStudent) {
        this.students.update(arr => [...arr, {
          id: linkedStudentId,
          rollNo: loginId,
          name,
          class: data.class || this.classes()[0] || '',
          section: data.section || this.sections()[0] || 'A',
          session: data.session || this.sessions()[0] || '',
          teacherId: data.teacherId || this.approvedTeachers()[0]?.id || '',
          phone: data.phone || '',
          status: 'approved',
        }]);
        await this.syncResource('students', this.students());
      } else if (existingStudent.status !== 'approved') {
        this.approveStudent(existingStudent.id);
      }
    }

    if (role === 'parent') {
      childId = this.students().find(item => item.rollNo === data.childRollNo)?.id || '';
      if (!childId) {
        return { ok: false, message: 'A valid child roll number is required for parent accounts.' };
      }
    }

    if (this.firebaseAuth.isEnabled()) {
      const created = await this.firebaseAuth.createUser(this.firebaseAuth.authEmail(loginId, role), password);
      if (!created) {
        return { ok: false, message: 'Unable to create Firebase login for this user. Check if the email or roll-based login already exists.' };
      }
    }

    this.accounts.update(arr => [...arr, {
      id: uid(),
      role,
      loginId,
      password,
      name,
      email: loginId,
      empId: data.empId,
      rollNo: role === 'student' ? loginId : undefined,
      class: data.class,
      section: data.section,
      linkedTeacherId: linkedTeacherId || undefined,
      linkedStudentId: linkedStudentId || undefined,
      childId: childId || undefined,
      active: true,
    }]);
    await this.syncResource('accounts', this.accounts());

    return { ok: true, message: `${role.toUpperCase()} account created successfully.` };
  }
  async deactivateManagedAccount(accountId: string) {
    const account = this.accounts().find(item => item.id === accountId);
    if (!account) {
      return { ok: false, message: 'Account not found.' };
    }

    if (!account.active) {
      return { ok: false, message: 'This account is already inactive.' };
    }

    this.accounts.update(arr => arr.map(item => item.id === accountId ? { ...item, active: false } : item));
    await this.syncResource('accounts', this.accounts());

    if (account.role === 'teacher' && account.linkedTeacherId) {
      this.teachers.update(arr => arr.map(item => item.id === account.linkedTeacherId ? { ...item, status: 'rejected' } : item));
      await this.syncResource('teachers', this.teachers());
    }

    if (account.role === 'student' && account.linkedStudentId) {
      this.students.update(arr => arr.map(item => item.id === account.linkedStudentId ? { ...item, status: 'rejected' } : item));
      await this.syncResource('students', this.students());
    }

    return { ok: true, message: `${account.name} has been removed from active college access.` };
  }
  removeCatalogValue(key: keyof CampusCatalog, value: string) {
    this.catalog.update(current => ({
      ...current,
      [key]: (current[key] ?? []).filter(item => item !== value),
    }));
    this.syncResource('catalog', this.catalog());
  }
  updateInstitutionProfile(changes: Partial<InstitutionProfile>) {
    this.institutionProfile.update(current => ({ ...current, ...changes }));
    this.syncResource('institutionProfile', this.institutionProfile());
  }
  updatePortalSetting<K extends keyof PortalSettings>(key: K, value: PortalSettings[K]) {
    this.portalSettings.update(current => ({ ...current, [key]: value }));
    this.syncResource('portalSettings', this.portalSettings());
  }
  approveAccessRequest(id: string, reviewerNote = 'Approved and activated') {
    const request = this.getAccessRequest(id);
    if (!request || request.status !== 'pending') {
      return;
    }

    let linkedTeacherId = '';
    let linkedStudentId = '';
    let childId = '';

    if (request.role === 'student') {
      const existingStudent = this.students().find(item => item.rollNo === request.loginId);
      linkedStudentId = existingStudent?.id || uid();
      if (!existingStudent) {
        this.students.update(arr => [...arr, {
          id: linkedStudentId,
          rollNo: request.loginId,
          name: request.name,
          class: request.class || this.classes()[0] || '',
          section: request.section || this.sections()[0] || 'A',
          session: request.session || this.sessions()[0] || '',
          teacherId: request.teacherId || this.approvedTeachers()[0]?.id || '',
          phone: request.phone,
          status: 'approved',
        }]);
        this.syncResource('students', this.students());
      } else {
        this.approveStudent(existingStudent.id);
      }
    }

    if (request.role === 'teacher') {
      const existingTeacher = this.teachers().find(item => item.email === request.loginId);
      linkedTeacherId = existingTeacher?.id || uid();
      if (!existingTeacher) {
        this.teachers.update(arr => [...arr, {
          id: linkedTeacherId,
          name: request.name,
          empId: request.empId || `EMP${Date.now().toString().slice(-4)}`,
          email: request.loginId,
          phone: request.phone,
          dept: request.dept || this.departments()[0] || 'Computer Science',
          type: 'full',
          salary: 0,
          subjects: [],
          status: 'approved',
        }]);
        this.syncResource('teachers', this.teachers());
      } else {
        this.approveTeacher(existingTeacher.id);
      }
    }

    if (request.role === 'parent' && request.childRollNo) {
      childId = this.students().find(item => item.rollNo === request.childRollNo)?.id || '';
    }

    if (!this.accounts().some(account => account.role === request.role && account.loginId === request.loginId)) {
      this.accounts.update(arr => [...arr, {
        id: uid(),
        role: request.role,
        loginId: request.loginId,
        password: request.password,
        name: request.name,
        email: request.role === 'student' ? request.loginId : request.loginId,
        empId: request.empId,
        rollNo: request.role === 'student' ? request.loginId : undefined,
        class: request.class,
        section: request.section,
        linkedTeacherId: linkedTeacherId || undefined,
        linkedStudentId: linkedStudentId || undefined,
        childId: childId || undefined,
        active: true,
      }]);
      this.syncResource('accounts', this.accounts());
    }

    if (this.firebaseAuth.isEnabled()) {
      void this.firebaseAuth.createUser(this.firebaseAuth.authEmail(request.loginId, request.role), request.password);
    }

    this.accessRequests.update(arr => arr.map(item => item.id === id ? { ...item, status: 'approved', reviewerNote } : item));
    const updatedRequest = this.getAccessRequest(id);
    if (updatedRequest) {
      void this.syncAccessRequest(updatedRequest);
    }
  }
  rejectAccessRequest(id: string, reviewerNote = 'Request rejected') {
    this.accessRequests.update(arr => arr.map(item => item.id === id ? { ...item, status: 'rejected', reviewerNote } : item));
    const updatedRequest = this.getAccessRequest(id);
    if (updatedRequest) {
      void this.syncAccessRequest(updatedRequest);
    }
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
    this.syncResource('permissions', this.permissions());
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
  upsertExamResult(data: Omit<ExamResult, 'id'> & { id?: string }) {
    const existing = data.id ? this.examResults().find(item => item.id === data.id) : this.examResults().find(item => item.studentId === data.studentId && item.examId === data.examId && item.subject === data.subject);
    if (existing) {
      this.examResults.update(arr => arr.map(item => item.id === existing.id ? { ...item, ...data, id: existing.id } : item));
    } else {
      this.examResults.update(arr => [{ ...data, id: uid() }, ...arr]);
    }
    this.syncResource('examResults', this.examResults());
  }
  publishHallTicket(examId: string, published = true) {
    this.exams.update(arr => arr.map(item => item.id === examId ? { ...item, hallTicketPublished: published } : item));
    this.syncResource('exams', this.exams());
  }
  getExamAnalyticsFor(cls: string, section: string) {
    const exams = this.exams().filter(item => item.class === cls && item.section === section);
    const results = this.examResults().filter(item => exams.some(exam => exam.id === item.examId));
    const subjectMap = new Map<string, { total: number; count: number }>();
    results.forEach(item => {
      const current = subjectMap.get(item.subject) || { total: 0, count: 0 };
      current.total += item.marksObtained / item.maxMarks * 100;
      current.count += 1;
      subjectMap.set(item.subject, current);
    });
    return Array.from(subjectMap.entries()).map(([subject, summary]) => ({
      subject,
      average: Math.round(summary.total / Math.max(summary.count, 1)),
    })).sort((a, b) => b.average - a.average);
  }
  getTopPerformersFor(cls: string, section: string) {
    const students = this.getStudentsFor(cls, section);
    return students.map(student => {
      const results = this.getExamResultsForStudent(student.id);
      const average = results.length ? Math.round(results.reduce((sum, item) => sum + item.marksObtained / item.maxMarks * 100, 0) / results.length) : 0;
      return { student, average };
    }).sort((a, b) => b.average - a.average).slice(0, 5);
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

  exportSnapshot() {
    return {
      teachers: this.teachers(),
      students: this.students(),
      rooms: this.rooms(),
      timetable: this.timetable(),
      attendance: this.attendance(),
      teacherAttendance: this.teacherAttendance(),
      announcements: this.announcements(),
      studentPerformance: this.studentPerformance(),
      fees: this.fees(),
      exams: this.exams(),
      examResults: this.examResults(),
      assignments: this.assignments(),
      assignmentSubmissions: this.assignmentSubmissions(),
      notifications: this.notifications(),
      complaints: this.complaints(),
      libraryBooks: this.libraryBooks(),
      libraryIssues: this.libraryIssues(),
      hostelRecords: this.hostelRecords(),
      transportRecords: this.transportRecords(),
      certificateRequests: this.certificateRequests(),
      events: this.events(),
      placements: this.placements(),
      payroll: this.payroll(),
      lessonPlans: this.lessonPlans(),
      leaveRequests: this.leaveRequests(),
      roomAllocations: this.roomAllocations(),
      accounts: this.accounts(),
      accessRequests: this.accessRequests(),
      admissionApplications: this.admissionApplications(),
      roleAccess: this.roleAccess(),
      catalog: this.catalog(),
      permissions: this.permissions(),
      institutionProfile: this.institutionProfile(),
      portalSettings: this.portalSettings(),
    };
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

  private async loadRemoteState() {
    if (this.firebaseDb.isEnabled()) {
      const firebaseState = await this.firebaseDb.loadDatabase<Record<string, unknown>>();
      if (firebaseState) {
        this.applyBackendState(firebaseState);
        return;
      }
    }

    await this.loadFromBackend();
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
    if (db['teachers']) this.teachers.set(this.asArray<Teacher>(db['teachers']));
    if (db['students']) this.students.set(this.asArray<Student>(db['students']));
    if (db['rooms']) this.rooms.set(this.asArray<Room>(db['rooms']));
    if (db['timetable']) this.timetable.set(this.asArray<TimetableEntry>(db['timetable']));
    if (db['attendance']) this.attendance.set(this.asArray<AttendanceRecord>(db['attendance']));
    if (db['teacherAttendance']) this.teacherAttendance.set(this.asArray<TeacherAttendance>(db['teacherAttendance']));
    if (db['announcements']) this.announcements.set(this.asArray<Announcement>(db['announcements']));
    if (db['studentPerformance']) this.studentPerformance.set(this.asArray<StudentPerformance>(db['studentPerformance']));
    if (db['fees']) this.fees.set(this.asArray<FeeRecord>(db['fees']));
    if (db['exams']) this.exams.set(this.asArray<ExamSchedule>(db['exams']));
    if (db['examResults']) this.examResults.set(this.asArray<ExamResult>(db['examResults']));
    if (db['assignments']) this.assignments.set(this.asArray<Assignment>(db['assignments']));
    if (db['assignmentSubmissions']) this.assignmentSubmissions.set(this.asArray<AssignmentSubmission>(db['assignmentSubmissions']));
    if (db['notifications']) this.notifications.set(this.asArray<NotificationItem>(db['notifications']));
    if (db['complaints']) this.complaints.set(this.asArray<ComplaintTicket>(db['complaints']));
    if (db['libraryBooks']) this.libraryBooks.set(this.asArray<LibraryBook>(db['libraryBooks']));
    if (db['libraryIssues']) this.libraryIssues.set(this.asArray<LibraryIssue>(db['libraryIssues']));
    if (db['hostelRecords']) this.hostelRecords.set(this.asArray<HostelRecord>(db['hostelRecords']));
    if (db['transportRecords']) this.transportRecords.set(this.asArray<TransportRecord>(db['transportRecords']));
    if (db['certificateRequests']) this.certificateRequests.set(this.asArray<CertificateRequest>(db['certificateRequests']));
    if (db['events']) this.events.set(this.asArray<EventItem>(db['events']));
    if (db['placements']) this.placements.set(this.asArray<PlacementDrive>(db['placements']));
    if (db['payroll']) this.payroll.set(this.asArray<PayrollRecord>(db['payroll']));
    if (db['lessonPlans']) this.lessonPlans.set(this.asArray<LessonPlan>(db['lessonPlans']));
    if (db['leaveRequests']) this.leaveRequests.set(this.asArray<LeaveRequest>(db['leaveRequests']));
    if (db['roomAllocations']) this.roomAllocations.set(this.asArray<RoomAllocation>(db['roomAllocations']));
    if (db['permissions']) this.permissions.set(db['permissions'] as Permissions);
    if (db['accounts']) this.accounts.set(this.asArray<CampusAccount>(db['accounts']));
    if (db['accessRequests']) this.accessRequests.set(this.asArray<CampusAccessRequest>(db['accessRequests']));
    if (db['admissionApplications']) this.admissionApplications.set(this.asArray<AdmissionApplication>(db['admissionApplications']));
    if (db['roleAccess']) this.roleAccess.set(this.asArray<AccessRole>(db['roleAccess']));
    if (db['catalog']) this.catalog.set({ ...DEFAULT_CATALOG, ...(db['catalog'] as CampusCatalog) });
    if (db['institutionProfile']) this.institutionProfile.set({ ...DEFAULT_INSTITUTION_PROFILE, ...(db['institutionProfile'] as InstitutionProfile) });
    if (db['portalSettings']) this.portalSettings.set({ ...DEFAULT_PORTAL_SETTINGS, ...(db['portalSettings'] as PortalSettings) });
  }

  private async syncResource(key: string, value: unknown) {
    if (this.firebaseDb.isEnabled()) {
      const synced = await this.firebaseDb.writeResource(key, value);
      if (synced) {
        return;
      }
    }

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

  private async syncAccessRequest(request: CampusAccessRequest) {
    if (this.firebaseDb.isEnabled()) {
      const synced = await this.firebaseDb.upsertResourceItem('accessRequests', request.id, request);
      if (synced) {
        return;
      }
    }

    await this.syncResource('accessRequests', this.accessRequests());
  }

  private asArray<T>(value: unknown) {
    if (Array.isArray(value)) {
      return value as T[];
    }

    if (value && typeof value === 'object') {
      return Object.values(value as Record<string, T>);
    }

    return [];
  }
}

import { Injectable } from '@angular/core';
import { User } from '../models/models';
import { DataService } from './data.service';

export interface AiInsight {
  title: string;
  summary: string;
  severity: 'info' | 'warning' | 'success' | 'danger';
  link?: string;
  linkLabel?: string;
}

export interface AiAnswer {
  title: string;
  summary: string;
  bullets: string[];
  actions: Array<{ label: string; link: string }>;
}

@Injectable({ providedIn: 'root' })
export class CampusAiService {
  constructor(private data: DataService) {}

  getQuickPrompts(role: User['role']) {
    const prompts: Record<User['role'], string[]> = {
      admin: [
        'Show campus risks today',
        'Which modules need attention?',
        'How are fee collections doing?',
        'Which admissions or complaints need action?'
      ],
      hod: [
        'Show academic risks for the department',
        'Who needs approval today?',
        'What timetable issues should I fix?',
        'Which results and admissions need review?'
      ],
      teacher: [
        'What should I focus on today?',
        'Which students are at risk?',
        'Show my class workload'
      ],
      student: [
        'How am I doing this week?',
        'What should I complete first?',
        'Do I have any risks?'
      ],
      parent: [
        'How is my child performing?',
        'What should we act on now?',
        'Show fee and attendance risks'
      ],
    };

    return prompts[role] ?? prompts.student;
  }

  getInsights(role: User['role'], user?: User | null): AiInsight[] {
    const feeSummary = this.data.getFeeCollectionSummary();
    const pendingApprovals = this.data.totalPending();
    const openComplaints = this.data.complaints().filter(item => item.status !== 'resolved').length;
    const hallTicketsPending = this.data.exams().filter(item => !item.hallTicketPublished).length;
    const pendingAdmissions = this.data.pendingAdmissions().length;

    if (role === 'admin') {
      return [
        {
          title: 'Campus approvals need review',
          summary: `${pendingApprovals} approval items are waiting across admissions, payroll, rooms, and leaves.`,
          severity: pendingApprovals > 4 ? 'danger' : 'warning',
          link: '/admin/users',
          linkLabel: 'Review approvals',
        },
        {
          title: 'Fee recovery opportunity',
          summary: `Outstanding dues stand at Rs ${feeSummary.due}. ${feeSummary.dueCount} records still need follow-up.`,
          severity: feeSummary.due > 0 ? 'warning' : 'success',
          link: '/admin/finance',
          linkLabel: 'Open finance desk',
        },
        {
          title: 'Campus operations watch',
          summary: `${openComplaints} open complaint(s), ${pendingAdmissions} admission request(s), and ${hallTicketsPending} exam schedule item(s) still need closure.`,
          severity: openComplaints > 0 || hallTicketsPending > 0 ? 'info' : 'success',
          link: '/admin/operations',
          linkLabel: 'View operations',
        },
      ];
    }

    if (role === 'hod') {
      return [
        {
          title: 'Academic approvals pending',
          summary: `${pendingAdmissions} admissions, ${this.data.pendingStudents().length} students, ${this.data.pendingTeachers().length} teachers, and ${this.data.pendingLeaves().length} leave request(s) need review.`,
          severity: pendingApprovals > 0 ? 'warning' : 'success',
          link: '/hod/admissions',
          linkLabel: 'Open approvals',
        },
        {
          title: 'Timetable health',
          summary: `${this.data.pendingTT().length} timetable item(s) and ${this.data.pendingRooms().length} room allocation request(s) are still unresolved.`,
          severity: this.data.pendingTT().length > 0 ? 'danger' : 'info',
          link: '/hod/timetable',
          linkLabel: 'Check timetable',
        },
        {
          title: 'Exam publishing',
          summary: `${hallTicketsPending} exam record(s) still need hall tickets or readiness checks.`,
          severity: hallTicketsPending > 0 ? 'warning' : 'success',
          link: '/hod/exams',
          linkLabel: 'Open exams',
        },
      ];
    }

    if (role === 'teacher') {
      const teacherId = user?.id || '';
      const classSummary = this.data.getTeacherClassSummary(teacherId);
      const lessonPlans = this.data.getTeacherLessonPlans(teacherId);
      const pendingPlans = lessonPlans.filter(item => item.status === 'planned').length;
      const duties = this.data.getTeacherExamDuties(teacherId).length;
      return [
        {
          title: 'Teaching load snapshot',
          summary: `You are handling ${classSummary.totalPeriods} approved periods across ${classSummary.classesHandled} class groups.`,
          severity: classSummary.totalPeriods > 10 ? 'warning' : 'info',
          link: '/teacher/timetable',
          linkLabel: 'Open timetable',
        },
        {
          title: 'Lesson plan backlog',
          summary: `${pendingPlans} lesson plan(s) are still in planned state and ${duties} exam duty slot(s) are assigned.`,
          severity: pendingPlans > 2 ? 'warning' : 'success',
          link: '/teacher/planner',
          linkLabel: 'Open planner',
        },
        {
          title: 'Class performance watch',
          summary: `${this.data.approvedStudents().filter(item => item.teacherId === teacherId).length} student(s) are mapped to you for academic support.`,
          severity: 'info',
          link: '/teacher/progress',
          linkLabel: 'Check progress',
        },
      ];
    }

    if (role === 'parent') {
      const childId = user?.childId || '';
      const attendance = this.data.getAttendanceStats(childId);
      const fee = this.data.getFeeSummary(childId);
      const performance = this.data.getStudentPerformance(childId);
      return [
        {
          title: 'Attendance health',
          summary: `Current attendance is ${attendance.rate}%. ${attendance.rate < 75 ? 'Support is recommended to avoid shortage risk.' : 'Attendance is in a healthy range.'}`,
          severity: attendance.rate < 75 ? 'danger' : 'success',
          link: '/parent/attendance',
          linkLabel: 'View attendance',
        },
        {
          title: 'Academic performance',
          summary: `Average marks are ${performance?.marksAverage || 0}% with ${performance?.assignmentsPending || 0} pending assignment(s).`,
          severity: (performance?.marksAverage || 0) < 65 ? 'warning' : 'info',
          link: '/parent/results',
          linkLabel: 'View results',
        },
        {
          title: 'Fee readiness',
          summary: `Current fee due is Rs ${fee.due}. ${fee.due > 0 ? 'A payment follow-up is recommended.' : 'No active due amount.'}`,
          severity: fee.due > 0 ? 'warning' : 'success',
          link: '/parent/fees',
          linkLabel: 'Open fees',
        },
      ];
    }

    const studentId = user?.id || '';
    const attendance = this.data.getAttendanceStats(studentId);
    const fee = this.data.getFeeSummary(studentId);
    const performance = this.data.getStudentPerformance(studentId);
    const exams = user?.class && user?.section ? this.data.getUpcomingExamsFor(user.class, user.section) : [];
    return [
      {
        title: 'Attendance watch',
        summary: `Your attendance is ${attendance.rate}%. ${attendance.rate < 75 ? 'You should improve it immediately.' : 'You are in a safer zone.'}`,
        severity: attendance.rate < 75 ? 'danger' : 'success',
        link: '/student/attendance',
        linkLabel: 'Open attendance',
      },
      {
        title: 'Academic to-do',
        summary: `${performance?.assignmentsPending || 0} assignment(s) are pending and ${exams.length} exam slot(s) are coming up.`,
        severity: (performance?.assignmentsPending || 0) > 2 ? 'warning' : 'info',
        link: '/student/assignments',
        linkLabel: 'View assignments',
      },
      {
        title: 'Fee status',
        summary: `Your current due amount is Rs ${fee.due}. ${fee.due > 0 ? 'Please plan payment before the due date.' : 'All active fee records are clear.'}`,
        severity: fee.due > 0 ? 'warning' : 'success',
        link: '/student/fees',
        linkLabel: 'Open fee portal',
      },
    ];
  }

  ask(question: string, role: User['role'], user?: User | null): AiAnswer {
    const text = question.trim().toLowerCase();
    if (!text) {
      return this.defaultAnswer(role, user);
    }

    if (text.includes('fee') || text.includes('payment')) {
      return this.feeAnswer(role, user);
    }
    if (text.includes('attendance')) {
      return this.attendanceAnswer(role, user);
    }
    if (text.includes('exam') || text.includes('result')) {
      return this.examAnswer(role, user);
    }
    if (text.includes('admission') || text.includes('complaint')) {
      return this.operationsAnswer(role);
    }
    if (text.includes('risk') || text.includes('alert')) {
      return this.riskAnswer(role, user);
    }
    if (text.includes('timetable') || text.includes('class')) {
      return this.timetableAnswer(role, user);
    }

    return this.defaultAnswer(role, user);
  }

  private defaultAnswer(role: User['role'], user?: User | null): AiAnswer {
    const insights = this.getInsights(role, user);
    return {
      title: 'Campus AI Summary',
      summary: 'Here is a quick operational reading based on live campus data in the portal.',
      bullets: insights.map(item => item.summary),
      actions: insights.filter(item => item.link).map(item => ({ label: item.linkLabel || item.title, link: item.link! })),
    };
  }

  private feeAnswer(role: User['role'], user?: User | null): AiAnswer {
    const campus = this.data.getFeeCollectionSummary();
    if (role === 'student') {
      const fee = this.data.getFeeSummary(user?.id || '');
      return {
        title: 'Student Fee Status',
        summary: `You have paid Rs ${fee.paid} out of Rs ${fee.total}.`,
        bullets: [
          `Current due amount: Rs ${fee.due}.`,
          fee.due > 0 ? 'A payment reminder is active for your account.' : 'No fee risk is active right now.',
          'Use the fee portal to download receipts and track scholarship impact.',
        ],
        actions: [{ label: 'Open fee portal', link: '/student/fees' }],
      };
    }

    if (role === 'parent') {
      const fee = this.data.getFeeSummary(user?.childId || '');
      return {
        title: 'Parent Fee Overview',
        summary: `Your child has Rs ${fee.due} pending in current fee records.`,
        bullets: [
          `Total booked: Rs ${fee.total}.`,
          `Paid so far: Rs ${fee.paid}.`,
          fee.due > 0 ? 'A finance follow-up is recommended before the due date.' : 'The current fee ledger is clear.',
        ],
        actions: [{ label: 'View child fee status', link: '/parent/fees' }],
      };
    }

    return {
      title: 'Campus Fee Health',
      summary: `Campus collection stands at Rs ${campus.paid} with Rs ${campus.due} still outstanding.`,
      bullets: [
        `${campus.paidCount} fee record(s) are fully paid.`,
        `${campus.dueCount} record(s) still have pending dues.`,
        `Scholarships granted so far: Rs ${campus.scholarship}.`,
      ],
      actions: [
        {
          label: role === 'admin' ? 'Open finance control' : role === 'hod' ? 'Open payroll' : 'Open finance',
          link: role === 'admin' ? '/admin/finance' : role === 'hod' ? '/hod/salary' : '/student/fees'
        },
      ],
    };
  }

  private operationsAnswer(role: User['role']): AiAnswer {
    const admissions = this.data.pendingAdmissions().length;
    const complaints = this.data.complaints().filter(item => item.status !== 'resolved').length;
    return {
      title: 'Operations Queue',
      summary: role === 'admin' || role === 'hod'
        ? `There are ${admissions} admission request(s) and ${complaints} complaint ticket(s) still active.`
        : `Admissions and complaints are being tracked centrally with live status updates.`,
      bullets: [
        `${admissions} admissions are waiting for review or onboarding.`,
        `${complaints} complaint ticket(s) are still open or in progress.`,
        'Use the admin and HOD workspaces to clear pending service and academic operations.',
      ],
      actions: [
        { label: 'Open admissions', link: '/hod/admissions' },
        { label: 'Open complaint desk', link: '/admin/complaints' },
      ],
    };
  }

  private attendanceAnswer(role: User['role'], user?: User | null): AiAnswer {
    if (role === 'student') {
      const stats = this.data.getAttendanceStats(user?.id || '');
      return {
        title: 'Attendance Insight',
        summary: `Your attendance is ${stats.rate}% across ${stats.total} tracked classes.`,
        bullets: [
          `Present: ${stats.present}.`,
          `Absent: ${stats.absent}.`,
          stats.rate < 75 ? 'You are below the usual eligibility threshold and should improve urgently.' : 'Attendance is healthy right now.',
        ],
        actions: [{ label: 'Open attendance', link: '/student/attendance' }],
      };
    }

    if (role === 'parent') {
      const stats = this.data.getAttendanceStats(user?.childId || '');
      return {
        title: 'Child Attendance Insight',
        summary: `Attendance is ${stats.rate}% across ${stats.total} tracked classes.`,
        bullets: [
          `Present classes: ${stats.present}.`,
          `Absent classes: ${stats.absent}.`,
          stats.rate < 75 ? 'Parent intervention is recommended.' : 'No immediate attendance concern is visible.',
        ],
        actions: [{ label: 'View attendance details', link: '/parent/attendance' }],
      };
    }

    return {
      title: 'Attendance Operations',
      summary: 'Attendance monitoring is active across student and parent modules.',
      bullets: [
        'Use reports to identify low-attendance risk and intervention candidates.',
        'Combine attendance with marks and assignments for stronger academic action.',
        'Mobile-friendly attendance views are already available for student and parent workflows.',
      ],
      actions: [
        { label: role === 'teacher' ? 'Take attendance' : '/hod/attendance', link: role === 'teacher' ? '/teacher/attendance' : '/hod/attendance' },
      ],
    };
  }

  private examAnswer(role: User['role'], user?: User | null): AiAnswer {
    if (role === 'student') {
      const me = user;
      const exams = me?.class && me?.section ? this.data.getUpcomingExamsFor(me.class, me.section) : [];
      const results = this.data.getExamResultsForStudent(me?.id || '');
      return {
        title: 'Exam Readiness',
        summary: `${exams.length} upcoming exam(s) and ${results.length} published result record(s) were found.`,
        bullets: [
          exams[0] ? `Next exam: ${exams[0].subject} on ${exams[0].date}.` : 'No upcoming exam is currently scheduled.',
          results.length ? `Latest published subject: ${results[0].subject}.` : 'No result record is published yet.',
          'Use the results page to track marks and hall-ticket readiness.',
        ],
        actions: [{ label: 'Open results', link: '/student/results' }],
      };
    }

    return {
      title: 'Exam Operations',
      summary: `${this.data.exams().length} exam schedule record(s) are active in the system.`,
      bullets: [
        `${this.data.exams().filter(item => item.hallTicketPublished).length} exam(s) already have hall tickets published.`,
        `${this.data.exams().filter(item => !item.hallTicketPublished).length} exam(s) still need publishing action.`,
        'You can use the exam module to manage seating, halls, and invigilator readiness.',
      ],
      actions: [
        { label: role === 'hod' ? 'Open exam management' : 'View results', link: role === 'hod' ? '/hod/exams' : role === 'parent' ? '/parent/results' : '/student/results' },
      ],
    };
  }

  private riskAnswer(role: User['role'], user?: User | null): AiAnswer {
    const insights = this.getInsights(role, user).filter(item => item.severity === 'danger' || item.severity === 'warning');
    return {
      title: 'Risk Radar',
      summary: insights.length ? `${insights.length} active risk signal(s) need attention.` : 'No major risk signal is currently active.',
      bullets: insights.length ? insights.map(item => item.summary) : ['Core fee, attendance, timetable, and approval indicators are stable right now.'],
      actions: insights.filter(item => item.link).map(item => ({ label: item.linkLabel || item.title, link: item.link! })),
    };
  }

  private timetableAnswer(role: User['role'], user?: User | null): AiAnswer {
    if (role === 'teacher') {
      const summary = this.data.getTeacherClassSummary(user?.id || '');
      return {
        title: 'Teaching Timetable',
        summary: `You are scheduled for ${summary.totalPeriods} approved period(s) across ${summary.classesHandled} class group(s).`,
        bullets: [
          `${summary.subjects} subject area(s) are currently assigned.`,
          'Use the planner to align topics with the upcoming schedule.',
          'Attendance and timetable views are already linked for class execution.',
        ],
        actions: [{ label: 'Open my timetable', link: '/teacher/timetable' }],
      };
    }

    if (role === 'student') {
      const me = user;
      const classes = me?.class && me?.section ? this.data.getTimetableFor(me.class, me.section) : [];
      return {
        title: 'Student Schedule View',
        summary: `${classes.length} timetable entry(s) are active for your class group.`,
        bullets: [
          classes[0] ? `First visible slot: ${classes[0].day} ${classes[0].time} for ${classes[0].subject}.` : 'No timetable is currently assigned.',
          'Watch assignment and exam dates alongside timetable slots for better planning.',
          'Room and teacher details are available in the timetable view.',
        ],
        actions: [{ label: 'Open my timetable', link: '/student/timetable' }],
      };
    }

    return {
      title: 'Timetable Intelligence',
      summary: `${this.data.pendingTT().length} timetable item(s) still need attention in the academic workflow.`,
      bullets: [
        `${this.data.pendingRooms().length} room request(s) are waiting for allocation or approval.`,
        'Timetable, room allocation, and exam modules are already linked operationally.',
        'This is the best place to check scheduling friction before it becomes a classroom issue.',
      ],
      actions: [{ label: 'Open timetable module', link: role === 'hod' ? '/hod/timetable' : '/admin/operations' }],
    };
  }
}

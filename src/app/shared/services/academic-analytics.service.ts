import { Injectable } from '@angular/core';
import { DataService } from './data.service';
import { TimetableIntelligenceService } from './timetable-intelligence.service';

@Injectable({ providedIn: 'root' })
export class AcademicAnalyticsService {
  constructor(
    private data: DataService,
    private timetableIntelligence: TimetableIntelligenceService,
  ) {}

  getHodKpis() {
    const approvedStudents = this.data.approvedStudents();
    const approvedTeachers = this.data.approvedTeachers();
    const approvedTimetable = this.data.timetable().filter(item => item.approved);
    const approvedRooms = this.data.roomAllocations().filter(item => item.approved);
    const totalRoomHours = this.data.rooms().length * 6 * 5;
    const roomUsage = totalRoomHours > 0 ? Math.round((approvedTimetable.length / totalRoomHours) * 100) : 0;
    const classCoverage = this.timetableIntelligence.getSections()
      .map(section => this.timetableIntelligence.getWeeklyStats(section.class, section.section).coverage);
    const avgCoverage = classCoverage.length ? Math.round(classCoverage.reduce((sum, item) => sum + item, 0) / classCoverage.length) : 0;

    return {
      totalStudents: approvedStudents.length,
      totalTeachers: approvedTeachers.length,
      pendingApprovals: this.data.totalPending(),
      activeAnnouncements: this.data.announcements().length,
      roomUsage,
      avgCoverage,
      approvedRoomRequests: approvedRooms.length,
      pendingLeaves: this.data.pendingLeaves().length,
    };
  }

  getAtRiskStudents(limit = 5) {
    return this.data.approvedStudents()
      .map(student => {
        const attendance = this.data.getAttendanceStats(student.id);
        const performance = this.data.getStudentPerformance(student.id);
        const riskScore =
          (attendance.rate < 75 ? 35 : 10) +
          ((performance?.marksAverage ?? 50) < 65 ? 30 : 10) +
          ((performance?.assignmentsPending ?? 0) > 2 ? 20 : 5) +
          ((performance?.engagement ?? 50) < 70 ? 15 : 5);

        return {
          student,
          attendanceRate: attendance.rate,
          marksAverage: performance?.marksAverage ?? 0,
          assignmentsPending: performance?.assignmentsPending ?? 0,
          engagement: performance?.engagement ?? 0,
          riskScore,
          level: riskScore >= 80 ? 'high' : riskScore >= 55 ? 'medium' : 'low',
        };
      })
      .sort((a, b) => b.riskScore - a.riskScore)
      .slice(0, limit);
  }

  getTeacherInsights(limit = 5) {
    return this.data.approvedTeachers()
      .map(teacher => {
        const assigned = this.data.timetable().filter(item => item.teacherId === teacher.id && item.approved).length;
        const punctualityBase = Math.min(assigned * 8 + 40, 96);
        const classesCompleted = Math.min(assigned * 6, 100);
        const engagement = Math.min(teacher.subjects.length * 18 + 30, 95);

        return {
          teacher,
          assignedPeriods: assigned,
          classesCompleted,
          punctuality: punctualityBase,
          engagement,
          loadStatus: assigned >= 10 ? 'overloaded' : assigned >= 6 ? 'balanced' : 'underused',
        };
      })
      .sort((a, b) => b.assignedPeriods - a.assignedPeriods)
      .slice(0, limit);
  }

  getDepartmentAlerts() {
    const alerts: Array<{ title: string; body: string; tone: 'danger' | 'warning' | 'info' | 'success' }> = [];
    const conflicts = this.timetableIntelligence.getConflicts();
    const atRisk = this.getAtRiskStudents(3);

    if (conflicts.length > 0) {
      alerts.push({
        title: 'Timetable conflicts detected',
        body: `${conflicts.length} schedule issue(s) need HOD review before final approval.`,
        tone: 'danger',
      });
    }

    if (this.data.pendingLeaves().length > 0) {
      alerts.push({
        title: 'Leave approvals pending',
        body: `${this.data.pendingLeaves().length} leave request(s) are waiting for approval.`,
        tone: 'warning',
      });
    }

    if (atRisk.some(item => item.level === 'high')) {
      alerts.push({
        title: 'High-risk students identified',
        body: `${atRisk.filter(item => item.level === 'high').length} students need intervention based on attendance and performance.`,
        tone: 'warning',
      });
    }

    if (alerts.length === 0) {
      alerts.push({
        title: 'Operations look healthy',
        body: 'No immediate department risks detected across timetable, leave, or student performance.',
        tone: 'success',
      });
    }

    return alerts;
  }
}

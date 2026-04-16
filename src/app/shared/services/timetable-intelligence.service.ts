import { Injectable } from '@angular/core';
import { TimetableConflict, TimetableEntry, TimetableSuggestion } from '../models/models';
import { DAYS, DataService, PERIODS, PERIOD_TIMES } from './data.service';

@Injectable({ providedIn: 'root' })
export class TimetableIntelligenceService {
  constructor(private data: DataService) {}

  getSections() {
    const seen = new Set<string>();
    const sections: Array<{ class: string; section: string }> = [];

    for (const student of this.data.students()) {
      const key = `${student.class}::${student.section}`;
      if (!seen.has(key)) {
        seen.add(key);
        sections.push({ class: student.class, section: student.section });
      }
    }

    for (const entry of this.data.timetable()) {
      const key = `${entry.class}::${entry.section}`;
      if (!seen.has(key)) {
        seen.add(key);
        sections.push({ class: entry.class, section: entry.section });
      }
    }

    for (const cls of this.data.classes()) {
      const availableSections = this.data.sectionsForClass(cls);
      const sectionsToAdd = availableSections.length > 0 ? availableSections : ['A'];
      for (const section of sectionsToAdd) {
        const key = `${cls}::${section}`;
        if (!seen.has(key)) {
          seen.add(key);
          sections.push({ class: cls, section });
        }
      }
    }

    return sections.sort((a, b) => `${a.class}${a.section}`.localeCompare(`${b.class}${b.section}`));
  }

  getWeeklyStats(cls: string, section: string) {
    const entries = this.data.getTimetableFor(cls, section, false);
    const approvedEntries = entries.filter(entry => entry.approved);
    const totalSlots = DAYS.length * PERIODS.length;
    const filledSlots = approvedEntries.length;
    const pendingSlots = entries.filter(entry => !entry.approved).length;
    const coverage = totalSlots > 0 ? Math.round((filledSlots / totalSlots) * 100) : 0;

    return {
      totalSlots,
      filledSlots,
      pendingSlots,
      coverage,
      uniqueTeachers: new Set(approvedEntries.map(entry => entry.teacherId)).size,
      uniqueRooms: new Set(approvedEntries.map(entry => entry.roomId)).size,
    };
  }

  getTeacherLoad() {
    return this.data.approvedTeachers()
      .map(teacher => {
        const classes = this.data.timetable().filter(entry => entry.approved && entry.teacherId === teacher.id);
        return {
          teacherId: teacher.id,
          teacherName: teacher.name,
          weeklyPeriods: classes.length,
          subjects: teacher.subjects.length,
          status: classes.length >= 10 ? 'busy' : classes.length >= 6 ? 'balanced' : 'light',
        };
      })
      .sort((a, b) => b.weeklyPeriods - a.weeklyPeriods);
  }

  getConflicts(entries = this.data.timetable()) {
    const conflicts: TimetableConflict[] = [];
    const bySlot = new Map<string, TimetableEntry[]>();

    for (const entry of entries) {
      const slotKey = `${entry.day}::${entry.period}`;
      bySlot.set(slotKey, [...(bySlot.get(slotKey) ?? []), entry]);
    }

    for (const [slotKey, slotEntries] of bySlot.entries()) {
      const [day, periodText] = slotKey.split('::');
      const period = Number(periodText);

      conflicts.push(...this.collectConflictsForGroup(slotEntries, day, period, 'teacher'));
      conflicts.push(...this.collectConflictsForGroup(slotEntries, day, period, 'room'));
      conflicts.push(...this.collectConflictsForGroup(slotEntries, day, period, 'class'));
    }

    return conflicts.sort((a, b) => {
      if (a.severity !== b.severity) {
        return a.severity === 'high' ? -1 : 1;
      }
      return DAYS.indexOf(a.day) - DAYS.indexOf(b.day) || a.period - b.period;
    });
  }

  getConflictsForEntry(draft: Omit<TimetableEntry, 'id'>, excludeId?: string) {
    const draftEntry: TimetableEntry = { ...draft, id: '__draft__' };
    const entries = this.data.timetable().filter(entry => entry.id !== excludeId);
    return this.getConflicts([...entries, draftEntry]).filter(conflict => conflict.entryIds.includes('__draft__'));
  }

  suggestSlots(draft: Pick<TimetableEntry, 'class' | 'section' | 'subject'>, limit = 3) {
    const sectionStrength = this.data.getStudentsFor(draft.class, draft.section).length || 30;
    const capableTeachers = this.data.approvedTeachers()
      .filter(teacher => teacher.subjects.includes(draft.subject))
      .sort((a, b) => this.getTeacherApprovedLoad(a.id) - this.getTeacherApprovedLoad(b.id));

    if (capableTeachers.length === 0) {
      return [];
    }

    const suitableRooms = this.data.rooms()
      .filter(room => room.capacity >= sectionStrength && room.type !== 'Staff Room')
      .sort((a, b) => a.capacity - b.capacity);

    const suggestions: TimetableSuggestion[] = [];

    for (const day of DAYS) {
      for (const period of PERIODS) {
        const classBusy = this.data.timetable().some(entry =>
          entry.approved &&
          entry.class === draft.class &&
          entry.section === draft.section &&
          entry.day === day &&
          entry.period === period
        );

        if (classBusy) {
          continue;
        }

        for (const teacher of capableTeachers) {
          const teacherBusy = this.data.timetable().some(entry =>
            entry.approved &&
            entry.teacherId === teacher.id &&
            entry.day === day &&
            entry.period === period
          );

          if (teacherBusy) {
            continue;
          }

          const room = suitableRooms.find(candidate => !this.data.timetable().some(entry =>
            entry.approved &&
            entry.roomId === candidate.id &&
            entry.day === day &&
            entry.period === period
          ));

          if (!room) {
            continue;
          }

          const teacherLoad = this.getTeacherApprovedLoad(teacher.id);
          const roomSlack = room.capacity - sectionStrength;
          const score = 100 - teacherLoad * 4 - Math.min(roomSlack, 40);

          suggestions.push({
            day,
            period,
            time: PERIOD_TIMES[period],
            teacherId: teacher.id,
            roomId: room.id,
            score,
            reasons: [
              `${teacher.name} is free in this slot`,
              `Room ${room.number} fits the expected class size`,
              `${teacher.name} currently has ${teacherLoad} approved periods this week`,
            ],
          });

          break;
        }
      }
    }

    return suggestions
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  }

  private getTeacherApprovedLoad(teacherId: string) {
    return this.data.timetable().filter(entry => entry.approved && entry.teacherId === teacherId).length;
  }

  private collectConflictsForGroup(
    entries: TimetableEntry[],
    day: string,
    period: number,
    type: TimetableConflict['type']
  ) {
    const grouped = new Map<string, TimetableEntry[]>();
    const conflicts: TimetableConflict[] = [];

    for (const entry of entries) {
      const key =
        type === 'teacher'
          ? entry.teacherId
          : type === 'room'
            ? entry.roomId
            : `${entry.class}::${entry.section}`;
      grouped.set(key, [...(grouped.get(key) ?? []), entry]);
    }

    for (const [key, group] of grouped.entries()) {
      if (group.length < 2) {
        continue;
      }

      const message = this.buildConflictMessage(type, key, day, period, group.length);
      conflicts.push({
        type,
        severity: type === 'class' ? 'high' : 'medium',
        day,
        period,
        message,
        entryIds: group.map(entry => entry.id),
      });
    }

    return conflicts;
  }

  private buildConflictMessage(
    type: TimetableConflict['type'],
    key: string,
    day: string,
    period: number,
    count: number
  ) {
    if (type === 'teacher') {
      const teacher = this.data.getTeacher(key);
      return `${teacher?.name ?? 'Teacher'} is assigned to ${count} classes on ${day} period ${period}.`;
    }

    if (type === 'room') {
      const room = this.data.getRoom(key);
      return `Room ${room?.number ?? key} is double-booked on ${day} period ${period}.`;
    }

    const [cls, section] = key.split('::');
    return `${cls} ${section} has overlapping timetable entries on ${day} period ${period}.`;
  }
}

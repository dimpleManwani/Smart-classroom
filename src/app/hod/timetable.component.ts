// src/app/hod/timetable.component.ts
import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService, DAYS, PERIODS, PERIOD_TIMES } from '../shared/services/data.service';
import { TimetableGridComponent } from '../shared/components/timetable-grid.component';
import { TimetableIntelligenceService } from '../shared/services/timetable-intelligence.service';
import { TimetableConflict, TimetableSuggestion } from '../shared/models/models';

@Component({
  selector: 'app-timetable',
  standalone: true,
  imports: [CommonModule, FormsModule, TimetableGridComponent],
  template: `
    <div class="page-header">
      <div>
        <div class="page-title">Timetable Management</div>
        <div class="page-subtitle">Create, validate and optimize class schedules</div>
      </div>
      <button class="btn btn-primary" (click)="showAdd.set(true)">+ Add Period</button>
    </div>

    <div class="flex gap-8 mb-16">
      <select style="width:150px" [(ngModel)]="cls">
        <option *ngFor="let c of data.classes()" [value]="c">{{c}}</option>
      </select>
      <select style="width:120px" [(ngModel)]="sec">
        <option *ngFor="let section of data.sectionsForClass(cls)" [value]="section">Section {{section}}</option>
      </select>
    </div>

    <div class="grid-4 mb-16">
      <div class="stat-card blue">
        <div class="stat-num">{{stats().coverage}}%</div>
        <div class="stat-label">Weekly Coverage</div>
        <div class="stat-icon">📊</div>
      </div>
      <div class="stat-card green">
        <div class="stat-num">{{stats().filledSlots}}</div>
        <div class="stat-label">Approved Slots</div>
        <div class="stat-icon">✅</div>
      </div>
      <div class="stat-card gold">
        <div class="stat-num">{{stats().pendingSlots}}</div>
        <div class="stat-label">Pending Approvals</div>
        <div class="stat-icon">⏳</div>
      </div>
      <div class="stat-card red">
        <div class="stat-num">{{allConflicts().length}}</div>
        <div class="stat-label">Schedule Conflicts</div>
        <div class="stat-icon">⚠️</div>
      </div>
    </div>

    <div class="grid-2 mb-16">
      <div class="card">
        <div class="card-title">Smart Health Check</div>
        <div class="alert alert-success" *ngIf="allConflicts().length === 0">
          No timetable clashes detected across teachers, rooms, or sections.
        </div>
        <div class="conflict-list" *ngIf="allConflicts().length > 0">
          <div class="conflict-item" *ngFor="let conflict of allConflicts().slice(0, 5)">
            <span class="badge" [class.badge-danger]="conflict.severity === 'high'" [class.badge-warning]="conflict.severity !== 'high'">
              {{conflict.type | titlecase}}
            </span>
            <div>
              <div class="conflict-message">{{conflict.message}}</div>
              <div class="conflict-meta">{{conflict.day}} • Period {{conflict.period}}</div>
            </div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-title">Faculty Load Balance</div>
        <div class="teacher-load" *ngFor="let load of teacherLoad().slice(0, 4)">
          <div>
            <div class="teacher-name">{{load.teacherName}}</div>
            <div class="teacher-meta">{{load.weeklyPeriods}} periods this week</div>
          </div>
          <span class="badge" [class.badge-danger]="load.status === 'busy'" [class.badge-info]="load.status === 'balanced'" [class.badge-gray]="load.status === 'light'">
            {{load.status}}
          </span>
        </div>
      </div>
    </div>

    <app-timetable-grid [cls]="cls" [section]="sec" />

    <div class="card mt-16">
      <div class="card-title">All Entries — {{cls}} {{sec}}</div>
      <div class="alert alert-info" *ngIf="entries().length === 0">No timetable entries for this class.</div>
      <div class="table-wrap" *ngIf="entries().length > 0">
        <table>
          <thead><tr><th>Day</th><th>Period</th><th>Time</th><th>Subject</th><th>Teacher</th><th>Room</th><th>Status</th><th>Risk</th><th>Action</th></tr></thead>
          <tbody>
            <tr *ngFor="let tt of entries()">
              <td>{{tt.day}}</td><td>{{tt.period}}</td><td>{{tt.time}}</td>
              <td><b>{{tt.subject}}</b></td>
              <td>{{data.getTeacher(tt.teacherId)?.name || '?'}}</td>
              <td>{{data.getRoom(tt.roomId) ? '#'+data.getRoom(tt.roomId)!.number : '?'}}</td>
              <td><span class="badge" [class.badge-success]="tt.approved" [class.badge-warning]="!tt.approved">{{tt.approved ? 'Approved' : 'Pending'}}</span></td>
              <td>
                <span class="badge badge-danger" *ngIf="entryConflicts(tt.id).length > 0">{{entryConflicts(tt.id).length}} issue(s)</span>
                <span class="badge badge-success" *ngIf="entryConflicts(tt.id).length === 0">Clear</span>
              </td>
              <td>
                <div class="flex gap-4">
                  <button class="btn btn-sm btn-success" *ngIf="!tt.approved" (click)="data.approveTT(tt.id)">Approve</button>
                  <button class="btn btn-sm btn-danger" (click)="confirmDelete(tt.id)">Delete</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Add Modal -->
    <div class="modal-overlay" *ngIf="showAdd()" (click)="showAdd.set(false)">
      <div class="modal" (click)="$event.stopPropagation()">
        <div class="modal-header"><div class="modal-title">+ Add Timetable Entry</div><button class="modal-close" (click)="showAdd.set(false)">✕</button></div>
        <div class="form-row">
          <div class="form-group"><label>Class</label><select [(ngModel)]="ne.class"><option *ngFor="let c of data.classes()" [value]="c">{{c}}</option></select></div>
          <div class="form-group"><label>Section</label><select [(ngModel)]="ne.section"><option *ngFor="let section of data.sectionsForClass(ne.class)" [value]="section">{{section}}</option></select></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label>Day</label><select [(ngModel)]="ne.day"><option *ngFor="let d of days" [value]="d">{{d}}</option></select></div>
          <div class="form-group"><label>Period</label>
            <select [(ngModel)]="ne.period" (change)="onPeriodChange()">
              <option *ngFor="let p of periods" [value]="p">Period {{p}} ({{periodTimes[p]}})</option>
            </select>
          </div>
        </div>
        <div class="form-group"><label>Subject</label><select [(ngModel)]="ne.subject"><option *ngFor="let s of data.subjects()" [value]="s">{{s}}</option></select></div>
        <div class="form-row">
          <div class="form-group"><label>Teacher</label>
            <select [(ngModel)]="ne.teacherId"><option *ngFor="let t of data.approvedTeachers()" [value]="t.id">{{t.name}}</option></select>
          </div>
          <div class="form-group"><label>Room</label>
            <select [(ngModel)]="ne.roomId"><option *ngFor="let r of data.rooms()" [value]="r.id">#{{r.number}} ({{r.type}})</option></select>
          </div>
        </div>
        <div class="alert alert-danger" *ngIf="draftConflicts().length > 0">
          <div><b>Conflict detected</b></div>
          <div *ngFor="let conflict of draftConflicts()">{{conflict.message}}</div>
        </div>
        <div class="card smart-box">
          <div class="card-title">Smart Suggestions</div>
          <div class="alert alert-info" *ngIf="suggestions().length === 0">
            No clean suggestion found for this subject yet. Try another subject or approve more teachers.
          </div>
          <div class="suggestion" *ngFor="let suggestion of suggestions()">
            <div>
              <div class="suggestion-title">{{suggestion.day}} • Period {{suggestion.period}} • {{suggestion.time}}</div>
              <div class="suggestion-meta">{{teacherName(suggestion.teacherId)}} • Room #{{roomNumber(suggestion.roomId)}}</div>
              <div class="suggestion-reason">{{suggestion.reasons[0]}}</div>
            </div>
            <button class="btn btn-sm btn-outline" (click)="applySuggestion(suggestion)">Use</button>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" (click)="showAdd.set(false)">Cancel</button>
          <button class="btn btn-primary" (click)="addEntry()">Submit for Approval</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .conflict-list, .teacher-load { display: grid; gap: 12px; }
    .conflict-item, .teacher-load, .suggestion {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 12px;
      padding: 12px;
      border: 1px solid var(--border);
      border-radius: var(--radius2);
      background: var(--surface2);
    }
    .conflict-message, .teacher-name, .suggestion-title {
      font-size: 13px;
      font-weight: 600;
      color: var(--text);
    }
    .conflict-meta, .teacher-meta, .suggestion-meta, .suggestion-reason {
      font-size: 12px;
      color: var(--text2);
      margin-top: 4px;
    }
    .smart-box { margin-top: 16px; }
  `]
})
export class TimetableComponent {
  cls = '';
  sec = 'A';
  days = DAYS;
  periods = PERIODS;
  periodTimes = PERIOD_TIMES;
  showAdd = signal(false);
  ne: any = { class:'', section:'A', day:'Monday', period:1, time:'9:00-10:00', subject:'', teacherId:'', roomId:'', approved:false };

  constructor(public data: DataService, private intelligence: TimetableIntelligenceService) {
    this.cls = data.classes()[0] || '';
    this.sec = data.sectionsForClass(this.cls)[0] || 'A';
    this.ne.class = this.cls;
    this.ne.section = this.sec;
    this.ne.subject = data.subjects()[0] || '';
    this.ne.teacherId = data.approvedTeachers()[0]?.id || '';
    this.ne.roomId = data.rooms()[0]?.id || '';
  }

  onPeriodChange() { this.ne.time = this.periodTimes[this.ne.period]; }
  entries() { return this.data.timetable().filter(tt => tt.class === this.cls && tt.section === this.sec); }
  confirmDelete(id: string) { if (confirm('Delete this entry?')) this.data.deleteTT(id); }
  stats() { return this.intelligence.getWeeklyStats(this.cls, this.sec); }
  allConflicts() { return this.intelligence.getConflicts(); }
  teacherLoad() { return this.intelligence.getTeacherLoad(); }
  entryConflicts(id: string) { return this.allConflicts().filter(conflict => conflict.entryIds.includes(id)); }
  draftConflicts(): TimetableConflict[] { return this.intelligence.getConflictsForEntry({ ...this.ne }); }
  suggestions(): TimetableSuggestion[] {
    return this.intelligence.suggestSlots({
      class: this.ne.class,
      section: this.ne.section,
      subject: this.ne.subject,
    });
  }
  teacherName(id: string) { return this.data.getTeacher(id)?.name ?? 'Unknown teacher'; }
  roomNumber(id: string) { return this.data.getRoom(id)?.number ?? '?'; }
  applySuggestion(suggestion: TimetableSuggestion) {
    this.ne.day = suggestion.day;
    this.ne.period = suggestion.period;
    this.ne.time = suggestion.time;
    this.ne.teacherId = suggestion.teacherId;
    this.ne.roomId = suggestion.roomId;
  }
  addEntry() {
    if (this.draftConflicts().length > 0) {
      alert('This entry creates a timetable conflict. Use a suggested slot or change the teacher/room.');
      return;
    }
    this.data.addTimetable({ ...this.ne }); this.showAdd.set(false);
    alert('Entry added. Pending HOD approval.');
  }
}

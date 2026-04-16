// src/app/shared/components/timetable-grid.component.ts
import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataService, DAYS, PERIODS, PERIOD_TIMES, TT_COLORS } from '../services/data.service';

@Component({
  selector: 'app-timetable-grid',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="card mb-16">
      <div class="card-title">📅 Timetable: {{cls}} — Section {{section}}</div>
      <div class="tt-grid" [style.grid-template-rows]="'auto ' + 'auto '.repeat(periods.length)">
        <!-- Header -->
        <div class="tt-header">
          <div class="tt-cell tt-period">Period / Day</div>
          <div class="tt-cell tt-period" *ngFor="let d of days">{{d.slice(0,3)}}</div>
        </div>
        <!-- Rows -->
        <div class="tt-row" *ngFor="let p of periods">
          <div class="tt-cell tt-period">
            <div>P{{p}}</div>
            <div style="font-size:9px;margin-top:2px">{{periodTimes[p].split('-')[0]}}</div>
          </div>
          <div class="tt-cell" *ngFor="let d of days">
            <ng-container *ngIf="getEntry(d, p) as entry; else empty">
              <div class="tt-class-cell" [style.background]="getCellBg(entry.subject)" [style.border]="'1px solid ' + getCellBorder(entry.subject)">
                <div class="name">{{entry.subject}}</div>
                <div class="meta">{{getTeacherName(entry.teacherId)}}</div>
                <div class="meta">{{getRoomNum(entry.roomId)}}</div>
              </div>
            </ng-container>
            <ng-template #empty><div class="tt-empty">—</div></ng-template>
          </div>
        </div>
      </div>
    </div>
  `
})
export class TimetableGridComponent {
  @Input() cls = 'MCA';
  @Input() section = 'A';

  days = DAYS;
  periods = PERIODS;
  periodTimes = PERIOD_TIMES;

  constructor(private data: DataService) {}

  getEntry(day: string, period: number) {
    return this.data.getTimetableFor(this.cls, this.section)
      .find(tt => tt.day === day && tt.period === period) ?? null;
  }

  getCellBg(subject: string) {
    const subjects = this.data.subjects();
    const i = Math.max(subjects.indexOf(subject), 0) % TT_COLORS.length;
    return TT_COLORS[i] + '20';
  }
  getCellBorder(subject: string) {
    const subjects = this.data.subjects();
    const i = Math.max(subjects.indexOf(subject), 0) % TT_COLORS.length;
    return TT_COLORS[i] + '60';
  }
  getTeacherName(id: string) {
    const t = this.data.getTeacher(id);
    return t ? t.name.split(' ').slice(-1)[0] : '?';
  }
  getRoomNum(id: string) {
    const r = this.data.getRoom(id);
    return r ? '#' + r.number : '';
  }
}

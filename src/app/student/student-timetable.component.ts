// src/app/student/student-timetable.component.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../shared/services/auth.service';
import { DataService } from '../shared/services/data.service';
import { TimetableGridComponent } from '../shared/components/timetable-grid.component';

@Component({
  selector: 'app-student-timetable',
  standalone: true,
  imports: [CommonModule, TimetableGridComponent],
  template: `
    <div class="page-header">
      <div>
        <div class="page-title">My Timetable</div>
        <div class="page-subtitle" *ngIf="myData()">{{myData()!.class}} — Section {{myData()!.section}}</div>
      </div>
    </div>
    <div class="alert alert-info" *ngIf="!myData()">Student data not found.</div>
    <app-timetable-grid *ngIf="myData()" [cls]="myData()!.class" [section]="myData()!.section" />
  `
})
export class StudentTimetableComponent {
  constructor(public auth: AuthService, public data: DataService) {}
  myData() { return this.data.getStudent(this.auth.currentUser()?.id || ''); }
}

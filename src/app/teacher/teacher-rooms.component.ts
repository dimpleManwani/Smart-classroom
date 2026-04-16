// src/app/teacher/teacher-rooms.component.ts
import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../shared/services/auth.service';
import { DataService, today } from '../shared/services/data.service';

@Component({
  selector: 'app-teacher-rooms',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-header">
      <div><div class="page-title">Room Allocation</div><div class="page-subtitle">Request and view classroom allocations</div></div>
      <button class="btn btn-primary" (click)="openRequest()">+ Request Room</button>
    </div>

    <div class="grid-3 mb-24">
      <div *ngFor="let rm of data.rooms()" class="room-card">
        <div class="room-num">#{{rm.number}}</div>
        <div class="room-type">{{rm.type}} · {{rm.capacity}} seats</div>
        <div class="flex gap-4 mt-8" style="flex-wrap:wrap">
          <span class="chip" *ngFor="let f of rm.features">{{f}}</span>
        </div>
        <button class="btn btn-primary btn-sm mt-8 w-full" (click)="openRequest(rm.id)">Request This Room</button>
      </div>
    </div>

    <div class="card">
      <div class="card-title">My Room Requests</div>
      <div class="alert alert-success" *ngIf="message()">{{message()}}</div>
      <div class="alert alert-danger" *ngIf="error()">{{error()}}</div>
      <div class="alert alert-info" *ngIf="myAllocations().length === 0">No room requests yet.</div>
      <div class="table-wrap" *ngIf="myAllocations().length > 0">
        <table>
          <thead><tr><th>Room</th><th>Class</th><th>Date</th><th>Time</th><th>Purpose</th><th>Status</th></tr></thead>
          <tbody>
            <tr *ngFor="let ra of myAllocations()">
              <td>{{data.getRoom(ra.roomId) ? '#'+data.getRoom(ra.roomId)!.number : '?'}}</td>
              <td>{{ra.class}} {{ra.section}}</td><td>{{ra.date}}</td>
              <td>{{ra.startTime}} – {{ra.endTime}}</td><td>{{ra.purpose}}</td>
              <td><span class="badge" [class.badge-success]="ra.approved" [class.badge-warning]="!ra.approved">{{ra.approved ? 'Approved' : 'Pending'}}</span></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Request Modal -->
    <div class="modal-overlay" *ngIf="showModal()" (click)="showModal.set(false)">
      <div class="modal" (click)="$event.stopPropagation()">
        <div class="modal-header"><div class="modal-title">Request Room Allocation</div><button class="modal-close" (click)="showModal.set(false)">✕</button></div>
        <div class="form-group"><label>Room</label>
          <select [(ngModel)]="nr.roomId"><option *ngFor="let r of data.rooms()" [value]="r.id">#{{r.number}} ({{r.type}})</option></select>
        </div>
        <div class="form-row">
          <div class="form-group"><label>Class</label><select [(ngModel)]="nr.class"><option *ngFor="let c of data.classes()" [value]="c">{{c}}</option></select></div>
          <div class="form-group"><label>Section</label><select [(ngModel)]="nr.section"><option *ngFor="let section of data.sectionsForClass(nr.class)" [value]="section">{{section}}</option></select></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label>Date</label><input type="date" [(ngModel)]="nr.date" /></div>
          <div class="form-group"><label>Purpose</label>
            <select [(ngModel)]="nr.purpose"><option *ngFor="let p of data.roomPurposes()" [value]="p">{{p}}</option></select>
          </div>
        </div>
        <div class="form-row">
          <div class="form-group"><label>Start Time</label><input type="time" [(ngModel)]="nr.startTime" /></div>
          <div class="form-group"><label>End Time</label><input type="time" [(ngModel)]="nr.endTime" /></div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" (click)="showModal.set(false)">Cancel</button>
          <button class="btn btn-primary" (click)="sendRequest()">Send Request</button>
        </div>
      </div>
    </div>
  `
})
export class TeacherRoomsComponent {
  showModal = signal(false);
  message = signal('');
  error = signal('');
  nr: any = { roomId:'', teacherId:'', class:'MCA', section:'A', date: today(), startTime:'09:00', endTime:'10:00', purpose:'Lecture', approved:false };

  constructor(public auth: AuthService, public data: DataService) {}

  uid() { return this.auth.currentUser()?.id || ''; }
  myAllocations() { return this.data.roomAllocations().filter(ra => ra.teacherId === this.uid()); }

  openRequest(presetRoomId = '') {
    const defaultClass = this.data.classes()[0] || '';
    const defaultSection = this.data.sectionsForClass(defaultClass)[0] || 'A';
    this.nr = { roomId: presetRoomId || this.data.rooms()[0]?.id || '', teacherId: this.uid(), class: defaultClass, section: defaultSection, date: today(), startTime:'09:00', endTime:'10:00', purpose: this.data.roomPurposes()[0] || 'Lecture', approved:false };
    this.error.set('');
    this.showModal.set(true);
  }

  sendRequest() {
    this.message.set('');
    this.error.set('');
    if (!this.nr.roomId || !this.nr.date || !this.nr.startTime || !this.nr.endTime) {
      this.error.set('Please complete room, date, and time details before sending the request.');
      return;
    }
    this.data.addRoomAllocation({ ...this.nr });
    this.showModal.set(false);
    this.message.set('Room request submitted successfully. It is now waiting for HOD approval.');
  }
}

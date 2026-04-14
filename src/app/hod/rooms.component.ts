// src/app/hod/rooms.component.ts
import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService, CLASSES, today } from '../shared/services/data.service';

@Component({
  selector: 'app-rooms',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-header">
      <div><div class="page-title">Classroom Management</div><div class="page-subtitle">Manage rooms and allocations</div></div>
      <button class="btn btn-primary" (click)="showAdd.set(true)">+ Add Room</button>
    </div>

    <div class="grid-3 mb-24">
      <div class="room-card" *ngFor="let rm of data.rooms()">
        <div class="flex flex-center justify-between">
          <div class="room-num">#{{rm.number}}</div>
          <span class="badge" [class.badge-success]="rm.status==='available'" [class.badge-danger]="rm.status!=='available'">{{rm.status}}</span>
        </div>
        <div class="room-type">{{rm.type}} · Capacity: {{rm.capacity}}</div>
        <div class="flex gap-4 mt-8" style="flex-wrap:wrap">
          <span class="chip" *ngFor="let f of rm.features">{{f}}</span>
        </div>
        <hr class="divider" />
        <div class="text-sm text-muted">Floor {{rm.floor}}</div>
      </div>
    </div>

    <div class="card">
      <div class="card-title">📋 Room Allocation Log</div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Room</th><th>Teacher</th><th>Class</th><th>Date</th><th>Time</th><th>Purpose</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            <tr *ngFor="let ra of data.roomAllocations()">
              <td>{{data.getRoom(ra.roomId) ? '#'+data.getRoom(ra.roomId)!.number : '?'}}</td>
              <td>{{data.getTeacher(ra.teacherId)?.name || '?'}}</td>
              <td>{{ra.class}} {{ra.section}}</td><td>{{ra.date}}</td>
              <td>{{ra.startTime}} – {{ra.endTime}}</td><td>{{ra.purpose}}</td>
              <td><span class="badge" [class.badge-success]="ra.approved" [class.badge-warning]="!ra.approved">{{ra.approved ? 'Approved' : 'Pending'}}</span></td>
              <td>
                <button *ngIf="!ra.approved" class="btn btn-sm btn-success" (click)="data.approveRoom(ra.id)">Approve</button>
                <button *ngIf="!ra.approved" class="btn btn-sm btn-danger ml-4" (click)="data.rejectRoom(ra.id)">Reject</button>
                <span *ngIf="ra.approved" class="text-success">✓</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Add Room Modal -->
    <div class="modal-overlay" *ngIf="showAdd()" (click)="showAdd.set(false)">
      <div class="modal" (click)="$event.stopPropagation()">
        <div class="modal-header"><div class="modal-title">+ Add Room</div><button class="modal-close" (click)="showAdd.set(false)">✕</button></div>
        <div class="form-row">
          <div class="form-group"><label>Room Number</label><input [(ngModel)]="nr.number" placeholder="203" /></div>
          <div class="form-group"><label>Type</label>
            <select [(ngModel)]="nr.type"><option *ngFor="let t of roomTypes" [value]="t">{{t}}</option></select>
          </div>
        </div>
        <div class="form-row">
          <div class="form-group"><label>Capacity</label><input [(ngModel)]="nr.capacity" type="number" /></div>
          <div class="form-group"><label>Floor</label><input [(ngModel)]="nr.floor" type="number" /></div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" (click)="showAdd.set(false)">Cancel</button>
          <button class="btn btn-primary" (click)="addRoom()">Add Room</button>
        </div>
      </div>
    </div>
  `
})
export class RoomsComponent {
  showAdd = signal(false);
  roomTypes = ['Classroom','Lab','Seminar Hall','Staff Room','Conference Room'];
  nr: any = { number:'', type:'Classroom', capacity:60, floor:1, status:'available', features:[] };
  constructor(public data: DataService) {}
  addRoom() {
    if (!this.nr.number) { alert('Room number required'); return; }
    this.data.addRoom(this.nr); this.showAdd.set(false);
  }
}

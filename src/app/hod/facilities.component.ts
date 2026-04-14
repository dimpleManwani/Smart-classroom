import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataService } from '../shared/services/data.service';

@Component({
  selector: 'app-facilities',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-header">
      <div>
        <div class="page-title">Facilities & Room Control</div>
        <div class="page-subtitle">Approve room bookings and monitor live room status</div>
      </div>
    </div>

    <div class="grid-4 mb-24">
      <div class="stat-card blue"><div class="stat-num">{{data.rooms().length}}</div><div class="stat-label">Rooms</div><div class="stat-icon">🏛️</div></div>
      <div class="stat-card green"><div class="stat-num">{{approved()}}</div><div class="stat-label">Approved Requests</div><div class="stat-icon">✅</div></div>
      <div class="stat-card gold"><div class="stat-num">{{pending()}}</div><div class="stat-label">Pending Requests</div><div class="stat-icon">⏳</div></div>
      <div class="stat-card red"><div class="stat-num">{{labs()}}</div><div class="stat-label">Labs</div><div class="stat-icon">🧪</div></div>
    </div>

    <div class="card">
      <div class="card-title">Room Requests</div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Room</th><th>Teacher</th><th>Purpose</th><th>Time</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            <tr *ngFor="let req of data.roomAllocations()">
              <td>#{{data.getRoom(req.roomId)?.number}}</td>
              <td>{{data.getTeacher(req.teacherId)?.name}}</td>
              <td>{{req.purpose}}</td>
              <td>{{req.date}} {{req.startTime}}-{{req.endTime}}</td>
              <td>{{req.approved ? 'Approved' : 'Pending'}}</td>
              <td>
                <button class="btn btn-sm btn-success" *ngIf="!req.approved" (click)="data.approveRoom(req.id)">Approve</button>
                <button class="btn btn-sm btn-danger" *ngIf="!req.approved" (click)="data.rejectRoom(req.id)">Reject</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class FacilitiesComponent {
  constructor(public data: DataService) {}
  approved() { return this.data.roomAllocations().filter(r => r.approved).length; }
  pending() { return this.data.roomAllocations().filter(r => !r.approved).length; }
  labs() { return this.data.rooms().filter(r => r.type === 'Lab').length; }
}

import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService } from '../shared/services/data.service';

@Component({
  selector: 'app-complaint-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-header">
      <div>
        <div class="page-title">Complaint & Helpdesk</div>
        <div class="page-subtitle">Assign issues to departments, resolve tickets, and reopen follow-ups when needed.</div>
      </div>
    </div>

    <div class="grid-4 mb-24">
      <div class="stat-card blue"><div class="stat-num">{{tickets().length}}</div><div class="stat-label">Tickets</div><div class="stat-icon">🛠️</div></div>
      <div class="stat-card gold"><div class="stat-num">{{openCount()}}</div><div class="stat-label">Open</div><div class="stat-icon">⏳</div></div>
      <div class="stat-card green"><div class="stat-num">{{resolvedCount()}}</div><div class="stat-label">Resolved</div><div class="stat-icon">✅</div></div>
      <div class="stat-card red"><div class="stat-num">{{highPriority()}}</div><div class="stat-label">High Priority</div><div class="stat-icon">🚨</div></div>
    </div>

    <div class="card">
      <div class="card-title">Support Queue</div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Raised By</th><th>Category</th><th>Title</th><th>Priority</th><th>Status</th><th>Department</th><th>Action</th></tr></thead>
          <tbody>
            <tr *ngFor="let ticket of tickets()">
              <td>{{ticket.raisedByName}}</td>
              <td>{{ticket.category}}</td>
              <td>{{ticket.title}}</td>
              <td>{{ticket.priority}}</td>
              <td>{{ticket.status}}</td>
              <td style="width:180px">
                <select [ngModel]="assignmentDraft()[ticket.id] || ticket.assignedDepartment || 'Student Affairs'" (ngModelChange)="setDepartment(ticket.id, $event)">
                  <option *ngFor="let dept of departments" [value]="dept">{{dept}}</option>
                </select>
              </td>
              <td>
                <div class="flex gap-8 flex-wrap">
                  <button class="btn btn-sm btn-secondary" (click)="assign(ticket.id)">Assign</button>
                  <button class="btn btn-sm btn-primary" *ngIf="ticket.status !== 'resolved'" (click)="resolve(ticket.id)">Resolve</button>
                  <button class="btn btn-sm btn-outline" *ngIf="ticket.status === 'resolved'" (click)="reopen(ticket.id)">Reopen</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="alert alert-success mt-16" *ngIf="message()">{{message()}}</div>
    </div>
  `
})
export class ComplaintManagementComponent {
  departments = ['Student Affairs', 'Library', 'Hostel', 'Finance', 'IT Support', 'Facilities'];
  assignmentDraft = signal<Record<string, string>>({});
  message = signal('');

  constructor(public data: DataService) {}

  tickets = computed(() => this.data.complaints().slice().sort((a, b) => `${b.createdAt}`.localeCompare(`${a.createdAt}`)));
  openCount = computed(() => this.tickets().filter(item => item.status === 'open').length);
  resolvedCount = computed(() => this.tickets().filter(item => item.status === 'resolved').length);
  highPriority = computed(() => this.tickets().filter(item => item.priority === 'high' && item.status !== 'resolved').length);

  setDepartment(id: string, value: string) {
    this.assignmentDraft.update(state => ({ ...state, [id]: value }));
  }

  assign(id: string) {
    this.data.assignComplaint(id, this.assignmentDraft()[id] || 'Student Affairs');
    this.message.set('Complaint assigned successfully.');
  }

  resolve(id: string) {
    this.data.resolveComplaint(id, 'Resolved by admin helpdesk.');
    this.message.set('Complaint marked as resolved.');
  }

  reopen(id: string) {
    this.data.reopenComplaint(id);
    this.message.set('Complaint reopened for follow-up.');
  }
}

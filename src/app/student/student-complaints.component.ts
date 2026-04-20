import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../shared/services/auth.service';
import { DataService } from '../shared/services/data.service';

@Component({
  selector: 'app-student-complaints',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-header">
      <div>
        <div class="page-title">Complaint Desk</div>
        <div class="page-subtitle">Raise issues and track their resolution status</div>
      </div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-title">Raise Complaint</div>
        <div class="form-group"><label>Category</label><select [(ngModel)]="form.category"><option>Library</option><option>Classroom</option><option>Fees</option><option>Hostel</option></select></div>
        <div class="form-group"><label>Title</label><input [(ngModel)]="form.title" /></div>
        <div class="form-group"><label>Description</label><textarea [(ngModel)]="form.description"></textarea></div>
        <div class="form-group"><label>Priority</label><select [(ngModel)]="form.priority"><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></div>
        <button class="btn btn-primary" (click)="submit()">Submit Ticket</button>
        <div class="alert alert-success mt-16" *ngIf="message()">{{message()}}</div>
      </div>
      <div class="card">
        <div class="card-title">My Tickets</div>
        <div class="feature-list">
          <div class="feature-row" *ngFor="let ticket of myTickets()">
            <div>
              <div class="feature-title">{{ticket.title}}</div>
              <div class="feature-meta">{{ticket.category}} · {{ticket.createdAt}}</div>
              <div class="feature-meta" *ngIf="ticket.assignedDepartment">Assigned to {{ticket.assignedDepartment}}</div>
              <div class="feature-meta" *ngIf="ticket.resolutionNote">Update: {{ticket.resolutionNote}}</div>
            </div>
            <div class="flex gap-8 flex-center">
              <span class="badge" [class.badge-warning]="ticket.status === 'open'" [class.badge-info]="ticket.status === 'in_progress'" [class.badge-success]="ticket.status === 'resolved'">{{ticket.status}}</span>
              <button class="btn btn-sm btn-outline" *ngIf="ticket.status !== 'resolved'" (click)="data.resolveComplaint(ticket.id, 'Resolved by requester')">Mark Resolved</button>
              <button class="btn btn-sm btn-outline" *ngIf="ticket.status === 'resolved'" (click)="data.reopenComplaint(ticket.id)">Reopen</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .feature-list { display:grid; gap:12px; }
    .feature-row { display:flex; justify-content:space-between; gap:12px; padding:12px; border:1px solid var(--border); border-radius:16px; background:rgba(255,255,255,.03); }
    .feature-title { font-size:13px; font-weight:600; color:var(--text); }
    .feature-meta { margin-top:4px; font-size:12px; color:var(--text2); }
    @media (max-width: 720px) {
      .feature-row { flex-direction:column; align-items:flex-start; }
    }
  `]
})
export class StudentComplaintsComponent {
  form = { category: 'Library', title: '', description: '', priority: 'medium' as const };
  message = signal('');
  constructor(public auth: AuthService, public data: DataService) {}
  myTickets() { return this.data.complaints().filter(item => item.raisedById === this.auth.currentUser()?.id); }
  submit() {
    const user = this.auth.currentUser();
    if (!user || !this.form.title || !this.form.description) return;
    this.data.addComplaint({ raisedById: user.id, raisedByName: user.name, ...this.form });
    this.form = { category: 'Library', title: '', description: '', priority: 'medium' };
    this.message.set('Complaint submitted successfully. You can track it in your ticket list.');
  }
}

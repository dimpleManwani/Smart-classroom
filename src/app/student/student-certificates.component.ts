import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../shared/services/auth.service';
import { DataService } from '../shared/services/data.service';

@Component({
  selector: 'app-student-certificates',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-header">
      <div>
        <div class="page-title">Certificates & Documents</div>
        <div class="page-subtitle">Request bonafide, migration, and transfer certificates</div>
      </div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-title">New Request</div>
        <div class="form-group"><label>Certificate Type</label><select [(ngModel)]="type"><option value="bonafide">Bonafide</option><option value="transfer">Transfer</option><option value="migration">Migration</option></select></div>
        <button class="btn btn-primary" (click)="request()">Submit Request</button>
      </div>
      <div class="card">
        <div class="card-title">Request Status</div>
        <div class="feature-list">
          <div class="feature-row" *ngFor="let req of myRequests()">
            <div>
              <div class="feature-title">{{req.type | titlecase}} Certificate</div>
              <div class="feature-meta">{{req.requestedAt}}</div>
            </div>
            <span class="badge" [class.badge-warning]="req.status === 'pending'" [class.badge-success]="req.status === 'approved'" [class.badge-danger]="req.status === 'rejected'">{{req.status}}</span>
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
  `]
})
export class StudentCertificatesComponent {
  type: 'bonafide' | 'transfer' | 'migration' = 'bonafide';
  constructor(public auth: AuthService, public data: DataService) {}
  myRequests() { return this.data.certificateRequests().filter(item => item.studentId === this.auth.currentUser()?.id); }
  request() {
    const id = this.auth.currentUser()?.id;
    if (!id) return;
    this.data.addCertificateRequest({ studentId: id, type: this.type });
  }
}

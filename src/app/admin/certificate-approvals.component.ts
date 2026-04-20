import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataService } from '../shared/services/data.service';

@Component({
  selector: 'app-certificate-approvals',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-header">
      <div>
        <div class="page-title">Certificate Requests</div>
        <div class="page-subtitle">Approve bonafide, transfer, and migration requests with downloadable records.</div>
      </div>
    </div>

    <div class="grid-4 mb-24">
      <div class="stat-card blue"><div class="stat-num">{{requests().length}}</div><div class="stat-label">All Requests</div><div class="stat-icon">📄</div></div>
      <div class="stat-card gold"><div class="stat-num">{{pending().length}}</div><div class="stat-label">Pending</div><div class="stat-icon">⏳</div></div>
      <div class="stat-card green"><div class="stat-num">{{approved().length}}</div><div class="stat-label">Approved</div><div class="stat-icon">✅</div></div>
      <div class="stat-card red"><div class="stat-num">{{rejected().length}}</div><div class="stat-label">Rejected</div><div class="stat-icon">🚫</div></div>
    </div>

    <div class="alert alert-success mb-16" *ngIf="message()">{{message()}}</div>

    <div class="card">
      <div class="card-title">Request Queue</div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Student</th><th>Type</th><th>Requested</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            <tr *ngFor="let request of requests()">
              <td>{{studentName(request.studentId)}}</td>
              <td>{{request.type}}</td>
              <td>{{request.requestedAt}}</td>
              <td>{{request.status}}</td>
              <td>
                <div class="flex gap-8 flex-wrap">
                  <button class="btn btn-sm btn-primary" *ngIf="request.status === 'pending'" (click)="setStatus(request.id, 'approved')">Approve</button>
                  <button class="btn btn-sm btn-secondary" *ngIf="request.status === 'pending'" (click)="setStatus(request.id, 'rejected')">Reject</button>
                  <button class="btn btn-sm btn-outline" *ngIf="request.status === 'approved'" (click)="download(request.id)">Download</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
})
export class CertificateApprovalsComponent {
  message = signal('');

  constructor(public data: DataService) {}

  requests = computed(() => this.data.certificateRequests());
  pending = computed(() => this.requests().filter(item => item.status === 'pending'));
  approved = computed(() => this.requests().filter(item => item.status === 'approved'));
  rejected = computed(() => this.requests().filter(item => item.status === 'rejected'));

  setStatus(id: string, status: 'approved' | 'rejected') {
    this.data.updateCertificateStatus(id, status);
    this.message.set(`Certificate request ${status}.`);
  }

  studentName(studentId: string) {
    const student = this.data.getStudent(studentId);
    return student ? `${student.name} (${student.rollNo})` : studentId;
  }

  download(id: string) {
    const request = this.requests().find(item => item.id === id);
    const student = request ? this.data.getStudent(request.studentId) : null;
    if (!request || !student) {
      return;
    }
    const text = [
      'SMART CAMPUS CERTIFICATE RECORD',
      `Student: ${student.name}`,
      `Roll No: ${student.rollNo}`,
      `Certificate: ${request.type.toUpperCase()}`,
      `Status: ${request.status.toUpperCase()}`,
      `Requested At: ${request.requestedAt}`,
      `Issued By: Admin Office`,
    ].join('\n');
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${student.rollNo}-${request.type}-certificate.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }
}

import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { DataService } from '../services/data.service';

@Component({
  selector: 'app-campus-ops-board',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-header">
      <div>
        <div class="page-title">{{config().title}}</div>
        <div class="page-subtitle">{{config().subtitle}}</div>
      </div>
    </div>

    <div class="grid-4 mb-24">
      <div class="stat-card blue"><div class="stat-num">{{items().length}}</div><div class="stat-label">{{config().countLabel}}</div><div class="stat-icon">📦</div></div>
      <div class="stat-card green"><div class="stat-num">{{config().highlightValue(items())}}</div><div class="stat-label">{{config().highlightLabel}}</div><div class="stat-icon">✨</div></div>
      <div class="stat-card gold"><div class="stat-num">{{config().secondaryValue(items())}}</div><div class="stat-label">{{config().secondaryLabel}}</div><div class="stat-icon">📈</div></div>
      <div class="stat-card red"><div class="stat-num">{{config().riskValue(items())}}</div><div class="stat-label">{{config().riskLabel}}</div><div class="stat-icon">⚠️</div></div>
    </div>

    <div class="card">
      <div class="card-title">{{config().tableTitle}}</div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th *ngFor="let col of config().columns">{{col.label}}</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let item of items()">
              <td *ngFor="let col of config().columns">{{col.value(item)}}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="ops-mobile-list">
        <div class="ops-mobile-card" *ngFor="let item of items()">
          <div class="ops-mobile-row" *ngFor="let col of config().columns">
            <span>{{col.label}}</span>
            <strong>{{col.value(item)}}</strong>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .ops-mobile-list { display: none; }
    .ops-mobile-card {
      border: 1px solid var(--border);
      border-radius: 18px;
      padding: 14px;
      background: rgba(255,255,255,.03);
      margin-top: 12px;
    }
    .ops-mobile-row {
      display: flex;
      flex-direction: column;
      gap: 4px;
      padding: 10px 0;
      border-bottom: 1px solid var(--border);
    }
    .ops-mobile-row:last-child { border-bottom: none; }
    .ops-mobile-row span {
      font-size: 11px;
      color: var(--text2);
      text-transform: uppercase;
      letter-spacing: .06em;
    }
    .ops-mobile-row strong {
      color: var(--text);
      font-size: 13px;
      line-height: 1.5;
    }
    @media (max-width: 720px) {
      .table-wrap { display: none; }
      .ops-mobile-list { display: block; }
    }
  `]
})
export class CampusOpsBoardComponent {
  private route = inject(ActivatedRoute);
  private data = inject(DataService);

  config = computed(() => {
    const key = this.route.snapshot.data['moduleKey'];
    return this.getConfig(key);
  });

  items = computed<any[]>(() => this.config().loader());

  private getConfig(key: string) {
    const configs: Record<string, any> = {
      notifications: {
        title: 'Notification Center',
        subtitle: 'Targeted alerts, reminders, and campus-wide communication logs.',
        countLabel: 'Notifications',
        highlightLabel: 'Scheduled',
        secondaryLabel: 'Warnings',
        riskLabel: 'Urgent',
        tableTitle: 'Notification Feed',
        loader: () => this.data.notifications(),
        highlightValue: (items: any[]) => items.filter(item => !!item.scheduledAt).length,
        secondaryValue: (items: any[]) => items.filter(item => item.type === 'warning').length,
        riskValue: (items: any[]) => items.filter(item => item.type === 'danger').length,
        columns: [
          { label: 'Title', value: (item: any) => item.title },
          { label: 'Audience', value: (item: any) => item.audience },
          { label: 'Type', value: (item: any) => item.type },
          { label: 'Sent At', value: (item: any) => item.sentAt },
        ]
      },
      complaints: {
        title: 'Complaint & Helpdesk',
        subtitle: 'Track student and staff issues with status and escalation visibility.',
        countLabel: 'Tickets',
        highlightLabel: 'In Progress',
        secondaryLabel: 'High Priority',
        riskLabel: 'Open',
        tableTitle: 'Support Tickets',
        loader: () => this.data.complaints(),
        highlightValue: (items: any[]) => items.filter(item => item.status === 'in_progress').length,
        secondaryValue: (items: any[]) => items.filter(item => item.priority === 'high').length,
        riskValue: (items: any[]) => items.filter(item => item.status === 'open').length,
        columns: [
          { label: 'Raised By', value: (item: any) => item.raisedByName },
          { label: 'Category', value: (item: any) => item.category },
          { label: 'Title', value: (item: any) => item.title },
          { label: 'Status', value: (item: any) => item.status },
        ]
      },
      library: {
        title: 'Library Management',
        subtitle: 'Manage books, issue-return activity, and overdue fines.',
        countLabel: 'Books',
        highlightLabel: 'Issued',
        secondaryLabel: 'Available Copies',
        riskLabel: 'Overdue Fines',
        tableTitle: 'Library Catalog',
        loader: () => this.data.libraryBooks(),
        highlightValue: () => this.data.libraryIssues().length,
        secondaryValue: (items: any[]) => items.reduce((sum: number, item: any) => sum + item.availableCopies, 0),
        riskValue: () => this.data.libraryIssues().reduce((sum, issue) => sum + issue.fineAmount, 0),
        columns: [
          { label: 'Title', value: (item: any) => item.title },
          { label: 'Author', value: (item: any) => item.author },
          { label: 'Category', value: (item: any) => item.category },
          { label: 'Available', value: (item: any) => `${item.availableCopies}/${item.totalCopies}` },
        ]
      },
      hostel: {
        title: 'Hostel Management',
        subtitle: 'Track room allocation, bed mapping, mess plans, and dues.',
        countLabel: 'Residents',
        highlightLabel: 'Blocks',
        secondaryLabel: 'Mess Plans',
        riskLabel: 'Fee Due',
        tableTitle: 'Hostel Residents',
        loader: () => this.data.hostelRecords(),
        highlightValue: (items: any[]) => new Set(items.map((item: any) => item.block)).size,
        secondaryValue: (items: any[]) => new Set(items.map((item: any) => item.messPlan)).size,
        riskValue: (items: any[]) => items.reduce((sum: number, item: any) => sum + item.feeDue, 0),
        columns: [
          { label: 'Student', value: (item: any) => this.data.getStudent(item.studentId)?.name ?? item.studentId },
          { label: 'Block', value: (item: any) => item.block },
          { label: 'Room', value: (item: any) => `${item.roomNo} / Bed ${item.bedNo}` },
          { label: 'Fee Due', value: (item: any) => `₹${item.feeDue}` },
        ]
      },
      transport: {
        title: 'Transport Management',
        subtitle: 'Monitor routes, vehicles, allocations, and fee collections.',
        countLabel: 'Allocations',
        highlightLabel: 'Routes',
        secondaryLabel: 'Vehicles',
        riskLabel: 'Transport Due',
        tableTitle: 'Transport Allocations',
        loader: () => this.data.transportRecords(),
        highlightValue: (items: any[]) => new Set(items.map((item: any) => item.routeName)).size,
        secondaryValue: (items: any[]) => new Set(items.map((item: any) => item.vehicleNo)).size,
        riskValue: (items: any[]) => items.reduce((sum: number, item: any) => sum + item.feeDue, 0),
        columns: [
          { label: 'Student', value: (item: any) => this.data.getStudent(item.studentId)?.name ?? item.studentId },
          { label: 'Route', value: (item: any) => item.routeName },
          { label: 'Vehicle', value: (item: any) => item.vehicleNo },
          { label: 'Pickup', value: (item: any) => item.pickupPoint },
        ]
      },
      certificates: {
        title: 'Document & Certificate Requests',
        subtitle: 'Handle bonafide, transfer, migration, and academic document workflows.',
        countLabel: 'Requests',
        highlightLabel: 'Approved',
        secondaryLabel: 'Pending',
        riskLabel: 'Rejected',
        tableTitle: 'Certificate Queue',
        loader: () => this.data.certificateRequests(),
        highlightValue: (items: any[]) => items.filter((item: any) => item.status === 'approved').length,
        secondaryValue: (items: any[]) => items.filter((item: any) => item.status === 'pending').length,
        riskValue: (items: any[]) => items.filter((item: any) => item.status === 'rejected').length,
        columns: [
          { label: 'Student', value: (item: any) => this.data.getStudent(item.studentId)?.name ?? item.studentId },
          { label: 'Type', value: (item: any) => item.type },
          { label: 'Status', value: (item: any) => item.status },
          { label: 'Requested', value: (item: any) => item.requestedAt },
        ]
      },
      events: {
        title: 'Event & Seminar Management',
        subtitle: 'Manage workshops, seminars, campus activities, and registrations.',
        countLabel: 'Events',
        highlightLabel: 'Registrations',
        secondaryLabel: 'Upcoming',
        riskLabel: 'Venues',
        tableTitle: 'Event Calendar',
        loader: () => this.data.events(),
        highlightValue: (items: any[]) => items.reduce((sum: number, item: any) => sum + item.registrations, 0),
        secondaryValue: (items: any[]) => items.length,
        riskValue: (items: any[]) => new Set(items.map((item: any) => item.venue)).size,
        columns: [
          { label: 'Event', value: (item: any) => item.title },
          { label: 'Type', value: (item: any) => item.type },
          { label: 'Date', value: (item: any) => item.date },
          { label: 'Venue', value: (item: any) => item.venue },
        ]
      },
      placements: {
        title: 'Placement Cell',
        subtitle: 'Track company drives, student eligibility, and shortlisted candidates.',
        countLabel: 'Drives',
        highlightLabel: 'Shortlisted',
        secondaryLabel: 'Companies',
        riskLabel: 'Courses',
        tableTitle: 'Placement Drives',
        loader: () => this.data.placements(),
        highlightValue: (items: any[]) => items.reduce((sum: number, item: any) => sum + item.shortlisted, 0),
        secondaryValue: (items: any[]) => new Set(items.map((item: any) => item.company)).size,
        riskValue: (items: any[]) => new Set(items.flatMap((item: any) => item.eligibleCourses)).size,
        columns: [
          { label: 'Company', value: (item: any) => item.company },
          { label: 'Role', value: (item: any) => item.role },
          { label: 'Drive Date', value: (item: any) => item.driveDate },
          { label: 'Shortlisted', value: (item: any) => item.shortlisted },
        ]
      },
      audit: {
        title: 'Audit & Export Reports',
        subtitle: 'Use operational signals from live modules as a base for audits and exports.',
        countLabel: 'Audit Signals',
        highlightLabel: 'Notifications',
        secondaryLabel: 'Complaints',
        riskLabel: 'Pending Leaves',
        tableTitle: 'Operational Audit Snapshot',
        loader: () => [
          { area: 'Notifications', value: this.data.notifications().length, status: 'tracked' },
          { area: 'Complaints', value: this.data.complaints().length, status: 'active' },
          { area: 'Payroll', value: this.data.payroll().filter(item => item.status === 'pending').length, status: 'pending' },
          { area: 'Certificates', value: this.data.certificateRequests().length, status: 'tracked' },
        ],
        highlightValue: () => this.data.notifications().length,
        secondaryValue: () => this.data.complaints().length,
        riskValue: () => this.data.pendingLeaves().length,
        columns: [
          { label: 'Area', value: (item: any) => item.area },
          { label: 'Count', value: (item: any) => item.value },
          { label: 'Status', value: (item: any) => item.status },
        ]
      },
    };

    return configs[key];
  }
}

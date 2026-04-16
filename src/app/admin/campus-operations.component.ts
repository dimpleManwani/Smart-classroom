import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { DataService } from '../shared/services/data.service';

@Component({
  selector: 'app-campus-operations',
  standalone: true,
  imports: [CommonModule, RouterModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-header">
      <div>
        <div class="page-title">Campus Operations Hub</div>
        <div class="page-subtitle">Monitor the services students and staff rely on every day: notifications, complaints, library, hostel, transport, documents, events, and placements.</div>
      </div>
    </div>

    <div class="grid-4 mb-24">
      <div class="stat-card blue"><div class="stat-num">{{data.notifications().length}}</div><div class="stat-label">Notifications</div><div class="stat-icon">📣</div></div>
      <div class="stat-card red"><div class="stat-num">{{openComplaints()}}</div><div class="stat-label">Open Complaints</div><div class="stat-icon">🛠️</div></div>
      <div class="stat-card gold"><div class="stat-num">₹{{serviceDues()}}</div><div class="stat-label">Hostel + Transport Due</div><div class="stat-icon">🏫</div></div>
      <div class="stat-card green"><div class="stat-num">{{upcomingEvents()}}</div><div class="stat-label">Upcoming Events</div><div class="stat-icon">🎯</div></div>
    </div>

    <div class="grid-3">
      <a class="ops-tile" *ngFor="let module of modules" [routerLink]="module.link">
        <div class="ops-icon">{{module.icon}}</div>
        <div class="ops-title">{{module.title}}</div>
        <div class="ops-copy">{{module.copy}}</div>
        <div class="ops-meta">{{module.meta()}}</div>
      </a>
    </div>
  `,
  styles: [`
    .ops-tile {
      display: block;
      padding: 22px;
      border-radius: 22px;
      border: 1px solid var(--border);
      background: linear-gradient(180deg, rgba(16, 31, 55, 0.9), rgba(9, 20, 36, 0.92));
      color: var(--text);
      text-decoration: none;
      box-shadow: var(--shadow-soft);
      transition: transform .2s ease, border-color .2s ease, background .2s ease;
    }
    .ops-tile:hover {
      transform: translateY(-4px);
      border-color: var(--border2);
      background: linear-gradient(180deg, rgba(18, 35, 61, 0.94), rgba(10, 23, 40, 0.96));
    }
    .ops-icon {
      font-size: 26px;
      margin-bottom: 14px;
    }
    .ops-title {
      font-size: 16px;
      font-weight: 700;
      margin-bottom: 8px;
    }
    .ops-copy {
      color: var(--text2);
      line-height: 1.6;
      min-height: 72px;
      margin-bottom: 14px;
    }
    .ops-meta {
      font-size: 12px;
      color: var(--info);
      letter-spacing: .04em;
      text-transform: uppercase;
    }
  `]
})
export class CampusOperationsComponent {
  data = inject(DataService);

  modules = [
    {
      title: 'Notification Center',
      icon: '📣',
      copy: 'Schedule campus alerts, finance reminders, and exam communication with targeted audiences.',
      link: '/admin/notifications',
      meta: () => `${this.data.notifications().length} alerts tracked`,
    },
    {
      title: 'Complaint Desk',
      icon: '🛠️',
      copy: 'Review issues raised by students and faculty with live status visibility.',
      link: '/admin/complaints',
      meta: () => `${this.openComplaints()} open or active tickets`,
    },
    {
      title: 'Library',
      icon: '📚',
      copy: 'Track available copies, issue activity, and fines from the library service desk.',
      link: '/admin/library',
      meta: () => `${this.data.libraryIssues().length} issue record(s)`,
    },
    {
      title: 'Hostel',
      icon: '🏠',
      copy: 'Watch resident allocations, mess plans, and dues for hostel operations.',
      link: '/admin/hostel',
      meta: () => `${this.data.hostelRecords().length} resident record(s)`,
    },
    {
      title: 'Transport',
      icon: '🚌',
      copy: 'Monitor route allocations, vehicle mapping, and transport fee balance.',
      link: '/admin/transport',
      meta: () => `${this.data.transportRecords().length} route allocation(s)`,
    },
    {
      title: 'Certificates',
      icon: '📄',
      copy: 'Keep bonafide, transfer, and migration requests moving with better visibility.',
      link: '/admin/certificates',
      meta: () => `${this.data.certificateRequests().filter(item => item.status === 'pending').length} pending request(s)`,
    },
    {
      title: 'Events',
      icon: '🎓',
      copy: 'Track workshops, seminars, campus events, and registrations from one place.',
      link: '/admin/events',
      meta: () => `${this.upcomingEvents()} active event(s)`,
    },
    {
      title: 'Placements',
      icon: '💼',
      copy: 'Stay on top of company drives, eligibility, and shortlisted candidates.',
      link: '/admin/placements',
      meta: () => `${this.data.placements().length} drive(s) planned`,
    },
  ];

  openComplaints = computed(() => this.data.complaints().filter(item => item.status !== 'resolved').length);
  serviceDues = computed(() => {
    const hostelDue = this.data.hostelRecords().reduce((sum, item) => sum + item.feeDue, 0);
    const transportDue = this.data.transportRecords().reduce((sum, item) => sum + item.feeDue, 0);
    return hostelDue + transportDue;
  });
  upcomingEvents = computed(() => this.data.events().length);
}

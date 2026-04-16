import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../shared/services/auth.service';
import { DataService, today } from '../shared/services/data.service';

@Component({
  selector: 'app-teacher-planner',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-header">
      <div>
        <div class="page-title">Lesson Planner</div>
        <div class="page-subtitle">Create daily plans, objectives, and topic progress entries</div>
      </div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-title">Plan New Lesson</div>
        <div class="form-row">
          <div class="form-group"><label>Date</label><input type="date" [(ngModel)]="form.date" /></div>
          <div class="form-group"><label>Class</label><select [(ngModel)]="form.class"><option *ngFor="let c of data.classes()" [value]="c">{{c}}</option></select></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label>Section</label><select [(ngModel)]="form.section"><option *ngFor="let section of data.sectionsForClass(form.class)" [value]="section">{{section}}</option></select></div>
          <div class="form-group"><label>Subject</label><select [(ngModel)]="form.subject"><option *ngFor="let s of data.subjects()" [value]="s">{{s}}</option></select></div>
        </div>
        <div class="form-group"><label>Topic</label><input [(ngModel)]="form.topic" /></div>
        <div class="form-group"><label>Objectives</label><textarea [(ngModel)]="form.objectives"></textarea></div>
        <button class="btn btn-primary" (click)="save()">Save Lesson Plan</button>
      </div>
      <div class="card">
        <div class="card-title">My Plan Entries</div>
        <div class="feature-list">
          <div class="feature-row" *ngFor="let plan of plans()">
            <div>
              <div class="feature-title">{{plan.topic}}</div>
              <div class="feature-meta">{{plan.date}} · {{plan.class}} {{plan.section}} · {{plan.subject}}</div>
            </div>
            <button class="btn btn-sm" [class.btn-secondary]="plan.status === 'planned'" [class.btn-success]="plan.status === 'completed'" (click)="toggle(plan.id, plan.status)">
              {{plan.status === 'planned' ? 'Mark Completed' : 'Completed'}}
            </button>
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
export class TeacherPlannerComponent {
  form = { date: today(), class: 'MCA', section: 'A', subject: 'Data Structures', topic: '', objectives: '', status: 'planned' as const };
  constructor(public auth: AuthService, public data: DataService) {}
  plans() { return this.data.getTeacherLessonPlans(this.auth.currentUser()?.id || ''); }
  save() {
    const teacherId = this.auth.currentUser()?.id;
    if (!teacherId || !this.form.topic || !this.form.objectives) return;
    this.data.addLessonPlan({ teacherId, ...this.form });
    this.form = { ...this.form, topic: '', objectives: '', status: 'planned' };
  }
  toggle(id: string, status: 'planned' | 'completed') {
    if (status === 'planned') this.data.updateLessonPlanStatus(id, 'completed');
  }
}

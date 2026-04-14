import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { AiAnswer, CampusAiService } from '../services/campus-ai.service';

@Component({
  selector: 'app-ai-command-center',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="page-header">
      <div>
        <div class="page-title">Campus AI Command Center</div>
        <div class="page-subtitle">Smart guidance for fees, attendance, academic risk, scheduling, and day-to-day campus decisions.</div>
      </div>
      <div class="chip">Role: {{roleLabel()}}</div>
    </div>

    <div class="ai-hero mb-24">
      <div>
        <div class="ai-eyebrow">AI COPILOT</div>
        <h2>Ask what needs attention, and get live answers from your campus data.</h2>
        <p>The assistant reads current fee, timetable, attendance, exam, complaint, and approval signals already available in the portal.</p>
      </div>
      <div class="ai-quick-actions">
        <button class="btn btn-secondary" *ngFor="let prompt of quickPrompts()" (click)="runPrompt(prompt)">
          {{prompt}}
        </button>
      </div>
    </div>

    <div class="grid-3 mb-24">
      <div class="card ai-insight-card" *ngFor="let insight of insights()">
        <div class="card-title">
          <span class="badge" [ngClass]="badgeClass(insight.severity)">{{insight.severity}}</span>
          <span>{{insight.title}}</span>
        </div>
        <div class="text-sm text-muted mb-16">{{insight.summary}}</div>
        <a *ngIf="insight.link" class="btn btn-sm btn-outline" [routerLink]="insight.link">{{insight.linkLabel || 'Open module'}}</a>
      </div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-title">Ask AI</div>
        <textarea [value]="prompt()" (input)="onPrompt($any($event.target).value)" placeholder="Example: Which students are at risk?"></textarea>
        <div class="flex gap-12 flex-wrap mt-16">
          <button class="btn btn-primary" (click)="askAi()">Generate Insight</button>
          <button class="btn btn-secondary" (click)="runPrompt(quickPrompts()[0])">Use Suggested Prompt</button>
        </div>
      </div>

      <div class="card" *ngIf="answer() as result">
        <div class="card-title">{{result.title}}</div>
        <div class="text-sm text-muted mb-16">{{result.summary}}</div>
        <div class="ai-bullet" *ngFor="let bullet of result.bullets">{{bullet}}</div>
        <div class="flex gap-12 flex-wrap mt-16" *ngIf="result.actions.length">
          <a class="btn btn-sm btn-outline" *ngFor="let action of result.actions" [routerLink]="action.link">{{action.label}}</a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .ai-hero {
      display: grid;
      grid-template-columns: 1.3fr .9fr;
      gap: 20px;
      padding: 28px;
      border-radius: 28px;
      border: 1px solid var(--border2);
      background:
        radial-gradient(circle at top right, rgba(87, 199, 255, 0.18), transparent 28%),
        linear-gradient(135deg, rgba(16, 31, 55, 0.94), rgba(8, 18, 34, 0.94));
      box-shadow: var(--shadow);
    }
    .ai-eyebrow {
      font-size: 11px;
      letter-spacing: .18em;
      color: var(--info);
      margin-bottom: 10px;
    }
    .ai-hero h2 {
      font-size: 28px;
      line-height: 1.1;
      margin-bottom: 10px;
      max-width: 14ch;
    }
    .ai-hero p {
      color: var(--text2);
      max-width: 60ch;
      line-height: 1.6;
    }
    .ai-quick-actions {
      display: flex;
      flex-direction: column;
      gap: 10px;
      justify-content: center;
    }
    .ai-insight-card {
      min-height: 180px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .ai-bullet {
      padding: 12px 14px;
      border: 1px solid var(--border);
      border-radius: 14px;
      background: rgba(255,255,255,.03);
      margin-bottom: 10px;
      color: var(--text);
      line-height: 1.55;
    }
    @media (max-width: 900px) {
      .ai-hero {
        grid-template-columns: 1fr;
        padding: 20px;
      }
      .ai-hero h2 {
        font-size: 22px;
        max-width: none;
      }
    }
  `]
})
export class AiCommandCenterComponent {
  private auth = inject(AuthService);
  private ai = inject(CampusAiService);

  prompt = signal('');
  answer = signal<AiAnswer | null>(null);

  currentUser = computed(() => this.auth.currentUser());
  currentRole = computed(() => this.currentUser()?.role || 'student');
  insights = computed(() => this.ai.getInsights(this.currentRole(), this.currentUser()));
  quickPrompts = computed(() => this.ai.getQuickPrompts(this.currentRole()));

  constructor() {
    this.answer.set(this.ai.ask('', this.currentRole(), this.currentUser()));
  }

  roleLabel() {
    return this.currentRole().toUpperCase();
  }

  onPrompt(value: string) {
    this.prompt.set(value);
  }

  runPrompt(prompt: string) {
    this.prompt.set(prompt);
    this.answer.set(this.ai.ask(prompt, this.currentRole(), this.currentUser()));
  }

  askAi() {
    this.answer.set(this.ai.ask(this.prompt(), this.currentRole(), this.currentUser()));
  }

  badgeClass(severity: string) {
    return {
      info: 'badge-info',
      warning: 'badge-warning',
      success: 'badge-success',
      danger: 'badge-danger',
    }[severity] || 'badge-gray';
  }
}

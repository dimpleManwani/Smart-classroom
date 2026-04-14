import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';

@Component({
  selector: 'app-module-shell',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <section class="module-hero mb-24">
      <div>
        <div class="module-kicker">{{category()}}</div>
        <div class="page-title">{{title()}}</div>
        <div class="page-subtitle">{{subtitle()}}</div>
      </div>
      <div class="module-pill">{{status()}}</div>
    </section>

    <div class="grid-3 mb-24">
      <div class="card feature-card" *ngFor="let item of items()">
        <div class="feature-label">{{item}}</div>
      </div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-title">Planned Pages</div>
        <div class="feature-list">
          <div class="feature-row" *ngFor="let page of pages()">
            <span>{{page}}</span>
            <span class="badge badge-info">Scaffolded</span>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-title">Next Build Steps</div>
        <div class="feature-list">
          <div class="feature-row" *ngFor="let step of steps()">
            <span>{{step}}</span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .module-hero {
      display: flex;
      justify-content: space-between;
      gap: 16px;
      align-items: flex-start;
      padding: 24px;
      border: 1px solid var(--border2);
      border-radius: 26px;
      background: linear-gradient(135deg, rgba(20, 39, 67, 0.95) 0%, rgba(8, 18, 35, 0.95) 100%);
    }
    .module-kicker {
      margin-bottom: 10px;
      color: var(--info);
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: .12em;
    }
    .module-pill {
      padding: 8px 12px;
      border-radius: 999px;
      background: rgba(73, 220, 177, 0.12);
      color: var(--teal);
      border: 1px solid rgba(73, 220, 177, 0.2);
      font-size: 12px;
      white-space: nowrap;
    }
    .feature-card {
      min-height: 100px;
      display: flex;
      align-items: center;
    }
    .feature-label {
      font-size: 14px;
      font-weight: 600;
      color: var(--text);
    }
    .feature-list { display: grid; gap: 12px; }
    .feature-row {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      padding-bottom: 12px;
      border-bottom: 1px solid var(--border);
      font-size: 13px;
      color: var(--text);
    }
    .feature-row:last-child {
      border-bottom: none;
      padding-bottom: 0;
    }
  `]
})
export class ModuleShellComponent {
  private route = inject(ActivatedRoute);

  data = computed(() => this.route.snapshot.data);
  title = computed(() => this.data()['title'] ?? 'Campus Module');
  subtitle = computed(() => this.data()['subtitle'] ?? 'Module scaffold');
  category = computed(() => this.data()['category'] ?? 'Smart Campus');
  status = computed(() => this.data()['status'] ?? 'Structure Ready');
  items = computed<string[]>(() => this.data()['items'] ?? []);
  pages = computed<string[]>(() => this.data()['pages'] ?? []);
  steps = computed<string[]>(() => this.data()['steps'] ?? [
    'Connect real data models',
    'Build forms and workflows',
    'Add approvals, analytics, and exports',
  ]);
}

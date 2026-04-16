// src/app/app.component.ts
import { ChangeDetectionStrategy, Component, HostListener, inject, NgZone, OnDestroy, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="bg-orb orb-1"></div>
    <div class="bg-orb orb-2"></div>
    <div class="bg-orb orb-3"></div>
    <div class="bg-pattern"></div>
    <div class="bg-cursor-glow"></div>
    <router-outlet />
  `
})
export class AppComponent {
  private zone = inject(NgZone);
  private animationFrameId: number | null = null;
  private pointerEnabled = false;
  private nextX = 50;
  private nextY = 50;

  constructor() {
    this.pointerEnabled = typeof window !== 'undefined' &&
      window.matchMedia('(pointer: fine)').matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  ngOnInit() {
    this.applyCursorPosition(50, 50);
  }

  @HostListener('document:mousemove', ['$event'])
  onMouseMove(event: MouseEvent) {
    if (!this.pointerEnabled) {
      return;
    }
    const width = window.innerWidth || 1;
    const height = window.innerHeight || 1;
    this.nextX = (event.clientX / width) * 100;
    this.nextY = (event.clientY / height) * 100;
    this.scheduleCursorUpdate();
  }

  @HostListener('document:mouseleave')
  onMouseLeave() {
    this.nextX = 50;
    this.nextY = 50;
    this.scheduleCursorUpdate();
  }

  ngOnDestroy() {
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
    }
  }

  private scheduleCursorUpdate() {
    if (this.animationFrameId !== null) {
      return;
    }

    this.zone.runOutsideAngular(() => {
      this.animationFrameId = requestAnimationFrame(() => {
        this.applyCursorPosition(this.nextX, this.nextY);
        this.animationFrameId = null;
      });
    });
  }

  private applyCursorPosition(x: number, y: number) {
    if (typeof document === 'undefined') {
      return;
    }

    const style = document.documentElement.style;
    style.setProperty('--cursor-x', `${x}%`);
    style.setProperty('--cursor-y', `${y}%`);
  }
}

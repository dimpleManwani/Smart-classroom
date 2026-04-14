// src/app/app.component.ts
import { Component, HostBinding, HostListener, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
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
  private mouseX = signal(50);
  private mouseY = signal(50);

  @HostBinding('style.--cursor-x')
  get cursorX() {
    return `${this.mouseX()}%`;
  }

  @HostBinding('style.--cursor-y')
  get cursorY() {
    return `${this.mouseY()}%`;
  }

  @HostListener('document:mousemove', ['$event'])
  onMouseMove(event: MouseEvent) {
    const width = window.innerWidth || 1;
    const height = window.innerHeight || 1;
    this.mouseX.set((event.clientX / width) * 100);
    this.mouseY.set((event.clientY / height) * 100);
  }
}

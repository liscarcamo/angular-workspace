import { Component, computed, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './services/auth';
import { TaskService } from './services/task';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly menuOpen = signal(false);
  protected readonly showPassword = signal(false);

  protected readonly maskedPassword = computed(() => {
    const pwd = this.authService.sessionPassword();
    return pwd ? '•'.repeat(pwd.length) : '';
  });

  constructor(
    protected readonly authService: AuthService,
    private readonly taskService: TaskService,
    private readonly router: Router,
  ) {}

  toggleMenu(): void {
    this.menuOpen.update((open) => !open);
    this.showPassword.set(false);
  }

  closeMenu(): void {
    this.menuOpen.set(false);
  }

  logout(): void {
    this.authService.logout();
    this.router.navigateByUrl('/login');
  }

  deleteAccount(): void {
    const confirmed = confirm(
      'Esta acción eliminará tu usuario y todas tus tareas de forma permanente. ¿Deseas continuar?',
    );
    if (!confirmed) {
      return;
    }
    this.taskService.deleteAllForCurrentUser();
    this.authService.deleteAccount();
    this.menuOpen.set(false);
    this.router.navigateByUrl('/login');
  }
}

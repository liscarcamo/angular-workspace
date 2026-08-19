import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';
import { AuthService } from './services/auth';
import { TaskService } from './services/task';

describe('App', () => {
  beforeEach(async () => {
    localStorage.clear();
    sessionStorage.clear();

    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes)],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should hide the navigation when logged out', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.nav')).toBeFalsy();
  });

  it('should show the navigation and links once logged in', async () => {
    const authService = TestBed.inject(AuthService);
    await authService.register('ana@example.com', 'secreta123');

    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    const links = Array.from(compiled.querySelectorAll('.nav a')).map((a) => a.textContent?.trim());
    expect(links).toEqual(['Agregar tarea', 'Ver tareas']);
    expect(compiled.querySelector('.logout-fab')?.textContent).toContain('Cerrar sesión');
  });

  it('should show the account dropdown with the email and password when opened', async () => {
    const authService = TestBed.inject(AuthService);
    await authService.register('ana@example.com', 'secreta123');

    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await fixture.whenStable();

    let compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.account-dropdown')).toBeFalsy();

    (compiled.querySelector('.account-trigger') as HTMLButtonElement).click();
    fixture.detectChanges();
    await fixture.whenStable();

    compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.account-dropdown')).toBeTruthy();
    const rows = Array.from(compiled.querySelectorAll('.account-value')).map((el) => el.textContent?.trim());
    expect(rows[0]).toBe('ana@example.com');
    expect(rows[1]).toContain('•');

    (compiled.querySelector('.account-toggle-pwd') as HTMLButtonElement).click();
    fixture.detectChanges();
    await fixture.whenStable();

    compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.account-value.with-toggle')?.textContent).toContain('secreta123');
  });

  it('should delete the account and its tasks, then navigate to /login, when confirmed', async () => {
    const authService = TestBed.inject(AuthService);
    const taskService = TestBed.inject(TaskService);
    await authService.register('ana@example.com', 'secreta123');
    taskService.addTask('Tarea de ana');

    vi.spyOn(window, 'confirm').mockReturnValue(true);

    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    fixture.detectChanges();
    await fixture.whenStable();

    fixture.componentInstance.deleteAccount();

    expect(authService.isLoggedIn()).toBe(false);
    expect(taskService.tasks()).toHaveLength(0);
    expect(router.navigateByUrl).toHaveBeenCalledWith('/login');

    const usersAfter = JSON.parse(localStorage.getItem('todo-app-users') ?? '{}');
    expect(usersAfter['ana@example.com']).toBeUndefined();
  });

  it('should not delete the account when the confirmation is cancelled', async () => {
    const authService = TestBed.inject(AuthService);
    await authService.register('ana@example.com', 'secreta123');
    vi.spyOn(window, 'confirm').mockReturnValue(false);

    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await fixture.whenStable();

    fixture.componentInstance.deleteAccount();

    expect(authService.isLoggedIn()).toBe(true);
  });
});

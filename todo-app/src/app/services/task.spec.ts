import { TestBed } from '@angular/core/testing';

import { TaskService } from './task';
import { AuthService } from './auth';

describe('TaskService', () => {
  let service: TaskService;
  let authService: AuthService;

  beforeEach(async () => {
    localStorage.clear();
    sessionStorage.clear();
    TestBed.configureTestingModule({});
    authService = TestBed.inject(AuthService);
    await authService.register('ana@example.com', 'secreta123');
    service = TestBed.inject(TaskService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should add a task', () => {
    service.addTask('Comprar leche');
    expect(service.tasks()).toHaveLength(1);
    expect(service.tasks()[0].title).toBe('Comprar leche');
    expect(service.pendingCount()).toBe(1);
  });

  it('should ignore blank task titles', () => {
    service.addTask('   ');
    expect(service.tasks()).toHaveLength(0);
  });

  it('should toggle a task as completed', () => {
    service.addTask('Comprar leche');
    const id = service.tasks()[0].id;
    service.toggleTask(id);
    expect(service.tasks()[0].completed).toBe(true);
    expect(service.completedCount()).toBe(1);
    expect(service.pendingCount()).toBe(0);
  });

  it('should delete a task', () => {
    service.addTask('Comprar leche');
    const id = service.tasks()[0].id;
    service.deleteTask(id);
    expect(service.tasks()).toHaveLength(0);
  });

  it('should reset completed tasks back to pending', () => {
    service.addTask('Comprar leche');
    service.addTask('Pagar el alquiler');
    service.toggleTask(service.tasks()[0].id);
    service.toggleTask(service.tasks()[1].id);
    expect(service.completedCount()).toBe(2);

    service.resetCompleted();

    expect(service.completedCount()).toBe(0);
    expect(service.pendingCount()).toBe(2);
    expect(service.tasks().every((t) => !t.completed)).toBe(true);
  });

  it('should delete only the pending tasks', () => {
    service.addTask('Comprar leche');
    service.addTask('Pagar el alquiler');
    service.addTask('Lavar el auto');
    service.toggleTask(service.tasks()[1].id);

    service.deletePending();

    expect(service.tasks()).toHaveLength(1);
    expect(service.tasks()[0].title).toBe('Pagar el alquiler');
    expect(service.pendingCount()).toBe(0);
  });

  it('should delete only the completed tasks', () => {
    service.addTask('Comprar leche');
    service.addTask('Pagar el alquiler');
    service.addTask('Lavar el auto');
    service.toggleTask(service.tasks()[1].id);

    service.deleteCompleted();

    expect(service.tasks()).toHaveLength(2);
    expect(service.tasks().map((t) => t.title)).toEqual(['Comprar leche', 'Lavar el auto']);
    expect(service.completedCount()).toBe(0);
  });

  it('should do nothing when there is no logged-in user', () => {
    authService.logout();
    service.addTask('Sin sesión');
    expect(service.tasks()).toHaveLength(0);
  });

  it('should keep each user\'s task list completely separate', async () => {
    service.addTask('Tarea de ana');
    expect(service.tasks()).toHaveLength(1);

    authService.logout();
    await authService.register('luis@example.com', 'otraClave1');

    expect(service.tasks()).toHaveLength(0);
    service.addTask('Tarea de luis');
    expect(service.tasks()).toHaveLength(1);
    expect(service.tasks()[0].title).toBe('Tarea de luis');

    authService.logout();
    await authService.login('ana@example.com', 'secreta123');

    expect(service.tasks()).toHaveLength(1);
    expect(service.tasks()[0].title).toBe('Tarea de ana');
  });
});

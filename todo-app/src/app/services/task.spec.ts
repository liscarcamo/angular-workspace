import { TestBed } from '@angular/core/testing';

import { TaskService } from './task';

describe('TaskService', () => {
  let service: TaskService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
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
});

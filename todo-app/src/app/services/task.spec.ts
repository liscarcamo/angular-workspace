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
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { Tasks } from './tasks';
import { TaskService } from '../../services/task';
import { AuthService } from '../../services/auth';

describe('Tasks', () => {
  let component: Tasks;
  let fixture: ComponentFixture<Tasks>;
  let taskService: TaskService;

  beforeEach(async () => {
    localStorage.clear();
    sessionStorage.clear();

    await TestBed.configureTestingModule({
      imports: [Tasks],
      providers: [provideRouter([])],
    }).compileComponents();

    const authService = TestBed.inject(AuthService);
    await authService.register('ana@example.com', 'secreta123');

    fixture = TestBed.createComponent(Tasks);
    component = fixture.componentInstance;
    taskService = TestBed.inject(TaskService);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show the empty state when there are no tasks', async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.empty')).toBeTruthy();
    expect(compiled.querySelector('.task-list')).toBeFalsy();
  });

  it('should list tasks added through the service and reflect counts', async () => {
    taskService.addTask('Comprar leche');
    taskService.addTask('Pagar el alquiler');
    fixture.detectChanges();
    await fixture.whenStable();

    let compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelectorAll('.task-item')).toHaveLength(2);
    expect(compiled.querySelector('.badge.pending')?.textContent).toContain('2');

    const firstId = taskService.tasks()[0].id;
    taskService.toggleTask(firstId);
    fixture.detectChanges();
    await fixture.whenStable();

    compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.badge.completed')?.textContent).toContain('1');
    expect(compiled.querySelector('.task-item.completed')).toBeTruthy();
  });

  it('should show the reset button only when there are completed tasks, and reset them on click', async () => {
    taskService.addTask('Comprar leche');
    taskService.addTask('Pagar el alquiler');
    fixture.detectChanges();
    await fixture.whenStable();

    let compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.reset-btn')).toBeFalsy();

    taskService.toggleTask(taskService.tasks()[0].id);
    fixture.detectChanges();
    await fixture.whenStable();

    compiled = fixture.nativeElement as HTMLElement;
    const resetBtn = compiled.querySelector('.reset-btn') as HTMLButtonElement;
    expect(resetBtn).toBeTruthy();

    resetBtn.click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(taskService.completedCount()).toBe(0);
    expect(taskService.pendingCount()).toBe(2);
    compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.reset-btn')).toBeFalsy();
  });

  it('should show the delete-pending button only when there are pending tasks, and delete them on click', async () => {
    taskService.addTask('Comprar leche');
    taskService.addTask('Pagar el alquiler');
    taskService.toggleTask(taskService.tasks()[0].id);
    fixture.detectChanges();
    await fixture.whenStable();

    let compiled = fixture.nativeElement as HTMLElement;
    const deletePendingBtn = compiled.querySelector('.delete-pending-btn') as HTMLButtonElement;
    expect(deletePendingBtn).toBeTruthy();

    deletePendingBtn.click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(taskService.tasks()).toHaveLength(1);
    expect(taskService.tasks()[0].title).toBe('Comprar leche');
    compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.delete-pending-btn')).toBeFalsy();
  });

  it('should show the delete-completed button only when there are completed tasks, and delete them on click', async () => {
    taskService.addTask('Comprar leche');
    taskService.addTask('Pagar el alquiler');
    taskService.toggleTask(taskService.tasks()[0].id);
    fixture.detectChanges();
    await fixture.whenStable();

    let compiled = fixture.nativeElement as HTMLElement;
    const deleteCompletedBtn = compiled.querySelector('.delete-completed-btn') as HTMLButtonElement;
    expect(deleteCompletedBtn).toBeTruthy();

    deleteCompletedBtn.click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(taskService.tasks()).toHaveLength(1);
    expect(taskService.tasks()[0].title).toBe('Pagar el alquiler');
    compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.delete-completed-btn')).toBeFalsy();
  });
});

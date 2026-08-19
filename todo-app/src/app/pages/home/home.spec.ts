import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { Home } from './home';
import { TaskService } from '../../services/task';
import { AuthService } from '../../services/auth';

describe('Home', () => {
  let component: Home;
  let fixture: ComponentFixture<Home>;
  let taskService: TaskService;

  beforeEach(async () => {
    localStorage.clear();
    sessionStorage.clear();

    await TestBed.configureTestingModule({
      imports: [Home],
      providers: [provideRouter([])],
    }).compileComponents();

    const authService = TestBed.inject(AuthService);
    await authService.register('ana@example.com', 'secreta123');

    fixture = TestBed.createComponent(Home);
    component = fixture.componentInstance;
    taskService = TestBed.inject(TaskService);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should add a task through the form and show a confirmation hint', async () => {
    (component as any).newTaskTitle.set('Comprar leche');
    component.addTask();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(taskService.tasks()).toHaveLength(1);
    expect(taskService.tasks()[0].title).toBe('Comprar leche');

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.hint')?.textContent).toContain('Comprar leche');
    expect(compiled.querySelector('.count-pill')?.textContent).toContain('1');
  });
});

import { Service, signal, computed } from '@angular/core';
import { Task } from '../models/task.model';

@Service()
export class TaskService {
  private readonly _tasks = signal<Task[]>([]);
  private nextId = 1;

  readonly tasks = this._tasks.asReadonly();
  readonly pendingCount = computed(() => this._tasks().filter((t) => !t.completed).length);
  readonly completedCount = computed(() => this._tasks().filter((t) => t.completed).length);

  addTask(title: string): void {
    const trimmed = title.trim();
    if (!trimmed) {
      return;
    }
    this._tasks.update((tasks) => [...tasks, { id: this.nextId++, title: trimmed, completed: false }]);
  }

  toggleTask(id: number): void {
    this._tasks.update((tasks) =>
      tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  }

  deleteTask(id: number): void {
    this._tasks.update((tasks) => tasks.filter((t) => t.id !== id));
  }

  resetCompleted(): void {
    this._tasks.update((tasks) => tasks.map((t) => (t.completed ? { ...t, completed: false } : t)));
  }

  deletePending(): void {
    this._tasks.update((tasks) => tasks.filter((t) => t.completed));
  }

  deleteCompleted(): void {
    this._tasks.update((tasks) => tasks.filter((t) => !t.completed));
  }
}

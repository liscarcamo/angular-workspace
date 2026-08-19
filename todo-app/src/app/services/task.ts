import { Service, signal, computed, inject } from '@angular/core';
import { Task } from '../models/task.model';
import { AuthService } from './auth';

const TASKS_KEY = 'todo-app-tasks';

type TasksByUser = Record<string, Task[]>;

function loadAllTasks(): TasksByUser {
  try {
    return JSON.parse(localStorage.getItem(TASKS_KEY) ?? '{}');
  } catch {
    return {};
  }
}

function saveAllTasks(tasksByUser: TasksByUser): void {
  localStorage.setItem(TASKS_KEY, JSON.stringify(tasksByUser));
}

@Service()
export class TaskService {
  private readonly authService = inject(AuthService);
  private readonly _tasksByUser = signal<TasksByUser>(loadAllTasks());

  readonly tasks = computed(() => this._tasksByUser()[this.authService.currentUser() ?? ''] ?? []);
  readonly pendingCount = computed(() => this.tasks().filter((t) => !t.completed).length);
  readonly completedCount = computed(() => this.tasks().filter((t) => t.completed).length);

  addTask(title: string): void {
    const trimmed = title.trim();
    if (!trimmed) {
      return;
    }
    this.updateCurrentUserTasks((tasks) => {
      const nextId = tasks.reduce((max, t) => Math.max(max, t.id), 0) + 1;
      return [...tasks, { id: nextId, title: trimmed, completed: false }];
    });
  }

  toggleTask(id: number): void {
    this.updateCurrentUserTasks((tasks) =>
      tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  }

  deleteTask(id: number): void {
    this.updateCurrentUserTasks((tasks) => tasks.filter((t) => t.id !== id));
  }

  resetCompleted(): void {
    this.updateCurrentUserTasks((tasks) => tasks.map((t) => (t.completed ? { ...t, completed: false } : t)));
  }

  deletePending(): void {
    this.updateCurrentUserTasks((tasks) => tasks.filter((t) => t.completed));
  }

  deleteCompleted(): void {
    this.updateCurrentUserTasks((tasks) => tasks.filter((t) => !t.completed));
  }

  /** Permanently deletes all tasks belonging to the currently logged-in user. */
  deleteAllForCurrentUser(): void {
    const username = this.authService.currentUser();
    if (!username) {
      return;
    }
    this._tasksByUser.update((byUser) => {
      const { [username]: _removed, ...rest } = byUser;
      saveAllTasks(rest);
      return rest;
    });
  }

  private updateCurrentUserTasks(updater: (tasks: Task[]) => Task[]): void {
    const username = this.authService.currentUser();
    if (!username) {
      return;
    }
    this._tasksByUser.update((byUser) => {
      const updated: TasksByUser = { ...byUser, [username]: updater(byUser[username] ?? []) };
      saveAllTasks(updated);
      return updated;
    });
  }
}

import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TaskService } from '../../services/task';

@Component({
  selector: 'app-home',
  imports: [FormsModule, RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  protected readonly newTaskTitle = signal('');
  protected readonly lastAdded = signal<string | null>(null);

  constructor(protected readonly taskService: TaskService) {}

  addTask(): void {
    const title = this.newTaskTitle().trim();
    if (!title) {
      return;
    }
    this.taskService.addTask(title);
    this.lastAdded.set(title);
    this.newTaskTitle.set('');
  }
}

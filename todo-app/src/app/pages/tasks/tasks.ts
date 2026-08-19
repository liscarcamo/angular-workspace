import { Component, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TaskService } from '../../services/task';

@Component({
  selector: 'app-tasks',
  imports: [RouterLink],
  templateUrl: './tasks.html',
  styleUrl: './tasks.css',
})
export class Tasks {
  constructor(protected readonly taskService: TaskService) {}

  protected readonly progressPercent = computed(() => {
    const total = this.taskService.tasks().length;
    return total === 0 ? 0 : Math.round((this.taskService.completedCount() / total) * 100);
  });
}

import { useMemo } from 'react';
import type { Project, Task, TrafficLight } from '../types';
import { daysUntil } from '../utils/dateUtils';

interface TimelineEntry {
  project: Project;
  keyTasks: { task: Task; subProjectName: string }[];
  trafficLight: TrafficLight;
  daysLeft: number;
  isOverdue: boolean;
}

export function useTimeline(projects: Project[]): TimelineEntry[] {
  return useMemo(() => {
    const entries: TimelineEntry[] = [];

    for (const project of projects) {
      if (project.status === 'completed' || project.status === 'stalled') continue;

      const keyTasks: { task: Task; subProjectName: string }[] = [];
      for (const sp of project.subProjects) {
        for (const task of sp.tasks) {
          if (task.isKeyTask) {
            keyTasks.push({ task, subProjectName: sp.name });
          }
        }
      }

      const daysLeft = daysUntil(project.deadline);
      const hasPendingKeyTasks = keyTasks.some(kt => kt.task.status === 'pending');

      let trafficLight: TrafficLight;
      if (project.status === 'waiting') {
        trafficLight = 'gray';
      } else if (!hasPendingKeyTasks) {
        trafficLight = 'green';
      } else if (daysLeft < 0) {
        trafficLight = 'red';
      } else if (daysLeft <= 3) {
        trafficLight = 'red';
      } else if (daysLeft <= 7) {
        trafficLight = 'yellow';
      } else {
        trafficLight = 'green';
      }

      entries.push({
        project,
        keyTasks,
        trafficLight,
        daysLeft,
        isOverdue: daysLeft < 0 && hasPendingKeyTasks,
      });
    }

    entries.sort((a, b) => {
      if (a.isOverdue && !b.isOverdue) return -1;
      if (!a.isOverdue && b.isOverdue) return 1;
      return a.daysLeft - b.daysLeft;
    });

    return entries;
  }, [projects]);
}

export type { TimelineEntry };

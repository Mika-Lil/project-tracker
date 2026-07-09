import { useMemo } from 'react';
import type { Project, Task, TrafficLight } from '../types';
import { daysUntil } from '../utils/dateUtils';

interface TimelineEntry {
  project: Project;
  allTasks: { task: Task; subProjectName: string }[];   // 全部任务
  keyTasks: { task: Task; subProjectName: string }[];   // 仅重点任务（驱动红绿灯）
  pendingCount: number;
  trafficLight: TrafficLight;
  daysLeft: number;
  isOverdue: boolean;
}

export function useTimeline(projects: Project[]): TimelineEntry[] {
  return useMemo(() => {
    const entries: TimelineEntry[] = [];

    for (const project of projects) {
      if (project.status === 'completed' || project.status === 'stalled') continue;

      const allTasks: { task: Task; subProjectName: string }[] = [];
      const keyTasks: { task: Task; subProjectName: string }[] = [];

      for (const sp of project.subProjects) {
        for (const task of sp.tasks) {
          const entry = { task, subProjectName: sp.name };
          allTasks.push(entry);
          if (task.isKeyTask) {
            keyTasks.push(entry);
          }
        }
      }

      // 待完成任务数（含重点+非重点）
      const pendingCount = allTasks.filter(t => t.task.status === 'pending').length;

      const daysLeft = daysUntil(project.deadline);
      const hasPendingKeyTasks = keyTasks.some(kt => kt.task.status === 'pending');

      let trafficLight: TrafficLight;
      if (project.status === 'waiting') {
        trafficLight = 'gray';
      } else if (keyTasks.length === 0) {
        // 没有重点任务 → 灰灯（用户还没设重点）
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
        allTasks,
        keyTasks,
        pendingCount,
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

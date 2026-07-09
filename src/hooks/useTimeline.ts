import { useMemo } from 'react';
import type { Project, Task, TrafficLight } from '../types';
import { daysUntil } from '../utils/dateUtils';

export interface TaskWithContext {
  task: Task;
  subProjectName: string;
  subProjectId: string;
}

export interface TaskGroup {
  subProjectName: string;
  subProjectId: string;
  tasks: TaskWithContext[];
}

interface TimelineEntry {
  project: Project;
  pendingGroups: TaskGroup[];
  doneGroups: TaskGroup[];
  keyTasks: TaskWithContext[];
  pendingCount: number;
  trafficLight: TrafficLight;
  daysLeft: number;
  isOverdue: boolean;
  effectiveDeadline: string | null;  // 实际用于展示的截止日期
}

export function useTimeline(projects: Project[]): TimelineEntry[] {
  return useMemo(() => {
    const entries: TimelineEntry[] = [];

    // 侧边栏排序：active → waiting → stalled → completed，同组内 priority 升序
    const statusOrder: Record<string, number> = {
      active: 0, waiting: 1, stalled: 2, completed: 3,
    };

    const activeAndWaiting = projects
      .filter(p => p.status === 'active' || p.status === 'waiting')
      .sort((a, b) => {
        if (a.status !== b.status) return statusOrder[a.status] - statusOrder[b.status];
        return a.priority - b.priority;
      });

    for (const project of activeAndWaiting) {
      // 按子项目分组收集任务
      const groupMap = new Map<string, TaskGroup>();

      for (const sp of project.subProjects) {
        const pendingInSp: TaskWithContext[] = [];
        const doneInSp: TaskWithContext[] = [];

        for (const task of sp.tasks) {
          const tc: TaskWithContext = { task, subProjectName: sp.name, subProjectId: sp.id };
          if (task.status === 'pending') {
            pendingInSp.push(tc);
          } else {
            doneInSp.push(tc);
          }
        }

        if (pendingInSp.length > 0 || doneInSp.length > 0) {
          groupMap.set(sp.id, {
            subProjectName: sp.name,
            subProjectId: sp.id,
            tasks: [...pendingInSp, ...doneInSp],
          });
        }
      }

      const pendingGroups: TaskGroup[] = [];
      const doneGroups: TaskGroup[] = [];
      const allTasks: TaskWithContext[] = [];
      const keyTasks: TaskWithContext[] = [];

      for (const sp of project.subProjects) {
        const pendingInSp: TaskWithContext[] = [];
        const doneInSp: TaskWithContext[] = [];

        for (const task of sp.tasks) {
          const tc: TaskWithContext = { task, subProjectName: sp.name, subProjectId: sp.id };
          allTasks.push(tc);
          if (task.isKeyTask) keyTasks.push(tc);
          if (task.status === 'pending') {
            pendingInSp.push(tc);
          } else {
            doneInSp.push(tc);
          }
        }

        if (pendingInSp.length > 0) {
          pendingGroups.push({ subProjectName: sp.name, subProjectId: sp.id, tasks: pendingInSp });
        }
        if (doneInSp.length > 0) {
          doneGroups.push({ subProjectName: sp.name, subProjectId: sp.id, tasks: doneInSp });
        }
      }

      const pendingCount = allTasks.filter(t => t.task.status === 'pending').length;

      // 截止日期：优先用项目自身的，没有则取仍有待办任务的最早子项目 deadline
      const effectiveDeadline = project.deadline
        || (() => {
            const subDeadlines = project.subProjects
              .filter(sp => sp.tasks.some(t => t.status === 'pending'))
              .map(sp => sp.deadline)
              .filter((d): d is string => d !== null)
              .sort();
            return subDeadlines.length > 0 ? subDeadlines[0] : null;
          })();

      const daysLeft = effectiveDeadline ? daysUntil(effectiveDeadline) : 999;
      const hasPendingKeyTasks = keyTasks.some(kt => kt.task.status === 'pending');

      let trafficLight: TrafficLight;
      if (project.status === 'waiting') {
        trafficLight = 'gray';
      } else if (!effectiveDeadline) {
        trafficLight = 'gray';
      } else if (keyTasks.length === 0) {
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
        pendingGroups,
        doneGroups,
        keyTasks,
        pendingCount,
        trafficLight,
        daysLeft,
        isOverdue: effectiveDeadline !== null && daysLeft < 0 && hasPendingKeyTasks,
        effectiveDeadline,
      });
    }

    return entries;
  }, [projects]);
}

export type { TimelineEntry };

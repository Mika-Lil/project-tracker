import { useState } from 'react';
import { useProjects } from '../../hooks/useProjects';
import type { SubProject } from '../../types';
import { formatDate } from '../../utils/dateUtils';
import { TaskItem } from './TaskItem';
import { IconCalendar, IconPlus } from '../Common/Icons';
import styles from './SubProjectPanel.module.css';

interface Props {
  subProject: SubProject;
  projectId: string;
}

export function SubProjectPanel({ subProject, projectId }: Props) {
  const { updateSubProject, deleteSubProject, addTask } = useProjects();
  const [collapsed, setCollapsed] = useState(false);
  const [newTaskContent, setNewTaskContent] = useState('');

  const handleAddTask = () => {
    if (!newTaskContent.trim()) return;
    addTask(projectId, subProject.id, newTaskContent.trim(), false, null);
    setNewTaskContent('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddTask();
    }
  };

  const pendingTasks = subProject.tasks.filter(t => t.status === 'pending');
  const doneTasks = subProject.tasks.filter(t => t.status === 'done');
  const isDone = subProject.status === 'done';

  return (
    <div className={styles.panel}>
      <div className={styles.header} onClick={() => setCollapsed(!collapsed)}>
        <span className={`${styles.chevron} ${!collapsed ? styles.chevronOpen : ''}`}>▶</span>
        <span className={styles.name}>{subProject.name}</span>
        {subProject.deadline && (
          <span style={{ fontSize: 11, color: 'var(--color-text-muted)', flexShrink: 0 }}>
            <IconCalendar size={11} /> {formatDate(subProject.deadline)}
          </span>
        )}
        <span className={`${styles.statusBadge} ${isDone ? styles.statusDone : styles.statusPending}`}>
          {isDone ? '已完成' : `${pendingTasks.length} 项待完成`}
        </span>
        <div className={styles.subActions} onClick={e => e.stopPropagation()}>
          <button className={styles.subActionBtn} onClick={() => {
            const newName = prompt('重命名子项目:', subProject.name);
            if (newName && newName.trim()) {
              updateSubProject(projectId, subProject.id, { name: newName.trim() });
            }
          }}>重命名</button>
          <button className={styles.subActionBtn} onClick={() => {
            if (subProject.status === 'done') {
              updateSubProject(projectId, subProject.id, { status: 'pending', completedAt: null });
            } else {
              updateSubProject(projectId, subProject.id, { status: 'done', completedAt: new Date().toISOString() });
            }
          }}>{isDone ? '重开' : '完成'}</button>
          <button className={styles.subActionBtn} style={{ color: 'var(--color-red)' }} onClick={() => {
            if (confirm(`删除子项目「${subProject.name}」及其所有任务？`)) {
              deleteSubProject(projectId, subProject.id);
            }
          }}>删除</button>
        </div>
      </div>

      {!collapsed && (
        <div className={styles.tasks}>
          {pendingTasks.map(task => (
            <TaskItem key={task.id} task={task} projectId={projectId} subProjectId={subProject.id} />
          ))}

          {doneTasks.length > 0 && (
            <details style={{ marginTop: 4 }}>
              <summary style={{ fontSize: 12, color: 'var(--color-text-muted)', cursor: 'pointer', padding: '4px 10px' }}>
                已完成 ({doneTasks.length})
              </summary>
              {doneTasks.map(task => (
                <TaskItem key={task.id} task={task} projectId={projectId} subProjectId={subProject.id} />
              ))}
            </details>
          )}

          <div className={styles.addTaskRow}>
            <input
              className={styles.addTaskInput}
              type="text"
              placeholder="添加新任务，回车创建..."
              value={newTaskContent}
              onChange={e => setNewTaskContent(e.target.value)}
              onKeyDown={handleKeyDown}
            />
            <button className={styles.addTaskBtn} onClick={handleAddTask}><IconPlus size={13} /></button>
          </div>
        </div>
      )}
    </div>
  );
}

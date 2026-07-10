import { useState, useRef, useEffect } from 'react';
import { useProjects } from '../../hooks/useProjects';
import type { Task } from '../../types';
import { formatDateShort } from '../../utils/dateUtils';
import { IconCheck, IconStar, IconMore } from '../Common/Icons';
import styles from './TaskItem.module.css';

interface Props {
  task: Task;
  projectId: string;
  subProjectId: string;
}

export function TaskItem({ task, projectId, subProjectId }: Props) {
  const { toggleTask, updateTask, deleteTask } = useProjects();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const isDone = task.status === 'done';

  return (
    <div className={styles.item}>
      <button
        className={`${styles.checkbox} ${isDone ? styles.checkboxDone : ''}`}
        onClick={() => toggleTask(projectId, subProjectId, task.id, task.status)}
        title={isDone ? '标记为未完成' : '标记为已完成'}
      >
        {isDone ? <IconCheck size={13} /> : ''}
      </button>

      <span className={`${styles.content} ${isDone ? styles.contentDone : ''}`}>
        {task.content}
      </span>

      {isDone && task.completedAt && (
        <span className={styles.dateTag}>{formatDateShort(task.completedAt)}</span>
      )}

      <span
        className={`${styles.keyStar} ${!task.isKeyTask ? styles.keyStarInactive : ''}`}
        onClick={() => updateTask(projectId, subProjectId, task.id, { isKeyTask: !task.isKeyTask })}
        title={task.isKeyTask ? '取消重点' : '设为重点'}
      >
        <IconStar size={13} />
      </span>

      <div style={{ position: 'relative' }}>
        <button className={styles.moreBtn} onClick={() => setMenuOpen(!menuOpen)}><IconMore size={14} /></button>
        {menuOpen && (
          <div className={styles.menu} ref={menuRef}>
            <button className={styles.menuItem} onClick={() => {
              const newContent = prompt('编辑任务:', task.content);
              if (newContent && newContent.trim()) {
                updateTask(projectId, subProjectId, task.id, { content: newContent.trim() });
              }
              setMenuOpen(false);
            }}>编辑</button>
            <button className={styles.menuItem} onClick={() => {
              updateTask(projectId, subProjectId, task.id, { isKeyTask: !task.isKeyTask });
              setMenuOpen(false);
            }}>{task.isKeyTask ? '取消重点' : '设为重点'}</button>
            <button className={`${styles.menuItem} ${styles.menuItemDanger}`} onClick={() => {
              if (confirm('确认删除此任务？')) {
                deleteTask(projectId, subProjectId, task.id);
              }
              setMenuOpen(false);
            }}>删除</button>
          </div>
        )}
      </div>
    </div>
  );
}

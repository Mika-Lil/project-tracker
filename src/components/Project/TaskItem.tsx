import { useState, useRef, useEffect } from 'react';
import { useProjects } from '../../hooks/useProjects';
import type { Task } from '../../types';
import { formatDateShort } from '../../utils/dateUtils';
import { IconCheck, IconStar, IconMore, IconPlus, IconClose } from '../Common/Icons';
import styles from './TaskItem.module.css';

interface Props {
  task: Task;
  projectId: string;
  subProjectId: string;
}

export function TaskItem({ task, projectId, subProjectId }: Props) {
  const { toggleTask, updateTask, deleteTask, addSubTask, toggleSubTask, deleteSubTask } = useProjects();
  const [menuOpen, setMenuOpen] = useState(false);
  const [newStContent, setNewStContent] = useState('');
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
  const hasSubTasks = task.subTasks.length > 0;
  const pendingSubTasks = task.subTasks.filter(st => st.status === 'pending');
  const doneSubTasks = task.subTasks.filter(st => st.status === 'done');

  const handleAddSubTask = () => {
    if (!newStContent.trim()) return;
    addSubTask(projectId, subProjectId, task.id, newStContent.trim());
    setNewStContent('');
  };

  const handleSubTaskKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddSubTask();
    }
  };

  return (
    <div className={styles.item}>
      <div className={styles.mainRow}>
        <button
          className={`${styles.checkbox} ${isDone ? styles.checkboxDone : ''}`}
          onClick={() => toggleTask(projectId, subProjectId, task.id, task.status)}
          title={isDone ? '标记为未完成' : '标记为已完成'}
        >
          {isDone ? <IconCheck size={13} /> : ''}
        </button>

        <span className={`${styles.content} ${isDone ? styles.contentDone : ''}`}>
          {task.content}
          {hasSubTasks && (
            <span className={styles.subtaskCount}>
              ({doneSubTasks.length}/{task.subTasks.length})
            </span>
          )}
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

      {/* SubTask area */}
      <div className={styles.subTasks}>
        {pendingSubTasks.map(st => (
          <div key={st.id} className={styles.subTaskItem}>
            <button
              className={`${styles.subCheckbox} ${st.status === 'done' ? styles.subCheckboxDone : ''}`}
              onClick={() => toggleSubTask(projectId, subProjectId, task.id, st.id, st.status)}
            >
              {st.status === 'done' ? <IconCheck size={10} /> : ''}
            </button>
            <span className={styles.subContent}>{st.content}</span>
            <button
              className={styles.subDelete}
              onClick={() => {
                if (confirm('删除此子任务？')) {
                  deleteSubTask(projectId, subProjectId, task.id, st.id);
                }
              }}
              title="删除子任务"
            >
              <IconClose size={10} />
            </button>
          </div>
        ))}

        {doneSubTasks.length > 0 && (
          <details className={styles.subDetails}>
            <summary className={styles.subSummary}>已完成 ({doneSubTasks.length})</summary>
            {doneSubTasks.map(st => (
              <div key={st.id} className={styles.subTaskItem}>
                <button
                  className={`${styles.subCheckbox} ${styles.subCheckboxDone}`}
                  onClick={() => toggleSubTask(projectId, subProjectId, task.id, st.id, st.status)}
                >
                  <IconCheck size={10} />
                </button>
                <span className={`${styles.subContent} ${styles.subContentDone}`}>{st.content}</span>
                <button
                  className={styles.subDelete}
                  onClick={() => {
                    if (confirm('删除此子任务？')) {
                      deleteSubTask(projectId, subProjectId, task.id, st.id);
                    }
                  }}
                  title="删除子任务"
                >
                  <IconClose size={10} />
                </button>
              </div>
            ))}
          </details>
        )}

        <div className={styles.subAddRow}>
          <input
            className={styles.subAddInput}
            type="text"
            placeholder="添加子任务，回车创建..."
            value={newStContent}
            onChange={e => setNewStContent(e.target.value)}
            onKeyDown={handleSubTaskKeyDown}
          />
          <button className={styles.subAddBtn} onClick={handleAddSubTask}>
            <IconPlus size={11} />
          </button>
        </div>
      </div>
    </div>
  );
}

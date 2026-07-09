import { useState } from 'react';
import { useProjects } from '../../hooks/useProjects';
import { ProjectList } from './ProjectList';
import { Modal } from '../Common/Modal';
import { exportAsJSON } from '../../utils/exportUtils';
import styles from './Sidebar.module.css';

export function Sidebar() {
  const { state, addProject, setView, setSearchQuery } = useProjects();
  const [showNewModal, setShowNewModal] = useState(false);
  const [newName, setNewName] = useState('');

  const handleCreate = () => {
    if (!newName.trim()) return;
    addProject(newName.trim(), null);
    setNewName('');
    setShowNewModal(false);
  };

  return (
    <div className={styles.sidebar}>
      <div className={styles.header}>
        <h1 className={styles.title}>📋 项目进度跟进</h1>
        <button className={styles.addBtn} onClick={() => setShowNewModal(true)}>
          ＋ 新建项目
        </button>
      </div>

      <input
        className={styles.searchInput}
        type="text"
        placeholder="🔍 搜索项目..."
        value={state.searchQuery}
        onChange={e => setSearchQuery(e.target.value)}
      />

      <div className={styles.viewTabs}>
        <button
          className={`${styles.tab} ${state.currentView === 'timeline' ? styles.tabActive : ''}`}
          onClick={() => setView('timeline')}
        >
          时间线
        </button>
        <button
          className={`${styles.tab} ${state.currentView === 'all-projects' ? styles.tabActive : ''}`}
          onClick={() => setView('all-projects')}
        >
          全部项目
        </button>
      </div>

      <ProjectList />

      <div className={styles.footer}>
        <button className={styles.exportBtn} onClick={() => exportAsJSON(state.projects)}>
          📥 导出数据
        </button>
      </div>

      {showNewModal && (
        <Modal title="新建项目" onClose={() => setShowNewModal(false)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, minWidth: 300 }}>
            <label>
              <div style={{ fontSize: 13, marginBottom: 4 }}>客户名称</div>
              <input
                type="text"
                value={newName}
                onChange={e => setNewName(e.target.value)}
                placeholder="例：Robert"
                style={{ width: '100%', padding: '6px 10px', borderRadius: 'var(--radius)', border: '1px solid var(--color-border)' }}
                autoFocus
              />
            </label>
            <p style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>创建后可添加子项目，子项目可设置截止日期。</p>
            <button
              onClick={handleCreate}
              disabled={!newName.trim()}
              style={{
                marginTop: 4, padding: '8px 0', border: 'none', borderRadius: 'var(--radius)',
                background: !newName.trim() ? '#cbd5e0' : 'var(--color-text)',
                color: '#fff', fontWeight: 500
              }}
            >
              创建项目
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

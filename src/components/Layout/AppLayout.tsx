import { useProjects } from '../../hooks/useProjects';
import { Sidebar } from '../Sidebar/Sidebar';
import { TimelineView } from '../Timeline/TimelineView';
import { ProjectDetail } from '../Project/ProjectDetail';
import { AllProjectsView } from '../AllProjects/AllProjectsView';
import styles from './AppLayout.module.css';

export function AppLayout() {
  const { selectedProject, state } = useProjects();

  const renderMain = () => {
    if (selectedProject) {
      return <ProjectDetail project={selectedProject} />;
    }
    if (state.currentView === 'timeline') {
      return <TimelineView />;
    }
    return <AllProjectsView />;
  };

  return (
    <div className={styles.container}>
      <aside className={styles.sidebar}>
        <Sidebar />
      </aside>
      <main className={styles.main}>
        {renderMain()}
      </main>
    </div>
  );
}

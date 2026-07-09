import { ProjectProvider } from './context/ProjectContext';
import { AppLayout } from './components/Layout/AppLayout';

function App() {
  return (
    <ProjectProvider>
      <AppLayout />
    </ProjectProvider>
  );
}

export default App;

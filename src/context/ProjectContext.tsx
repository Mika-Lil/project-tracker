import { createContext, useReducer, useEffect, useState, type Dispatch, type ReactNode } from 'react';
import type { AppState, AppAction } from '../types';
import { loadProjects as loadFromSupabase } from '../store/projectStore';
import { useAuth } from './AuthContext';

const initialState: AppState = {
  projects: [],
  selectedProjectId: null,
  searchQuery: '',
};

function reducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_PROJECTS':
      return { ...state, projects: action.payload };

    case 'ADD_PROJECT':
      return { ...state, projects: [...state.projects, action.payload] };

    case 'UPDATE_PROJECT': {
      const projects = state.projects.map(p =>
        p.id === action.payload.id
          ? { ...p, ...action.payload.changes, updatedAt: new Date().toISOString() }
          : p
      );
      return { ...state, projects };
    }

    case 'DELETE_PROJECT':
      return {
        ...state,
        projects: state.projects.filter(p => p.id !== action.payload),
        selectedProjectId: state.selectedProjectId === action.payload ? null : state.selectedProjectId,
      };

    case 'ADD_SUBPROJECT': {
      const projects = state.projects.map(p =>
        p.id === action.payload.projectId
          ? { ...p, subProjects: [...p.subProjects, action.payload.subProject], updatedAt: new Date().toISOString() }
          : p
      );
      return { ...state, projects };
    }

    case 'UPDATE_SUBPROJECT': {
      const projects = state.projects.map(p =>
        p.id === action.payload.projectId
          ? {
              ...p,
              subProjects: p.subProjects.map(sp =>
                sp.id === action.payload.subProjectId
                  ? { ...sp, ...action.payload.changes }
                  : sp
              ),
              updatedAt: new Date().toISOString(),
            }
          : p
      );
      return { ...state, projects };
    }

    case 'DELETE_SUBPROJECT': {
      const projects = state.projects.map(p =>
        p.id === action.payload.projectId
          ? { ...p, subProjects: p.subProjects.filter(sp => sp.id !== action.payload.subProjectId), updatedAt: new Date().toISOString() }
          : p
      );
      return { ...state, projects };
    }

    case 'ADD_TASK': {
      const projects = state.projects.map(p =>
        p.id === action.payload.projectId
          ? {
              ...p,
              subProjects: p.subProjects.map(sp =>
                sp.id === action.payload.subProjectId
                  ? { ...sp, tasks: [...sp.tasks, action.payload.task] }
                  : sp
              ),
              updatedAt: new Date().toISOString(),
            }
          : p
      );
      return { ...state, projects };
    }

    case 'UPDATE_TASK': {
      const projects = state.projects.map(p =>
        p.id === action.payload.projectId
          ? {
              ...p,
              subProjects: p.subProjects.map(sp =>
                sp.id === action.payload.subProjectId
                  ? {
                      ...sp,
                      tasks: sp.tasks.map(t =>
                        t.id === action.payload.taskId
                          ? { ...t, ...action.payload.changes }
                          : t
                      ),
                    }
                  : sp
              ),
              updatedAt: new Date().toISOString(),
            }
          : p
      );
      return { ...state, projects };
    }

    case 'DELETE_TASK': {
      const projects = state.projects.map(p =>
        p.id === action.payload.projectId
          ? {
              ...p,
              subProjects: p.subProjects.map(sp =>
                sp.id === action.payload.subProjectId
                  ? { ...sp, tasks: sp.tasks.filter(t => t.id !== action.payload.taskId) }
                  : sp
              ),
              updatedAt: new Date().toISOString(),
            }
          : p
      );
      return { ...state, projects };
    }

    case 'ADD_SUBTASK': {
      const projects = state.projects.map(p =>
        p.id === action.payload.projectId
          ? {
              ...p,
              subProjects: p.subProjects.map(sp =>
                sp.id === action.payload.subProjectId
                  ? {
                      ...sp,
                      tasks: sp.tasks.map(t =>
                        t.id === action.payload.taskId
                          ? { ...t, subTasks: [...t.subTasks, action.payload.subTask] }
                          : t
                      ),
                    }
                  : sp
              ),
              updatedAt: new Date().toISOString(),
            }
          : p
      );
      return { ...state, projects };
    }

    case 'UPDATE_SUBTASK': {
      const projects = state.projects.map(p =>
        p.id === action.payload.projectId
          ? {
              ...p,
              subProjects: p.subProjects.map(sp =>
                sp.id === action.payload.subProjectId
                  ? {
                      ...sp,
                      tasks: sp.tasks.map(t =>
                        t.id === action.payload.taskId
                          ? {
                              ...t,
                              subTasks: t.subTasks.map(st =>
                                st.id === action.payload.subTaskId
                                  ? { ...st, ...action.payload.changes }
                                  : st
                              ),
                            }
                          : t
                      ),
                    }
                  : sp
              ),
              updatedAt: new Date().toISOString(),
            }
          : p
      );
      return { ...state, projects };
    }

    case 'DELETE_SUBTASK': {
      const projects = state.projects.map(p =>
        p.id === action.payload.projectId
          ? {
              ...p,
              subProjects: p.subProjects.map(sp =>
                sp.id === action.payload.subProjectId
                  ? {
                      ...sp,
                      tasks: sp.tasks.map(t =>
                        t.id === action.payload.taskId
                          ? { ...t, subTasks: t.subTasks.filter(st => st.id !== action.payload.subTaskId) }
                          : t
                      ),
                    }
                  : sp
              ),
              updatedAt: new Date().toISOString(),
            }
          : p
      );
      return { ...state, projects };
    }

    case 'SELECT_PROJECT':
      return { ...state, selectedProjectId: action.payload };

    case 'SET_SEARCH_QUERY':
      return { ...state, searchQuery: action.payload };

    default:
      return state;
  }
}

export const ProjectContext = createContext<{
  state: AppState;
  dispatch: Dispatch<AppAction>;
}>({ state: initialState, dispatch: () => {} });

export function ProjectProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [state, dispatch] = useReducer(reducer, initialState);
  const [loaded, setLoaded] = useState(false);

  // Load projects from Supabase when user is authenticated
  useEffect(() => {
    if (user && !loaded) {
      loadFromSupabase()
        .then(projects => {
          dispatch({ type: 'SET_PROJECTS', payload: projects });
          setLoaded(true);
        })
        .catch(err => {
          console.error('Failed to load projects:', err);
          setLoaded(true); // Don't block the UI
        });
    }
  }, [user, loaded]);

  // Reset loaded state when user changes (logout → login as different user)
  useEffect(() => {
    if (!user) setLoaded(false);
  }, [user]);

  return (
    <ProjectContext.Provider value={{ state, dispatch }}>
      {children}
    </ProjectContext.Provider>
  );
}

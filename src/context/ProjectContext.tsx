import React, { createContext, useReducer, useEffect } from 'react';
import type { AppState, AppAction } from '../types';
import { loadProjects, saveProjects, now } from '../store/projectStore';

const initialState: AppState = {
  projects: [],
  selectedProjectId: null,
  currentView: 'timeline',
  statusFilter: 'all',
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
          ? { ...p, ...action.payload.changes, updatedAt: now() }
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
          ? { ...p, subProjects: [...p.subProjects, action.payload.subProject], updatedAt: now() }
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
              updatedAt: now(),
            }
          : p
      );
      return { ...state, projects };
    }

    case 'DELETE_SUBPROJECT': {
      const projects = state.projects.map(p =>
        p.id === action.payload.projectId
          ? { ...p, subProjects: p.subProjects.filter(sp => sp.id !== action.payload.subProjectId), updatedAt: now() }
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
              updatedAt: now(),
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
              updatedAt: now(),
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
              updatedAt: now(),
            }
          : p
      );
      return { ...state, projects };
    }

    case 'SELECT_PROJECT':
      return { ...state, selectedProjectId: action.payload };

    case 'SET_VIEW':
      return { ...state, currentView: action.payload, selectedProjectId: null };

    case 'SET_STATUS_FILTER':
      return { ...state, statusFilter: action.payload };

    case 'SET_SEARCH_QUERY':
      return { ...state, searchQuery: action.payload };

    case 'REORDER_PROJECTS': {
      // REORDER_PROJECTS is handled via UPDATE_PROJECT in the hook layer.
      // This case exists for type completeness but the hook uses updateProject() directly.
      return state;
    }

    default:
      return state;
  }
}

export const ProjectContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
}>({ state: initialState, dispatch: () => {} });

export function ProjectProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState, (init) => ({
    ...init,
    projects: loadProjects(),
  }));

  useEffect(() => {
    saveProjects(state.projects);
  }, [state.projects]);

  return (
    <ProjectContext.Provider value={{ state, dispatch }}>
      {children}
    </ProjectContext.Provider>
  );
}

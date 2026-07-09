import { useContext, useCallback, useMemo } from 'react';
import { ProjectContext } from '../context/ProjectContext';
import type { Project, SubProject, Task, ProjectStatus, ViewType } from '../types';
import { generateId, now } from '../store/projectStore';

export function useProjects() {
  const { state, dispatch } = useContext(ProjectContext);

  // --- Project CRUD ---
  const addProject = useCallback((name: string, deadline: string, color: string | null) => {
    const newProject: Project = {
      id: generateId(),
      name,
      priority: state.projects.length,
      color,
      deadline,
      status: 'active',
      createdAt: now(),
      updatedAt: now(),
      completedAt: null,
      subProjects: [],
    };
    dispatch({ type: 'ADD_PROJECT', payload: newProject });
    dispatch({ type: 'SELECT_PROJECT', payload: newProject.id });
  }, [dispatch, state.projects.length]);

  const updateProject = useCallback((id: string, changes: Partial<Project>) => {
    dispatch({ type: 'UPDATE_PROJECT', payload: { id, changes } });
  }, [dispatch]);

  const deleteProject = useCallback((id: string) => {
    dispatch({ type: 'DELETE_PROJECT', payload: id });
  }, [dispatch]);

  // --- SubProject CRUD ---
  const addSubProject = useCallback((projectId: string, name: string, deadline: string | null) => {
    const sp: SubProject = {
      id: generateId(),
      name,
      deadline,
      status: 'pending',
      completedAt: null,
      tasks: [],
    };
    dispatch({ type: 'ADD_SUBPROJECT', payload: { projectId, subProject: sp } });
  }, [dispatch]);

  const updateSubProject = useCallback((projectId: string, subProjectId: string, changes: Partial<SubProject>) => {
    dispatch({ type: 'UPDATE_SUBPROJECT', payload: { projectId, subProjectId, changes } });
  }, [dispatch]);

  const deleteSubProject = useCallback((projectId: string, subProjectId: string) => {
    dispatch({ type: 'DELETE_SUBPROJECT', payload: { projectId, subProjectId } });
  }, [dispatch]);

  // --- Task CRUD ---
  const addTask = useCallback((projectId: string, subProjectId: string, content: string, isKeyTask: boolean = false, deadline: string | null = null) => {
    const task: Task = {
      id: generateId(),
      content,
      status: 'pending',
      isKeyTask,
      deadline,
      createdAt: now(),
      completedAt: null,
    };
    dispatch({ type: 'ADD_TASK', payload: { projectId, subProjectId, task } });
  }, [dispatch]);

  const updateTask = useCallback((projectId: string, subProjectId: string, taskId: string, changes: Partial<Task>) => {
    dispatch({ type: 'UPDATE_TASK', payload: { projectId, subProjectId, taskId, changes } });
  }, [dispatch]);

  const toggleTask = useCallback((projectId: string, subProjectId: string, taskId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'done' ? 'pending' : 'done';
    const completedAt = newStatus === 'done' ? now() : null;
    dispatch({
      type: 'UPDATE_TASK',
      payload: { projectId, subProjectId, taskId, changes: { status: newStatus as 'pending' | 'done', completedAt } }
    });
  }, [dispatch]);

  const deleteTask = useCallback((projectId: string, subProjectId: string, taskId: string) => {
    dispatch({ type: 'DELETE_TASK', payload: { projectId, subProjectId, taskId } });
  }, [dispatch]);

  // --- Navigation ---
  const selectProject = useCallback((id: string | null) => {
    dispatch({ type: 'SELECT_PROJECT', payload: id });
  }, [dispatch]);

  const setView = useCallback((view: ViewType) => {
    dispatch({ type: 'SET_VIEW', payload: view });
  }, [dispatch]);

  const setStatusFilter = useCallback((filter: ProjectStatus | 'all') => {
    dispatch({ type: 'SET_STATUS_FILTER', payload: filter });
  }, [dispatch]);

  const setSearchQuery = useCallback((query: string) => {
    dispatch({ type: 'SET_SEARCH_QUERY', payload: query });
  }, [dispatch]);

  // --- Derivations ---
  const selectedProject = useMemo(() =>
    state.selectedProjectId
      ? state.projects.find(p => p.id === state.selectedProjectId) || null
      : null,
    [state.projects, state.selectedProjectId]
  );

  const filteredProjects = useMemo(() => {
    let list = state.projects;
    if (state.statusFilter !== 'all') {
      list = list.filter(p => p.status === state.statusFilter);
    }
    if (state.searchQuery.trim()) {
      const q = state.searchQuery.toLowerCase();
      list = list.filter(p => p.name.toLowerCase().includes(q));
    }
    return list;
  }, [state.projects, state.statusFilter, state.searchQuery]);

  const groupedProjects = useMemo(() => {
    const active = filteredProjects.filter(p => p.status === 'active').sort((a, b) => a.priority - b.priority);
    const waiting = filteredProjects.filter(p => p.status === 'waiting').sort((a, b) => a.priority - b.priority);
    const completed = filteredProjects.filter(p => p.status === 'completed').sort((a, b) => a.priority - b.priority);
    const stalled = filteredProjects.filter(p => p.status === 'stalled').sort((a, b) => a.priority - b.priority);
    return { active, waiting, completed, stalled };
  }, [filteredProjects]);

  return {
    state,
    selectedProject,
    filteredProjects,
    groupedProjects,
    addProject,
    updateProject,
    deleteProject,
    addSubProject,
    updateSubProject,
    deleteSubProject,
    addTask,
    updateTask,
    toggleTask,
    deleteTask,
    selectProject,
    setView,
    setStatusFilter,
    setSearchQuery,
  };
}

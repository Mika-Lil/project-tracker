import { useContext, useCallback, useMemo } from 'react';
import { ProjectContext } from '../context/ProjectContext';
import type { Project, SubProject, Task, SubTask } from '../types';
import { generateId, now } from '../store/projectStore';
import {
  insertProject, updateProjectRow, deleteProjectRow,
  insertSubProject, updateSubProjectRow, deleteSubProjectRow,
  insertTask, updateTaskRow, deleteTaskRow,
  insertSubTask, updateSubTaskRow, deleteSubTaskRow,
} from '../store/projectStore';

export function useProjects() {
  const { state, dispatch } = useContext(ProjectContext);

  // --- Project CRUD ---
  const addProject = useCallback((name: string, color: string | null) => {
    const newProject: Project = {
      id: generateId(),
      name,
      priority: state.projects.length,
      color,
      deadline: null,
      status: 'active',
      createdAt: now(),
      updatedAt: now(),
      completedAt: null,
      subProjects: [],
    };
    dispatch({ type: 'ADD_PROJECT', payload: newProject });
    dispatch({ type: 'SELECT_PROJECT', payload: newProject.id });
    // Sync to Supabase (fire-and-forget)
    insertProject(newProject).catch(err => console.error('insertProject:', err));
  }, [dispatch, state.projects.length]);

  const updateProject = useCallback((id: string, changes: Partial<Project>) => {
    dispatch({ type: 'UPDATE_PROJECT', payload: { id, changes } });
    // Sync to Supabase
    const project = state.projects.find(p => p.id === id);
    if (project) {
      const updated = { ...project, ...changes, updatedAt: new Date().toISOString() };
      updateProjectRow(updated).catch(err => console.error('updateProject:', err));
    }
  }, [dispatch, state.projects]);

  const deleteProject = useCallback((id: string) => {
    dispatch({ type: 'DELETE_PROJECT', payload: id });
    deleteProjectRow(id).catch(err => console.error('deleteProject:', err));
  }, [dispatch]);

  // --- SubProject CRUD ---
  const addSubProject = useCallback((projectId: string, name: string, deadline: string | null) => {
    const sp: SubProject = {
      id: generateId(),
      name,
      deadline,
      createdAt: now(),
      status: 'pending',
      completedAt: null,
      tasks: [],
    };
    dispatch({ type: 'ADD_SUBPROJECT', payload: { projectId, subProject: sp } });
    insertSubProject(projectId, sp).catch(err => console.error('insertSubProject:', err));
  }, [dispatch]);

  const updateSubProject = useCallback((projectId: string, subProjectId: string, changes: Partial<SubProject>) => {
    dispatch({ type: 'UPDATE_SUBPROJECT', payload: { projectId, subProjectId, changes } });
    const project = state.projects.find(p => p.id === projectId);
    const sp = project?.subProjects.find(s => s.id === subProjectId);
    if (sp) {
      const updated = { ...sp, ...changes };
      updateSubProjectRow(projectId, updated).catch(err => console.error('updateSubProject:', err));
    }
  }, [dispatch, state.projects]);

  const deleteSubProject = useCallback((projectId: string, subProjectId: string) => {
    dispatch({ type: 'DELETE_SUBPROJECT', payload: { projectId, subProjectId } });
    deleteSubProjectRow(subProjectId).catch(err => console.error('deleteSubProject:', err));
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
      subTasks: [],
    };
    dispatch({ type: 'ADD_TASK', payload: { projectId, subProjectId, task } });
    insertTask(projectId, subProjectId, task).catch(err => console.error('insertTask:', err));
  }, [dispatch]);

  const updateTask = useCallback((projectId: string, subProjectId: string, taskId: string, changes: Partial<Task>) => {
    dispatch({ type: 'UPDATE_TASK', payload: { projectId, subProjectId, taskId, changes } });
    const project = state.projects.find(p => p.id === projectId);
    const sp = project?.subProjects.find(s => s.id === subProjectId);
    const task = sp?.tasks.find(t => t.id === taskId);
    if (task) {
      const updated = { ...task, ...changes };
      updateTaskRow(projectId, subProjectId, updated).catch(err => console.error('updateTask:', err));
    }
  }, [dispatch, state.projects]);

  const toggleTask = useCallback((projectId: string, subProjectId: string, taskId: string, currentStatus: string) => {
    const project = state.projects.find(p => p.id === projectId);
    const sp = project?.subProjects.find(s => s.id === subProjectId);
    const task = sp?.tasks.find(t => t.id === taskId);
    if (!task) return;

    const newStatus: 'pending' | 'done' = currentStatus === 'done' ? 'pending' : 'done';
    const completedAt = newStatus === 'done' ? now() : null;

    if (task.subTasks.length > 0) {
      // Has subtasks: toggle all subtasks, derive task status
      for (const st of task.subTasks) {
        const stCompletedAt = newStatus === 'done' ? now() : null;
        dispatch({
          type: 'UPDATE_SUBTASK',
          payload: { projectId, subProjectId, taskId, subTaskId: st.id, changes: { status: newStatus, completedAt: stCompletedAt } }
        });
        const updatedSt: SubTask = { ...st, status: newStatus, completedAt: stCompletedAt };
        updateSubTaskRow(projectId, subProjectId, taskId, updatedSt).catch(err => console.error('toggleSubTask sync:', err));
      }
      dispatch({
        type: 'UPDATE_TASK',
        payload: { projectId, subProjectId, taskId, changes: { status: newStatus, completedAt: newStatus === 'done' ? now() : null } }
      });
      const updatedTask: Task = { ...task, status: newStatus, completedAt: newStatus === 'done' ? now() : null, subTasks: task.subTasks.map(st => ({ ...st, status: newStatus, completedAt: newStatus === 'done' ? now() : null })) };
      updateTaskRow(projectId, subProjectId, updatedTask).catch(err => console.error('toggleTask sync:', err));
    } else {
      // No subtasks: standard toggle
      dispatch({
        type: 'UPDATE_TASK',
        payload: { projectId, subProjectId, taskId, changes: { status: newStatus, completedAt } }
      });
      const updated: Task = { ...task, status: newStatus, completedAt };
      updateTaskRow(projectId, subProjectId, updated).catch(err => console.error('toggleTask sync:', err));
    }
  }, [dispatch, state.projects]);

  const deleteTask = useCallback((projectId: string, subProjectId: string, taskId: string) => {
    dispatch({ type: 'DELETE_TASK', payload: { projectId, subProjectId, taskId } });
    deleteTaskRow(taskId).catch(err => console.error('deleteTask:', err));
  }, [dispatch]);

  // --- SubTask CRUD ---
  const addSubTask = useCallback((projectId: string, subProjectId: string, taskId: string, content: string) => {
    const st: SubTask = {
      id: generateId(),
      content,
      status: 'pending',
      createdAt: now(),
      completedAt: null,
    };
    dispatch({ type: 'ADD_SUBTASK', payload: { projectId, subProjectId, taskId, subTask: st } });
    insertSubTask(projectId, subProjectId, taskId, st).catch(err => console.error('insertSubTask:', err));
  }, [dispatch]);

  const updateSubTask = useCallback((projectId: string, subProjectId: string, taskId: string, subTaskId: string, changes: Partial<SubTask>) => {
    dispatch({ type: 'UPDATE_SUBTASK', payload: { projectId, subProjectId, taskId, subTaskId, changes } });
    const project = state.projects.find(p => p.id === projectId);
    const sp = project?.subProjects.find(s => s.id === subProjectId);
    const task = sp?.tasks.find(t => t.id === taskId);
    const subTask = task?.subTasks.find(st => st.id === subTaskId);
    if (subTask) {
      const updated = { ...subTask, ...changes };
      updateSubTaskRow(projectId, subProjectId, taskId, updated).catch(err => console.error('updateSubTask:', err));
    }
  }, [dispatch, state.projects]);

  const toggleSubTask = useCallback((projectId: string, subProjectId: string, taskId: string, subTaskId: string, currentStatus: string) => {
    const newStatus: 'pending' | 'done' = currentStatus === 'done' ? 'pending' : 'done';
    const completedAt = newStatus === 'done' ? now() : null;
    dispatch({
      type: 'UPDATE_SUBTASK',
      payload: { projectId, subProjectId, taskId, subTaskId, changes: { status: newStatus, completedAt } }
    });
    // Sync subtask
    const project = state.projects.find(p => p.id === projectId);
    const sp = project?.subProjects.find(s => s.id === subProjectId);
    const task = sp?.tasks.find(t => t.id === taskId);
    const subTask = task?.subTasks.find(st => st.id === subTaskId);
    if (subTask) {
      const updatedSt: SubTask = { ...subTask, status: newStatus, completedAt };
      updateSubTaskRow(projectId, subProjectId, taskId, updatedSt).catch(err => console.error('toggleSubTask sync:', err));
    }
    // Re-derive task status from all subtasks
    if (task && task.subTasks.length > 0) {
      // Compute after this toggle: check if all subtasks would be done/pending
      const otherSubTasks: SubTask[] = task.subTasks.map(st => st.id === subTaskId ? { ...st, status: newStatus, completedAt } : st);
      const allDone = otherSubTasks.length > 0 && otherSubTasks.every(st => st.status === 'done');
      const derivedStatus: 'pending' | 'done' = allDone ? 'done' : 'pending';
      const derivedCompletedAt = allDone ? now() : null;
      dispatch({
        type: 'UPDATE_TASK',
        payload: { projectId, subProjectId, taskId, changes: { status: derivedStatus, completedAt: derivedCompletedAt } }
      });
      const updatedTask: Task = { ...task, status: derivedStatus, completedAt: derivedCompletedAt, subTasks: otherSubTasks };
      updateTaskRow(projectId, subProjectId, updatedTask).catch(err => console.error('toggleSubTask derive task:', err));
    }
  }, [dispatch, state.projects]);

  const deleteSubTask = useCallback((projectId: string, subProjectId: string, taskId: string, subTaskId: string) => {
    dispatch({ type: 'DELETE_SUBTASK', payload: { projectId, subProjectId, taskId, subTaskId } });
    deleteSubTaskRow(subTaskId).catch(err => console.error('deleteSubTask:', err));
  }, [dispatch]);

  // --- Navigation ---
  const selectProject = useCallback((id: string | null) => {
    dispatch({ type: 'SELECT_PROJECT', payload: id });
  }, [dispatch]);

  const setSearchQuery = useCallback((query: string) => {
    dispatch({ type: 'SET_SEARCH_QUERY', payload: query });
  }, [dispatch]);

  const importProjects = useCallback((projects: Project[]) => {
    dispatch({ type: 'SET_PROJECTS', payload: projects });
    // Import: insert all projects to Supabase (fire-and-forget)
    Promise.all(projects.map(p => insertProject(p))).catch(err => console.error('importProjects:', err));
    // Also insert sub-projects and tasks
    for (const p of projects) {
      for (const sp of p.subProjects) {
        insertSubProject(p.id, sp).catch(err => console.error('import sp:', err));
        for (const t of sp.tasks) {
          insertTask(p.id, sp.id, t).catch(err => console.error('import task:', err));
        }
      }
    }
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
    if (state.searchQuery.trim()) {
      const q = state.searchQuery.toLowerCase();
      list = list.filter(p => p.name.toLowerCase().includes(q));
    }
    return list;
  }, [state.projects, state.searchQuery]);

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
    addSubTask,
    updateSubTask,
    toggleSubTask,
    deleteSubTask,
    selectProject,
    setSearchQuery,
    importProjects,
  };
}

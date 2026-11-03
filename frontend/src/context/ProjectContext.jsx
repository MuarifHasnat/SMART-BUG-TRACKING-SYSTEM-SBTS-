import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';

const ProjectContext = createContext(null);

export function ProjectProvider({ children }) {
  const [projects, setProjects] = useState([]);
  const [activeProjectId, setActiveProjectIdState] = useState(() => {
    const saved = localStorage.getItem('active_project_id');
    return saved ? Number(saved) : 1;
  });
  const [activeProject, setActiveProject] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchProjects = useCallback(async () => {
    const token = localStorage.getItem('auth_token') || localStorage.getItem('sbts_token') || localStorage.getItem('token');
    if (!token) {
      setProjects([]);
      setActiveProject(null);
      setActiveProjectIdState(null);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const res = await api('/projects');
      const list = res.data || [];
      setProjects(list);

      const savedId = Number(localStorage.getItem('active_project_id'));
      const found = list.find((p) => p.id === savedId) || list[0] || null;
      if (found) {
        setActiveProjectIdState(found.id);
        setActiveProject(found);
        localStorage.setItem('active_project_id', found.id);
      } else {
        setActiveProjectIdState(null);
        setActiveProject(null);
        localStorage.removeItem('active_project_id');
      }
    } catch (err) {
      console.error('Failed to load projects:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProjects();

    const handleAuthChange = () => {
      fetchProjects();
    };
    window.addEventListener('sbts:auth-change', handleAuthChange);
    return () => window.removeEventListener('sbts:auth-change', handleAuthChange);
  }, [fetchProjects]);

  const selectProject = useCallback((projectId) => {
    const numId = Number(projectId);
    setActiveProjectIdState(numId);
    localStorage.setItem('active_project_id', numId);
    const found = projects.find((p) => p.id === numId);
    if (found) {
      setActiveProject(found);
    }
  }, [projects]);

  return (
    <ProjectContext.Provider
      value={{
        projects,
        activeProject,
        activeProjectId,
        setActiveProjectId: selectProject,
        refreshProjects: fetchProjects,
        loadingProjects: loading,
      }}
    >
      {children}
    </ProjectContext.Provider>
  );
}

export function useProject() {
  const context = useContext(ProjectContext);
  if (!context) {
    throw new Error('useProject must be used within a ProjectProvider');
  }
  return context;
}

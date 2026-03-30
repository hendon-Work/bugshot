import { create } from 'zustand';
import { JiraConfig, JiraProject, JiraSprint } from '../types';

interface JiraState {
  isConnected: boolean;
  config: JiraConfig | null;
  projects: JiraProject[];
  sprints: JiraSprint[];
  selectedProject: JiraProject | null;
  selectedSprint: JiraSprint | null;
  autoSubmit: boolean;

  setConfig: (config: JiraConfig | null) => void;
  setConnected: (connected: boolean) => void;
  setProjects: (projects: JiraProject[]) => void;
  setSprints: (sprints: JiraSprint[]) => void;
  setSelectedProject: (project: JiraProject | null) => void;
  setSelectedSprint: (sprint: JiraSprint | null) => void;
  setAutoSubmit: (auto: boolean) => void;
}

export const useJiraStore = create<JiraState>((set) => ({
  isConnected: false,
  config: null,
  projects: [],
  sprints: [],
  selectedProject: null,
  selectedSprint: null,
  autoSubmit: true,

  setConfig: (config) => set({ config }),
  setConnected: (connected) => set({ isConnected: connected }),
  setProjects: (projects) => set({ projects }),
  setSprints: (sprints) => set({ sprints }),
  setSelectedProject: (project) => set({ selectedProject: project }),
  setSelectedSprint: (sprint) => set({ selectedSprint: sprint }),
  setAutoSubmit: (auto) => set({ autoSubmit: auto }),
}));

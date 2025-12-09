'use client';

/**
 * Project Store - Zustand Store for Project State Management
 * Centralized state management for the ProjectSpec
 */

import { create } from 'zustand';
import { persist, createJSONStorage, PersistStorage } from 'zustand/middleware';
import {
  ProjectSpec,
  defaultProject,
  Feature,
  Entity,
  Endpoint,
  IntegrityResult,
} from '../types/project';

interface ProjectStore {
  // State
  project: ProjectSpec;

  // Meta actions
  updateMeta: (meta: Partial<ProjectSpec['meta']>) => void;

  // Stack actions
  updateStack: (stack: Partial<ProjectSpec['stack']>) => void;

  // Auth actions
  updateAuth: (auth: Partial<ProjectSpec['auth']>) => void;

  // Features actions
  addFeature: (feature: Feature) => void;
  removeFeature: (featureId: string) => void;
  updateFeature: (featureId: string, feature: Partial<Feature>) => void;

  // Entities actions
  addEntity: (entity: Entity) => void;
  removeEntity: (entityName: string) => void;
  updateEntity: (entityName: string, entity: Partial<Entity>) => void;

  // API actions
  updateApi: (api: Partial<ProjectSpec['api']>) => void;
  addEndpoint: (endpoint: Endpoint) => void;
  removeEndpoint: (endpointId: string) => void;

  // Tests actions
  updateTests: (tests: Partial<ProjectSpec['tests']>) => void;

  // Deployment actions
  updateDeployment: (deployment: Partial<ProjectSpec['deployment']>) => void;

  // Documentation actions
  updateDocumentation: (
    documentation: Partial<ProjectSpec['documentation']>
  ) => void;

  // Integrity actions
  setIntegrity: (integrity: IntegrityResult) => void;

  // General actions
  resetProject: () => void;
  loadProject: (project: ProjectSpec) => void;
  getProjectJSON: () => string;
}

export const useProjectStore = create<
  ProjectStore,
  [['zustand/persist', ProjectStore]]
>(
  persist(
    (set, get) => ({
      project: defaultProject,

  updateMeta: (meta) => {
    set((state) => ({
      project: {
        ...state.project,
        meta: { ...state.project.meta, ...meta },
      },
    }));
  },

  updateStack: (stack) => {
    set((state) => ({
      project: {
        ...state.project,
        stack: { ...state.project.stack, ...stack },
      },
    }));
  },

  updateAuth: (auth) => {
    set((state) => ({
      project: {
        ...state.project,
        auth: { ...state.project.auth, ...auth },
      },
    }));
  },

  addFeature: (feature) => {
    set((state) => ({
      project: {
        ...state.project,
        features: [...state.project.features, feature],
      },
    }));
  },

  removeFeature: (featureId) => {
    set((state) => ({
      project: {
        ...state.project,
        features: state.project.features.filter((f) => f.id !== featureId),
      },
    }));
  },

  updateFeature: (featureId, feature) => {
    set((state) => ({
      project: {
        ...state.project,
        features: state.project.features.map((f) =>
          f.id === featureId ? { ...f, ...feature } : f
        ),
      },
    }));
  },

  addEntity: (entity) => {
    set((state) => ({
      project: {
        ...state.project,
        entities: [...state.project.entities, entity],
      },
    }));
  },

  removeEntity: (entityName) => {
    set((state) => ({
      project: {
        ...state.project,
        entities: state.project.entities.filter((e) => e.name !== entityName),
      },
    }));
  },

  updateEntity: (entityName, entity) => {
    set((state) => ({
      project: {
        ...state.project,
        entities: state.project.entities.map((e) =>
          e.name === entityName ? { ...e, ...entity } : e
        ),
      },
    }));
  },

  updateApi: (api) => {
    set((state) => ({
      project: {
        ...state.project,
        api: { ...state.project.api, ...api },
      },
    }));
  },

  addEndpoint: (endpoint) => {
    set((state) => ({
      project: {
        ...state.project,
        api: {
          ...state.project.api,
          endpoints: [...state.project.api.endpoints, endpoint],
        },
      },
    }));
  },

  removeEndpoint: (endpointId) => {
    set((state) => ({
      project: {
        ...state.project,
        api: {
          ...state.project.api,
          endpoints: state.project.api.endpoints.filter(
            (e) => e.id !== endpointId
          ),
        },
      },
    }));
  },

  updateTests: (tests) => {
    set((state) => ({
      project: {
        ...state.project,
        tests: { ...state.project.tests, ...tests },
      },
    }));
  },

  updateDeployment: (deployment) => {
    set((state) => ({
      project: {
        ...state.project,
        deployment: { ...state.project.deployment, ...deployment },
      },
    }));
  },

  updateDocumentation: (documentation) => {
    set((state) => ({
      project: {
        ...state.project,
        documentation: { ...state.project.documentation, ...documentation },
      },
    }));
  },

  setIntegrity: (integrity) => {
    set((state) => ({
      project: {
        ...state.project,
        integrity,
      },
    }));
  },

  resetProject: () => {
    set({ project: defaultProject });
  },

  loadProject: (project) => {
    set({ project });
  },

  getProjectJSON: () => {
    return JSON.stringify(get().project, null, 2);
  },
    }),
    {
      name: 'project-store',
      storage: createJSONStorage(() => localStorage),
    }
  )
);

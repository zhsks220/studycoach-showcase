import { create } from 'zustand'
import type { WorkbookWizardState, StylePreset } from '../types'
import { DEFAULT_TEMPLATE_CONFIG, STYLE_PRESETS } from '../presets'

export const useWorkbookWizard = create<WorkbookWizardState>((set) => ({
  currentStep: 0,
  uploadMethod: null,
  rawInput: '',
  problems: [],
  templateConfig: { ...DEFAULT_TEMPLATE_CONFIG },
  isProcessing: false,

  setStep: (step) => set({ currentStep: step }),

  setUploadMethod: (method) => set({ uploadMethod: method }),

  setRawInput: (input) => set({ rawInput: input }),

  setProblems: (problems) => set({ problems }),

  updateProblem: (index, partial) =>
    set((state) => {
      const newProblems = [...state.problems]
      newProblems[index] = { ...newProblems[index], ...partial }
      return { problems: newProblems }
    }),

  deleteProblem: (index) =>
    set((state) => {
      const newProblems = state.problems
        .filter((_, i) => i !== index)
        .map((p, i) => ({ ...p, order: i + 1 }))
      return { problems: newProblems }
    }),

  reorderProblems: (fromIndex, toIndex) =>
    set((state) => {
      const newProblems = [...state.problems]
      const [moved] = newProblems.splice(fromIndex, 1)
      newProblems.splice(toIndex, 0, moved)
      return {
        problems: newProblems.map((p, i) => ({ ...p, order: i + 1 })),
      }
    }),

  setTemplateConfig: (config) =>
    set((state) => ({
      templateConfig: { ...state.templateConfig, ...config },
    })),

  setPreset: (preset: StylePreset) =>
    set((state) => ({
      templateConfig: {
        ...STYLE_PRESETS[preset],
        // 사용자가 입력한 기본 정보는 유지
        title: state.templateConfig.title,
        subtitle: state.templateConfig.subtitle,
        date: state.templateConfig.date,
        timeLimit: state.templateConfig.timeLimit,
        branding: { ...STYLE_PRESETS[preset].branding, ...state.templateConfig.branding },
      },
    })),

  setLayoutOption: (key, value) =>
    set((state) => ({
      templateConfig: {
        ...state.templateConfig,
        layout: { ...state.templateConfig.layout, [key]: value },
      },
    })),

  setTypographyOption: (key, value) =>
    set((state) => ({
      templateConfig: {
        ...state.templateConfig,
        typography: { ...state.templateConfig.typography, [key]: value },
      },
    })),

  setDisplayOption: (key, value) =>
    set((state) => ({
      templateConfig: {
        ...state.templateConfig,
        display: { ...state.templateConfig.display, [key]: value },
      },
    })),

  setBrandingOption: (key, value) =>
    set((state) => ({
      templateConfig: {
        ...state.templateConfig,
        branding: { ...state.templateConfig.branding, [key]: value },
      },
    })),

  setFeatureOption: (key, value) =>
    set((state) => ({
      templateConfig: {
        ...state.templateConfig,
        features: { ...state.templateConfig.features, [key]: value },
      },
    })),

  setIsProcessing: (v) => set({ isProcessing: v }),

  reset: () =>
    set({
      currentStep: 0,
      uploadMethod: null,
      rawInput: '',
      problems: [],
      templateConfig: { ...DEFAULT_TEMPLATE_CONFIG },
      isProcessing: false,
    }),
}))

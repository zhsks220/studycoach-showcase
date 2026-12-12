// ─── 기본 문제 타입 ───
export interface WorkbookProblem {
  id?: string
  question: string
  options?: Record<string, string> | null
  answer: string | null
  explanation?: string | null
  topic?: string | null
  tags?: string[]
  problemType: 'MULTIPLE_CHOICE' | 'SHORT_ANSWER' | 'ESSAY'
  order: number
  points?: number       // 배점
  difficulty?: number   // 난이도 1-5
}

// ─── 스타일 프리셋 ───
export type StylePreset = 'suneung' | 'academy' | 'notion' | 'workbook' | 'simple'

// ─── 레이아웃 옵션 ───
export type PaperSize = 'A4' | 'B5' | 'Letter'
export type MarginSize = 'narrow' | 'normal' | 'wide'
export type SpacingSize = 'compact' | 'normal' | 'spacious'
export type SolutionSpace = 'none' | 'small' | 'medium' | 'large'
export type DividerStyle = 'none' | 'solid' | 'dotted'

export interface LayoutOptions {
  paperSize: PaperSize
  columns: 1 | 2
  margins: MarginSize
  problemSpacing: SpacingSize
  solutionSpace: SolutionSpace
  dividerStyle: DividerStyle
}

// ─── 타이포그래피 ───
export type NumberStyle = 'circle' | 'square' | 'plain'

export interface TypographyOptions {
  fontSize: number      // 9-12
  lineHeight: number    // 1.2-2.0
  problemNumberStyle: NumberStyle
}

// ─── 색상 테마 ───
export type ColorTheme = 'classic' | 'blueGray' | 'pastel' | 'minimal' | 'custom'

export interface ColorPalette {
  primary: string
  secondary: string
  accent: string
  border: string
  background: string
  headerBg: string
}

// ─── 정보 표시 ───
export type PointsPosition = 'inline' | 'right' | 'none'
export type DifficultyStyle = 'stars' | 'level' | 'none'
export type PageNumberFormat = 'simple' | 'slash' | 'none'

export interface DisplayOptions {
  showPoints: boolean
  pointsPosition: PointsPosition
  showDifficulty: boolean
  difficultyStyle: DifficultyStyle
  showProblemType: boolean
  showTimeLimit: boolean
  showStudentInfo: boolean
  studentInfoFields: string[]   // ['이름', '학번', '반']
  pageNumberFormat: PageNumberFormat
}

// ─── 브랜딩 ───
export interface BrandingOptions {
  institutionName: string
  watermark: string
  headerText: string
  footerText: string
}

// ─── 특수 기능 ───
export interface SpecialFeatures {
  includeAnswerSheet: boolean
  includeWrongAnswerSpace: boolean
  includeCheckboxes: boolean
}

// ─── 확장된 템플릿 설정 (메인) ───
export interface TemplateConfig {
  // 기본 정보
  title: string
  subtitle: string
  date: string
  timeLimit: number   // 분 단위, 0이면 미표시

  // 프리셋
  preset: StylePreset

  // 세부 옵션
  layout: LayoutOptions
  typography: TypographyOptions
  colorTheme: ColorTheme
  customColors: ColorPalette
  display: DisplayOptions
  branding: BrandingOptions
  features: SpecialFeatures
}

// ─── 업로드 방식 ───
export type UploadMethod = 'text' | 'pdf' | 'excel' | 'problem-bank'

// ─── Wizard 상태 ───
export interface WorkbookWizardState {
  currentStep: number
  uploadMethod: UploadMethod | null
  rawInput: string
  problems: WorkbookProblem[]
  templateConfig: TemplateConfig
  isProcessing: boolean

  setStep: (step: number) => void
  setUploadMethod: (method: UploadMethod) => void
  setRawInput: (input: string) => void
  setProblems: (problems: WorkbookProblem[]) => void
  updateProblem: (index: number, problem: Partial<WorkbookProblem>) => void
  deleteProblem: (index: number) => void
  reorderProblems: (fromIndex: number, toIndex: number) => void
  setTemplateConfig: (config: Partial<TemplateConfig>) => void
  setPreset: (preset: StylePreset) => void
  setLayoutOption: <K extends keyof LayoutOptions>(key: K, value: LayoutOptions[K]) => void
  setTypographyOption: <K extends keyof TypographyOptions>(key: K, value: TypographyOptions[K]) => void
  setDisplayOption: <K extends keyof DisplayOptions>(key: K, value: DisplayOptions[K]) => void
  setBrandingOption: <K extends keyof BrandingOptions>(key: K, value: BrandingOptions[K]) => void
  setFeatureOption: <K extends keyof SpecialFeatures>(key: K, value: SpecialFeatures[K]) => void
  setIsProcessing: (v: boolean) => void
  reset: () => void
}

// ─── 프리셋 정보 ───
export interface PresetInfo {
  name: string
  description: string
  icon: string
  tags: string[]
}

export const PRESET_INFO: Record<StylePreset, PresetInfo> = {
  suneung: {
    name: '수능형',
    description: '공식 수능 시험지 스타일',
    icon: 'GraduationCap',
    tags: ['2단', '흑백', '공식'],
  },
  academy: {
    name: '학원 프린트',
    description: '학원 브랜딩이 포함된 깔끔한 프린트',
    icon: 'School',
    tags: ['1단', '브랜딩', '블루'],
  },
  notion: {
    name: '노션 스타일',
    description: '미니멀하고 깔끔한 디지털 문서 느낌',
    icon: 'FileText',
    tags: ['1단', '미니멀', '넓은여백'],
  },
  workbook: {
    name: '워크북',
    description: '출판사 교재 느낌의 학습지',
    icon: 'BookOpen',
    tags: ['1단', '파스텔', '풀이공간'],
  },
  simple: {
    name: '심플 A4',
    description: '최소한의 장식, 범용 시험지',
    icon: 'File',
    tags: ['1단', '흑백', '심플'],
  },
}

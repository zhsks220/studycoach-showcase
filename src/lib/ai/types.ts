// AI 관련 타입 정의

export type Subject = 'MATH' | 'ENGLISH'
export type GradeLevel = '중1' | '중2' | '중3' | '고1' | '고2' | '고3'
export type ProblemType = 'MULTIPLE_CHOICE' | 'SHORT_ANSWER' | 'ESSAY' | 'MIXED'
export type DifficultyLevel = 1 | 2 | 3 | 4 | 5

// 문제 생성 요청
export interface GenerateProblemRequest {
  subject: Subject
  grade: GradeLevel
  level: DifficultyLevel
  type: ProblemType
  count: number
  topic?: string
  sourceText?: string // 지문/개념 텍스트
  sourceImage?: string // Base64 이미지
  sourceMimeType?: string // 이미지/PDF mime type (기본: image/jpeg)
}

// 생성된 문제
export interface GeneratedProblem {
  question: string
  options?: Record<string, string> // 객관식 보기
  answer: string
  explanation: string
  topic: string
  tags: string[]
  distractorReasoning?: Record<string, string> // 오답 이유
}

// 문제 생성 응답
export interface GenerateProblemResponse {
  conceptAnalysis: {
    mainConcept: string
    subConcepts: string[]
    curriculumUnit: string
  }
  problems: GeneratedProblem[]
}

// 채점 요청
export interface GradeSubmissionRequest {
  problemId: string
  studentAnswer: string // 텍스트 답안
  studentImage?: string // Base64 이미지
  correctAnswer: string
  problemType: ProblemType
  subject: Subject
  question: string
  maxScore?: number
}

// 채점 결과
export interface GradingResult {
  extractedAnswer: string | null
  isCorrect: boolean
  score: number // 0-100
  confidence: number // 0-1
  needsReview: boolean
  feedback: string
  errorAnalysis: {
    errorType?: string
    errorDescription?: string
    conceptMissing?: string[]
    suggestion?: string
  } | null
  steps?: {
    step: number
    content: string
    isCorrect: boolean
    feedback?: string
  }[]
}

// 지문 분석 요청
export interface AnalyzeTextRequest {
  text?: string
  image?: string // Base64
  subject: Subject
}

// 지문 분석 결과
export interface AnalyzeTextResponse {
  pageType: 'CONCEPT' | 'EXAMPLE' | 'EXERCISE'
  subject: Subject
  grade: GradeLevel
  unit: string
  concepts: {
    name: string
    importance: 'CORE' | 'SUPPORTING' | 'ADVANCED'
  }[]
  difficultyRange: {
    min: DifficultyLevel
    max: DifficultyLevel
  }
  recommendedProblemTypes: string[]
  extractedText?: string
}

// AI 모델 설정
export interface AIModelConfig {
  model: string
  temperature: number
  maxTokens: number
}

// 수학 주제
export const MATH_TOPICS: Record<GradeLevel, string[]> = {
  '중1': ['정수와 유리수', '문자와 식', '일차방정식', '좌표평면', '정비례와 반비례', '기본 도형', '평면도형', '입체도형', '통계'],
  '중2': ['유리수와 순환소수', '식의 계산', '일차부등식', '연립방정식', '일차함수', '도형의 성질', '삼각형의 성질', '사각형의 성질', '확률'],
  '중3': ['제곱근과 실수', '다항식의 곱셈', '인수분해', '이차방정식', '이차함수', '피타고라스 정리', '삼각비', '원의 성질', '통계'],
  '고1': ['다항식', '방정식', '부등식', '도형의 방정식', '집합과 명제', '함수'],
  '고2': ['지수와 로그', '삼각함수', '수열', '미분', '적분'],
  '고3': ['함수의 극한', '미분법', '적분법', '확률과 통계', '벡터', '공간도형']
}

// 영어 주제
export const ENGLISH_TOPICS: Record<GradeLevel, string[]> = {
  '중1': ['be동사', '일반동사', '현재시제', '현재진행형', '명사와 관사', '대명사', '형용사', '부사', '전치사', '의문사'],
  '중2': ['과거시제', '미래시제', '조동사', '비교급/최상급', '부정사', '동명사', '접속사', '관계대명사 기초'],
  '중3': ['현재완료', '수동태', '관계대명사', '분사', '가정법 기초', '간접의문문', '감탄문'],
  '고1': ['시제 심화', '조동사 심화', '수동태 심화', '부정사 심화', '동명사 심화', '분사구문', '관계사 심화'],
  '고2': ['가정법', '도치', '강조', '생략', '특수구문', '복잡한 문장구조', '독해 전략'],
  '고3': ['수능 독해', '빈칸 추론', '순서 배열', '문장 삽입', '요약문', '장문 독해', '어법']
}

// 난이도 설명
export const DIFFICULTY_DESCRIPTIONS: Record<DifficultyLevel, string> = {
  1: '기초 - 개념 직접 적용, 1단계 계산',
  2: '기본 - 개념 2개 결합, 2~3단계 계산',
  3: '발전 - 개념 응용, 사고력 필요',
  4: '심화 - 복합 개념, 문제 해결력 필요',
  5: '최상위 - 경시대회/수능 고난도 수준'
}

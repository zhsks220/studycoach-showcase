/**
 * 엑셀 템플릿 생성 로직
 */

import * as XLSX from 'xlsx'

/**
 * 학생 정보 템플릿 데이터
 */
const STUDENT_TEMPLATE = [
  ['이름', '학년', '반', '연락처', '부모연락처', '주소'],
  ['김철수', 3, 1, '010-1234-5678', '010-9876-5432', '서울시 강남구 테헤란로 123'],
  [
    '이영희',
    2,
    2,
    '010-2345-6789',
    '010-8765-4321',
    '서울시 서초구 서초대로 456',
  ],
  ['박민수', 1, 1, '010-3456-7890', '010-7654-3210', '경기도 성남시 분당구 판교역로 789'],
]

/**
 * 성적 정보 템플릿 데이터
 */
const GRADE_TEMPLATE = [
  ['학생명', '과목', '학기', '시험종류', '점수', '시험일자'],
  ['김철수', '수학', '2025-1학기', '중간고사', 85, '2025-05-15'],
  ['김철수', '영어', '2025-1학기', '중간고사', 90, '2025-05-15'],
  ['김철수', '국어', '2025-1학기', '중간고사', 88, '2025-05-15'],
  ['이영희', '수학', '2025-1학기', '중간고사', 92, '2025-05-15'],
  ['이영희', '영어', '2025-1학기', '중간고사', 87, '2025-05-15'],
  ['박민수', '과학', '2025-1학기', '중간고사', 78, '2025-05-15'],
]

/**
 * 목표 정보 템플릿 데이터
 */
const GOAL_TEMPLATE = [
  ['학생명', '목표제목', '현재점수', '목표점수', '마감일'],
  ['김철수', '수학 성적 90점 달성', 75, 90, '2025-06-30'],
  ['이영희', '영어 성적 95점 이상 유지', 87, 95, '2025-07-15'],
  ['박민수', '과학 성적 80점 이상', 65, 80, '2025-08-31'],
]

/**
 * 템플릿 타입별 데이터 매핑
 */
const TEMPLATES = {
  students: STUDENT_TEMPLATE,
  grades: GRADE_TEMPLATE,
  goals: GOAL_TEMPLATE,
} as const

/**
 * 엑셀 템플릿 생성
 */
export function createExcelTemplate(type: keyof typeof TEMPLATES): Buffer {
  const templateData = TEMPLATES[type]

  // 워크시트 생성
  const worksheet = XLSX.utils.aoa_to_sheet(templateData)

  // 컬럼 너비 설정
  const columnWidths = templateData[0].map((_, colIndex) => {
    const maxLength = Math.max(
      ...templateData.map((row) => {
        const cell = row[colIndex]
        return cell ? String(cell).length : 0
      })
    )
    return { wch: Math.max(maxLength + 2, 10) }
  })
  worksheet['!cols'] = columnWidths

  // 워크북 생성
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1')

  // Buffer로 변환
  const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' })

  return buffer
}

/**
 * 템플릿 파일명 생성
 */
export function getTemplateFileName(type: keyof typeof TEMPLATES): string {
  const fileNames = {
    students: '학생정보_템플릿.xlsx',
    grades: '성적정보_템플릿.xlsx',
    goals: '목표정보_템플릿.xlsx',
  }

  return fileNames[type]
}

/**
 * 템플릿 설명 가져오기
 */
export function getTemplateDescription(type: keyof typeof TEMPLATES): string {
  const descriptions = {
    students:
      '학생의 기본 정보를 입력하는 템플릿입니다. 이름과 학년은 필수 항목입니다.',
    grades:
      '학생의 성적 정보를 입력하는 템플릿입니다. 학생명, 과목, 점수는 필수 항목입니다.',
    goals:
      '학생의 학습 목표를 입력하는 템플릿입니다. 학생명, 목표제목, 목표점수는 필수 항목입니다.',
  }

  return descriptions[type]
}

/**
 * 모든 템플릿 타입 목록
 */
export const TEMPLATE_TYPES = ['students', 'grades', 'goals'] as const

/**
 * 템플릿 정보 타입
 */
export interface TemplateInfo {
  type: keyof typeof TEMPLATES
  name: string
  description: string
  fileName: string
}

/**
 * 모든 템플릿 정보 가져오기
 */
export function getAllTemplateInfo(): TemplateInfo[] {
  return TEMPLATE_TYPES.map((type) => ({
    type,
    name: type === 'students' ? '학생 정보' : type === 'grades' ? '성적 정보' : '목표 정보',
    description: getTemplateDescription(type),
    fileName: getTemplateFileName(type),
  }))
}

// ==================== 통합 템플릿 ====================

/**
 * 통합 엑셀 템플릿 생성 (멀티 시트)
 */
export function createIntegratedTemplate(): Buffer {
  const workbook = XLSX.utils.book_new()

  // Sheet 1: 학생 정보
  const studentSheet = XLSX.utils.aoa_to_sheet(STUDENT_TEMPLATE)
  setColumnWidths(studentSheet, STUDENT_TEMPLATE)
  XLSX.utils.book_append_sheet(workbook, studentSheet, '학생정보')

  // Sheet 2: 성적 정보
  const gradeSheet = XLSX.utils.aoa_to_sheet(GRADE_TEMPLATE)
  setColumnWidths(gradeSheet, GRADE_TEMPLATE)
  XLSX.utils.book_append_sheet(workbook, gradeSheet, '성적정보')

  // Sheet 3: 목표 정보
  const goalSheet = XLSX.utils.aoa_to_sheet(GOAL_TEMPLATE)
  setColumnWidths(goalSheet, GOAL_TEMPLATE)
  XLSX.utils.book_append_sheet(workbook, goalSheet, '목표정보')

  return XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' })
}

/**
 * 컬럼 너비 설정 헬퍼
 */
function setColumnWidths(worksheet: XLSX.WorkSheet, data: any[][]) {
  worksheet['!cols'] = data[0].map((_, colIndex) => {
    const maxLength = Math.max(
      ...data.map((row) => {
        const cell = row[colIndex]
        return cell ? String(cell).length : 0
      })
    )
    return { wch: Math.max(maxLength + 2, 10) }
  })
}

// ==================== 문제 업로드 템플릿 ====================

/**
 * 문제 정보 템플릿 데이터 (교사 친화적 - JSON 없음)
 *
 * 컬럼 설명:
 * - 문제: 문제 내용 (필수)
 * - 보기1~5: 객관식 선택지 (객관식인 경우만 입력, 단답형은 비워둠)
 * - 정답: 객관식은 번호(1~5), 단답형은 답 텍스트 (필수)
 * - 해설: 문제 풀이 설명
 * - 과목: MATH 또는 ENGLISH (필수)
 * - 학년: 중1, 중2, 중3, 고1, 고2, 고3 (필수)
 * - 난이도: 1(매우쉬움)~5(매우어려움) (필수)
 * - 유형: 객관식, 단답형, 서술형 (필수)
 * - 주제: 세부 단원/주제
 * - 태그: 쉼표로 구분 (예: 이항, 일차방정식)
 */
const PROBLEM_TEMPLATE = [
  ['문제', '보기1', '보기2', '보기3', '보기4', '보기5', '정답', '해설', '과목', '학년', '난이도', '유형', '주제', '태그'],
  [
    '다음 방정식을 풀어라: 2x + 3 = 7',
    '', '', '', '', '',
    'x = 2',
    '양변에서 3을 빼면 2x = 4, 양변을 2로 나누면 x = 2',
    'MATH',
    '중1',
    2,
    '단답형',
    '일차방정식',
    '이항, 일차방정식',
  ],
  [
    '"I ___ to school yesterday." 빈칸에 알맞은 것은?',
    'go', 'went', 'gone', 'going', '',
    '2',
    '"Yesterday"는 과거를 나타내므로 과거형 went가 정답입니다.',
    'ENGLISH',
    '중2',
    2,
    '객관식',
    '과거시제',
    '시제, 과거형',
  ],
  [
    '다음 이차방정식 x² - 5x + 6 = 0의 두 근을 구하시오.',
    '', '', '', '', '',
    'x = 2 또는 x = 3',
    '(x-2)(x-3) = 0으로 인수분해하면 x = 2 또는 x = 3',
    'MATH',
    '중3',
    3,
    '단답형',
    '이차방정식',
    '인수분해, 이차방정식',
  ],
  [
    '다음 중 현재완료 시제를 사용한 문장은?',
    'I go to school.', 'I went to school.', 'I have been to school.', 'I will go to school.', '',
    '3',
    'have + 과거분사(p.p.) 형태가 현재완료입니다. have been은 현재완료입니다.',
    'ENGLISH',
    '중3',
    3,
    '객관식',
    '현재완료',
    '시제, 현재완료, have',
  ],
  [
    '피타고라스 정리를 이용하여 직각삼각형의 빗변의 길이를 구하시오. (밑변 3, 높이 4)',
    '', '', '', '', '',
    '5',
    '피타고라스 정리: a² + b² = c², 3² + 4² = 9 + 16 = 25, c = 5',
    'MATH',
    '중2',
    2,
    '단답형',
    '피타고라스',
    '직각삼각형, 피타고라스',
  ],
]

/**
 * 문제 템플릿 생성
 */
export function createProblemTemplate(): Buffer {
  const worksheet = XLSX.utils.aoa_to_sheet(PROBLEM_TEMPLATE)
  setColumnWidths(worksheet, PROBLEM_TEMPLATE)

  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, '문제정보')

  return XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' })
}

/**
 * 확장된 템플릿 타입
 */
export const EXTENDED_TEMPLATE_TYPES = ['students', 'grades', 'goals', 'integrated', 'problems'] as const
export type ExtendedTemplateType = typeof EXTENDED_TEMPLATE_TYPES[number]

/**
 * 확장된 템플릿 파일명
 */
export function getExtendedTemplateFileName(type: ExtendedTemplateType): string {
  const fileNames: Record<ExtendedTemplateType, string> = {
    students: '학생정보_템플릿.xlsx',
    grades: '성적정보_템플릿.xlsx',
    goals: '목표정보_템플릿.xlsx',
    integrated: '통합데이터_템플릿.xlsx',
    problems: '문제정보_템플릿.xlsx',
  }
  return fileNames[type]
}

/**
 * 확장된 템플릿 설명
 */
export function getExtendedTemplateDescription(type: ExtendedTemplateType): string {
  const descriptions: Record<ExtendedTemplateType, string> = {
    students: '학생의 기본 정보를 입력하는 템플릿입니다.',
    grades: '학생의 성적 정보를 입력하는 템플릿입니다.',
    goals: '학생의 학습 목표를 입력하는 템플릿입니다.',
    integrated: '학생, 성적, 목표를 한 번에 업로드하는 통합 템플릿입니다.',
    problems: '문제 데이터를 업로드하는 템플릿입니다. AI 학습에 활용됩니다.',
  }
  return descriptions[type]
}

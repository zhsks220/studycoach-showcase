/**
 * 엑셀 파일 파싱 라이브러리
 */

import * as XLSX from 'xlsx'
import {
  DataType,
  ExcelParseResult,
  ParseError,
  StudentExcelData,
  GradeExcelData,
  GoalExcelData,
} from './types'

/**
 * 엑셀 파일을 읽어서 JSON 데이터로 변환
 */
export async function parseExcelFile<T = any>(
  file: File,
  type: DataType
): Promise<ExcelParseResult<T>> {
  try {
    // 파일을 ArrayBuffer로 읽기
    const arrayBuffer = await file.arrayBuffer()

    // XLSX로 워크북 파싱
    const workbook = XLSX.read(arrayBuffer, { type: 'array' })

    // 첫 번째 시트 가져오기
    const firstSheetName = workbook.SheetNames[0]
    const worksheet = workbook.Sheets[firstSheetName]

    // JSON으로 변환
    const jsonData = XLSX.utils.sheet_to_json<T>(worksheet, {
      header: 1,
      defval: null,
      blankrows: false,
    })

    // 헤더 행 제거 및 데이터 가공
    const headers = jsonData[0] as any[]
    const rows = jsonData.slice(1) as any[]

    // 헤더를 키로 하는 객체 배열로 변환
    const data = rows
      .filter((row) => row.some((cell: any) => cell !== null && cell !== ''))
      .map((row) => {
        const obj: any = {}
        headers.forEach((header, index) => {
          if (header) {
            obj[header] = row[index] ?? null
          }
        })
        return obj
      })

    // 기본 검증
    const errors: ParseError[] = []
    const validatedData: T[] = []

    data.forEach((row, index) => {
      const rowNumber = index + 2 // Excel 행 번호 (헤더 제외)
      const rowErrors = validateRow(row, type, rowNumber)

      if (rowErrors.length > 0) {
        errors.push(...rowErrors)
      } else {
        validatedData.push(row)
      }
    })

    return {
      data: validatedData,
      errors,
      warnings: [],
      totalRows: data.length,
      validRows: validatedData.length,
    }
  } catch (error) {
    console.error('Excel parsing error:', error)
    throw new Error('엑셀 파일 파싱 중 오류가 발생했습니다')
  }
}

/**
 * 행 데이터 기본 검증
 */
function validateRow(row: any, type: DataType, rowNumber: number): ParseError[] {
  const errors: ParseError[] = []

  switch (type) {
    case 'students':
      if (!row['이름'] || typeof row['이름'] !== 'string') {
        errors.push({
          row: rowNumber,
          field: '이름',
          message: '이름은 필수 항목입니다',
          value: row['이름'],
        })
      }
      if (!row['학년'] || typeof row['학년'] !== 'number') {
        errors.push({
          row: rowNumber,
          field: '학년',
          message: '학년은 숫자로 입력해야 합니다',
          value: row['학년'],
        })
      }
      break

    case 'grades':
      if (!row['학생명']) {
        errors.push({
          row: rowNumber,
          field: '학생명',
          message: '학생명은 필수 항목입니다',
          value: row['학생명'],
        })
      }
      if (!row['과목']) {
        errors.push({
          row: rowNumber,
          field: '과목',
          message: '과목은 필수 항목입니다',
          value: row['과목'],
        })
      }
      if (typeof row['점수'] !== 'number' || row['점수'] < 0 || row['점수'] > 100) {
        errors.push({
          row: rowNumber,
          field: '점수',
          message: '점수는 0~100 사이의 숫자여야 합니다',
          value: row['점수'],
        })
      }
      break

    case 'goals':
      if (!row['학생명']) {
        errors.push({
          row: rowNumber,
          field: '학생명',
          message: '학생명은 필수 항목입니다',
          value: row['학생명'],
        })
      }
      if (!row['목표제목']) {
        errors.push({
          row: rowNumber,
          field: '목표제목',
          message: '목표제목은 필수 항목입니다',
          value: row['목표제목'],
        })
      }
      if (
        typeof row['목표점수'] !== 'number' ||
        row['목표점수'] < 0 ||
        row['목표점수'] > 100
      ) {
        errors.push({
          row: rowNumber,
          field: '목표점수',
          message: '목표점수는 0~100 사이의 숫자여야 합니다',
          value: row['목표점수'],
        })
      }
      break
  }

  return errors
}

/**
 * 컬럼명 매핑
 */
export const COLUMN_MAPPINGS = {
  students: {
    이름: 'name',
    학년: 'grade',
    반: 'class',
    연락처: 'phone',
    부모연락처: 'parentPhone',
    주소: 'address',
  },
  grades: {
    학생명: 'studentName',
    과목: 'subject',
    학기: 'semester',
    시험종류: 'examType',
    점수: 'score',
    시험일자: 'examDate',
  },
  goals: {
    학생명: 'studentName',
    목표제목: 'title',
    현재점수: 'currentScore',
    목표점수: 'targetScore',
    마감일: 'deadline',
  },
} as const

/**
 * 엑셀 데이터를 영문 필드명으로 변환
 */
export function mapExcelData<T = any>(data: any[], type: DataType): T[] {
  const mapping = COLUMN_MAPPINGS[type]

  return data.map((row) => {
    const mapped: any = {}
    Object.entries(mapping).forEach(([koreanKey, englishKey]) => {
      if (row[koreanKey] !== undefined && row[koreanKey] !== null) {
        mapped[englishKey] = row[koreanKey]
      }
    })
    return mapped as T
  })
}

// ==================== 통합 업로드용 멀티시트 파서 ====================

export interface IntegratedParseResult {
  students: ExcelParseResult<StudentExcelData>
  grades: ExcelParseResult<GradeExcelData>
  goals: ExcelParseResult<GoalExcelData>
}

/**
 * 멀티시트 엑셀 파일 파싱 (통합 업로드용)
 */
export async function parseIntegratedExcelFile(file: File): Promise<IntegratedParseResult> {
  const arrayBuffer = await file.arrayBuffer()
  const workbook = XLSX.read(arrayBuffer, { type: 'array' })

  const result: IntegratedParseResult = {
    students: { data: [], errors: [], warnings: [], totalRows: 0, validRows: 0 },
    grades: { data: [], errors: [], warnings: [], totalRows: 0, validRows: 0 },
    goals: { data: [], errors: [], warnings: [], totalRows: 0, validRows: 0 },
  }

  // 시트 이름과 타입 매핑
  const sheetMapping: Record<string, DataType> = {
    '학생정보': 'students',
    '성적정보': 'grades',
    '목표정보': 'goals',
  }

  for (const sheetName of workbook.SheetNames) {
    const dataType = sheetMapping[sheetName]
    if (!dataType) continue

    const worksheet = workbook.Sheets[sheetName]
    const parsed = parseWorksheet(worksheet, dataType)

    if (dataType === 'students') result.students = parsed as ExcelParseResult<StudentExcelData>
    else if (dataType === 'grades') result.grades = parsed as ExcelParseResult<GradeExcelData>
    else if (dataType === 'goals') result.goals = parsed as ExcelParseResult<GoalExcelData>
  }

  return result
}

/**
 * 단일 워크시트 파싱 헬퍼
 */
function parseWorksheet<T>(worksheet: XLSX.WorkSheet, type: DataType): ExcelParseResult<T> {
  const jsonData = XLSX.utils.sheet_to_json<any[]>(worksheet, {
    header: 1,
    defval: null,
    blankrows: false,
  })

  if (jsonData.length === 0) {
    return { data: [], errors: [], warnings: [], totalRows: 0, validRows: 0 }
  }

  const headers = jsonData[0] as any[]
  const rows = jsonData.slice(1) as any[]

  const data = rows
    .filter((row) => row.some((cell: any) => cell !== null && cell !== ''))
    .map((row) => {
      const obj: any = {}
      headers.forEach((header, index) => {
        if (header) obj[header] = row[index] ?? null
      })
      return obj
    })

  const errors: ParseError[] = []
  const validatedData: T[] = []

  data.forEach((row, index) => {
    const rowNumber = index + 2
    const rowErrors = validateRow(row, type, rowNumber)
    if (rowErrors.length > 0) errors.push(...rowErrors)
    else validatedData.push(row)
  })

  return {
    data: validatedData,
    errors,
    warnings: [],
    totalRows: data.length,
    validRows: validatedData.length,
  }
}

// ==================== 문제 업로드용 파서 ====================

export interface ProblemExcelData {
  question: string
  options: string | null  // JSON 형식으로 저장
  answer: string
  explanation: string | null
  subject: string
  grade: string
  level: number
  type: string  // MULTIPLE_CHOICE, SHORT_ANSWER, ESSAY
  topic: string | null
  tags: string | null  // JSON 배열로 저장
}

export interface ProblemParseResult {
  data: ProblemExcelData[]
  errors: ParseError[]
  warnings: string[]
  totalRows: number
  validRows: number
}

/**
 * 문제 컬럼명 (새 형식 - 교사 친화적)
 * 보기1~5는 별도 컬럼, 태그는 쉼표 구분
 */
export const PROBLEM_COLUMNS = [
  '문제', '보기1', '보기2', '보기3', '보기4', '보기5',
  '정답', '해설', '과목', '학년', '난이도', '유형', '주제', '태그'
] as const

/**
 * 유형 한글 → 영문 변환
 */
const TYPE_MAPPING: Record<string, string> = {
  '객관식': 'MULTIPLE_CHOICE',
  '단답형': 'SHORT_ANSWER',
  '서술형': 'ESSAY',
  'MULTIPLE_CHOICE': 'MULTIPLE_CHOICE',
  'SHORT_ANSWER': 'SHORT_ANSWER',
  'ESSAY': 'ESSAY',
}

/**
 * 문제 엑셀 파일 파싱
 */
export async function parseProblemExcelFile(file: File): Promise<ProblemParseResult> {
  const arrayBuffer = await file.arrayBuffer()
  const workbook = XLSX.read(arrayBuffer, { type: 'array' })

  const firstSheetName = workbook.SheetNames[0]
  const worksheet = workbook.Sheets[firstSheetName]

  const jsonData = XLSX.utils.sheet_to_json<any[]>(worksheet, {
    header: 1,
    defval: null,
    blankrows: false,
  })

  if (jsonData.length === 0) {
    return { data: [], errors: [], warnings: [], totalRows: 0, validRows: 0 }
  }

  const headers = jsonData[0] as any[]
  const rows = jsonData.slice(1) as any[]

  const data = rows
    .filter((row) => row.some((cell: any) => cell !== null && cell !== ''))
    .map((row) => {
      const obj: any = {}
      headers.forEach((header, index) => {
        if (header) obj[header] = row[index] ?? null
      })
      return obj
    })

  const errors: ParseError[] = []
  const validatedData: ProblemExcelData[] = []
  const warnings: string[] = []

  data.forEach((row, index) => {
    const rowNumber = index + 2
    const rowErrors = validateProblemRow(row, rowNumber)

    if (rowErrors.length > 0) {
      errors.push(...rowErrors)
    } else {
      validatedData.push(mapProblemExcelData(row))
    }
  })

  return {
    data: validatedData,
    errors,
    warnings,
    totalRows: data.length,
    validRows: validatedData.length,
  }
}

/**
 * 문제 행 검증 (교사 친화적 형식)
 */
function validateProblemRow(row: any, rowNumber: number): ParseError[] {
  const errors: ParseError[] = []

  if (!row['문제']) {
    errors.push({ row: rowNumber, field: '문제', message: '문제는 필수 항목입니다', value: row['문제'] })
  }
  if (row['정답'] === undefined || row['정답'] === null || row['정답'] === '') {
    errors.push({ row: rowNumber, field: '정답', message: '정답은 필수 항목입니다', value: row['정답'] })
  }
  if (!row['과목']) {
    errors.push({ row: rowNumber, field: '과목', message: '과목은 필수 항목입니다', value: row['과목'] })
  }
  if (!row['학년']) {
    errors.push({ row: rowNumber, field: '학년', message: '학년은 필수 항목입니다', value: row['학년'] })
  }

  // 난이도 검증 (숫자 또는 숫자 문자열 허용)
  const level = Number(row['난이도'])
  if (isNaN(level) || level < 1 || level > 5) {
    errors.push({ row: rowNumber, field: '난이도', message: '난이도는 1~5 사이의 숫자여야 합니다', value: row['난이도'] })
  }

  if (!row['유형']) {
    errors.push({ row: rowNumber, field: '유형', message: '유형은 필수 항목입니다', value: row['유형'] })
  } else if (!TYPE_MAPPING[row['유형']]) {
    errors.push({ row: rowNumber, field: '유형', message: '유형은 객관식, 단답형, 서술형 중 하나여야 합니다', value: row['유형'] })
  }

  // 객관식인데 보기가 없는 경우 경고 (에러는 아님)
  const typeValue = row['유형']
  if (typeValue === '객관식' || typeValue === 'MULTIPLE_CHOICE') {
    const hasOptions = row['보기1'] || row['보기2'] || row['보기3'] || row['보기4'] || row['보기5']
    if (!hasOptions) {
      // 경고만 하고 에러는 아님 (AI가 보충 가능)
    }
  }

  return errors
}

/**
 * 보기들을 JSON 형식으로 변환
 */
function buildOptionsJson(row: any): string | null {
  const options: Record<string, string> = {}
  let hasAnyOption = false

  for (let i = 1; i <= 5; i++) {
    const optionValue = row[`보기${i}`]
    if (optionValue !== null && optionValue !== undefined && optionValue !== '') {
      options[String(i)] = String(optionValue)
      hasAnyOption = true
    }
  }

  return hasAnyOption ? JSON.stringify(options) : null
}

/**
 * 태그 문자열을 JSON 배열로 변환
 * 입력: "태그1, 태그2, 태그3" → 출력: '["태그1", "태그2", "태그3"]'
 */
function buildTagsJson(tagsStr: string | null): string | null {
  if (!tagsStr || typeof tagsStr !== 'string') return null

  const tags = tagsStr
    .split(',')
    .map(tag => tag.trim())
    .filter(tag => tag.length > 0)

  return tags.length > 0 ? JSON.stringify(tags) : null
}

/**
 * 문제 데이터 매핑 (교사 친화적 형식 → DB 형식)
 */
function mapProblemExcelData(row: any): ProblemExcelData {
  return {
    question: row['문제'],
    options: buildOptionsJson(row),
    answer: String(row['정답']),
    explanation: row['해설'] || null,
    subject: row['과목'],
    grade: String(row['학년']),
    level: Number(row['난이도']),
    type: TYPE_MAPPING[row['유형']] || 'SHORT_ANSWER',
    topic: row['주제'] || null,
    tags: buildTagsJson(row['태그']),
  }
}

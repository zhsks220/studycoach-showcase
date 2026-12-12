import { NextRequest, NextResponse } from 'next/server'
import { parseIntegratedExcelFile, mapExcelData } from '@/lib/excel/parser'
import { validateData, studentSchema, gradeSchema, goalSchema } from '@/lib/excel/validator'
import { createStudentNameToIdMap, mapGradeToPrisma, mapGoalToPrisma } from '@/lib/excel/mapper'
import { prisma } from '@/lib/prisma'
import { auth } from '@/auth'

export async function POST(request: NextRequest) {
  try {
    // 세션 확인
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: '인증이 필요합니다' }, { status: 401 })
    }

    // 사용자의 academyId 가져오기
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { academyId: true },
    })

    if (!user?.academyId) {
      return NextResponse.json({ error: '학원 정보를 찾을 수 없습니다' }, { status: 400 })
    }

    // FormData에서 파일 추출
    const formData = await request.formData()
    const file = formData.get('file') as File

    if (!file) {
      return NextResponse.json({ error: '파일이 없습니다' }, { status: 400 })
    }

    // 1. 멀티시트 엑셀 파일 파싱
    console.log('Parsing integrated Excel file...')
    const parseResult = await parseIntegratedExcelFile(file)

    // 파싱 에러 체크
    const allParseErrors = [
      ...parseResult.students.errors.map(e => ({ ...e, sheet: '학생정보' })),
      ...parseResult.grades.errors.map(e => ({ ...e, sheet: '성적정보' })),
      ...parseResult.goals.errors.map(e => ({ ...e, sheet: '목표정보' })),
    ]

    if (allParseErrors.length > 0) {
      return NextResponse.json(
        {
          success: false,
          error: '파일 파싱 중 오류가 발생했습니다',
          parseErrors: allParseErrors,
        },
        { status: 400 }
      )
    }

    // 2. 데이터 매핑 및 검증
    const mappedStudents = mapExcelData(parseResult.students.data, 'students')
    const mappedGrades = mapExcelData(parseResult.grades.data, 'grades')
    const mappedGoals = mapExcelData(parseResult.goals.data, 'goals')

    const studentValidation = validateData(mappedStudents, studentSchema)
    const gradeValidation = validateData(mappedGrades, gradeSchema)
    const goalValidation = validateData(mappedGoals, goalSchema)

    // 검증 실패 데이터가 있으면 미리보기 반환
    const hasInvalidData =
      studentValidation.invalid.length > 0 ||
      gradeValidation.invalid.length > 0 ||
      goalValidation.invalid.length > 0

    if (hasInvalidData) {
      return NextResponse.json(
        {
          success: false,
          preview: true,
          data: {
            students: {
              valid: studentValidation.valid,
              invalid: studentValidation.invalid,
              totalRows: parseResult.students.totalRows,
            },
            grades: {
              valid: gradeValidation.valid,
              invalid: gradeValidation.invalid,
              totalRows: parseResult.grades.totalRows,
            },
            goals: {
              valid: goalValidation.valid,
              invalid: goalValidation.invalid,
              totalRows: parseResult.goals.totalRows,
            },
          },
        },
        { status: 200 }
      )
    }

    // 3. 트랜잭션으로 모든 데이터 저장
    console.log('Saving data to database...')

    const result = await prisma.$transaction(async (tx) => {
      // 학생 먼저 저장
      const createdStudents = await Promise.all(
        studentValidation.valid.map((student) =>
          tx.student.create({
            data: {
              name: student.name,
              grade: String(student.grade),
              phone: student.phone ?? undefined,
              academyId: user.academyId!,
            },
          })
        )
      )

      // 새로 생성된 학생 + 기존 학생 이름 맵 생성
      const allStudentNames = [
        ...new Set([
          ...gradeValidation.valid.map((g) => g.studentName),
          ...goalValidation.valid.map((g) => g.studentName),
        ]),
      ]

      // 기존 학생 조회 + 새로 생성된 학생 합치기
      const existingStudentsMap = await createStudentNameToIdMap(tx, allStudentNames)

      // 새로 생성된 학생 추가
      createdStudents.forEach((s) => {
        existingStudentsMap.set(s.name, s.id)
      })

      // 등록되지 않은 학생 체크
      const missingStudentsInGrades = gradeValidation.valid
        .filter((g) => !existingStudentsMap.has(g.studentName))
        .map((g) => g.studentName)

      const missingStudentsInGoals = goalValidation.valid
        .filter((g) => !existingStudentsMap.has(g.studentName))
        .map((g) => g.studentName)

      const allMissingStudents = [...new Set([...missingStudentsInGrades, ...missingStudentsInGoals])]

      if (allMissingStudents.length > 0) {
        throw new Error(`등록되지 않은 학생이 있습니다: ${allMissingStudents.join(', ')}`)
      }

      // 성적 저장
      const createdGrades = await Promise.all(
        gradeValidation.valid.map((grade) => {
          const studentId = existingStudentsMap.get(grade.studentName)!
          return tx.grade.create({
            data: mapGradeToPrisma(grade, studentId),
          })
        })
      )

      // 목표 저장
      const createdGoals = await Promise.all(
        goalValidation.valid.map((goal) => {
          const studentId = existingStudentsMap.get(goal.studentName)!
          return tx.goal.create({
            data: mapGoalToPrisma(goal, studentId),
          })
        })
      )

      return {
        students: createdStudents,
        grades: createdGrades,
        goals: createdGoals,
      }
    })

    console.log(`Successfully created: ${result.students.length} students, ${result.grades.length} grades, ${result.goals.length} goals`)

    return NextResponse.json({
      success: true,
      data: {
        students: {
          created: result.students.length,
          total: parseResult.students.totalRows,
        },
        grades: {
          created: result.grades.length,
          total: parseResult.grades.totalRows,
        },
        goals: {
          created: result.goals.length,
          total: parseResult.goals.totalRows,
        },
      },
    })
  } catch (error) {
    console.error('Integrated upload error:', error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : '업로드 처리 중 오류가 발생했습니다',
      },
      { status: 500 }
    )
  }
}

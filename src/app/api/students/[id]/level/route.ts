import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/auth'

interface LevelUpdateRequest {
  mathLevel?: number
  englishLevel?: number
  weakTopics?: {
    math?: string[]
    english?: string[]
  }
}

// 학생 레벨 조회
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: '인증이 필요합니다' }, { status: 401 })
    }

    const { id: studentId } = await params

    const student = await prisma.student.findUnique({
      where: { id: studentId },
      select: {
        id: true,
        name: true,
        grade: true,
        mathLevel: true,
        englishLevel: true,
        weakTopics: true,
        levelTestDate: true,
        levelTestCompleted: true,
      },
    })

    if (!student) {
      return NextResponse.json({ error: '학생을 찾을 수 없습니다' }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      data: {
        ...student,
        weakTopics: student.weakTopics ? JSON.parse(student.weakTopics) : null,
      },
    })
  } catch (error) {
    console.error('Get student level error:', error)
    return NextResponse.json(
      { error: '학생 레벨 조회 중 오류가 발생했습니다' },
      { status: 500 }
    )
  }
}

// 학생 레벨 업데이트
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: '인증이 필요합니다' }, { status: 401 })
    }

    const { id: studentId } = await params
    const body: LevelUpdateRequest = await request.json()

    // 레벨 유효성 검사
    if (body.mathLevel && (body.mathLevel < 1 || body.mathLevel > 5)) {
      return NextResponse.json({ error: '수학 레벨은 1~5 사이여야 합니다' }, { status: 400 })
    }
    if (body.englishLevel && (body.englishLevel < 1 || body.englishLevel > 5)) {
      return NextResponse.json({ error: '영어 레벨은 1~5 사이여야 합니다' }, { status: 400 })
    }

    const updateData: any = {}

    if (body.mathLevel !== undefined) {
      updateData.mathLevel = body.mathLevel
    }
    if (body.englishLevel !== undefined) {
      updateData.englishLevel = body.englishLevel
    }
    if (body.weakTopics !== undefined) {
      updateData.weakTopics = JSON.stringify(body.weakTopics)
    }

    // 레벨이 하나라도 설정되면 테스트 완료로 표시
    if (body.mathLevel !== undefined || body.englishLevel !== undefined) {
      updateData.levelTestDate = new Date()
      updateData.levelTestCompleted = true
    }

    const updated = await prisma.student.update({
      where: { id: studentId },
      data: updateData,
      select: {
        id: true,
        name: true,
        mathLevel: true,
        englishLevel: true,
        weakTopics: true,
        levelTestDate: true,
        levelTestCompleted: true,
      },
    })

    return NextResponse.json({
      success: true,
      data: {
        ...updated,
        weakTopics: updated.weakTopics ? JSON.parse(updated.weakTopics) : null,
      },
    })
  } catch (error) {
    console.error('Update student level error:', error)
    return NextResponse.json(
      { error: '학생 레벨 업데이트 중 오류가 발생했습니다' },
      { status: 500 }
    )
  }
}

// 레벨 테스트 결과 기반 자동 레벨 계산
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: '인증이 필요합니다' }, { status: 401 })
    }

    const { id: studentId } = await params
    const body = await request.json()

    // 테스트 결과: { subject: 'MATH' | 'ENGLISH', results: [{ level: 1-5, correct: number, total: number }] }
    const { subject, results } = body

    if (!subject || !results || !Array.isArray(results)) {
      return NextResponse.json({ error: '잘못된 테스트 결과 형식입니다' }, { status: 400 })
    }

    // 레벨 계산 로직
    // 각 레벨별 정답률 기반으로 적정 레벨 산출
    let calculatedLevel = 3 // 기본 레벨
    const weakTopicsList: string[] = []

    // 정답률 80% 이상인 최고 레벨 찾기
    for (let i = results.length - 1; i >= 0; i--) {
      const result = results[i]
      const accuracy = result.total > 0 ? result.correct / result.total : 0

      if (accuracy >= 0.8) {
        calculatedLevel = result.level
        break
      } else if (accuracy < 0.5 && result.topic) {
        // 정답률 50% 미만인 주제는 취약 주제로 추가
        weakTopicsList.push(result.topic)
      }
    }

    // 현재 학생의 취약 주제 가져오기
    const student = await prisma.student.findUnique({
      where: { id: studentId },
      select: { weakTopics: true },
    })

    let weakTopics: any = {}
    if (student?.weakTopics) {
      try {
        weakTopics = JSON.parse(student.weakTopics)
      } catch {}
    }

    // 취약 주제 업데이트
    if (subject === 'MATH') {
      weakTopics.math = weakTopicsList
    } else {
      weakTopics.english = weakTopicsList
    }

    // 레벨 업데이트
    const updateData: any = {
      weakTopics: JSON.stringify(weakTopics),
      levelTestDate: new Date(),
      levelTestCompleted: true,
    }

    if (subject === 'MATH') {
      updateData.mathLevel = calculatedLevel
    } else {
      updateData.englishLevel = calculatedLevel
    }

    const updated = await prisma.student.update({
      where: { id: studentId },
      data: updateData,
      select: {
        id: true,
        name: true,
        mathLevel: true,
        englishLevel: true,
        weakTopics: true,
        levelTestDate: true,
        levelTestCompleted: true,
      },
    })

    return NextResponse.json({
      success: true,
      data: {
        calculatedLevel,
        weakTopics: weakTopicsList,
        student: {
          ...updated,
          weakTopics: updated.weakTopics ? JSON.parse(updated.weakTopics) : null,
        },
      },
    })
  } catch (error) {
    console.error('Calculate student level error:', error)
    return NextResponse.json(
      { error: '레벨 계산 중 오류가 발생했습니다' },
      { status: 500 }
    )
  }
}

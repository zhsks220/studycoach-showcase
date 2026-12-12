import { NextRequest, NextResponse } from 'next/server'
import { parseProblemExcelFile } from '@/lib/excel/parser'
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

    // 1. 문제 엑셀 파일 파싱
    console.log('Parsing problem Excel file...')
    const parseResult = await parseProblemExcelFile(file)

    if (parseResult.errors.length > 0) {
      return NextResponse.json(
        {
          success: false,
          error: '파일 파싱 중 오류가 발생했습니다',
          parseErrors: parseResult.errors,
        },
        { status: 400 }
      )
    }

    // 검증된 데이터가 없으면 에러
    if (parseResult.data.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: '업로드할 문제 데이터가 없습니다',
        },
        { status: 400 }
      )
    }

    // 2. DB에 저장 (트랜잭션)
    console.log(`Saving ${parseResult.data.length} problems to database...`)

    const createdProblems = await prisma.$transaction(
      parseResult.data.map((problem) =>
        prisma.problem.create({
          data: {
            question: problem.question,
            options: problem.options ? JSON.parse(problem.options) : null,
            answer: problem.answer,
            explanation: problem.explanation,
            subject: problem.subject,
            grade: problem.grade,
            level: problem.level,
            type: problem.type,
            topic: problem.topic,
            tags: problem.tags ? JSON.parse(problem.tags) : [],
            sourceType: 'UPLOADED',
            academyId: user.academyId,
          },
        })
      )
    )

    console.log(`Successfully created ${createdProblems.length} problems`)

    // 과목별, 난이도별 통계 계산
    const stats = {
      bySubject: {} as Record<string, number>,
      byLevel: {} as Record<number, number>,
      byType: {} as Record<string, number>,
    }

    parseResult.data.forEach((p) => {
      stats.bySubject[p.subject] = (stats.bySubject[p.subject] || 0) + 1
      stats.byLevel[p.level] = (stats.byLevel[p.level] || 0) + 1
      stats.byType[p.type] = (stats.byType[p.type] || 0) + 1
    })

    return NextResponse.json({
      success: true,
      data: {
        created: createdProblems.length,
        total: parseResult.totalRows,
        validRows: parseResult.validRows,
        stats,
      },
    })
  } catch (error) {
    console.error('Problem upload error:', error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : '업로드 처리 중 오류가 발생했습니다',
      },
      { status: 500 }
    )
  }
}

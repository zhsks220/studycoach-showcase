import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { geminiClient } from '@/lib/ai/gemini'
import { GenerateProblemRequest, Subject, GradeLevel, ProblemType, DifficultyLevel } from '@/lib/ai/types'

// POST /api/ai/generate - AI 문제 생성
export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: '인증이 필요합니다' }, { status: 401 })
    }

    const body = await request.json()
    const {
      subject,
      grade,
      level,
      type,
      count,
      topic,
      sourceText,
      sourceImage, // Base64
      sourceMimeType, // mime type (image/jpeg, application/pdf 등)
      saveToDB = true, // 기본적으로 DB에 저장
    } = body

    const academyId = session.user.academyId // 세션에서 academyId 가져오기

    // 유효성 검사
    if (!subject || !grade || !type || !count) {
      return NextResponse.json(
        { error: 'subject, grade, type, count are required' },
        { status: 400 }
      )
    }

    if (!['MATH', 'ENGLISH'].includes(subject)) {
      return NextResponse.json(
        { error: 'subject must be MATH or ENGLISH' },
        { status: 400 }
      )
    }

    if (!['중1', '중2', '중3', '고1', '고2', '고3'].includes(grade)) {
      return NextResponse.json(
        { error: 'Invalid grade level' },
        { status: 400 }
      )
    }

    if (!['MULTIPLE_CHOICE', 'SHORT_ANSWER', 'ESSAY', 'MIXED'].includes(type)) {
      return NextResponse.json(
        { error: 'type must be MULTIPLE_CHOICE, SHORT_ANSWER, ESSAY, or MIXED' },
        { status: 400 }
      )
    }

    if (count < 1 || count > 10) {
      return NextResponse.json(
        { error: 'count must be between 1 and 10' },
        { status: 400 }
      )
    }

    // AI 문제 생성 요청
    const generateRequest: GenerateProblemRequest = {
      subject: subject as Subject,
      grade: grade as GradeLevel,
      level: (level || 2) as DifficultyLevel,
      type: type as ProblemType,
      count,
      topic,
      sourceText,
      sourceImage,
      sourceMimeType,
    }

    const result = await geminiClient.generateProblems(generateRequest)

    // DB에 저장 (academyId 없으면 저장 안함)
    let savedProblems: { id: string }[] = []
    // academyId 검증 후 저장
    if (saveToDB && academyId) {
      // Academy 존재 확인
      const academy = await prisma.academy.findUnique({ where: { id: academyId } })

      if (academy) {
        const createData = result.problems.map((problem: any) => ({
          subject,
          grade,
          level: level || 2,
          type: problem.problemType || type, // 혼합 유형일 때 각 문제별 type 사용
          question: problem.question,
          options: problem.options ? JSON.stringify(problem.options) : null,
          answer: problem.answer,
          explanation: problem.explanation,
          topic: problem.topic || topic,
          tags: problem.tags ? JSON.stringify(problem.tags) : null,
          sourceType: 'AI_GENERATED',
          sourceText: sourceText || null,
          academyId,
        }))

        // 하나씩 생성하고 ID 수집
        for (const data of createData) {
          const created = await prisma.problem.create({ data })
          savedProblems.push({ id: created.id })
        }

        // 문제 생성 카운트 증가
        await prisma.academy.update({
          where: { id: academyId },
          data: {
            problemGenCount: { increment: savedProblems.length },
          },
        })
      }
      // Academy 없으면 저장 건너뜀 (결과는 반환)
    }

    return NextResponse.json({
      success: true,
      conceptAnalysis: result.conceptAnalysis,
      problems: result.problems.map((p, i) => ({
        ...p,
        id: savedProblems[i]?.id || null,
      })),
      tokensUsed: result.tokensUsed,
      savedCount: savedProblems.length,
    })
  } catch (error) {
    console.error('AI problem generation error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Problem generation failed' },
      { status: 500 }
    )
  }
}

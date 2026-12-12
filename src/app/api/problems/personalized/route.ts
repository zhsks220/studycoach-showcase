import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/auth'
import { geminiClient } from '@/lib/ai/gemini'
import type { Subject, GradeLevel, DifficultyLevel } from '@/lib/ai/types'

interface PersonalizedProblemRequest {
  studentId: string
  subject: 'MATH' | 'ENGLISH'
  count?: number // 요청할 문제 수 (기본 5)
  difficulty?: 'easier' | 'same' | 'harder' // 난이도 조절
}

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

    const body: PersonalizedProblemRequest = await request.json()
    const { studentId, subject, count = 5, difficulty = 'same' } = body

    // 학생 정보 조회
    const student = await prisma.student.findUnique({
      where: { id: studentId },
      select: {
        id: true,
        name: true,
        grade: true,
        mathLevel: true,
        englishLevel: true,
        weakTopics: true,
        levelTestCompleted: true,
        academyId: true,
      },
    })

    if (!student || student.academyId !== user.academyId) {
      return NextResponse.json({ error: '학생을 찾을 수 없습니다' }, { status: 404 })
    }

    // 학생 레벨 확인 (테스트 미완료 시 기본 레벨 3)
    const studentLevel = subject === 'MATH'
      ? (student.mathLevel ?? 3)
      : (student.englishLevel ?? 3)

    // 난이도 조절
    let targetLevel = studentLevel
    if (difficulty === 'easier') targetLevel = Math.max(1, studentLevel - 1)
    if (difficulty === 'harder') targetLevel = Math.min(5, studentLevel + 1)

    // 취약 주제 파싱
    let weakTopics: string[] = []
    if (student.weakTopics) {
      try {
        const parsed = JSON.parse(student.weakTopics)
        weakTopics = subject === 'MATH' ? (parsed.math || []) : (parsed.english || [])
      } catch {}
    }

    console.log(`Fetching personalized problems for student ${student.name}: ${subject}, level ${targetLevel}`)

    // 1. DB에서 문제 조회 (학원 전용)
    const dbProblems = await prisma.problem.findMany({
      where: {
        academyId: user.academyId,
        subject: subject,
        level: {
          gte: Math.max(1, targetLevel - 1),
          lte: Math.min(5, targetLevel + 1),
        },
        grade: student.grade,
      },
      orderBy: [
        { level: 'asc' },
      ],
      take: count * 2,
    })

    // 이미 제출한 문제 ID 조회
    const submittedProblemIds = await prisma.submission.findMany({
      where: {
        studentId: studentId,
        problemId: { not: null },
      },
      select: { problemId: true },
    })

    const submittedIds = new Set(submittedProblemIds.map(s => s.problemId))

    // 제출하지 않은 문제만 필터링
    const availableProblems = dbProblems
      .filter(p => !submittedIds.has(p.id))
      .slice(0, count)

    console.log(`Found ${availableProblems.length} problems from DB (requested ${count})`)

    // 2. DB 문제가 부족하면 AI로 보충 (geminiClient 사용)
    let aiGeneratedProblems: any[] = []
    const needMore = count - availableProblems.length

    if (needMore > 0) {
      console.log(`Generating ${needMore} additional problems with AI`)
      try {
        const result = await geminiClient.generateProblems({
          subject: subject as Subject,
          grade: student.grade as GradeLevel,
          level: targetLevel as DifficultyLevel,
          type: 'MIXED',
          count: needMore,
          topic: weakTopics.length > 0 ? weakTopics.join(', ') : undefined,
        })

        aiGeneratedProblems = result.problems.map(p => ({
          question: p.question,
          options: p.options || null,
          answer: p.answer,
          explanation: p.explanation,
          type: p.options ? 'MULTIPLE_CHOICE' : 'SHORT_ANSWER',
          topic: p.topic,
          level: targetLevel,
          subject: subject,
        }))
      } catch (error) {
        console.error('AI problem generation error:', error)
      }
    }

    // 결과 반환
    const problems = [
      ...availableProblems.map(p => ({
        id: p.id,
        question: p.question,
        options: p.options ? JSON.parse(p.options) : null,
        type: p.type,
        subject: p.subject,
        level: p.level,
        topic: p.topic,
        source: 'DATABASE' as const,
      })),
      ...aiGeneratedProblems.map(p => ({
        ...p,
        source: 'AI_GENERATED' as const,
      })),
    ]

    return NextResponse.json({
      success: true,
      data: {
        problems,
        studentLevel,
        targetLevel,
        dbCount: availableProblems.length,
        aiCount: aiGeneratedProblems.length,
        levelTestCompleted: student.levelTestCompleted,
      },
    })
  } catch (error) {
    console.error('Personalized problem error:', error)
    return NextResponse.json(
      { error: '맞춤 문제 생성 중 오류가 발생했습니다' },
      { status: 500 }
    )
  }
}

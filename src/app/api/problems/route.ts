import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

// GET /api/problems - 문제 목록 조회
export async function GET(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: '인증이 필요합니다' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const subject = searchParams.get('subject')
    const grade = searchParams.get('grade')
    const level = searchParams.get('level')
    const type = searchParams.get('type')
    const topic = searchParams.get('topic')
    const search = searchParams.get('search')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')

    const where: Record<string, unknown> = {
      academyId: session.user.academyId, // 세션에서 academyId 자동 적용
    }
    if (subject) where.subject = subject
    if (grade) where.grade = grade
    if (level) where.level = parseInt(level)
    if (type) where.type = type
    if (topic) where.topic = { contains: topic }
    if (search) {
      where.OR = [
        { question: { contains: search } },
        { topic: { contains: search } },
      ]
    }

    const [problems, total] = await Promise.all([
      prisma.problem.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          _count: {
            select: { submissions: true },
          },
        },
      }),
      prisma.problem.count({ where }),
    ])

    // JSON 필드 파싱
    const parsedProblems = problems.map((p) => ({
      ...p,
      options: p.options ? JSON.parse(p.options) : null,
      tags: p.tags ? JSON.parse(p.tags) : [],
    }))

    return NextResponse.json({
      problems: parsedProblems,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('Get problems error:', error)
    return NextResponse.json(
      { error: 'Failed to get problems' },
      { status: 500 }
    )
  }
}

// POST /api/problems - 문제 수동 추가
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
      question,
      options,
      answer,
      explanation,
      topic,
      tags,
    } = body

    // 유효성 검사
    if (!subject || !grade || !type || !question || !answer) {
      return NextResponse.json(
        { error: 'subject, grade, type, question, answer are required' },
        { status: 400 }
      )
    }

    const problem = await prisma.problem.create({
      data: {
        subject,
        grade,
        level: level || 2,
        type,
        question,
        options: options ? JSON.stringify(options) : null,
        answer,
        explanation,
        topic,
        tags: tags ? JSON.stringify(tags) : null,
        sourceType: 'MANUAL',
        academyId: session.user.academyId, // 세션에서 academyId 자동 적용
      },
    })

    return NextResponse.json({
      success: true,
      problem: {
        ...problem,
        options: problem.options ? JSON.parse(problem.options) : null,
        tags: problem.tags ? JSON.parse(problem.tags) : [],
      },
    })
  } catch (error) {
    console.error('Create problem error:', error)
    return NextResponse.json(
      { error: 'Failed to create problem' },
      { status: 500 }
    )
  }
}

import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

interface RouteParams {
  params: Promise<{ id: string }>
}

// GET /api/problems/:id - 문제 상세 조회
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: '인증이 필요합니다' }, { status: 401 })
    }

    const { id } = await params

    const problem = await prisma.problem.findFirst({
      where: {
        id,
        academyId: session.user.academyId, // 자기 학원 문제만 조회
      },
      include: {
        submissions: {
          include: {
            student: true,
            aiGrading: true,
          },
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
        _count: {
          select: { submissions: true },
        },
      },
    })

    if (!problem) {
      return NextResponse.json(
        { error: 'Problem not found' },
        { status: 404 }
      )
    }

    // 정답률 계산
    const gradedSubmissions = problem.submissions.filter((s) => s.aiGrading)
    const correctCount = gradedSubmissions.filter((s) => s.aiGrading?.isCorrect).length
    const accuracyRate = gradedSubmissions.length > 0
      ? (correctCount / gradedSubmissions.length) * 100
      : null

    return NextResponse.json({
      ...problem,
      options: problem.options ? JSON.parse(problem.options) : null,
      tags: problem.tags ? JSON.parse(problem.tags) : [],
      stats: {
        totalSubmissions: problem._count.submissions,
        accuracyRate,
      },
    })
  } catch (error) {
    console.error('Get problem error:', error)
    return NextResponse.json(
      { error: 'Failed to get problem' },
      { status: 500 }
    )
  }
}

// PATCH /api/problems/:id - 문제 수정
export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: '인증이 필요합니다' }, { status: 401 })
    }

    const { id } = await params
    const body = await request.json()

    // 자기 학원 문제인지 확인
    const existingProblem = await prisma.problem.findFirst({
      where: { id, academyId: session.user.academyId },
    })

    if (!existingProblem) {
      return NextResponse.json({ error: '문제를 찾을 수 없습니다' }, { status: 404 })
    }

    const {
      question,
      options,
      answer,
      explanation,
      topic,
      tags,
      level,
    } = body

    const updateData: Record<string, unknown> = {}
    if (question !== undefined) updateData.question = question
    if (options !== undefined) updateData.options = JSON.stringify(options)
    if (answer !== undefined) updateData.answer = answer
    if (explanation !== undefined) updateData.explanation = explanation
    if (topic !== undefined) updateData.topic = topic
    if (tags !== undefined) updateData.tags = JSON.stringify(tags)
    if (level !== undefined) updateData.level = level

    const problem = await prisma.problem.update({
      where: { id },
      data: updateData,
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
    console.error('Update problem error:', error)
    return NextResponse.json(
      { error: 'Failed to update problem' },
      { status: 500 }
    )
  }
}

// DELETE /api/problems/:id - 문제 삭제
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: '인증이 필요합니다' }, { status: 401 })
    }

    const { id } = await params

    // 자기 학원 문제인지 확인
    const existingProblem = await prisma.problem.findFirst({
      where: { id, academyId: session.user.academyId },
    })

    if (!existingProblem) {
      return NextResponse.json({ error: '문제를 찾을 수 없습니다' }, { status: 404 })
    }

    await prisma.problem.delete({
      where: { id },
    })

    return NextResponse.json({
      success: true,
      message: 'Problem deleted successfully',
    })
  } catch (error) {
    console.error('Delete problem error:', error)
    return NextResponse.json(
      { error: 'Failed to delete problem' },
      { status: 500 }
    )
  }
}

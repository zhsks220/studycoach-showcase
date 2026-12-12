import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const updateGradeSchema = z.object({
  examName: z.string().min(1).optional(),
  examDate: z.string().optional(),
  examType: z.string().optional(),
  subject: z.string().optional(),
  score: z.number().min(0).max(100).optional(),
  maxScore: z.number().optional(),
  memo: z.string().optional().nullable(),
})

// GET - 단일 성적 조회
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: '인증이 필요합니다' }, { status: 401 })
    }

    const { id } = await params

    const grade = await prisma.grade.findFirst({
      where: {
        id,
        student: {
          academyId: session.user.academyId,
        },
      },
      include: {
        student: {
          select: {
            id: true,
            name: true,
            grade: true,
          },
        },
      },
    })

    if (!grade) {
      return NextResponse.json({ error: '성적을 찾을 수 없습니다' }, { status: 404 })
    }

    return NextResponse.json(grade)
  } catch (error) {
    console.error('Grade fetch error:', error)
    return NextResponse.json({ error: '성적을 불러오는데 실패했습니다' }, { status: 500 })
  }
}

// PUT - 성적 수정
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: '인증이 필요합니다' }, { status: 401 })
    }

    if (session.user.role !== 'ADMIN' && session.user.role !== 'TEACHER') {
      return NextResponse.json({ error: '권한이 없습니다' }, { status: 403 })
    }

    const { id } = await params
    const json = await request.json()
    const body = updateGradeSchema.parse(json)

    // Verify grade exists and belongs to same academy
    const existingGrade = await prisma.grade.findFirst({
      where: {
        id,
        student: {
          academyId: session.user.academyId,
        },
      },
    })

    if (!existingGrade) {
      return NextResponse.json({ error: '성적을 찾을 수 없습니다' }, { status: 404 })
    }

    const grade = await prisma.grade.update({
      where: { id },
      data: {
        ...(body.examName && { examName: body.examName }),
        ...(body.examDate && { examDate: new Date(body.examDate) }),
        ...(body.examType && { examType: body.examType }),
        ...(body.subject && { subject: body.subject }),
        ...(body.score !== undefined && { score: body.score }),
        ...(body.maxScore !== undefined && { maxScore: body.maxScore }),
        ...(body.memo !== undefined && { memo: body.memo }),
      },
      include: {
        student: {
          select: {
            id: true,
            name: true,
            grade: true,
          },
        },
      },
    })

    return NextResponse.json(grade)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues[0].message }, { status: 400 })
    }
    console.error('Grade update error:', error)
    return NextResponse.json({ error: '성적 수정에 실패했습니다' }, { status: 500 })
  }
}

// DELETE - 성적 삭제
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: '인증이 필요합니다' }, { status: 401 })
    }

    if (session.user.role !== 'ADMIN' && session.user.role !== 'TEACHER') {
      return NextResponse.json({ error: '권한이 없습니다' }, { status: 403 })
    }

    const { id } = await params

    // Verify grade exists and belongs to same academy
    const existingGrade = await prisma.grade.findFirst({
      where: {
        id,
        student: {
          academyId: session.user.academyId,
        },
      },
    })

    if (!existingGrade) {
      return NextResponse.json({ error: '성적을 찾을 수 없습니다' }, { status: 404 })
    }

    await prisma.grade.delete({
      where: { id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Grade delete error:', error)
    return NextResponse.json({ error: '성적 삭제에 실패했습니다' }, { status: 500 })
  }
}

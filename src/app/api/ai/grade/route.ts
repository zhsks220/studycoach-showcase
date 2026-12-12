import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { geminiClient } from '@/lib/ai/gemini'
import { GradeSubmissionRequest, Subject, ProblemType } from '@/lib/ai/types'

// POST /api/ai/grade - AI 채점 수행
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      submissionId,
      problemId,
      studentId,
      studentAnswer,
      studentImage, // Base64
    } = body

    // 문제 정보 조회
    let problem = null
    let correctAnswer = ''
    let question = ''
    let problemType: ProblemType = 'SHORT_ANSWER'
    let subject: Subject = 'MATH'

    if (problemId) {
      problem = await prisma.problem.findUnique({
        where: { id: problemId },
      })

      if (!problem) {
        return NextResponse.json(
          { error: 'Problem not found' },
          { status: 404 }
        )
      }

      correctAnswer = problem.answer
      question = problem.question
      problemType = problem.type as ProblemType
      subject = problem.subject as Subject
    } else if (body.correctAnswer && body.question) {
      // 직접 제공된 정답과 문제
      correctAnswer = body.correctAnswer
      question = body.question
      problemType = body.problemType || 'SHORT_ANSWER'
      subject = body.subject || 'MATH'
    } else {
      return NextResponse.json(
        { error: 'Either problemId or (correctAnswer, question) is required' },
        { status: 400 }
      )
    }

    // AI 채점 요청
    const gradeRequest: GradeSubmissionRequest = {
      problemId: problemId || 'direct',
      studentAnswer: studentAnswer || '',
      studentImage,
      correctAnswer,
      problemType,
      subject,
      question,
      maxScore: 100,
    }

    const result = await geminiClient.gradeSubmission(gradeRequest)

    // Submission이 있으면 결과 저장
    if (submissionId) {
      // 기존 AIGrading이 있으면 업데이트, 없으면 생성
      await prisma.aIGrading.upsert({
        where: { submissionId },
        update: {
          extractedAnswer: result.extractedAnswer,
          isCorrect: result.isCorrect,
          score: result.score,
          confidence: result.confidence,
          needsReview: result.needsReview,
          feedback: result.feedback,
          errorAnalysis: result.errorAnalysis ? JSON.stringify(result.errorAnalysis) : null,
          tokensUsed: result.tokensUsed,
          gradedAt: new Date(),
        },
        create: {
          submissionId,
          extractedAnswer: result.extractedAnswer,
          isCorrect: result.isCorrect,
          score: result.score,
          confidence: result.confidence,
          needsReview: result.needsReview,
          feedback: result.feedback,
          errorAnalysis: result.errorAnalysis ? JSON.stringify(result.errorAnalysis) : null,
          tokensUsed: result.tokensUsed,
        },
      })

      // Submission 상태 업데이트
      await prisma.submission.update({
        where: { id: submissionId },
        data: {
          status: result.needsReview ? 'NEEDS_REVIEW' : 'GRADED',
        },
      })
    } else if (studentId && problemId) {
      // 새 Submission 생성
      const submission = await prisma.submission.create({
        data: {
          studentId,
          problemId,
          answerText: studentAnswer,
          imageUrl: studentImage ? 'base64-uploaded' : null,
          status: result.needsReview ? 'NEEDS_REVIEW' : 'GRADED',
        },
      })

      await prisma.aIGrading.create({
        data: {
          submissionId: submission.id,
          extractedAnswer: result.extractedAnswer,
          isCorrect: result.isCorrect,
          score: result.score,
          confidence: result.confidence,
          needsReview: result.needsReview,
          feedback: result.feedback,
          errorAnalysis: result.errorAnalysis ? JSON.stringify(result.errorAnalysis) : null,
          tokensUsed: result.tokensUsed,
        },
      })
    }

    return NextResponse.json({
      success: true,
      result: {
        extractedAnswer: result.extractedAnswer,
        isCorrect: result.isCorrect,
        score: result.score,
        confidence: result.confidence,
        needsReview: result.needsReview,
        feedback: result.feedback,
        errorAnalysis: result.errorAnalysis,
        steps: result.steps,
      },
      tokensUsed: result.tokensUsed,
    })
  } catch (error) {
    console.error('AI grading error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Grading failed' },
      { status: 500 }
    )
  }
}

// GET /api/ai/grade?submissionId=xxx - 채점 결과 조회
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const submissionId = searchParams.get('submissionId')

    if (!submissionId) {
      return NextResponse.json(
        { error: 'submissionId is required' },
        { status: 400 }
      )
    }

    const grading = await prisma.aIGrading.findUnique({
      where: { submissionId },
      include: {
        submission: {
          include: {
            problem: true,
            student: true,
          },
        },
      },
    })

    if (!grading) {
      return NextResponse.json(
        { error: 'Grading result not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      ...grading,
      errorAnalysis: grading.errorAnalysis ? JSON.parse(grading.errorAnalysis) : null,
    })
  } catch (error) {
    console.error('Get grading error:', error)
    return NextResponse.json(
      { error: 'Failed to get grading result' },
      { status: 500 }
    )
  }
}

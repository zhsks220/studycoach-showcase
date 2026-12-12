import { NextRequest, NextResponse } from 'next/server'
import { geminiClient } from '@/lib/ai/gemini'
import { AnalyzeTextRequest, Subject } from '@/lib/ai/types'

// POST /api/ai/analyze - 지문/이미지 분석
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { text, image, subject } = body

    // 유효성 검사
    if (!text && !image) {
      return NextResponse.json(
        { error: 'Either text or image is required' },
        { status: 400 }
      )
    }

    if (!subject || !['MATH', 'ENGLISH'].includes(subject)) {
      return NextResponse.json(
        { error: 'subject must be MATH or ENGLISH' },
        { status: 400 }
      )
    }

    // AI 분석 요청
    const analyzeRequest: AnalyzeTextRequest = {
      text,
      image,
      subject: subject as Subject,
    }

    const result = await geminiClient.analyzeText(analyzeRequest)

    return NextResponse.json({
      success: true,
      analysis: result,
      tokensUsed: result.tokensUsed,
    })
  } catch (error) {
    console.error('AI analysis error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Analysis failed' },
      { status: 500 }
    )
  }
}

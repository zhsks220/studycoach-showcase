// 문제집 파싱 API 라우트
// POST: 텍스트/PDF/엑셀에서 문제를 추출하여 구조화된 JSON으로 반환

import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { getProblemParsingPrompt } from '@/lib/ai/prompts/workbook-prompts'

// PDF/Excel base64가 크므로 body size 제한을 늘림
export const config = {
  api: {
    bodyParser: {
      sizeLimit: '20mb',
    },
  },
}

const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models'

interface ParsedProblem {
  question: string
  problemType: 'MULTIPLE_CHOICE' | 'SHORT_ANSWER' | 'ESSAY'
  options: Record<string, string> | null
  answer: string | null
  explanation: string | null
  topic: string | null
  orderNumber: number
}

interface ParsedMetadata {
  detectedSubject: 'MATH' | 'ENGLISH' | 'OTHER'
  detectedGrade: string | null
  totalDetected: number
}

interface GeminiParsedResponse {
  problems: Omit<ParsedProblem, 'orderNumber'>[]
  metadata: ParsedMetadata
}

export async function POST(request: NextRequest) {
  try {
    // 1. 인증 확인
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json(
        { error: '인증이 필요합니다' },
        { status: 401 }
      )
    }

    // 2. 요청 바디 파싱 및 검증
    const body = await request.json()
    const { source, content, subject } = body as {
      source: 'text' | 'pdf' | 'excel'
      content: string
      subject?: string
    }

    if (!source || !content) {
      return NextResponse.json(
        { error: 'source와 content는 필수입니다' },
        { status: 400 }
      )
    }

    if (!['text', 'pdf', 'excel'].includes(source)) {
      return NextResponse.json(
        { error: "source는 'text', 'pdf', 'excel' 중 하나여야 합니다" },
        { status: 400 }
      )
    }

    // 3. 소스 타입에 따라 텍스트 추출
    let textContent = content
    let pdfBase64ForVision: string | null = null // 이미지 기반 PDF fallback용

    if (source === 'pdf') {
      const base64Data = content.includes(',') ? content.split(',')[1] : content

      try {
        const buffer = Buffer.from(base64Data, 'base64')
        console.log('[workbook/parse] PDF buffer size:', buffer.length)

        const { extractTextFromPDF } = await import('@/lib/pdf/parser')
        textContent = await extractTextFromPDF(buffer)
        console.log('[workbook/parse] Extracted text length:', textContent.length)
      } catch (error) {
        // 텍스트 추출 실패 → Gemini Vision으로 PDF 직접 분석
        console.log('[workbook/parse] Text extraction failed, falling back to Gemini Vision:',
          error instanceof Error ? error.message : error)
        pdfBase64ForVision = base64Data
        textContent = '' // Vision으로 처리할 것이므로 비워둠
      }
    } else if (source === 'excel') {
      try {
        const XLSX = await import('xlsx')
        const buffer = Buffer.from(content, 'base64')
        const workbook = XLSX.read(buffer, { type: 'buffer' })

        textContent = workbook.SheetNames.map((name: string) => {
          const sheet = workbook.Sheets[name]
          return XLSX.utils.sheet_to_csv(sheet)
        }).join('\n\n')
      } catch (error) {
        const message = error instanceof Error ? error.message : '엑셀 처리 중 오류가 발생했습니다'
        return NextResponse.json(
          { error: message },
          { status: 400 }
        )
      }
    }

    // 4. 추출된 텍스트 유효성 검사 (PDF Vision fallback이 아닌 경우만)
    if (!pdfBase64ForVision && (!textContent || textContent.trim().length < 10)) {
      return NextResponse.json(
        { error: '추출된 텍스트가 너무 짧습니다. 최소 10자 이상의 내용이 필요합니다.' },
        { status: 400 }
      )
    }

    // 5. Gemini API 호출
    const apiKey = process.env.GEMINI_API_KEY
    if (!apiKey) {
      return NextResponse.json(
        { error: 'AI 서비스가 설정되지 않았습니다' },
        { status: 500 }
      )
    }

    const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash'
    const prompt = getProblemParsingPrompt(textContent || '(PDF 이미지에서 문제를 추출해주세요)', subject)

    // Gemini 요청 parts 구성
    const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = []

    if (pdfBase64ForVision) {
      // 이미지 기반 PDF → Gemini에 PDF를 직접 전달
      parts.push({ inlineData: { mimeType: 'application/pdf', data: pdfBase64ForVision } })
    }
    parts.push({ text: prompt })

    const geminiResponse = await fetch(
      `${GEMINI_API_URL}/${model}:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts }],
          generationConfig: {
            temperature: 0.3,
            maxOutputTokens: 16384,
            responseMimeType: 'application/json',
            thinkingConfig: { thinkingBudget: 0 },
          },
        }),
      }
    )

    if (!geminiResponse.ok) {
      const errorText = await geminiResponse.text()
      console.error('Gemini API error:', geminiResponse.status, errorText)
      return NextResponse.json(
        { error: 'AI 문제 파싱 중 오류가 발생했습니다' },
        { status: 502 }
      )
    }

    // 6. Gemini 응답 파싱
    const geminiData = await geminiResponse.json()

    // thinking 모드: thought가 아닌 파트에서 텍스트 추출
    const responseParts: Array<{ text?: string; thought?: boolean }> = geminiData.candidates?.[0]?.content?.parts || []
    const answerPart = responseParts.find(p => !p.thought && p.text)
    const rawText = answerPart?.text || responseParts[responseParts.length - 1]?.text
    if (!rawText) {
      return NextResponse.json(
        { error: 'AI로부터 유효한 응답을 받지 못했습니다' },
        { status: 502 }
      )
    }

    // JSON 블록 추출 (```json ... ``` 형식 처리)
    const jsonMatch = rawText.match(/```json\s*([\s\S]*?)\s*```/)
    const jsonStr = jsonMatch ? jsonMatch[1] : rawText

    let parsed: GeminiParsedResponse
    try {
      parsed = JSON.parse(jsonStr.trim())
    } catch {
      console.error('JSON parse error. Raw text:', rawText)
      return NextResponse.json(
        { error: 'AI 응답을 파싱할 수 없습니다. 다시 시도해주세요.' },
        { status: 502 }
      )
    }

    // 7. 문제에 순서 번호 부여 및 응답 구성
    const problems: ParsedProblem[] = (parsed.problems || []).map((problem, index) => ({
      ...problem,
      orderNumber: index + 1,
    }))

    const tokensUsed = geminiData.usageMetadata?.totalTokenCount || 0

    return NextResponse.json({
      success: true,
      problems,
      metadata: {
        ...parsed.metadata,
        totalDetected: problems.length,
      },
      tokensUsed,
    })
  } catch (error) {
    console.error('Workbook parse error:', error)
    return NextResponse.json(
      { error: '문제 파싱 중 서버 오류가 발생했습니다' },
      { status: 500 }
    )
  }
}

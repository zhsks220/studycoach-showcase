// Gemini API 클라이언트

import {
  GenerateProblemRequest,
  GenerateProblemResponse,
  GradeSubmissionRequest,
  GradingResult,
  AnalyzeTextRequest,
  AnalyzeTextResponse,
} from './types'
import { getGradingPrompt, getProblemGenerationPrompt, getTextAnalysisPrompt } from './prompts/index'

const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models'

interface GeminiMessage {
  role: 'user' | 'model'
  parts: GeminiPart[]
}

interface GeminiPart {
  text?: string
  inlineData?: {
    mimeType: string
    data: string
  }
}

interface GeminiRequest {
  contents: GeminiMessage[]
  generationConfig?: {
    temperature?: number
    maxOutputTokens?: number
    responseMimeType?: string
    thinkingConfig?: {
      thinkingBudget: number
    }
  }
}

interface GeminiResponsePart {
  text: string
  thought?: boolean
}

interface GeminiResponse {
  candidates: {
    content: {
      parts: GeminiResponsePart[]
    }
    finishReason: string
  }[]
  usageMetadata?: {
    promptTokenCount: number
    candidatesTokenCount: number
    totalTokenCount: number
  }
}

class GeminiClient {
  private apiKey: string
  private model: string

  constructor() {
    this.apiKey = process.env.GEMINI_API_KEY || ''
    this.model = process.env.GEMINI_MODEL || 'gemini-2.5-flash'
  }

  private getApiUrl(): string {
    return `${GEMINI_API_URL}/${this.model}:generateContent?key=${this.apiKey}`
  }

  private async callApi(request: GeminiRequest): Promise<GeminiResponse> {
    if (!this.apiKey) {
      throw new Error('GEMINI_API_KEY is not configured')
    }

    const response = await fetch(this.getApiUrl(), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    })

    if (!response.ok) {
      const error = await response.text()
      throw new Error(`Gemini API error: ${response.status} - ${error}`)
    }

    return response.json()
  }

  // thinking 모드에서 실제 답변 텍스트 추출 (thought: true 파트 건너뜀)
  private extractAnswerText(parts: GeminiResponsePart[]): string {
    // thought가 아닌 파트에서 텍스트 추출
    const answerPart = parts.find(p => !p.thought && p.text)
    if (answerPart) return answerPart.text

    // fallback: 마지막 파트 사용
    const lastPart = parts[parts.length - 1]
    return lastPart?.text || ''
  }

  private parseJsonResponse<T>(text: string): T {
    // JSON 블록 추출 (```json ... ``` 형식 처리)
    const jsonMatch = text.match(/```json\s*([\s\S]*?)\s*```/)
    let jsonStr = jsonMatch ? jsonMatch[1] : text
    jsonStr = jsonStr.trim()

    // Gemini가 생성하는 trailing comma 제거 (,} 또는 ,] 패턴)
    jsonStr = jsonStr.replace(/,\s*([}\]])/g, '$1')

    try {
      return JSON.parse(jsonStr)
    } catch (e) {
      console.error('JSON parse error:', e, 'Text:', jsonStr.substring(0, 500))
      throw new Error('Failed to parse AI response as JSON')
    }
  }

  // 문제 생성
  async generateProblems(request: GenerateProblemRequest): Promise<GenerateProblemResponse & { tokensUsed: number }> {
    const prompt = getProblemGenerationPrompt(request)

    const parts: GeminiPart[] = [{ text: prompt }]

    // 이미지/PDF가 있으면 추가
    if (request.sourceImage) {
      parts.unshift({
        inlineData: {
          mimeType: request.sourceMimeType || 'image/jpeg',
          data: request.sourceImage,
        },
      })
    }

    const geminiRequest: GeminiRequest = {
      contents: [{ role: 'user', parts }],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 16384,
        responseMimeType: 'application/json',
        thinkingConfig: { thinkingBudget: 4096 },
      },
    }

    const response = await this.callApi(geminiRequest)
    const text = this.extractAnswerText(response.candidates[0].content.parts)
    const result = this.parseJsonResponse<GenerateProblemResponse>(text)

    return {
      ...result,
      tokensUsed: response.usageMetadata?.totalTokenCount || 0,
    }
  }

  // 채점
  async gradeSubmission(request: GradeSubmissionRequest): Promise<GradingResult & { tokensUsed: number }> {
    const prompt = getGradingPrompt(request)

    const parts: GeminiPart[] = [{ text: prompt }]

    // 이미지가 있으면 추가
    if (request.studentImage) {
      parts.unshift({
        inlineData: {
          mimeType: 'image/jpeg',
          data: request.studentImage,
        },
      })
    }

    const geminiRequest: GeminiRequest = {
      contents: [{ role: 'user', parts }],
      generationConfig: {
        temperature: 0.3, // 채점은 일관성을 위해 낮은 temperature
        maxOutputTokens: 2048,
        responseMimeType: 'application/json',
        thinkingConfig: { thinkingBudget: 8192 },
      },
    }

    const response = await this.callApi(geminiRequest)
    const text = this.extractAnswerText(response.candidates[0].content.parts)
    const result = this.parseJsonResponse<GradingResult>(text)

    return {
      ...result,
      tokensUsed: response.usageMetadata?.totalTokenCount || 0,
    }
  }

  // 지문/이미지 분석
  async analyzeText(request: AnalyzeTextRequest): Promise<AnalyzeTextResponse & { tokensUsed: number }> {
    const prompt = getTextAnalysisPrompt(request)

    const parts: GeminiPart[] = [{ text: prompt }]

    // 이미지가 있으면 추가
    if (request.image) {
      parts.unshift({
        inlineData: {
          mimeType: 'image/jpeg',
          data: request.image,
        },
      })
    }

    const geminiRequest: GeminiRequest = {
      contents: [{ role: 'user', parts }],
      generationConfig: {
        temperature: 0.5,
        maxOutputTokens: 2048,
        responseMimeType: 'application/json',
        thinkingConfig: { thinkingBudget: 0 },
      },
    }

    const response = await this.callApi(geminiRequest)
    const text = this.extractAnswerText(response.candidates[0].content.parts)
    const result = this.parseJsonResponse<AnalyzeTextResponse>(text)

    return {
      ...result,
      tokensUsed: response.usageMetadata?.totalTokenCount || 0,
    }
  }

  // API 키 유효성 확인
  async validateApiKey(): Promise<boolean> {
    try {
      const geminiRequest: GeminiRequest = {
        contents: [{ role: 'user', parts: [{ text: 'Hello' }] }],
        generationConfig: {
          maxOutputTokens: 10,
        },
      }
      await this.callApi(geminiRequest)
      return true
    } catch {
      return false
    }
  }
}

// 싱글톤 인스턴스
export const geminiClient = new GeminiClient()

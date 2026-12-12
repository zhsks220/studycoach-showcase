'use client'

import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import {
  Upload,
  Camera,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Loader2,
  Trash2,
  Lightbulb,
  FileText,
  PenTool
} from 'lucide-react'

interface GradingResult {
  extractedAnswer: string | null
  isCorrect: boolean
  score: number
  confidence: number
  needsReview: boolean
  feedback: string
  errorAnalysis: {
    errorType?: string
    errorDescription?: string
    conceptMissing?: string[]
    suggestion?: string
  } | null
  steps?: {
    step: number
    content: string
    isCorrect: boolean
    feedback?: string
  }[]
}

interface ImageGraderProps {
  studentId?: string
  problemId?: string
  subject: string
  problemType: string
  onGradingComplete?: (result: GradingResult) => void
}

export function ImageGrader({ studentId, problemId, subject, problemType, onGradingComplete }: ImageGraderProps) {
  // 답안지 (문제+정답) 관련 상태
  const [answerSheetImage, setAnswerSheetImage] = useState<string | null>(null)

  // 학생 답안 관련 상태
  const [studentImage, setStudentImage] = useState<string | null>(null)
  const [studentAnswer, setStudentAnswer] = useState<string>('')

  // 공통 상태
  const [question, setQuestion] = useState<string>('')
  const [correctAnswer, setCorrectAnswer] = useState<string>('')
  const [isGrading, setIsGrading] = useState(false)
  const [result, setResult] = useState<GradingResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  // 답안지 이미지 드롭존
  const onDropAnswerSheet = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = () => {
        const base64 = (reader.result as string).split(',')[1]
        setAnswerSheetImage(base64)
      }
      reader.readAsDataURL(file)
    }
  }, [])

  // 학생 답안 이미지 드롭존
  const onDropStudentAnswer = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = () => {
        const base64 = (reader.result as string).split(',')[1]
        setStudentImage(base64)
      }
      reader.readAsDataURL(file)
      setResult(null)
      setError(null)
    }
  }, [])

  const answerSheetDropzone = useDropzone({
    onDrop: onDropAnswerSheet,
    accept: { 'image/*': ['.png', '.jpg', '.jpeg', '.webp'] },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024,
  })

  const studentAnswerDropzone = useDropzone({
    onDrop: onDropStudentAnswer,
    accept: { 'image/*': ['.png', '.jpg', '.jpeg', '.webp'] },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024,
  })

  const handleGrade = async () => {
    if (!studentImage && !studentAnswer) {
      setError('학생 답안 이미지를 업로드하거나 답안을 입력해주세요.')
      return
    }

    if (!question || !correctAnswer) {
      setError('문제와 정답을 입력해주세요.')
      return
    }

    setIsGrading(true)
    setError(null)
    setResult(null)

    try {
      const response = await fetch('/api/ai/grade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId,
          problemId,
          studentAnswer,
          studentImage,
          correctAnswer,
          question,
          problemType,
          subject,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || '채점에 실패했습니다.')
      }

      setResult(data.result)
      onGradingComplete?.(data.result)
    } catch (err) {
      setError(err instanceof Error ? err.message : '채점 중 오류가 발생했습니다.')
    } finally {
      setIsGrading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* 2컬럼 레이아웃 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 왼쪽: 답안지 (문제 + 정답) */}
        <Card className="h-fit">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <FileText className="h-5 w-5" />
              답안지 (문제 + 정답)
            </CardTitle>
            <CardDescription>채점 기준이 되는 문제와 정답을 입력하세요</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* 답안지 이미지 업로드 */}
            {!answerSheetImage ? (
              <div
                {...answerSheetDropzone.getRootProps()}
                className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors min-h-[280px] flex items-center justify-center
                  ${answerSheetDropzone.isDragActive ? 'border-primary bg-primary/5' : 'border-muted-foreground/25 hover:border-primary/50'}`}
              >
                <input {...answerSheetDropzone.getInputProps()} />
                <div className="flex flex-col items-center gap-3">
                  <div className="p-4 bg-muted rounded-full">
                    <Upload className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="font-medium">답안지 이미지 업로드</p>
                    <p className="text-sm text-muted-foreground mt-1">문제지/답안지 사진 (선택)</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="relative min-h-[280px] flex items-center justify-center bg-muted/30 rounded-lg">
                <img
                  src={`data:image/jpeg;base64,${answerSheetImage}`}
                  alt="Answer sheet"
                  className="w-full max-h-[400px] object-contain rounded-lg"
                />
                <Button
                  variant="destructive"
                  size="icon"
                  className="absolute top-2 right-2 h-7 w-7"
                  onClick={() => setAnswerSheetImage(null)}
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            )}

            {/* 문제 입력 */}
            <div className="space-y-2">
              <Label>문제 *</Label>
              <Textarea
                placeholder="문제를 입력하세요..."
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                rows={4}
              />
            </div>

            {/* 정답 입력 */}
            <div className="space-y-2">
              <Label>정답 *</Label>
              <Input
                placeholder="정답을 입력하세요..."
                value={correctAnswer}
                onChange={(e) => setCorrectAnswer(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        {/* 오른쪽: 학생 답안 */}
        <div className="space-y-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <PenTool className="h-5 w-5" />
                학생 답안
              </CardTitle>
              <CardDescription>학생이 작성한 답안을 입력하세요</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* 학생 답안 이미지 업로드 */}
              {!studentImage ? (
                <div
                  {...studentAnswerDropzone.getRootProps()}
                  className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors min-h-[280px] flex items-center justify-center
                    ${studentAnswerDropzone.isDragActive ? 'border-primary bg-primary/5' : 'border-muted-foreground/25 hover:border-primary/50'}`}
                >
                  <input {...studentAnswerDropzone.getInputProps()} />
                  <div className="flex flex-col items-center gap-3">
                    <div className="p-4 bg-muted rounded-full">
                      <Camera className="h-8 w-8 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="font-medium">학생 답안 사진 업로드</p>
                      <p className="text-sm text-muted-foreground mt-1">PNG, JPG, WEBP (최대 10MB)</p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="relative min-h-[280px] flex items-center justify-center bg-muted/30 rounded-lg">
                  <img
                    src={`data:image/jpeg;base64,${studentImage}`}
                    alt="Student answer"
                    className="w-full max-h-[400px] object-contain rounded-lg"
                  />
                  <Button
                    variant="destructive"
                    size="icon"
                    className="absolute top-2 right-2 h-7 w-7"
                    onClick={() => setStudentImage(null)}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              )}

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-2 text-muted-foreground">또는</span>
                </div>
              </div>

              {/* 텍스트 답안 입력 */}
              <div className="space-y-2">
                <Label>답안 직접 입력</Label>
                <Textarea
                  placeholder="학생의 답안을 입력하세요..."
                  value={studentAnswer}
                  onChange={(e) => setStudentAnswer(e.target.value)}
                  rows={3}
                />
              </div>

              {/* 에러 메시지 */}
              {error && (
                <div className="flex items-center gap-2 text-destructive text-sm">
                  <AlertCircle className="h-4 w-4" />
                  {error}
                </div>
              )}

              {/* 채점 버튼 */}
              <Button
                onClick={handleGrade}
                disabled={isGrading || (!studentImage && !studentAnswer)}
                className="w-full"
                size="lg"
              >
                {isGrading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    AI 채점 중...
                  </>
                ) : (
                  <>
                    <Camera className="mr-2 h-4 w-4" />
                    AI 채점하기
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* 채점 결과 */}
          {result && (
            <Card className={result.isCorrect ? 'border-green-500' : 'border-red-500'}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg flex items-center gap-2">
                    {result.isCorrect ? (
                      <>
                        <CheckCircle2 className="h-5 w-5 text-green-500" />
                        정답입니다!
                      </>
                    ) : (
                      <>
                        <XCircle className="h-5 w-5 text-red-500" />
                        오답입니다
                      </>
                    )}
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    <Badge variant={result.score >= 80 ? 'default' : result.score >= 50 ? 'secondary' : 'destructive'}>
                      {result.score}점
                    </Badge>
                    {result.needsReview && (
                      <Badge variant="outline" className="text-yellow-600">
                        <AlertCircle className="h-3 w-3 mr-1" />
                        검수 필요
                      </Badge>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* 신뢰도 */}
                <div className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">AI 신뢰도</span>
                    <span>{Math.round(result.confidence * 100)}%</span>
                  </div>
                  <Progress value={result.confidence * 100} />
                </div>

                {/* 추출된 답안 */}
                {result.extractedAnswer && (
                  <div className="space-y-1">
                    <Label className="text-muted-foreground">인식된 답안</Label>
                    <p className="p-2 bg-muted rounded text-sm">{result.extractedAnswer}</p>
                  </div>
                )}

                {/* 피드백 */}
                <div className="space-y-1">
                  <Label className="text-muted-foreground">피드백</Label>
                  <p className="p-2 bg-muted rounded text-sm">{result.feedback}</p>
                </div>

                {/* 오류 분석 (오답인 경우) */}
                {!result.isCorrect && result.errorAnalysis && (
                  <div className="space-y-2 p-3 bg-red-50 dark:bg-red-950/20 rounded-lg">
                    <h4 className="font-medium text-sm flex items-center gap-2">
                      <Lightbulb className="h-4 w-4 text-yellow-500" />
                      오류 분석
                    </h4>

                    {result.errorAnalysis.errorType && (
                      <div>
                        <span className="text-xs text-muted-foreground">오류 유형: </span>
                        <Badge variant="outline" className="text-xs">{result.errorAnalysis.errorType}</Badge>
                      </div>
                    )}

                    {result.errorAnalysis.errorDescription && (
                      <p className="text-xs">{result.errorAnalysis.errorDescription}</p>
                    )}

                    {result.errorAnalysis.conceptMissing && result.errorAnalysis.conceptMissing.length > 0 && (
                      <div>
                        <span className="text-xs text-muted-foreground">부족한 개념: </span>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {result.errorAnalysis.conceptMissing.map((concept, i) => (
                            <Badge key={i} variant="secondary" className="text-xs">{concept}</Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    {result.errorAnalysis.suggestion && (
                      <div className="p-2 bg-yellow-100 dark:bg-yellow-900/20 rounded text-xs">
                        <strong>학습 제안:</strong> {result.errorAnalysis.suggestion}
                      </div>
                    )}
                  </div>
                )}

                {/* 풀이 단계 (있는 경우) */}
                {result.steps && result.steps.length > 0 && (
                  <div className="space-y-2">
                    <Label className="text-muted-foreground">풀이 과정 분석</Label>
                    <div className="space-y-1">
                      {result.steps.map((step) => (
                        <div
                          key={step.step}
                          className={`p-2 rounded border text-xs ${
                            step.isCorrect ? 'border-green-200 bg-green-50 dark:bg-green-950/20' : 'border-red-200 bg-red-50 dark:bg-red-950/20'
                          }`}
                        >
                          <div className="flex items-start gap-2">
                            {step.isCorrect ? (
                              <CheckCircle2 className="h-3 w-3 text-green-500 mt-0.5" />
                            ) : (
                              <XCircle className="h-3 w-3 text-red-500 mt-0.5" />
                            )}
                            <div>
                              <p className="font-medium">Step {step.step}: {step.content}</p>
                              {step.feedback && (
                                <p className="text-muted-foreground mt-0.5">{step.feedback}</p>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}

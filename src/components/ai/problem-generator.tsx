'use client'

import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import {
  Upload,
  Sparkles,
  Loader2,
  Trash2,
  BookOpen,
  FileText,
} from 'lucide-react'
import { ProblemSheet } from './problem-sheet'

interface GeneratedProblem {
  id?: string
  question: string
  options?: Record<string, string>
  answer: string
  explanation: string
  topic?: string
  tags?: string[]
  distractorReasoning?: Record<string, string>
  problemType?: 'MULTIPLE_CHOICE' | 'SHORT_ANSWER' | 'ESSAY'
}

interface ConceptAnalysis {
  mainConcept: string
  subConcepts: string[]
  curriculumUnit: string
}

interface ProblemGeneratorProps {
  academyId: string
  onProblemsGenerated?: (problems: GeneratedProblem[]) => void
}

const GRADE_OPTIONS = [
  { value: '중1', label: '중학교 1학년' },
  { value: '중2', label: '중학교 2학년' },
  { value: '중3', label: '중학교 3학년' },
  { value: '고1', label: '고등학교 1학년' },
  { value: '고2', label: '고등학교 2학년' },
  { value: '고3', label: '고등학교 3학년' },
]

const DIFFICULTY_OPTIONS = [
  { value: '1', label: 'Level 1 - 기초', description: '개념 직접 적용' },
  { value: '2', label: 'Level 2 - 기본', description: '2~3단계 문제' },
  { value: '3', label: 'Level 3 - 발전', description: '응용력 필요' },
  { value: '4', label: 'Level 4 - 심화', description: '복합 개념' },
  { value: '5', label: 'Level 5 - 최상위', description: '경시/수능 고난도' },
]

export function ProblemGenerator({ academyId, onProblemsGenerated }: ProblemGeneratorProps) {
  const [subject, setSubject] = useState<string>('ENGLISH')
  const [grade, setGrade] = useState<string>('중2')
  const [level, setLevel] = useState<string>('2')
  const [problemType, setProblemType] = useState<string>('MULTIPLE_CHOICE')
  const [count, setCount] = useState<string>('3')
  const [topic, setTopic] = useState<string>('')
  const [sourceText, setSourceText] = useState<string>('')
  const [sourceImage, setSourceImage] = useState<string | null>(null)
  const [sourceMimeType, setSourceMimeType] = useState<string>('image/jpeg')
  const [isGenerating, setIsGenerating] = useState(false)
  const [problems, setProblems] = useState<GeneratedProblem[]>([])
  const [conceptAnalysis, setConceptAnalysis] = useState<ConceptAnalysis | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [showSheet, setShowSheet] = useState(false)

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = () => {
        const base64 = (reader.result as string).split(',')[1]
        setSourceImage(base64)
        // 파일 타입에 따라 mimeType 설정
        if (file.type === 'application/pdf') {
          setSourceMimeType('application/pdf')
        } else {
          setSourceMimeType(file.type || 'image/jpeg')
        }
      }
      reader.readAsDataURL(file)
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.webp'],
      'application/pdf': ['.pdf'],
    },
    maxFiles: 1,
    maxSize: 20 * 1024 * 1024, // PDF는 크므로 20MB
  })

  const handleGenerate = async () => {
    if (!sourceText && !sourceImage && !topic) {
      setError('지문, 이미지, 또는 주제 중 하나를 입력해주세요.')
      return
    }

    setIsGenerating(true)
    setError(null)
    setProblems([])
    setConceptAnalysis(null)

    try {
      const response = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject,
          grade,
          level: parseInt(level),
          type: problemType,
          count: parseInt(count),
          topic: topic || undefined,
          sourceText: sourceText || undefined,
          sourceImage: sourceImage || undefined,
          sourceMimeType: sourceImage ? sourceMimeType : undefined,
          academyId,
          saveToDB: true,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || '문제 생성에 실패했습니다.')
      }

      setProblems(data.problems)
      setConceptAnalysis(data.conceptAnalysis)
      onProblemsGenerated?.(data.problems)
    } catch (err) {
      setError(err instanceof Error ? err.message : '문제 생성 중 오류가 발생했습니다.')
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* 설정 카드 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-yellow-500" />
            AI 문제 생성기
          </CardTitle>
          <CardDescription>
            지문이나 개념을 입력하면 AI가 자동으로 문제를 생성합니다
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* 기본 설정 */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label>과목</Label>
              <Select value={subject} onValueChange={setSubject}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ENGLISH">영어</SelectItem>
                  <SelectItem value="MATH">수학</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>학년</Label>
              <Select value={grade} onValueChange={setGrade}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {GRADE_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>문제 유형</Label>
              <Select value={problemType} onValueChange={setProblemType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="MIXED">혼합</SelectItem>
                  <SelectItem value="MULTIPLE_CHOICE">객관식</SelectItem>
                  <SelectItem value="SHORT_ANSWER">주관식</SelectItem>
                  <SelectItem value="ESSAY">서술형</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>문제 수</Label>
              <Select value={count} onValueChange={setCount}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                    <SelectItem key={n} value={String(n)}>
                      {n}개
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* 난이도 선택 */}
          <div className="space-y-2">
            <Label>난이도</Label>
            <div className="grid grid-cols-5 gap-2">
              {DIFFICULTY_OPTIONS.map((opt) => (
                <Button
                  key={opt.value}
                  variant={level === opt.value ? 'default' : 'outline'}
                  className="flex flex-col h-auto py-2"
                  onClick={() => setLevel(opt.value)}
                >
                  <span className="text-sm font-medium">Lv.{opt.value}</span>
                  <span className="text-xs text-muted-foreground">{opt.description}</span>
                </Button>
              ))}
            </div>
          </div>

          <Separator />

          {/* 입력 탭 */}
          <Tabs defaultValue="text" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="text">텍스트 입력</TabsTrigger>
              <TabsTrigger value="image">이미지 업로드</TabsTrigger>
              <TabsTrigger value="topic">주제만 지정</TabsTrigger>
            </TabsList>

            <TabsContent value="text" className="space-y-4">
              <div className="space-y-2">
                <Label>지문 / 개념 설명</Label>
                <Textarea
                  placeholder={subject === 'ENGLISH'
                    ? "예: The present perfect tense is used to describe actions that happened at an unspecified time before now..."
                    : "예: 이차방정식 ax² + bx + c = 0 (a≠0)의 근의 공식은..."
                  }
                  value={sourceText}
                  onChange={(e) => setSourceText(e.target.value)}
                  rows={6}
                />
              </div>
            </TabsContent>

            <TabsContent value="image" className="space-y-4">
              {!sourceImage ? (
                <div
                  {...getRootProps()}
                  className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors
                    ${isDragActive ? 'border-primary bg-primary/5' : 'border-muted-foreground/25 hover:border-primary/50'}`}
                >
                  <input {...getInputProps()} />
                  <div className="flex flex-col items-center gap-2">
                    <div className="p-4 bg-muted rounded-full">
                      <Upload className="h-8 w-8 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="font-medium">교재/문제집 페이지를 업로드하세요</p>
                      <p className="text-sm text-muted-foreground">이미지 또는 PDF 파일을 지원합니다 (최대 20MB)</p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="relative">
                  {sourceMimeType === 'application/pdf' ? (
                    <div className="flex flex-col items-center gap-2 p-8 bg-muted rounded-lg border">
                      <FileText className="h-12 w-12 text-muted-foreground" />
                      <p className="font-medium">PDF 파일이 업로드되었습니다</p>
                      <p className="text-sm text-muted-foreground">AI가 PDF 내용을 분석하여 문제를 생성합니다</p>
                    </div>
                  ) : (
                    <img
                      src={`data:${sourceMimeType};base64,${sourceImage}`}
                      alt="Source"
                      className="max-h-64 mx-auto rounded-lg border"
                    />
                  )}
                  <Button
                    variant="destructive"
                    size="icon"
                    className="absolute top-2 right-2"
                    onClick={() => { setSourceImage(null); setSourceMimeType('image/jpeg') }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </TabsContent>

            <TabsContent value="topic" className="space-y-4">
              <div className="space-y-2">
                <Label>학습 주제</Label>
                <Input
                  placeholder={subject === 'ENGLISH' ? "예: 현재완료 시제" : "예: 이차방정식의 근의 공식"}
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  특정 주제를 입력하면 해당 주제에 맞는 문제가 생성됩니다
                </p>
              </div>
            </TabsContent>
          </Tabs>

          {/* 에러 메시지 */}
          {error && (
            <div className="p-3 bg-destructive/10 text-destructive rounded-lg text-sm">
              {error}
            </div>
          )}
        </CardContent>

        <CardFooter>
          <Button
            onClick={handleGenerate}
            disabled={isGenerating}
            className="w-full"
            size="lg"
          >
            {isGenerating ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                AI가 문제를 생성하고 있습니다...
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-4 w-4" />
                {count}개 문제 생성하기
              </>
            )}
          </Button>
        </CardFooter>
      </Card>

      {/* 개념 분석 결과 */}
      {conceptAnalysis && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <BookOpen className="h-4 w-4" />
              개념 분석 결과
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              <Badge variant="default">{conceptAnalysis.mainConcept}</Badge>
              {conceptAnalysis.subConcepts.map((concept, i) => (
                <Badge key={i} variant="secondary">{concept}</Badge>
              ))}
              <Badge variant="outline">{conceptAnalysis.curriculumUnit}</Badge>
            </div>
          </CardContent>
        </Card>
      )}

      {/* 생성된 문제 - 문제지 형식 */}
      {problems.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                생성된 문제지
              </CardTitle>
              <Badge variant="secondary">{problems.length}문제</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <ProblemSheet
              problems={problems}
              title={`${subject === 'MATH' ? '수학' : '영어'} 문제지`}
              subject={subject}
              grade={grade}
              onProblemsChange={(updated) => {
                setProblems(updated)
                onProblemsGenerated?.(updated)
              }}
            />
          </CardContent>
        </Card>
      )}
    </div>
  )
}

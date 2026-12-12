'use client'

import { useState } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ImageGrader } from '@/components/ai/image-grader'
import {
  Camera,
  History,
  BarChart3,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Clock
} from 'lucide-react'

export default function AIGradingPage() {
  const [subject, setSubject] = useState<string>('MATH')
  const [problemType, setProblemType] = useState<string>('SHORT_ANSWER')
  const [recentGradings, setRecentGradings] = useState<{
    id: string
    question: string
    isCorrect: boolean
    score: number
    timestamp: Date
  }[]>([])

  const handleGradingComplete = (result: { isCorrect: boolean; score: number }) => {
    setRecentGradings((prev) => [
      {
        id: crypto.randomUUID(),
        question: '방금 채점한 문제',
        isCorrect: result.isCorrect,
        score: result.score,
        timestamp: new Date(),
      },
      ...prev.slice(0, 9), // 최근 10개만 유지
    ])
  }

  const stats = {
    total: recentGradings.length,
    correct: recentGradings.filter((g) => g.isCorrect).length,
    incorrect: recentGradings.filter((g) => !g.isCorrect).length,
    avgScore: recentGradings.length > 0
      ? Math.round(recentGradings.reduce((sum, g) => sum + g.score, 0) / recentGradings.length)
      : 0,
  }

  return (
    <div className="container mx-auto py-6 space-y-6">
      {/* 헤더 */}
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Camera className="h-8 w-8" />
          AI 채점
        </h1>
        <p className="text-muted-foreground mt-1">
          학생의 답안을 사진으로 찍어 AI가 자동으로 채점하고 피드백을 제공합니다
        </p>
      </div>

      {/* 통계 카드 */}
      {recentGradings.length > 0 && (
        <div className="grid grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">총 채점</span>
              </div>
              <p className="text-2xl font-bold mt-1">{stats.total}건</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-green-500" />
                <span className="text-sm text-muted-foreground">정답</span>
              </div>
              <p className="text-2xl font-bold mt-1 text-green-600">{stats.correct}건</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2">
                <XCircle className="h-5 w-5 text-red-500" />
                <span className="text-sm text-muted-foreground">오답</span>
              </div>
              <p className="text-2xl font-bold mt-1 text-red-600">{stats.incorrect}건</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-blue-500" />
                <span className="text-sm text-muted-foreground">평균 점수</span>
              </div>
              <p className="text-2xl font-bold mt-1 text-blue-600">{stats.avgScore}점</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* 메인 컨텐츠 */}
      <Tabs defaultValue="grade" className="space-y-6">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <TabsList>
            <TabsTrigger value="grade" className="gap-2">
              <Camera className="h-4 w-4" />
              채점하기
            </TabsTrigger>
            <TabsTrigger value="history" className="gap-2">
              <History className="h-4 w-4" />
              채점 기록
            </TabsTrigger>
          </TabsList>

          <div className="flex items-center gap-3">
            <Select value={subject} onValueChange={setSubject}>
              <SelectTrigger className="w-[100px] h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="MATH">수학</SelectItem>
                <SelectItem value="ENGLISH">영어</SelectItem>
              </SelectContent>
            </Select>
            <Select value={problemType} onValueChange={setProblemType}>
              <SelectTrigger className="w-[140px] h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="MULTIPLE_CHOICE">객관식</SelectItem>
                <SelectItem value="SHORT_ANSWER">주관식 (단답형)</SelectItem>
                <SelectItem value="ESSAY">서술형</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <TabsContent value="grade">
          <ImageGrader
            subject={subject}
            problemType={problemType}
            onGradingComplete={handleGradingComplete}
          />
        </TabsContent>

        <TabsContent value="history">
          <Card>
            <CardHeader>
              <CardTitle>최근 채점 기록</CardTitle>
              <CardDescription>이번 세션에서 채점한 내역입니다</CardDescription>
            </CardHeader>
            <CardContent>
              {recentGradings.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Clock className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>아직 채점 기록이 없습니다</p>
                  <p className="text-sm">채점을 시작하면 여기에 기록됩니다</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {recentGradings.map((grading) => (
                    <div
                      key={grading.id}
                      className="flex items-center justify-between p-3 bg-muted rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        {grading.isCorrect ? (
                          <CheckCircle2 className="h-5 w-5 text-green-500" />
                        ) : (
                          <XCircle className="h-5 w-5 text-red-500" />
                        )}
                        <div>
                          <p className="font-medium">{grading.question}</p>
                          <p className="text-sm text-muted-foreground">
                            {grading.timestamp.toLocaleTimeString()}
                          </p>
                        </div>
                      </div>
                      <Badge variant={grading.score >= 80 ? 'default' : grading.score >= 50 ? 'secondary' : 'destructive'}>
                        {grading.score}점
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* 사용 안내 */}
      <Card className="bg-blue-50 dark:bg-blue-950/20 border-blue-200">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-blue-500 mt-0.5" />
            <div>
              <h4 className="font-medium text-blue-700 dark:text-blue-300">사용 팁</h4>
              <ul className="text-sm text-blue-600 dark:text-blue-400 mt-1 space-y-1">
                <li>• 사진은 답안이 선명하게 보이도록 밝은 곳에서 촬영해주세요</li>
                <li>• 손글씨가 흐리면 AI 인식률이 낮아질 수 있습니다</li>
                <li>• 신뢰도가 85% 미만이면 교사 검수가 권장됩니다</li>
                <li>• 서술형 문제는 부분 점수가 자동으로 계산됩니다</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

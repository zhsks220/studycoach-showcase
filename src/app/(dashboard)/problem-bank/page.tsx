'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ScrollArea } from '@/components/ui/scroll-area'
import { ProblemGenerator } from '@/components/ai/problem-generator'
import {
  Sparkles,
  BookOpen,
  Search,
  Filter,
  ChevronDown,
  ChevronUp,
  Trash2,
  Edit,
  Eye,
  Plus,
  RefreshCw
} from 'lucide-react'

interface Problem {
  id: string
  subject: string
  grade: string
  level: number
  type: string
  question: string
  options: Record<string, string> | null
  answer: string
  explanation: string | null
  topic: string | null
  tags: string[]
  sourceType: string
  createdAt: string
  _count: { submissions: number }
}

export default function ProblemBankPage() {
  const { data: session } = useSession()
  const [problems, setProblems] = useState<Problem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [subjectFilter, setSubjectFilter] = useState<string>('all')
  const [gradeFilter, setGradeFilter] = useState<string>('all')
  const [levelFilter, setLevelFilter] = useState<string>('all')
  const [typeFilter, setTypeFilter] = useState<string>('all')
  const [expandedProblem, setExpandedProblem] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  // 세션에서 academyId 가져오기
  const academyId = session?.user?.academyId

  const fetchProblems = async () => {
    setIsLoading(true)
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: '20',
      })

      if (subjectFilter !== 'all') params.set('subject', subjectFilter)
      if (gradeFilter !== 'all') params.set('grade', gradeFilter)
      if (levelFilter !== 'all') params.set('level', levelFilter)
      if (typeFilter !== 'all') params.set('type', typeFilter)
      if (search) params.set('search', search)

      const response = await fetch(`/api/problems?${params}`)
      const data = await response.json()

      setProblems(data.problems || [])
      setTotalPages(data.pagination?.totalPages || 1)
    } catch (error) {
      console.error('Failed to fetch problems:', error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (academyId) {
      fetchProblems()
    }
  }, [page, subjectFilter, gradeFilter, levelFilter, typeFilter, academyId])

  const handleSearch = () => {
    setPage(1)
    fetchProblems()
  }

  const handleDelete = async (id: string) => {
    if (!confirm('정말 이 문제를 삭제하시겠습니까?')) return

    try {
      await fetch(`/api/problems/${id}`, { method: 'DELETE' })
      fetchProblems()
    } catch (error) {
      console.error('Failed to delete problem:', error)
    }
  }

  const getLevelBadge = (level: number) => {
    const colors: Record<number, string> = {
      1: 'bg-green-100 text-green-800',
      2: 'bg-blue-100 text-blue-800',
      3: 'bg-yellow-100 text-yellow-800',
      4: 'bg-orange-100 text-orange-800',
      5: 'bg-red-100 text-red-800',
    }
    return colors[level] || 'bg-gray-100 text-gray-800'
  }

  const getTypeBadge = (type: string) => {
    const labels: Record<string, string> = {
      'MULTIPLE_CHOICE': '객관식',
      'SHORT_ANSWER': '주관식',
      'ESSAY': '서술형',
    }
    return labels[type] || type
  }

  return (
    <div className="container mx-auto py-6 space-y-6">
      {/* 헤더 */}
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <BookOpen className="h-8 w-8" />
          문제 뱅크
        </h1>
        <p className="text-muted-foreground mt-1">
          AI로 문제를 생성하고 관리하세요
        </p>
      </div>

      {/* 메인 탭 */}
      <Tabs defaultValue="browse" className="space-y-6">
        <TabsList>
          <TabsTrigger value="browse" className="gap-2">
            <BookOpen className="h-4 w-4" />
            문제 목록
          </TabsTrigger>
          <TabsTrigger value="generate" className="gap-2">
            <Sparkles className="h-4 w-4" />
            AI 문제 생성
          </TabsTrigger>
        </TabsList>

        {/* 문제 목록 탭 */}
        <TabsContent value="browse" className="space-y-4">
          {/* 필터 */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-wrap gap-4">
                <div className="flex-1 min-w-[200px]">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="문제 검색..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                      className="pl-10"
                    />
                  </div>
                </div>

                <Select value={subjectFilter} onValueChange={setSubjectFilter}>
                  <SelectTrigger className="w-[120px]">
                    <SelectValue placeholder="과목" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">전체 과목</SelectItem>
                    <SelectItem value="MATH">수학</SelectItem>
                    <SelectItem value="ENGLISH">영어</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={gradeFilter} onValueChange={setGradeFilter}>
                  <SelectTrigger className="w-[120px]">
                    <SelectValue placeholder="학년" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">전체 학년</SelectItem>
                    <SelectItem value="중1">중1</SelectItem>
                    <SelectItem value="중2">중2</SelectItem>
                    <SelectItem value="중3">중3</SelectItem>
                    <SelectItem value="고1">고1</SelectItem>
                    <SelectItem value="고2">고2</SelectItem>
                    <SelectItem value="고3">고3</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={levelFilter} onValueChange={setLevelFilter}>
                  <SelectTrigger className="w-[120px]">
                    <SelectValue placeholder="난이도" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">전체 난이도</SelectItem>
                    <SelectItem value="1">Lv.1 기초</SelectItem>
                    <SelectItem value="2">Lv.2 기본</SelectItem>
                    <SelectItem value="3">Lv.3 발전</SelectItem>
                    <SelectItem value="4">Lv.4 심화</SelectItem>
                    <SelectItem value="5">Lv.5 최상위</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger className="w-[120px]">
                    <SelectValue placeholder="유형" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">전체 유형</SelectItem>
                    <SelectItem value="MULTIPLE_CHOICE">객관식</SelectItem>
                    <SelectItem value="SHORT_ANSWER">주관식</SelectItem>
                    <SelectItem value="ESSAY">서술형</SelectItem>
                  </SelectContent>
                </Select>

                <Button variant="outline" onClick={handleSearch}>
                  <Filter className="h-4 w-4 mr-2" />
                  검색
                </Button>

                <Button variant="ghost" onClick={fetchProblems}>
                  <RefreshCw className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* 문제 목록 */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>문제 목록</CardTitle>
                <Badge variant="outline">{problems.length}개 문제</Badge>
              </div>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="text-center py-12">
                  <RefreshCw className="h-8 w-8 mx-auto animate-spin text-muted-foreground" />
                  <p className="mt-2 text-muted-foreground">문제를 불러오는 중...</p>
                </div>
              ) : problems.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>문제가 없습니다</p>
                  <p className="text-sm">AI 문제 생성 탭에서 새 문제를 만들어보세요</p>
                </div>
              ) : (
                <ScrollArea className="h-[600px]">
                  <div className="space-y-3">
                    {problems.map((problem) => (
                      <div
                        key={problem.id}
                        className="border rounded-lg p-4 hover:bg-muted/50 transition-colors"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <Badge variant={problem.subject === 'MATH' ? 'default' : 'secondary'}>
                                {problem.subject === 'MATH' ? '수학' : '영어'}
                              </Badge>
                              <Badge variant="outline">{problem.grade}</Badge>
                              <Badge className={getLevelBadge(problem.level)}>
                                Lv.{problem.level}
                              </Badge>
                              <Badge variant="outline">{getTypeBadge(problem.type)}</Badge>
                              {problem.topic && (
                                <Badge variant="secondary" className="font-normal">
                                  {problem.topic}
                                </Badge>
                              )}
                            </div>

                            <p className="line-clamp-2">{problem.question}</p>

                            {/* 객관식 보기 */}
                            {problem.options && expandedProblem === problem.id && (
                              <div className="mt-3 space-y-1 pl-4">
                                {Object.entries(problem.options).map(([num, text]) => (
                                  <div
                                    key={num}
                                    className={num === problem.answer ? 'text-green-600 font-medium' : ''}
                                  >
                                    {num}. {text}
                                    {num === problem.answer && (
                                      <Badge variant="outline" className="ml-2 text-green-600">정답</Badge>
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}

                            {/* 확장 정보 */}
                            {expandedProblem === problem.id && (
                              <div className="mt-4 space-y-3 pt-3 border-t">
                                {!problem.options && (
                                  <div>
                                    <span className="text-sm text-muted-foreground">정답: </span>
                                    <span className="font-medium text-green-600">{problem.answer}</span>
                                  </div>
                                )}

                                {problem.explanation && (
                                  <div>
                                    <span className="text-sm text-muted-foreground">해설:</span>
                                    <p className="mt-1 p-2 bg-muted rounded text-sm">
                                      {problem.explanation}
                                    </p>
                                  </div>
                                )}

                                {problem.tags && problem.tags.length > 0 && (
                                  <div className="flex flex-wrap gap-1">
                                    {problem.tags.map((tag, i) => (
                                      <Badge key={i} variant="outline" className="text-xs">
                                        {tag}
                                      </Badge>
                                    ))}
                                  </div>
                                )}

                                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                  <span>생성: {new Date(problem.createdAt).toLocaleDateString()}</span>
                                  <span>제출: {problem._count.submissions}건</span>
                                  <span>출처: {problem.sourceType === 'AI_GENERATED' ? 'AI 생성' : '수동 입력'}</span>
                                </div>
                              </div>
                            )}
                          </div>

                          <div className="flex items-center gap-1 ml-4">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => setExpandedProblem(
                                expandedProblem === problem.id ? null : problem.id
                              )}
                            >
                              {expandedProblem === problem.id ? (
                                <ChevronUp className="h-4 w-4" />
                              ) : (
                                <ChevronDown className="h-4 w-4" />
                              )}
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-destructive"
                              onClick={() => handleDelete(problem.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}

              {/* 페이지네이션 */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-4 pt-4 border-t">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page === 1}
                    onClick={() => setPage((p) => p - 1)}
                  >
                    이전
                  </Button>
                  <span className="text-sm text-muted-foreground">
                    {page} / {totalPages} 페이지
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page === totalPages}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    다음
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* AI 문제 생성 탭 */}
        <TabsContent value="generate">
          {academyId ? (
            <ProblemGenerator
              academyId={academyId}
              onProblemsGenerated={() => {
                // 생성 후 목록 새로고침
                fetchProblems()
              }}
            />
          ) : (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                로그인이 필요합니다
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}

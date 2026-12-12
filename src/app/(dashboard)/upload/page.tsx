'use client'

import { useState, useCallback } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ExcelUploader } from '@/components/upload'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { toast } from 'sonner'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import { Upload, FileSpreadsheet, CheckCircle2, AlertCircle, Database, BookOpen, Package, Download, ExternalLink } from 'lucide-react'
import { parseExcelFile, mapExcelData } from '@/lib/excel'
import { useDropzone } from 'react-dropzone'
import { motion } from 'framer-motion'
import Link from 'next/link'

interface UploadResult {
  valid: any[]
  invalid: any[]
  totalRows: number
  validRows: number
}

interface IntegratedUploadResult {
  students: { created: number; total: number }
  grades: { created: number; total: number }
  goals: { created: number; total: number }
}

interface ProblemUploadResult {
  created: number
  total: number
  stats: {
    bySubject: Record<string, number>
    byLevel: Record<number, number>
    byType: Record<string, number>
  }
}

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 }
}

export default function UploadPage() {
  const [uploadResult, setUploadResult] = useState<UploadResult | null>(null)
  const [integratedResult, setIntegratedResult] = useState<IntegratedUploadResult | null>(null)
  const [problemResult, setProblemResult] = useState<ProblemUploadResult | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [currentType, setCurrentType] = useState<'students' | 'grades' | 'goals'>('students')
  const [mainTab, setMainTab] = useState<'data' | 'problems'>('data')
  const [dataTab, setDataTab] = useState<'integrated' | 'individual'>('integrated')

  const handleUpload = async (file: File, type: 'students' | 'grades' | 'goals') => {
    setIsLoading(true)
    setUploadResult(null)

    try {
      const parseResult = await parseExcelFile(file, type)
      const mappedData = mapExcelData(parseResult.data, type)

      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch(`/api/upload/${type}`, {
        method: 'POST',
        body: formData,
      })

      const result = await response.json()

      if (result.success) {
        toast.success(`${result.data.created}건의 데이터가 성공적으로 업로드되었습니다`, {
          description: `전체 ${result.data.total}건 중 ${result.data.created}건 저장 완료`,
        })

        setUploadResult({
          valid: mappedData,
          invalid: [],
          totalRows: result.data.total,
          validRows: result.data.created,
        })
      } else if (result.preview) {
        toast.warning('일부 데이터에 오류가 있습니다', {
          description: `${result.data.invalid.length}건의 오류를 확인하세요`,
        })

        setUploadResult({
          valid: result.data.valid || [],
          invalid: result.data.invalid || [],
          totalRows: result.data.totalRows,
          validRows: result.data.validRows,
        })
      } else {
        toast.error(result.error || '업로드 실패', {
          description: result.missingStudents
            ? `등록되지 않은 학생: ${result.missingStudents.join(', ')}`
            : undefined,
        })
      }
    } catch (error) {
      console.error('Upload error:', error)
      toast.error('업로드 중 오류가 발생했습니다')
    } finally {
      setIsLoading(false)
    }
  }

  const handleIntegratedUpload = async (file: File) => {
    setIsLoading(true)
    setIntegratedResult(null)

    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch('/api/upload/integrated', {
        method: 'POST',
        body: formData,
      })

      const result = await response.json()

      if (result.success) {
        const total = result.data.students.created + result.data.grades.created + result.data.goals.created
        toast.success(`총 ${total}건의 데이터가 업로드되었습니다`, {
          description: `학생 ${result.data.students.created}건, 성적 ${result.data.grades.created}건, 목표 ${result.data.goals.created}건`,
        })
        setIntegratedResult(result.data)
      } else {
        toast.error(result.error || '업로드 실패')
      }
    } catch (error) {
      console.error('Integrated upload error:', error)
      toast.error('업로드 중 오류가 발생했습니다')
    } finally {
      setIsLoading(false)
    }
  }

  const handleProblemUpload = async (file: File) => {
    setIsLoading(true)
    setProblemResult(null)

    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch('/api/upload/problems', {
        method: 'POST',
        body: formData,
      })

      const result = await response.json()

      if (result.success) {
        toast.success(`${result.data.created}개의 문제가 업로드되었습니다`)
        setProblemResult(result.data)
      } else {
        toast.error(result.error || '업로드 실패')
      }
    } catch (error) {
      console.error('Problem upload error:', error)
      toast.error('업로드 중 오류가 발생했습니다')
    } finally {
      setIsLoading(false)
    }
  }

  const handleConfirmUpload = async () => {
    if (!uploadResult || uploadResult.valid.length === 0) return

    toast.info('정상 데이터만 업로드됩니다', {
      description: `${uploadResult.valid.length}건의 데이터가 저장됩니다`,
    })
    setUploadResult(null)
  }

  // 통합 업로드용 Dropzone
  const onIntegratedDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      handleIntegratedUpload(acceptedFiles[0])
    }
  }, [])

  const { getRootProps: getIntegratedRootProps, getInputProps: getIntegratedInputProps, isDragActive: isIntegratedDragActive } = useDropzone({
    onDrop: onIntegratedDrop,
    accept: {
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls'],
    },
    maxFiles: 1,
    disabled: isLoading,
  })

  // 문제 업로드용 Dropzone
  const onProblemDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      handleProblemUpload(acceptedFiles[0])
    }
  }, [])

  const { getRootProps: getProblemRootProps, getInputProps: getProblemInputProps, isDragActive: isProblemDragActive } = useDropzone({
    onDrop: onProblemDrop,
    accept: {
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls'],
    },
    maxFiles: 1,
    disabled: isLoading,
  })

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      {/* 헤더 */}
      <motion.div variants={itemVariants} className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            데이터 업로드
          </h1>
          <p className="text-muted-foreground mt-2">
            엑셀 파일을 업로드하여 대량의 데이터를 한번에 입력하세요
          </p>
        </div>
        <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
          <Upload className="h-6 w-6 text-primary" />
        </div>
      </motion.div>

      <Separator />

      {/* 메인 탭 */}
      <Tabs value={mainTab} onValueChange={(v) => setMainTab(v as 'data' | 'problems')} className="space-y-6">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="data" className="gap-2">
            <Database className="h-4 w-4" />
            데이터 업로드
          </TabsTrigger>
          <TabsTrigger value="problems" className="gap-2">
            <BookOpen className="h-4 w-4" />
            문제 DB 업로드
            <Badge variant="secondary" className="text-[10px] ml-1">NEW</Badge>
          </TabsTrigger>
        </TabsList>

        {/* 데이터 업로드 탭 */}
        <TabsContent value="data" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-6">
              {/* 통합/개별 선택 */}
              <Tabs value={dataTab} onValueChange={(v) => setDataTab(v as 'integrated' | 'individual')}>
                <TabsList className="grid w-full grid-cols-2 bg-muted/50 p-1">
                  <TabsTrigger value="integrated" className="gap-2 data-[state=active]:bg-background">
                    <Package className="h-4 w-4" />
                    통합 업로드
                    <Badge variant="default" className="text-[10px] ml-1">추천</Badge>
                  </TabsTrigger>
                  <TabsTrigger value="individual" className="gap-2 data-[state=active]:bg-background">
                    <FileSpreadsheet className="h-4 w-4" />
                    개별 업로드
                  </TabsTrigger>
                </TabsList>

                {/* 통합 업로드 */}
                <TabsContent value="integrated" className="space-y-4 mt-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Package className="h-5 w-5" />
                        통합 데이터 업로드
                      </CardTitle>
                      <CardDescription>
                        학생, 성적, 목표 정보를 하나의 파일로 업로드합니다 (멀티시트 엑셀)
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div
                        {...getIntegratedRootProps()}
                        className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors
                          ${isIntegratedDragActive ? 'border-primary bg-primary/5' : 'border-muted-foreground/25 hover:border-primary/50'}
                          ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                      >
                        <input {...getIntegratedInputProps()} />
                        <Upload className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                        {isLoading ? (
                          <p className="text-muted-foreground">업로드 중...</p>
                        ) : (
                          <>
                            <p className="font-medium">통합 템플릿 파일을 드래그하거나 클릭하세요</p>
                            <p className="text-sm text-muted-foreground mt-1">
                              .xlsx, .xls 파일 (학생정보, 성적정보, 목표정보 시트 포함)
                            </p>
                          </>
                        )}
                      </div>

                      {integratedResult && (
                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-4">
                          <Card className="border-green-200 bg-green-50 dark:bg-green-950">
                            <CardContent className="pt-6">
                              <div className="flex items-center gap-2 mb-4">
                                <CheckCircle2 className="h-5 w-5 text-green-600" />
                                <span className="font-medium text-green-800 dark:text-green-200">업로드 완료</span>
                              </div>
                              <div className="grid grid-cols-3 gap-4 text-sm">
                                <div className="p-3 bg-background rounded-lg">
                                  <p className="text-muted-foreground">학생</p>
                                  <p className="text-lg font-bold">{integratedResult.students.created}건</p>
                                </div>
                                <div className="p-3 bg-background rounded-lg">
                                  <p className="text-muted-foreground">성적</p>
                                  <p className="text-lg font-bold">{integratedResult.grades.created}건</p>
                                </div>
                                <div className="p-3 bg-background rounded-lg">
                                  <p className="text-muted-foreground">목표</p>
                                  <p className="text-lg font-bold">{integratedResult.goals.created}건</p>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        </motion.div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* 개별 업로드 */}
                <TabsContent value="individual" className="space-y-4 mt-6">
                  <Tabs
                    defaultValue="students"
                    onValueChange={(value) => {
                      setCurrentType(value as 'students' | 'grades' | 'goals')
                      setUploadResult(null)
                    }}
                  >
                    <TabsList className="grid w-full grid-cols-3 bg-muted/50 p-1">
                      <TabsTrigger value="students" className="gap-2 data-[state=active]:bg-background data-[state=active]:shadow-sm">
                        <FileSpreadsheet className="h-4 w-4" />
                        학생 정보
                      </TabsTrigger>
                      <TabsTrigger value="grades" className="gap-2 data-[state=active]:bg-background data-[state=active]:shadow-sm">
                        <FileSpreadsheet className="h-4 w-4" />
                        성적 정보
                      </TabsTrigger>
                      <TabsTrigger value="goals" className="gap-2 data-[state=active]:bg-background data-[state=active]:shadow-sm">
                        <FileSpreadsheet className="h-4 w-4" />
                        목표 정보
                      </TabsTrigger>
                    </TabsList>

                    <TabsContent value="students" className="space-y-4 mt-6">
                      <ExcelUploader
                        type="students"
                        onUpload={(file) => handleUpload(file, 'students')}
                        isLoading={isLoading}
                      />
                      {uploadResult && currentType === 'students' && (
                        <UploadResultView result={uploadResult} onConfirm={handleConfirmUpload} />
                      )}
                    </TabsContent>

                    <TabsContent value="grades" className="space-y-4 mt-6">
                      <ExcelUploader
                        type="grades"
                        onUpload={(file) => handleUpload(file, 'grades')}
                        isLoading={isLoading}
                      />
                      {uploadResult && currentType === 'grades' && (
                        <UploadResultView result={uploadResult} onConfirm={handleConfirmUpload} />
                      )}
                    </TabsContent>

                    <TabsContent value="goals" className="space-y-4 mt-6">
                      <ExcelUploader
                        type="goals"
                        onUpload={(file) => handleUpload(file, 'goals')}
                        isLoading={isLoading}
                      />
                      {uploadResult && currentType === 'goals' && (
                        <UploadResultView result={uploadResult} onConfirm={handleConfirmUpload} />
                      )}
                    </TabsContent>
                  </Tabs>
                </TabsContent>
              </Tabs>
            </div>

            {/* 사이드바 */}
            <div className="space-y-6">
              <DownloadCenterLink />
              <UploadGuide />
            </div>
          </div>
        </TabsContent>

        {/* 문제 DB 업로드 탭 */}
        <TabsContent value="problems" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BookOpen className="h-5 w-5" />
                    문제 DB 업로드
                  </CardTitle>
                  <CardDescription>
                    학원 전용 문제 데이터베이스를 구축하세요. 업로드된 문제는 학생 레벨에 맞춰 제공됩니다.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div
                    {...getProblemRootProps()}
                    className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors
                      ${isProblemDragActive ? 'border-primary bg-primary/5' : 'border-muted-foreground/25 hover:border-primary/50'}
                      ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <input {...getProblemInputProps()} />
                    <BookOpen className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    {isLoading ? (
                      <p className="text-muted-foreground">업로드 중...</p>
                    ) : (
                      <>
                        <p className="font-medium">문제 템플릿 파일을 드래그하거나 클릭하세요</p>
                        <p className="text-sm text-muted-foreground mt-1">
                          .xlsx, .xls 파일 (문제, 정답, 해설, 난이도 등 포함)
                        </p>
                      </>
                    )}
                  </div>

                  {problemResult && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-4">
                      <Card className="border-green-200 bg-green-50 dark:bg-green-950">
                        <CardContent className="pt-6">
                          <div className="flex items-center gap-2 mb-4">
                            <CheckCircle2 className="h-5 w-5 text-green-600" />
                            <span className="font-medium text-green-800 dark:text-green-200">
                              {problemResult.created}개의 문제가 업로드되었습니다
                            </span>
                          </div>

                          <div className="space-y-4">
                            {/* 과목별 통계 */}
                            <div>
                              <p className="text-sm font-medium mb-2">과목별</p>
                              <div className="flex flex-wrap gap-2">
                                {Object.entries(problemResult.stats.bySubject).map(([subject, count]) => (
                                  <Badge key={subject} variant="outline">
                                    {subject}: {count}개
                                  </Badge>
                                ))}
                              </div>
                            </div>

                            {/* 난이도별 통계 */}
                            <div>
                              <p className="text-sm font-medium mb-2">난이도별</p>
                              <div className="flex flex-wrap gap-2">
                                {Object.entries(problemResult.stats.byLevel).map(([level, count]) => (
                                  <Badge key={level} variant="secondary">
                                    Lv.{level}: {count}개
                                  </Badge>
                                ))}
                              </div>
                            </div>

                            {/* 유형별 통계 */}
                            <div>
                              <p className="text-sm font-medium mb-2">유형별</p>
                              <div className="flex flex-wrap gap-2">
                                {Object.entries(problemResult.stats.byType).map(([type, count]) => (
                                  <Badge key={type} variant="outline">
                                    {type}: {count}개
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* 사이드바 - 문제 업로드 안내 */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 text-blue-600" />
                    쉬운 입력 방법
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 text-sm">
                  <div>
                    <h4 className="font-medium">유형 (한글로 입력)</h4>
                    <p className="text-muted-foreground text-xs mt-1">
                      객관식, 단답형, 서술형
                    </p>
                  </div>
                  <Separator />
                  <div>
                    <h4 className="font-medium">객관식 보기</h4>
                    <p className="text-muted-foreground text-xs mt-1">
                      보기1~보기5 컬럼에 각각 입력<br />
                      정답은 번호로 (예: 2)
                    </p>
                  </div>
                  <Separator />
                  <div>
                    <h4 className="font-medium">태그 입력</h4>
                    <p className="text-muted-foreground text-xs mt-1">
                      쉼표로 구분 (예: 이항, 일차방정식)
                    </p>
                  </div>
                  <Separator />
                  <div className="p-3 bg-green-50 dark:bg-green-950 rounded-lg">
                    <p className="text-green-700 dark:text-green-300 text-xs">
                      JSON 입력이 필요 없어요! 그냥 텍스트만 입력하세요.
                    </p>
                  </div>
                </CardContent>
              </Card>

              <DownloadCenterLink />
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </motion.div>
  )
}

// 업로드 결과 표시 컴포넌트
function UploadResultView({ result, onConfirm }: { result: UploadResult; onConfirm: () => void }) {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      {result.invalid.length > 0 && result.valid.length > 0 && (
        <Card className="border-orange-200 bg-orange-50 dark:bg-orange-950 mt-4">
          <CardContent className="pt-6">
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-orange-600 mt-0.5" />
                <div>
                  <p className="font-medium text-orange-900 dark:text-orange-100">
                    일부 데이터에 오류가 있습니다
                  </p>
                  <p className="text-sm text-orange-700 dark:text-orange-300 mt-1">
                    정상 데이터({result.valid.length}건)만 업로드하시겠습니까?
                  </p>
                </div>
              </div>
              <Button
                onClick={onConfirm}
                variant="default"
                className="bg-orange-600 hover:bg-orange-700"
              >
                정상 데이터만 업로드
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </motion.div>
  )
}

// 다운로드 센터 링크 컴포넌트
function DownloadCenterLink() {
  return (
    <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-primary/10">
      <CardContent className="pt-6">
        <div className="flex items-center gap-3 mb-3">
          <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
            <Download className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold">템플릿 다운로드</h3>
            <p className="text-xs text-muted-foreground">엑셀 양식 다운로드</p>
          </div>
        </div>
        <p className="text-sm text-muted-foreground mb-4">
          데이터 업로드에 필요한 엑셀 템플릿을 다운로드 센터에서 받으세요.
        </p>
        <Link href="/download">
          <Button className="w-full gap-2">
            <ExternalLink className="h-4 w-4" />
            다운로드 센터 이동
          </Button>
        </Link>
      </CardContent>
    </Card>
  )
}

// 업로드 가이드 컴포넌트
function UploadGuide() {
  return (
    <Card className="border-dashed">
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-green-600" />
          업로드 가이드
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-muted text-[10px] font-bold">1</span>
            <h4 className="font-medium text-sm">템플릿 다운로드</h4>
          </div>
          <p className="text-xs text-muted-foreground pl-7">
            원하는 데이터 타입의 템플릿을 다운로드합니다
          </p>
        </div>

        <Separator />

        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-muted text-[10px] font-bold">2</span>
            <h4 className="font-medium text-sm">데이터 입력</h4>
          </div>
          <p className="text-xs text-muted-foreground pl-7">
            템플릿의 예시를 참고하여 데이터를 입력합니다
          </p>
        </div>

        <Separator />

        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-muted text-[10px] font-bold">3</span>
            <h4 className="font-medium text-sm">파일 업로드</h4>
          </div>
          <p className="text-xs text-muted-foreground pl-7">
            작성한 엑셀 파일을 드래그하거나 선택하여 업로드합니다
          </p>
        </div>

        <Separator />

        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-muted text-[10px] font-bold">4</span>
            <h4 className="font-medium text-sm">결과 확인</h4>
          </div>
          <p className="text-xs text-muted-foreground pl-7">
            업로드 결과를 확인하고 오류가 있다면 수정합니다
          </p>
        </div>
      </CardContent>
    </Card>
  )
}

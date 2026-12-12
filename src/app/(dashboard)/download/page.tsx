'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { toast } from 'sonner'
import { motion } from 'framer-motion'
import {
  Download,
  FileSpreadsheet,
  Users,
  GraduationCap,
  Target,
  Package,
  BookOpen,
  Info,
  CheckCircle2,
  ArrowLeft,
} from 'lucide-react'
import Link from 'next/link'

interface TemplateInfo {
  type: string
  label: string
  description: string
  icon: React.ReactNode
  category: 'data' | 'problem'
  details: string[]
  isNew?: boolean
  isRecommended?: boolean
}

const TEMPLATES: TemplateInfo[] = [
  // 데이터 템플릿
  {
    type: 'integrated',
    label: '통합 템플릿',
    description: '학생, 성적, 목표를 한 번에 업로드할 수 있는 멀티시트 파일',
    icon: <Package className="h-6 w-6" />,
    category: 'data',
    details: [
      '학생정보, 성적정보, 목표정보 3개 시트 포함',
      '한 번의 업로드로 모든 데이터 입력 가능',
      '시트 간 데이터 연결 (학생 이름 기준)',
    ],
    isRecommended: true,
  },
  {
    type: 'students',
    label: '학생 정보 템플릿',
    description: '학생 기본 정보를 입력하는 템플릿',
    icon: <Users className="h-6 w-6" />,
    category: 'data',
    details: [
      '이름, 학년, 생년월일, 연락처',
      '메모 및 추가 정보 입력 가능',
    ],
  },
  {
    type: 'grades',
    label: '성적 정보 템플릿',
    description: '시험 성적 데이터를 입력하는 템플릿',
    icon: <GraduationCap className="h-6 w-6" />,
    category: 'data',
    details: [
      '학생 이름으로 자동 연결',
      '시험명, 과목, 점수, 만점 입력',
      '시험 유형 및 날짜 지정 가능',
    ],
  },
  {
    type: 'goals',
    label: '목표 정보 템플릿',
    description: '학습 목표를 설정하는 템플릿',
    icon: <Target className="h-6 w-6" />,
    category: 'data',
    details: [
      '학생 이름으로 자동 연결',
      '목표 제목, 목표값, 현재값 설정',
      '마감일 및 상태 관리',
    ],
  },
  // 문제 템플릿
  {
    type: 'problems',
    label: '문제 DB 템플릿',
    description: '학원 전용 문제 데이터베이스를 구축하는 템플릿',
    icon: <BookOpen className="h-6 w-6" />,
    category: 'problem',
    details: [
      '문제, 보기(JSON), 정답, 해설 입력',
      '과목, 학년, 난이도(1~5) 설정',
      '유형: MULTIPLE_CHOICE, SHORT_ANSWER, ESSAY',
      '주제 및 태그로 문제 분류',
    ],
    isNew: true,
  },
]

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
}

export default function DownloadPage() {
  const [downloading, setDownloading] = useState<string | null>(null)

  const downloadTemplate = async (type: string) => {
    setDownloading(type)
    try {
      const response = await fetch(`/api/templates/${type}`)

      if (!response.ok) {
        throw new Error('템플릿 다운로드 실패')
      }

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${type}_template.xlsx`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      window.URL.revokeObjectURL(url)

      toast.success('템플릿 다운로드 완료', {
        description: `${type}_template.xlsx 파일이 다운로드되었습니다`,
      })
    } catch (error) {
      console.error('Template download error:', error)
      toast.error('템플릿 다운로드 중 오류가 발생했습니다')
    } finally {
      setDownloading(null)
    }
  }

  const dataTemplates = TEMPLATES.filter((t) => t.category === 'data')
  const problemTemplates = TEMPLATES.filter((t) => t.category === 'problem')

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
          <div className="flex items-center gap-3 mb-2">
            <Link href="/upload">
              <Button variant="ghost" size="sm" className="gap-1">
                <ArrowLeft className="h-4 w-4" />
                업로드로 돌아가기
              </Button>
            </Link>
          </div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            다운로드 센터
          </h1>
          <p className="text-muted-foreground mt-2">
            데이터 업로드에 필요한 엑셀 템플릿을 다운로드하세요
          </p>
        </div>
        <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
          <Download className="h-6 w-6 text-primary" />
        </div>
      </motion.div>

      <Separator />

      {/* 안내 배너 */}
      <motion.div variants={itemVariants}>
        <Card className="border-blue-200 bg-blue-50 dark:bg-blue-950 dark:border-blue-800">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <Info className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
              <div className="space-y-2">
                <p className="font-medium text-blue-800 dark:text-blue-200">
                  템플릿 사용 안내
                </p>
                <ul className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    템플릿의 헤더(첫 번째 행)는 수정하지 마세요
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    필수 항목은 반드시 입력해야 합니다
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    예시 데이터를 참고하여 형식에 맞게 작성하세요
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    작성 완료 후 .xlsx 또는 .xls 형식으로 저장하세요
                  </li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* 데이터 템플릿 섹션 */}
      <motion.div variants={itemVariants}>
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <FileSpreadsheet className="h-5 w-5" />
          데이터 템플릿
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {dataTemplates.map((template) => (
            <TemplateCard
              key={template.type}
              template={template}
              onDownload={() => downloadTemplate(template.type)}
              isDownloading={downloading === template.type}
            />
          ))}
        </div>
      </motion.div>

      {/* 문제 템플릿 섹션 */}
      <motion.div variants={itemVariants}>
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <BookOpen className="h-5 w-5" />
          문제 DB 템플릿
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {problemTemplates.map((template) => (
            <TemplateCard
              key={template.type}
              template={template}
              onDownload={() => downloadTemplate(template.type)}
              isDownloading={downloading === template.type}
            />
          ))}
        </div>
      </motion.div>

      {/* 입력 형식 안내 */}
      <motion.div variants={itemVariants}>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">문제 템플릿 입력 가이드</CardTitle>
            <CardDescription>
              문제 DB 템플릿 작성 시 참고하세요 (JSON 필요 없음!)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="p-4 bg-muted rounded-lg">
                <p className="font-medium text-sm mb-2">보기 입력 (객관식)</p>
                <p className="text-xs text-muted-foreground mb-2">
                  보기1~보기5 컬럼에 각 선택지를 따로 입력하세요
                </p>
                <div className="text-xs bg-background p-3 rounded border space-y-1">
                  <p><span className="font-medium">보기1:</span> go</p>
                  <p><span className="font-medium">보기2:</span> went</p>
                  <p><span className="font-medium">보기3:</span> gone</p>
                  <p><span className="font-medium">보기4:</span> going</p>
                  <p><span className="font-medium">정답:</span> 2</p>
                </div>
              </div>
              <div className="p-4 bg-muted rounded-lg">
                <p className="font-medium text-sm mb-2">태그 입력</p>
                <p className="text-xs text-muted-foreground mb-2">
                  쉼표(,)로 구분하여 입력하세요
                </p>
                <div className="text-xs bg-background p-3 rounded border">
                  <p><span className="font-medium">태그:</span> 이차방정식, 인수분해, 중간고사</p>
                </div>
              </div>
            </div>
            <div className="grid md:grid-cols-3 gap-4 mt-4">
              <div className="p-3 bg-green-50 dark:bg-green-950 rounded-lg border border-green-200 dark:border-green-800">
                <p className="font-medium text-sm text-green-800 dark:text-green-200">유형: 객관식</p>
                <p className="text-xs text-green-600 dark:text-green-400">보기1~5 입력, 정답은 번호</p>
              </div>
              <div className="p-3 bg-blue-50 dark:bg-blue-950 rounded-lg border border-blue-200 dark:border-blue-800">
                <p className="font-medium text-sm text-blue-800 dark:text-blue-200">유형: 단답형</p>
                <p className="text-xs text-blue-600 dark:text-blue-400">보기 비움, 정답에 답 입력</p>
              </div>
              <div className="p-3 bg-purple-50 dark:bg-purple-950 rounded-lg border border-purple-200 dark:border-purple-800">
                <p className="font-medium text-sm text-purple-800 dark:text-purple-200">유형: 서술형</p>
                <p className="text-xs text-purple-600 dark:text-purple-400">보기 비움, 정답에 모범답안</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  )
}

// 템플릿 카드 컴포넌트
function TemplateCard({
  template,
  onDownload,
  isDownloading,
}: {
  template: TemplateInfo
  onDownload: () => void
  isDownloading: boolean
}) {
  return (
    <Card className={`transition-all hover:shadow-md ${template.isRecommended ? 'border-primary/50 ring-1 ring-primary/20' : ''}`}>
      <CardContent className="pt-6">
        <div className="flex items-start gap-4">
          <div className={`h-12 w-12 rounded-lg flex items-center justify-center ${template.isRecommended ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}>
            {template.icon}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-semibold">{template.label}</h3>
              {template.isRecommended && (
                <Badge variant="default" className="text-[10px]">추천</Badge>
              )}
              {template.isNew && (
                <Badge variant="secondary" className="text-[10px]">NEW</Badge>
              )}
            </div>
            <p className="text-sm text-muted-foreground mb-3">
              {template.description}
            </p>
            <ul className="text-xs text-muted-foreground space-y-1 mb-4">
              {template.details.map((detail, i) => (
                <li key={i} className="flex items-start gap-1.5">
                  <span className="text-primary mt-0.5">•</span>
                  {detail}
                </li>
              ))}
            </ul>
            <Button
              onClick={onDownload}
              disabled={isDownloading}
              className="w-full gap-2"
              variant={template.isRecommended ? 'default' : 'outline'}
            >
              <Download className="h-4 w-4" />
              {isDownloading ? '다운로드 중...' : '템플릿 다운로드'}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

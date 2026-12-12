'use client'

import { useEffect, useState, useMemo } from 'react'
import dynamic from 'next/dynamic'
import { FileText, Loader2, FileCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { useWorkbookWizard } from '../hooks/use-workbook-wizard'
import { PRESET_INFO } from '../types'
import { registerKoreanFonts } from '@/lib/pdf/font-register'
import { DynamicTemplate, DynamicAnswerSheet } from '../templates/dynamic-template'

const PDFDownloadLink = dynamic(
  () => import('@react-pdf/renderer').then((mod) => mod.PDFDownloadLink),
  { ssr: false }
)

const PDFViewer = dynamic(
  () => import('@react-pdf/renderer').then((mod) => mod.PDFViewer),
  { ssr: false }
)

export function StepPreview() {
  const { problems, templateConfig } = useWorkbookWizard()
  const [isReady, setIsReady] = useState(false)

  useEffect(() => {
    registerKoreanFonts()
    const timer = setTimeout(() => setIsReady(true), 500)
    return () => clearTimeout(timer)
  }, [])

  const presetInfo = PRESET_INFO[templateConfig.preset]

  const workbookDoc = useMemo(
    () => <DynamicTemplate problems={problems} config={templateConfig} />,
    [problems, templateConfig]
  )

  const answerDoc = useMemo(
    () => <DynamicAnswerSheet problems={problems} config={templateConfig} />,
    [problems, templateConfig]
  )

  const typeCount = useMemo(() => {
    const counts = { MULTIPLE_CHOICE: 0, SHORT_ANSWER: 0, ESSAY: 0 }
    problems.forEach((p) => {
      counts[p.problemType]++
    })
    return counts
  }, [problems])

  return (
    <div className="space-y-6">
      {/* Info Summary */}
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="outline">{presetInfo.name}</Badge>
        <Badge variant="secondary">총 {problems.length}문제</Badge>
        {typeCount.MULTIPLE_CHOICE > 0 && (
          <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
            객관식 {typeCount.MULTIPLE_CHOICE}
          </Badge>
        )}
        {typeCount.SHORT_ANSWER > 0 && (
          <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
            단답형 {typeCount.SHORT_ANSWER}
          </Badge>
        )}
        {typeCount.ESSAY > 0 && (
          <Badge className="bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200">
            서술형 {typeCount.ESSAY}
          </Badge>
        )}
        {templateConfig.layout.columns === 2 && (
          <Badge variant="outline">2단</Badge>
        )}
        {templateConfig.features.includeAnswerSheet && (
          <Badge variant="outline">답안지 포함</Badge>
        )}
      </div>

      {/* PDF Preview */}
      <Card>
        <CardContent className="p-4">
          {!isReady ? (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              <p className="text-sm text-muted-foreground">
                미리보기를 준비하고 있습니다...
              </p>
            </div>
          ) : (
            <div className="w-full h-[500px] border rounded-lg overflow-hidden bg-muted">
              <PDFViewer width="100%" height="100%" showToolbar={false}>
                {workbookDoc}
              </PDFViewer>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Download Buttons */}
      <div className="flex flex-col sm:flex-row gap-3">
        {isReady ? (
          <>
            <PDFDownloadLink
              document={workbookDoc}
              fileName={`${templateConfig.title || '문제지'}.pdf`}
              className="flex-1"
            >
              {({ loading }) => (
                <Button className="w-full" size="lg" disabled={loading}>
                  {loading ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <FileText className="h-4 w-4 mr-2" />
                  )}
                  문제지 다운로드
                </Button>
              )}
            </PDFDownloadLink>

            {templateConfig.features.includeAnswerSheet && (
              <PDFDownloadLink
                document={answerDoc}
                fileName={`${templateConfig.title || '문제지'}_답안지.pdf`}
                className="flex-1"
              >
                {({ loading }) => (
                  <Button
                    variant="outline"
                    className="w-full"
                    size="lg"
                    disabled={loading}
                  >
                    {loading ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <FileCheck className="h-4 w-4 mr-2" />
                    )}
                    답안지 다운로드
                  </Button>
                )}
              </PDFDownloadLink>
            )}
          </>
        ) : (
          <>
            <Button className="flex-1" size="lg" disabled>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              준비 중...
            </Button>
            {templateConfig.features.includeAnswerSheet && (
              <Button variant="outline" className="flex-1" size="lg" disabled>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                준비 중...
              </Button>
            )}
          </>
        )}
      </div>
    </div>
  )
}

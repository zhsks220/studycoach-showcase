'use client'

import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import {
  Upload,
  FileText,
  FileSpreadsheet,
  Database,
  Sparkles,
  Loader2,
  File,
  X,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from '@/components/ui/tabs'
import { useWorkbookWizard } from '../hooks/use-workbook-wizard'
import type { UploadMethod } from '../types'

export function StepUpload() {
  const {
    rawInput,
    setRawInput,
    setProblems,
    setStep,
    setUploadMethod,
    isProcessing,
    setIsProcessing,
  } = useWorkbookWizard()

  const [activeTab, setActiveTab] = useState<UploadMethod>('text')
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [uploadProgress, setUploadProgress] = useState(0)

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.readAsDataURL(file)
      reader.onload = () => {
        const result = reader.result as string
        const base64 = result.split(',')[1]
        resolve(base64)
      }
      reader.onerror = (error) => reject(error)
    })
  }

  const handleParse = async (
    source: UploadMethod,
    content: string
  ) => {
    setIsProcessing(true)
    setUploadMethod(source)
    setUploadProgress(30)

    try {
      const response = await fetch('/api/workbook/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source, content }),
      })

      setUploadProgress(70)

      if (!response.ok) {
        const errData = await response.json()
        throw new Error(errData.error || '파싱에 실패했습니다')
      }

      const data = await response.json()
      setUploadProgress(100)

      if (!data.problems || data.problems.length === 0) {
        toast.error('문제를 추출하지 못했습니다. 입력 내용을 확인해주세요.')
        return
      }

      setProblems(data.problems)
      toast.success(`${data.problems.length}개의 문제가 추출되었습니다`)
      setStep(1)
    } catch (error) {
      const message =
        error instanceof Error ? error.message : '문제 추출 중 오류가 발생했습니다'
      toast.error(message)
    } finally {
      setIsProcessing(false)
      setUploadProgress(0)
    }
  }

  const handleTextExtract = () => {
    if (!rawInput.trim()) {
      toast.error('텍스트를 입력해주세요')
      return
    }
    handleParse('text', rawInput)
  }

  const handleFileDrop = async (file: File, source: UploadMethod) => {
    setUploadedFile(file)
    try {
      const base64 = await fileToBase64(file)
      handleParse(source, base64)
    } catch {
      toast.error('파일을 읽는 중 오류가 발생했습니다')
      setIsProcessing(false)
    }
  }

  const pdfDropzone = useDropzone({
    onDrop: useCallback(
      (acceptedFiles: File[]) => {
        const file = acceptedFiles[0]
        if (!file) return

        const maxSize = 10 * 1024 * 1024
        if (file.size > maxSize) {
          toast.error('파일 크기는 10MB를 초과할 수 없습니다')
          return
        }

        handleFileDrop(file, 'pdf')
      },
      []
    ),
    accept: {
      'application/pdf': ['.pdf'],
    },
    maxFiles: 1,
    disabled: isProcessing,
  })

  const excelDropzone = useDropzone({
    onDrop: useCallback(
      (acceptedFiles: File[]) => {
        const file = acceptedFiles[0]
        if (!file) return

        const maxSize = 5 * 1024 * 1024
        if (file.size > maxSize) {
          toast.error('파일 크기는 5MB를 초과할 수 없습니다')
          return
        }

        handleFileDrop(file, 'excel')
      },
      []
    ),
    accept: {
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls'],
    },
    maxFiles: 1,
    disabled: isProcessing,
  })

  const renderDropzone = (
    dropzone: ReturnType<typeof useDropzone>,
    label: string,
    icon: React.ReactNode,
    fileTypes: string
  ) => {
    const { getRootProps, getInputProps, isDragActive } = dropzone

    return (
      <div className="space-y-4">
        <div
          {...getRootProps()}
          className={`
            border-2 border-dashed rounded-lg p-8 text-center cursor-pointer
            transition-all duration-200
            ${
              isDragActive
                ? 'border-primary bg-primary/5 scale-[1.02]'
                : 'border-muted-foreground/25'
            }
            ${
              isProcessing
                ? 'opacity-50 cursor-not-allowed'
                : 'hover:border-primary/50 hover:bg-primary/5'
            }
          `}
        >
          <input {...getInputProps()} />
          <div className="flex flex-col items-center gap-3">
            {icon}
            {isDragActive ? (
              <p className="text-lg font-medium text-primary">
                파일을 여기에 놓으세요
              </p>
            ) : (
              <>
                <p className="text-lg font-medium">{label}</p>
                <p className="text-sm text-muted-foreground">{fileTypes}</p>
              </>
            )}
          </div>
        </div>

        {uploadedFile && (
          <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
            <File className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm flex-1 truncate">{uploadedFile.name}</span>
            <Badge variant="secondary" className="text-xs">
              {(uploadedFile.size / 1024).toFixed(0)} KB
            </Badge>
            {!isProcessing && (
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6"
                onClick={(e) => {
                  e.stopPropagation()
                  setUploadedFile(null)
                }}
              >
                <X className="h-3 w-3" />
              </Button>
            )}
          </div>
        )}

        {isProcessing && uploadProgress > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground flex items-center gap-2">
                <Loader2 className="h-3 w-3 animate-spin" />
                AI가 문제를 분석하고 있습니다...
              </span>
              <span className="font-medium">{uploadProgress}%</span>
            </div>
            <Progress value={uploadProgress} className="h-2" />
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <Tabs
        value={activeTab}
        onValueChange={(v) => setActiveTab(v as UploadMethod)}
      >
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="text" className="gap-1.5">
            <FileText className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">텍스트 입력</span>
            <span className="sm:hidden">텍스트</span>
          </TabsTrigger>
          <TabsTrigger value="pdf" className="gap-1.5">
            <Upload className="h-3.5 w-3.5" />
            <span>PDF</span>
          </TabsTrigger>
          <TabsTrigger value="excel" className="gap-1.5">
            <FileSpreadsheet className="h-3.5 w-3.5" />
            <span>Excel</span>
          </TabsTrigger>
          <TabsTrigger value="problem-bank" className="gap-1.5">
            <Database className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">문제뱅크</span>
            <span className="sm:hidden">뱅크</span>
          </TabsTrigger>
        </TabsList>

        {/* 텍스트 입력 */}
        <TabsContent value="text" className="space-y-4 mt-4">
          <Textarea
            placeholder={`문제 텍스트를 붙여넣으세요.\n\n예시:\n1. 다음 중 올바른 것은?\n① 보기1\n② 보기2\n③ 보기3\n④ 보기4\n⑤ 보기5\n\n2. 다음을 구하시오.\n...`}
            value={rawInput}
            onChange={(e) => setRawInput(e.target.value)}
            rows={12}
            className="resize-none font-mono text-sm"
            disabled={isProcessing}
          />
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground">
              {rawInput.length > 0
                ? `${rawInput.length}자 입력됨`
                : '문제 텍스트를 입력하면 AI가 자동으로 문제를 분류합니다'}
            </p>
            <Button
              onClick={handleTextExtract}
              disabled={!rawInput.trim() || isProcessing}
            >
              {isProcessing ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  분석 중...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 mr-2" />
                  AI로 문제 추출
                </>
              )}
            </Button>
          </div>

          {isProcessing && uploadProgress > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground flex items-center gap-2">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  AI가 문제를 분석하고 있습니다...
                </span>
                <span className="font-medium">{uploadProgress}%</span>
              </div>
              <Progress value={uploadProgress} className="h-2" />
            </div>
          )}
        </TabsContent>

        {/* PDF 업로드 */}
        <TabsContent value="pdf" className="mt-4">
          {renderDropzone(
            pdfDropzone,
            'PDF 파일을 드래그하거나 클릭하여 선택',
            <Upload
              className={`h-12 w-12 ${
                pdfDropzone.isDragActive
                  ? 'text-primary'
                  : 'text-muted-foreground'
              }`}
            />,
            '.pdf 파일 (최대 10MB)'
          )}
        </TabsContent>

        {/* Excel 업로드 */}
        <TabsContent value="excel" className="mt-4">
          {renderDropzone(
            excelDropzone,
            '엑셀 파일을 드래그하거나 클릭하여 선택',
            <FileSpreadsheet
              className={`h-12 w-12 ${
                excelDropzone.isDragActive
                  ? 'text-primary'
                  : 'text-muted-foreground'
              }`}
            />,
            '.xlsx, .xls 파일 (최대 5MB)'
          )}
        </TabsContent>

        {/* 문제뱅크 */}
        <TabsContent value="problem-bank" className="mt-4">
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <Database className="h-16 w-16 text-muted-foreground/30 mb-4" />
            <h3 className="text-lg font-semibold text-muted-foreground">
              준비 중
            </h3>
            <p className="text-sm text-muted-foreground/70 mt-1 max-w-sm">
              문제뱅크에서 직접 문제를 선택하는 기능을 준비하고 있습니다.
              다른 업로드 방법을 이용해주세요.
            </p>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}

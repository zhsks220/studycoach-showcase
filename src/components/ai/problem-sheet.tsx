'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import {
  Printer,
  Download,
  Edit,
  Save,
  X,
  Check,
  FileText,
  Trash2,
} from 'lucide-react'

interface Problem {
  id?: string
  question: string
  options?: Record<string, string>
  answer: string
  explanation: string
  topic?: string
  tags?: string[]
  problemType?: 'MULTIPLE_CHOICE' | 'SHORT_ANSWER' | 'ESSAY'
}

interface ProblemSheetProps {
  problems: Problem[]
  title?: string
  subject?: string
  grade?: string
  onProblemsChange?: (problems: Problem[]) => void
  showAnswers?: boolean
}

export function ProblemSheet({
  problems: initialProblems,
  title = '문제지',
  subject,
  grade,
  onProblemsChange,
  showAnswers = false,
}: ProblemSheetProps) {
  const [problems, setProblems] = useState<Problem[]>(initialProblems)
  const [editingIndex, setEditingIndex] = useState<number | null>(null)
  const [editForm, setEditForm] = useState<Problem | null>(null)
  const [viewAnswers, setViewAnswers] = useState(showAnswers)

  const handleEdit = (index: number) => {
    setEditingIndex(index)
    setEditForm({ ...problems[index] })
  }

  const handleSaveEdit = () => {
    if (editingIndex === null || !editForm) return

    const newProblems = [...problems]
    newProblems[editingIndex] = editForm
    setProblems(newProblems)
    onProblemsChange?.(newProblems)
    setEditingIndex(null)
    setEditForm(null)
  }

  const handleCancelEdit = () => {
    setEditingIndex(null)
    setEditForm(null)
  }

  const handleDelete = (index: number) => {
    if (!confirm('이 문제를 삭제하시겠습니까?')) return
    const newProblems = problems.filter((_, i) => i !== index)
    setProblems(newProblems)
    onProblemsChange?.(newProblems)
  }

  const handlePrint = () => {
    window.print()
  }

  const updateOption = (key: string, value: string) => {
    if (!editForm) return
    setEditForm({
      ...editForm,
      options: { ...editForm.options, [key]: value },
    })
  }

  return (
    <div className="space-y-4">
      {/* 컨트롤 바 (인쇄시 숨김) */}
      <div className="flex items-center justify-between print:hidden">
        <div className="flex items-center gap-2">
          <Badge variant="outline">{problems.length}문제</Badge>
          {subject && <Badge>{subject === 'MATH' ? '수학' : '영어'}</Badge>}
          {grade && <Badge variant="secondary">{grade}</Badge>}
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setViewAnswers(!viewAnswers)}
          >
            {viewAnswers ? '정답 숨기기' : '정답 보기'}
          </Button>
          <Button variant="outline" size="sm" onClick={handlePrint}>
            <Printer className="h-4 w-4 mr-1" />
            인쇄
          </Button>
        </div>
      </div>

      {/* 문제지 헤더 (인쇄용) */}
      <div className="hidden print:block text-center mb-8">
        <h1 className="text-2xl font-bold">{title}</h1>
        <div className="flex justify-center gap-4 mt-2 text-sm text-gray-600">
          {subject && <span>{subject === 'MATH' ? '수학' : '영어'}</span>}
          {grade && <span>{grade}</span>}
          <span>총 {problems.length}문제</span>
        </div>
        <div className="mt-4 border-b-2 border-gray-300" />
      </div>

      {/* 문제 목록 */}
      <div className="space-y-6 print:space-y-8">
        {problems.map((problem, index) => (
          <div
            key={index}
            className="relative border rounded-lg p-4 print:border-none print:p-0 print:break-inside-avoid"
          >
            {/* 수정/삭제 버튼 (인쇄시 숨김) */}
            <div className="absolute top-2 right-2 flex gap-1 print:hidden">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => handleEdit(index)}
              >
                <Edit className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-destructive"
                onClick={() => handleDelete(index)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>

            {/* 문제 번호와 내용 */}
            <div className="flex gap-3">
              <span className="font-bold text-lg min-w-[2rem]">{index + 1}.</span>
              <div className="flex-1 space-y-3">
                {/* 문제 텍스트 */}
                <p className="whitespace-pre-wrap leading-relaxed">
                  {problem.question}
                </p>

                {/* 객관식 보기 */}
                {problem.options && (
                  <div className="pl-4 space-y-1.5 mt-3">
                    {Object.entries(problem.options).map(([num, text]) => (
                      <div
                        key={num}
                        className={`flex gap-2 ${
                          viewAnswers && num === problem.answer
                            ? 'text-green-600 font-medium'
                            : ''
                        }`}
                      >
                        <span className="min-w-[1.5rem]">{num}.</span>
                        <span>{text}</span>
                        {viewAnswers && num === problem.answer && (
                          <Check className="h-4 w-4 print:hidden" />
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* 주관식 답란 */}
                {!problem.options && (
                  <div className="mt-3">
                    <div className="border-b border-dashed border-gray-400 w-48 h-6" />
                    {viewAnswers && (
                      <p className="text-green-600 text-sm mt-1 print:hidden">
                        정답: {problem.answer}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 정답지 (인쇄시 별도 페이지) */}
      {viewAnswers && (
        <div className="hidden print:block print:break-before-page pt-8">
          <h2 className="text-xl font-bold text-center mb-6">정답 및 해설</h2>
          <div className="space-y-4">
            {problems.map((problem, index) => (
              <div key={index} className="border-b pb-3">
                <div className="flex gap-2">
                  <span className="font-bold">{index + 1}.</span>
                  <span className="text-green-700 font-medium">
                    {problem.answer}
                  </span>
                </div>
                {problem.explanation && (
                  <p className="text-sm text-gray-600 mt-1 pl-5">
                    {problem.explanation}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 수정 다이얼로그 */}
      <Dialog open={editingIndex !== null} onOpenChange={() => handleCancelEdit()}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>문제 {editingIndex !== null ? editingIndex + 1 : ''} 수정</DialogTitle>
          </DialogHeader>

          {editForm && (
            <div className="space-y-4">
              {/* 문제 텍스트 */}
              <div className="space-y-2">
                <Label>문제</Label>
                <Textarea
                  value={editForm.question}
                  onChange={(e) =>
                    setEditForm({ ...editForm, question: e.target.value })
                  }
                  rows={4}
                />
              </div>

              {/* 객관식 보기 */}
              {editForm.options && (
                <div className="space-y-2">
                  <Label>보기</Label>
                  {Object.entries(editForm.options).map(([num, text]) => (
                    <div key={num} className="flex items-center gap-2">
                      <span className="w-8 text-center font-medium">{num}.</span>
                      <Input
                        value={text}
                        onChange={(e) => updateOption(num, e.target.value)}
                        className={
                          num === editForm.answer
                            ? 'border-green-500 bg-green-50'
                            : ''
                        }
                      />
                      <Button
                        variant={num === editForm.answer ? 'default' : 'outline'}
                        size="sm"
                        onClick={() =>
                          setEditForm({ ...editForm, answer: num })
                        }
                      >
                        정답
                      </Button>
                    </div>
                  ))}
                </div>
              )}

              {/* 주관식 정답 */}
              {!editForm.options && (
                <div className="space-y-2">
                  <Label>정답</Label>
                  <Input
                    value={editForm.answer}
                    onChange={(e) =>
                      setEditForm({ ...editForm, answer: e.target.value })
                    }
                  />
                </div>
              )}

              {/* 해설 */}
              <div className="space-y-2">
                <Label>해설</Label>
                <Textarea
                  value={editForm.explanation}
                  onChange={(e) =>
                    setEditForm({ ...editForm, explanation: e.target.value })
                  }
                  rows={3}
                />
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={handleCancelEdit}>
              취소
            </Button>
            <Button onClick={handleSaveEdit}>
              <Save className="h-4 w-4 mr-1" />
              저장
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 인쇄 스타일 */}
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .print\\:block,
          .print\\:block * {
            visibility: visible;
          }
          .space-y-6 {
            visibility: visible;
          }
          .space-y-6 * {
            visibility: visible;
          }
          @page {
            margin: 2cm;
          }
        }
      `}</style>
    </div>
  )
}

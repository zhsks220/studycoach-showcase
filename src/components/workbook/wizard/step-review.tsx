'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import {
  Edit,
  Trash2,
  Plus,
  GripVertical,
  Save,
  Check,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useWorkbookWizard } from '../hooks/use-workbook-wizard'
import type { WorkbookProblem } from '../types'

const TYPE_LABELS: Record<WorkbookProblem['problemType'], string> = {
  MULTIPLE_CHOICE: '객관식',
  SHORT_ANSWER: '단답형',
  ESSAY: '서술형',
}

const TYPE_COLORS: Record<WorkbookProblem['problemType'], string> = {
  MULTIPLE_CHOICE: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
  SHORT_ANSWER: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
  ESSAY: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
}

export function StepReview() {
  const { problems, updateProblem, deleteProblem, setProblems } =
    useWorkbookWizard()

  const [editingIndex, setEditingIndex] = useState<number | null>(null)
  const [editForm, setEditForm] = useState<WorkbookProblem | null>(null)

  const handleEdit = (index: number) => {
    setEditingIndex(index)
    setEditForm({ ...problems[index] })
  }

  const handleSaveEdit = () => {
    if (editingIndex === null || !editForm) return
    updateProblem(editingIndex, editForm)
    toast.success(`문제 ${editingIndex + 1}이(가) 수정되었습니다`)
    setEditingIndex(null)
    setEditForm(null)
  }

  const handleCancelEdit = () => {
    setEditingIndex(null)
    setEditForm(null)
  }

  const handleDelete = (index: number) => {
    deleteProblem(index)
    toast.success('문제가 삭제되었습니다')
  }

  const handleAddProblem = () => {
    const newProblem: WorkbookProblem = {
      question: '',
      options: null,
      answer: '',
      explanation: '',
      problemType: 'SHORT_ANSWER',
      order: problems.length + 1,
    }
    setProblems([...problems, newProblem])
    setEditingIndex(problems.length)
    setEditForm(newProblem)
  }

  const handleTypeChange = (type: WorkbookProblem['problemType']) => {
    if (!editForm) return

    if (type === 'MULTIPLE_CHOICE') {
      setEditForm({
        ...editForm,
        problemType: type,
        options: editForm.options || { '1': '', '2': '', '3': '', '4': '', '5': '' },
        answer: editForm.answer || '1',
      })
    } else {
      setEditForm({
        ...editForm,
        problemType: type,
        options: null,
        answer: type === 'ESSAY' ? '' : editForm.answer || '',
      })
    }
  }

  const updateOption = (key: string, value: string) => {
    if (!editForm || !editForm.options) return
    setEditForm({
      ...editForm,
      options: { ...editForm.options, [key]: value },
    })
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="text-lg font-semibold">추출된 문제</h3>
          <Badge variant="secondary">{problems.length}문제</Badge>
        </div>
      </div>

      {/* Problem List */}
      {problems.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <p>추출된 문제가 없습니다.</p>
          <p className="text-sm mt-1">이전 단계에서 문제를 업로드해주세요.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {problems.map((problem, index) => (
            <motion.div
              key={`problem-${index}-${problem.order}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="flex items-start gap-3 p-4 border rounded-lg hover:bg-muted/50 transition-colors group"
            >
              {/* Drag Handle Placeholder */}
              <div className="flex items-center gap-2 pt-0.5">
                <GripVertical className="h-4 w-4 text-muted-foreground/40 cursor-grab" />
                <span className="text-sm font-bold text-muted-foreground min-w-[1.5rem]">
                  {index + 1}.
                </span>
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <p className="text-sm leading-relaxed line-clamp-2">
                  {problem.question || '(내용 없음)'}
                </p>
                {problem.options && (
                  <p className="text-xs text-muted-foreground mt-1">
                    보기: {Object.values(problem.options).filter(Boolean).length}개
                  </p>
                )}
              </div>

              {/* Type Badge */}
              <Badge
                variant="outline"
                className={`shrink-0 text-xs ${TYPE_COLORS[problem.problemType]}`}
              >
                {TYPE_LABELS[problem.problemType]}
              </Badge>

              {/* Actions */}
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => handleEdit(index)}
                >
                  <Edit className="h-3.5 w-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-destructive hover:text-destructive"
                  onClick={() => handleDelete(index)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Add Problem Button */}
      <Button
        variant="outline"
        className="w-full border-dashed"
        onClick={handleAddProblem}
      >
        <Plus className="h-4 w-4 mr-2" />
        문제 추가
      </Button>

      {/* Edit Dialog */}
      <Dialog
        open={editingIndex !== null}
        onOpenChange={() => handleCancelEdit()}
      >
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              문제 {editingIndex !== null ? editingIndex + 1 : ''} 편집
            </DialogTitle>
          </DialogHeader>

          {editForm && (
            <div className="space-y-4">
              {/* Problem Type */}
              <div className="space-y-2">
                <Label>문제 유형</Label>
                <Select
                  value={editForm.problemType}
                  onValueChange={(v) =>
                    handleTypeChange(v as WorkbookProblem['problemType'])
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="MULTIPLE_CHOICE">객관식</SelectItem>
                    <SelectItem value="SHORT_ANSWER">단답형</SelectItem>
                    <SelectItem value="ESSAY">서술형</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Question */}
              <div className="space-y-2">
                <Label>문제</Label>
                <Textarea
                  value={editForm.question}
                  onChange={(e) =>
                    setEditForm({ ...editForm, question: e.target.value })
                  }
                  rows={4}
                  placeholder="문제 내용을 입력하세요"
                />
              </div>

              {/* Multiple Choice Options */}
              {editForm.problemType === 'MULTIPLE_CHOICE' && editForm.options && (
                <div className="space-y-2">
                  <Label>보기</Label>
                  {Object.entries(editForm.options).map(([num, text]) => (
                    <div key={num} className="flex items-center gap-2">
                      <span className="w-8 text-center font-medium text-sm">
                        {num}.
                      </span>
                      <Input
                        value={text}
                        onChange={(e) => updateOption(num, e.target.value)}
                        placeholder={`보기 ${num}`}
                        className={
                          num === editForm.answer
                            ? 'border-green-500 bg-green-50 dark:bg-green-950'
                            : ''
                        }
                      />
                      <Button
                        variant={num === editForm.answer ? 'default' : 'outline'}
                        size="sm"
                        className="shrink-0"
                        onClick={() =>
                          setEditForm({ ...editForm, answer: num })
                        }
                      >
                        {num === editForm.answer ? (
                          <Check className="h-3 w-3" />
                        ) : (
                          '정답'
                        )}
                      </Button>
                    </div>
                  ))}
                </div>
              )}

              {/* Short Answer */}
              {editForm.problemType === 'SHORT_ANSWER' && (
                <div className="space-y-2">
                  <Label>정답</Label>
                  <Input
                    value={editForm.answer || ''}
                    onChange={(e) =>
                      setEditForm({ ...editForm, answer: e.target.value })
                    }
                    placeholder="정답을 입력하세요"
                  />
                </div>
              )}

              {/* Explanation */}
              <div className="space-y-2">
                <Label>해설 (선택)</Label>
                <Textarea
                  value={editForm.explanation || ''}
                  onChange={(e) =>
                    setEditForm({ ...editForm, explanation: e.target.value })
                  }
                  rows={3}
                  placeholder="해설을 입력하세요"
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
    </div>
  )
}

'use client'

import { WorkbookWizard } from '@/components/workbook/wizard/workbook-wizard'

export default function WorkbookPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">템플릿 이용하기</h1>
        <p className="text-muted-foreground">
          문제를 업로드하고 원하는 디자인의 문제집을 만들어보세요
        </p>
      </div>
      <WorkbookWizard />
    </div>
  )
}

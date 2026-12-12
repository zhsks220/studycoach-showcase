'use client'

import { Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { XCircle, Loader2 } from 'lucide-react'

function PaymentFailContent() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const code = searchParams.get('code')
  const message = searchParams.get('message')

  return (
    <div className="container max-w-md py-16">
      <Card>
        <CardHeader className="text-center">
          <XCircle className="h-16 w-16 mx-auto text-red-500" />
          <CardTitle className="mt-4">결제 실패</CardTitle>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <p className="text-muted-foreground">
            {message || '결제 처리 중 오류가 발생했습니다'}
          </p>
          {code && (
            <p className="text-xs text-muted-foreground">
              오류 코드: {code}
            </p>
          )}

          <div className="space-y-2">
            <Button onClick={() => router.push('/pricing')} className="w-full">
              다시 시도
            </Button>
            <Button
              variant="outline"
              onClick={() => router.push('/dashboard')}
              className="w-full"
            >
              대시보드로 이동
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function LoadingFallback() {
  return (
    <div className="container max-w-md py-16 flex items-center justify-center">
      <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
    </div>
  )
}

export default function PaymentFailPage() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <PaymentFailContent />
    </Suspense>
  )
}

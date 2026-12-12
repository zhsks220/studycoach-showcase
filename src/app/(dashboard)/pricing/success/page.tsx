'use client'

import { useEffect, useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { CheckCircle, Loader2, XCircle } from 'lucide-react'
import { toast } from 'sonner'

function PaymentSuccessContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [status, setStatus] = useState<'processing' | 'success' | 'error'>('processing')
  const [message, setMessage] = useState('')

  useEffect(() => {
    const authKey = searchParams.get('authKey')
    const plan = searchParams.get('plan')
    const extra = searchParams.get('extra')

    if (authKey) {
      processPayment(authKey, plan, extra)
    } else {
      setStatus('error')
      setMessage('결제 정보가 없습니다')
    }
  }, [searchParams])

  const processPayment = async (authKey: string, plan: string | null, extra: string | null) => {
    try {
      // 1. 빌링키 발급
      const issueRes = await fetch('/api/billing/issue-key', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ authKey }),
      })

      if (!issueRes.ok) {
        const data = await issueRes.json()
        throw new Error(data.error || '카드 등록에 실패했습니다')
      }

      // 2. 구독 시작 (결제)
      if (plan) {
        const subscribeRes = await fetch('/api/billing/subscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            plan,
            extraStudents: extra ? parseInt(extra) : 0,
          }),
        })

        if (!subscribeRes.ok) {
          const data = await subscribeRes.json()
          throw new Error(data.error || '결제에 실패했습니다')
        }
      }

      setStatus('success')
      setMessage('결제가 완료되었습니다!')
      toast.success('구독이 시작되었습니다!')
    } catch (error: any) {
      console.error('Payment processing error:', error)
      setStatus('error')
      setMessage(error.message || '결제 처리 중 오류가 발생했습니다')
    }
  }

  return (
    <div className="container max-w-md py-16">
      <Card>
        <CardHeader className="text-center">
          {status === 'processing' && (
            <Loader2 className="h-16 w-16 mx-auto text-primary animate-spin" />
          )}
          {status === 'success' && (
            <CheckCircle className="h-16 w-16 mx-auto text-green-500" />
          )}
          {status === 'error' && (
            <XCircle className="h-16 w-16 mx-auto text-red-500" />
          )}
          <CardTitle className="mt-4">
            {status === 'processing' && '결제 처리 중...'}
            {status === 'success' && '결제 완료'}
            {status === 'error' && '결제 실패'}
          </CardTitle>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <p className="text-muted-foreground">{message}</p>

          {status !== 'processing' && (
            <Button onClick={() => router.push('/dashboard')} className="w-full">
              대시보드로 이동
            </Button>
          )}

          {status === 'error' && (
            <Button
              variant="outline"
              onClick={() => router.push('/pricing')}
              className="w-full"
            >
              다시 시도
            </Button>
          )}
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

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <PaymentSuccessContent />
    </Suspense>
  )
}

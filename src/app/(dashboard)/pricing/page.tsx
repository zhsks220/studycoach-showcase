'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Check, Loader2, CreditCard, Zap, Users, Brain, Infinity } from 'lucide-react'
import { toast } from 'sonner'

const TOSS_CLIENT_KEY = process.env.NEXT_PUBLIC_TOSS_CLIENT_KEY || 'test_ck_oEjb0gm23P5XNXj2jNR4VpGwBJn5'

const plans = [
  {
    id: 'BASIC',
    name: 'Basic',
    price: 19900,
    description: '소규모 학원에 적합',
    features: [
      '학생 20명까지',
      'AI 채점 월 200회',
      '문제 생성 월 50회',
      '성적 관리',
      '학생 관리',
    ],
    limits: {
      students: 20,
      aiGrading: 200,
      problemGen: 50,
    },
  },
  {
    id: 'PRO',
    name: 'Pro',
    price: 39900,
    description: '성장하는 학원을 위한 플랜',
    popular: true,
    features: [
      '학생 무제한',
      'AI 채점 무제한',
      '문제 생성 무제한',
      '성적 관리',
      '학생 관리',
      '우선 지원',
    ],
    limits: {
      students: -1,
      aiGrading: -1,
      problemGen: -1,
    },
  },
]

export default function PricingPage() {
  const { data: session } = useSession()
  const [subscription, setSubscription] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(false)

  useEffect(() => {
    fetchSubscription()
  }, [])

  const fetchSubscription = async () => {
    try {
      const res = await fetch('/api/billing/subscribe')
      if (res.ok) {
        const data = await res.json()
        setSubscription(data)
      }
    } catch (error) {
      console.error('Failed to fetch subscription:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSelectPlan = async (planId: string) => {
    if (!session?.user) {
      toast.error('로그인이 필요합니다')
      return
    }

    if (session.user.role !== 'ADMIN') {
      toast.error('원장만 결제할 수 있습니다')
      return
    }

    // 이미 카드가 등록되어 있으면 바로 결제
    if (subscription?.subscription?.hasCard) {
      await processSubscription(planId)
    } else {
      // 카드 등록 필요
      await registerCard(planId)
    }
  }

  const registerCard = async (planId: string) => {
    setProcessing(true)

    try {
      // 토스페이먼츠 SDK 로드
      const { loadTossPayments } = await import('@tosspayments/tosspayments-sdk')
      const tossPayments = await loadTossPayments(TOSS_CLIENT_KEY)

      const customerKey = `customer_${session?.user?.academyId}`

      // 빌링 인증 요청 (payment 객체 사용)
      const payment = tossPayments.payment({ customerKey })

      await payment.requestBillingAuth({
        method: 'CARD',
        successUrl: `${window.location.origin}/pricing/success?plan=${planId}`,
        failUrl: `${window.location.origin}/pricing/fail`,
        customerEmail: session?.user?.email || '',
        customerName: session?.user?.name || '',
      })
    } catch (error: any) {
      console.error('Card registration error:', error)
      if (error.code !== 'USER_CANCEL') {
        toast.error(error.message || '카드 등록에 실패했습니다')
      }
    } finally {
      setProcessing(false)
    }
  }

  const processSubscription = async (planId: string) => {
    setProcessing(true)

    try {
      const res = await fetch('/api/billing/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan: planId }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error)
      }

      toast.success('구독이 시작되었습니다!')
      fetchSubscription()
    } catch (error: any) {
      toast.error(error.message || '결제에 실패했습니다')
    } finally {
      setProcessing(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  const currentPlan = subscription?.subscription?.plan

  return (
    <div className="container max-w-5xl py-8 space-y-8">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold">요금제 선택</h1>
        <p className="text-muted-foreground">
          학원 규모에 맞는 플랜을 선택하세요
        </p>
      </div>

      {/* 현재 사용량 */}
      {subscription?.usage && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">현재 사용량</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center p-4 bg-muted/50 rounded-lg">
                <Users className="h-5 w-5 mx-auto mb-2 text-blue-500" />
                <div className="text-2xl font-bold flex items-center justify-center gap-1">
                  {subscription.usage.students.current}
                  {subscription.usage.students.max === -1 ? (
                    <Infinity className="h-5 w-5" />
                  ) : (
                    <>/{subscription.usage.students.max}</>
                  )}
                </div>
                <div className="text-sm text-muted-foreground">학생 수</div>
              </div>
              <div className="text-center p-4 bg-muted/50 rounded-lg">
                <Brain className="h-5 w-5 mx-auto mb-2 text-purple-500" />
                <div className="text-2xl font-bold">
                  {subscription.usage.aiGrading.current}/
                  {subscription.usage.aiGrading.max === -1 ? '무제한' : subscription.usage.aiGrading.max}
                </div>
                <div className="text-sm text-muted-foreground">AI 채점</div>
              </div>
              <div className="text-center p-4 bg-muted/50 rounded-lg">
                <Zap className="h-5 w-5 mx-auto mb-2 text-yellow-500" />
                <div className="text-2xl font-bold">
                  {subscription.usage.problemGen.current}/
                  {subscription.usage.problemGen.max === -1 ? '무제한' : subscription.usage.problemGen.max}
                </div>
                <div className="text-sm text-muted-foreground">문제 생성</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* 플랜 선택 */}
      <div className="grid md:grid-cols-2 gap-6">
        {plans.map((plan) => (
          <Card
            key={plan.id}
            className={`relative ${plan.popular ? 'border-primary shadow-lg' : ''} ${currentPlan === plan.id ? 'ring-2 ring-primary' : ''}`}
          >
            {plan.popular && (
              <Badge className="absolute -top-3 left-1/2 -translate-x-1/2">
                인기
              </Badge>
            )}
            {currentPlan === plan.id && (
              <Badge variant="secondary" className="absolute -top-3 right-4">
                현재 플랜
              </Badge>
            )}
            <CardHeader>
              <CardTitle className="text-xl">{plan.name}</CardTitle>
              <CardDescription>{plan.description}</CardDescription>
              <div className="pt-4">
                <span className="text-4xl font-bold">
                  {plan.price.toLocaleString()}
                </span>
                <span className="text-muted-foreground">원/월</span>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-2">
                {plan.features.map((feature, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-green-500" />
                    <span className="text-sm">{feature}</span>
                  </li>
                ))}
              </ul>

              <Button
                className="w-full"
                variant={plan.popular ? 'default' : 'outline'}
                disabled={processing || currentPlan === plan.id}
                onClick={() => handleSelectPlan(plan.id)}
              >
                {processing ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    처리 중...
                  </>
                ) : currentPlan === plan.id ? (
                  '현재 이용 중'
                ) : (
                  <>
                    <CreditCard className="mr-2 h-4 w-4" />
                    {plan.name} 시작하기
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 추가 안내 */}
      <Card>
        <CardContent className="pt-6">
          <div className="text-center text-sm text-muted-foreground space-y-1">
            <p>모든 플랜은 월 단위 결제이며, 언제든지 취소할 수 있습니다.</p>
            <p>결제 관련 문의: support@studycoach.com</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

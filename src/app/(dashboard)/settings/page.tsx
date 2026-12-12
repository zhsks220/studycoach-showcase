'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { toast } from 'sonner'
import { User, Crown, Loader2, CreditCard, XCircle, RefreshCw, Calendar } from 'lucide-react'
import Link from 'next/link'

export default function SettingsPage() {
  const { data: session, update } = useSession()
  const [isLoading, setIsLoading] = useState(false)
  const [subscription, setSubscription] = useState<any>(null)
  const [loadingSubscription, setLoadingSubscription] = useState(true)
  const [cancelingSubscription, setCancelingSubscription] = useState(false)
  const [formData, setFormData] = useState({
    name: session?.user?.name || '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })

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
      setLoadingSubscription(false)
    }
  }

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const res = await fetch('/api/user/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: formData.name }),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || '프로필 업데이트 실패')
      }

      await update()
      toast.success('프로필이 업데이트되었습니다')
    } catch (error: any) {
      toast.error(error.message)
    } finally {
      setIsLoading(false)
    }
  }

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault()

    if (formData.newPassword !== formData.confirmPassword) {
      toast.error('새 비밀번호가 일치하지 않습니다')
      return
    }

    if (formData.newPassword.length < 4) {
      toast.error('비밀번호는 4자 이상이어야 합니다')
      return
    }

    setIsLoading(true)

    try {
      const res = await fetch('/api/user/password', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword: formData.currentPassword,
          newPassword: formData.newPassword,
        }),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || '비밀번호 변경 실패')
      }

      toast.success('비밀번호가 변경되었습니다')
      setFormData(prev => ({
        ...prev,
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      }))
    } catch (error: any) {
      toast.error(error.message)
    } finally {
      setIsLoading(false)
    }
  }

  const handleCancelSubscription = async (immediate: boolean) => {
    setCancelingSubscription(true)

    try {
      const res = await fetch('/api/billing/cancel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ immediate }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error)
      }

      toast.success(data.message)
      fetchSubscription()
    } catch (error: any) {
      toast.error(error.message || '구독 해지에 실패했습니다')
    } finally {
      setCancelingSubscription(false)
    }
  }

  const handleCancelReservation = async () => {
    setCancelingSubscription(true)

    try {
      const res = await fetch('/api/billing/cancel', {
        method: 'DELETE',
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error)
      }

      toast.success(data.message)
      fetchSubscription()
    } catch (error: any) {
      toast.error(error.message || '해지 예약 취소에 실패했습니다')
    } finally {
      setCancelingSubscription(false)
    }
  }

  const getPlanBadge = (plan?: string) => {
    switch (plan) {
      case 'PRO':
        return <Badge className="bg-gradient-to-r from-purple-500 to-pink-500">Pro</Badge>
      case 'BASIC':
        return <Badge variant="secondary">Basic</Badge>
      default:
        return <Badge variant="outline">무료</Badge>
    }
  }

  const getStatusBadge = (status?: string) => {
    switch (status) {
      case 'ACTIVE':
        return <Badge className="bg-green-500">활성</Badge>
      case 'TRIALING':
        return <Badge className="bg-blue-500">체험 중</Badge>
      case 'CANCELED':
        return <Badge variant="destructive">해지됨</Badge>
      case 'PAST_DUE':
        return <Badge variant="destructive">결제 연체</Badge>
      default:
        return <Badge variant="outline">미구독</Badge>
    }
  }

  const isSubscribed = subscription?.subscription?.status === 'ACTIVE' ||
    subscription?.subscription?.status === 'TRIALING'

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">설정</h1>
        <p className="text-muted-foreground">계정 및 프로필 설정을 관리합니다</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* 프로필 정보 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              프로필 정보
            </CardTitle>
            <CardDescription>기본 프로필 정보를 수정합니다</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">이름</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="이름을 입력하세요"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">이메일</Label>
                <Input
                  id="email"
                  value={session?.user?.email || ''}
                  disabled
                  className="bg-muted"
                />
                <p className="text-xs text-muted-foreground">이메일은 변경할 수 없습니다</p>
              </div>

              <div className="space-y-2">
                <Label>역할</Label>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">
                    {session?.user?.role === 'ADMIN' && '관리자'}
                    {session?.user?.role === 'TEACHER' && '강사'}
                    {session?.user?.role === 'PARENT' && '학부모'}
                  </Badge>
                </div>
              </div>

              <Button type="submit" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                저장
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* 구독 정보 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Crown className="h-5 w-5" />
              구독 정보
            </CardTitle>
            <CardDescription>현재 요금제 및 구독 상태를 확인합니다</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {loadingSubscription ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">현재 요금제</span>
                  {getPlanBadge(subscription?.subscription?.plan)}
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">구독 상태</span>
                  {getStatusBadge(subscription?.subscription?.status)}
                </div>

                {subscription?.subscription?.createdAt && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">최초 구독일</span>
                    <span className="text-sm flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {new Date(subscription.subscription.createdAt).toLocaleDateString('ko-KR')}
                    </span>
                  </div>
                )}

                {subscription?.subscription?.currentPeriodStart && subscription?.subscription?.currentPeriodEnd && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">현재 이용 기간</span>
                    <span className="text-sm">
                      {new Date(subscription.subscription.currentPeriodStart).toLocaleDateString('ko-KR')} ~ {(() => {
                        const endDate = new Date(subscription.subscription.currentPeriodEnd)
                        endDate.setDate(endDate.getDate() - 1)
                        return endDate.toLocaleDateString('ko-KR')
                      })()}
                    </span>
                  </div>
                )}

                {subscription?.subscription?.totalPrice > 0 && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">월 결제 금액</span>
                    <span className="font-medium">
                      {subscription.subscription.totalPrice.toLocaleString()}원
                    </span>
                  </div>
                )}

                {subscription?.subscription?.nextBillingDate && !subscription?.subscription?.cancelAtPeriodEnd && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">다음 결제일</span>
                    <span className="text-sm flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {new Date(subscription.subscription.nextBillingDate).toLocaleDateString('ko-KR')}
                    </span>
                  </div>
                )}

                {subscription?.subscription?.cancelAtPeriodEnd && subscription?.subscription?.currentPeriodEnd && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">이용 종료일</span>
                    <span className="text-sm text-destructive font-medium">
                      {(() => {
                        const endDate = new Date(subscription.subscription.currentPeriodEnd)
                        endDate.setDate(endDate.getDate() - 1)
                        return endDate.toLocaleDateString('ko-KR')
                      })()}
                    </span>
                  </div>
                )}

                {subscription?.subscription?.trialEndsAt && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">체험 기간 종료</span>
                    <span className="text-sm">
                      {new Date(subscription.subscription.trialEndsAt).toLocaleDateString('ko-KR')}
                    </span>
                  </div>
                )}

                {subscription?.subscription?.hasCard && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">결제 수단</span>
                    <span className="text-sm flex items-center gap-1">
                      <CreditCard className="h-3 w-3" />
                      카드 등록됨
                    </span>
                  </div>
                )}

                <Separator />

                <div className="space-y-2">
                  <Button asChild className="w-full">
                    <Link href="/pricing">
                      <Crown className="mr-2 h-4 w-4" />
                      요금제 관리
                    </Link>
                  </Button>

                  {/* 구독 해지 버튼 - 구독 중일 때만 표시 */}
                  {isSubscribed && session?.user?.role === 'ADMIN' && (
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="outline" className="w-full text-destructive hover:text-destructive">
                          <XCircle className="mr-2 h-4 w-4" />
                          구독 해지
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>구독을 해지하시겠습니까?</AlertDialogTitle>
                          <AlertDialogDescription asChild>
                            <div className="text-sm text-muted-foreground">
                              해지하시면 {subscription?.subscription?.currentPeriodEnd
                                ? (() => {
                                    const endDate = new Date(subscription.subscription.currentPeriodEnd)
                                    endDate.setDate(endDate.getDate() - 1)
                                    return endDate.toLocaleDateString('ko-KR')
                                  })()
                                : '결제 기간 종료일'}까지 서비스를 이용하실 수 있습니다.
                            </div>
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>취소</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleCancelSubscription(false)}
                            disabled={cancelingSubscription}
                            className="bg-destructive hover:bg-destructive/90"
                          >
                            {cancelingSubscription ? (
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            ) : null}
                            해지
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  )}

                  {/* 해지 예약 취소 버튼 */}
                  {subscription?.subscription?.cancelAtPeriodEnd && (
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={handleCancelReservation}
                      disabled={cancelingSubscription}
                    >
                      {cancelingSubscription ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <RefreshCw className="mr-2 h-4 w-4" />
                      )}
                      해지 예약 취소 (구독 유지)
                    </Button>
                  )}
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* 비밀번호 변경 */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>비밀번호 변경</CardTitle>
            <CardDescription>계정 보안을 위해 비밀번호를 주기적으로 변경하세요</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleChangePassword} className="space-y-4 max-w-md">
              <div className="space-y-2">
                <Label htmlFor="currentPassword">현재 비밀번호</Label>
                <Input
                  id="currentPassword"
                  type="password"
                  value={formData.currentPassword}
                  onChange={(e) => setFormData({ ...formData, currentPassword: e.target.value })}
                  placeholder="현재 비밀번호"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="newPassword">새 비밀번호</Label>
                <Input
                  id="newPassword"
                  type="password"
                  value={formData.newPassword}
                  onChange={(e) => setFormData({ ...formData, newPassword: e.target.value })}
                  placeholder="새 비밀번호 (4자 이상)"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">새 비밀번호 확인</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  placeholder="새 비밀번호 확인"
                />
              </div>

              <Button type="submit" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                비밀번호 변경
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

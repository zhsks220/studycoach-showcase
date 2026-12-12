import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import {
  executeBilling,
  PLANS,
  PlanType,
  calculateTotalPrice,
  generateOrderId,
  TossError,
} from '@/lib/toss'

// POST - 구독 시작/변경 (첫 결제 실행)
export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: '인증이 필요합니다' }, { status: 401 })
    }

    if (session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: '원장만 결제할 수 있습니다' }, { status: 403 })
    }

    const { plan } = await request.json() as { plan: PlanType }

    if (!plan || !PLANS[plan]) {
      return NextResponse.json({ error: '유효하지 않은 플랜입니다' }, { status: 400 })
    }

    const academyId = session.user.academyId

    // 구독 정보 확인
    const subscription = await prisma.subscription.findUnique({
      where: { academyId },
    })

    if (!subscription?.billingKey || !subscription?.customerKey) {
      return NextResponse.json(
        { error: '먼저 카드를 등록해주세요' },
        { status: 400 }
      )
    }

    // 금액 계산
    const planInfo = PLANS[plan]
    const totalPrice = calculateTotalPrice(plan)
    const orderId = generateOrderId()
    const orderName = `StudyCoach ${planInfo.name} 플랜`

    // 결제 실행
    const paymentResult = await executeBilling(
      subscription.billingKey,
      subscription.customerKey,
      totalPrice,
      orderId,
      orderName
    )

    // 결제 기간 계산 (1개월)
    const now = new Date()
    const nextMonth = new Date(now)
    nextMonth.setMonth(nextMonth.getMonth() + 1)

    // 7일 체험 기간 계산
    const trialEndsAt = new Date(now)
    trialEndsAt.setDate(trialEndsAt.getDate() + 7)

    // 트랜잭션으로 업데이트
    await prisma.$transaction([
      // 구독 정보 업데이트
      prisma.subscription.update({
        where: { academyId },
        data: {
          plan,
          status: 'TRIALING', // 7일 체험 중
          basePrice: planInfo.basePrice,
          extraPrice: 0,
          totalPrice,
          currentPeriodStart: now,
          currentPeriodEnd: nextMonth,
          nextBillingDate: nextMonth,
          trialEndsAt, // 7일 체험 종료일
        },
      }),
      // 학원 정보 업데이트
      prisma.academy.update({
        where: { id: academyId },
        data: {
          plan,
          maxStudents: planInfo.maxStudents, // -1이면 무제한
          extraStudents: 0,
          aiGradingCount: 0,
          problemGenCount: 0,
          usageResetDate: now,
        },
      }),
      // 결제 내역 저장
      prisma.payment.create({
        data: {
          academyId,
          paymentKey: paymentResult.paymentKey,
          orderId,
          amount: totalPrice,
          status: 'DONE',
          method: paymentResult.method,
          cardCompany: paymentResult.card?.company,
          cardNumber: paymentResult.card?.number,
          description: orderName,
          receiptUrl: paymentResult.receipt?.url,
          paidAt: new Date(paymentResult.approvedAt),
        },
      }),
    ])

    return NextResponse.json({
      success: true,
      message: '7일 무료 체험이 시작되었습니다! 7일 내 취소 시 전액 환불됩니다.',
      subscription: {
        plan,
        totalPrice,
        nextBillingDate: nextMonth,
        trialEndsAt,
      },
    })
  } catch (error) {
    console.error('Subscribe error:', error)

    if (error instanceof TossError) {
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: '결제에 실패했습니다' },
      { status: 500 }
    )
  }
}

// GET - 현재 구독 정보 조회
export async function GET() {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: '인증이 필요합니다' }, { status: 401 })
    }

    const academyId = session.user.academyId

    const [subscription, academy] = await Promise.all([
      prisma.subscription.findUnique({
        where: { academyId },
      }),
      prisma.academy.findUnique({
        where: { id: academyId },
        select: {
          plan: true,
          maxStudents: true,
          aiGradingCount: true,
          problemGenCount: true,
          usageResetDate: true,
          _count: {
            select: { students: true },
          },
        },
      }),
    ])

    if (!academy) {
      return NextResponse.json({ error: '학원을 찾을 수 없습니다' }, { status: 404 })
    }

    const planInfo = PLANS[academy.plan as PlanType] || PLANS.BASIC

    return NextResponse.json({
      subscription: subscription ? {
        plan: subscription.plan,
        status: subscription.status,
        totalPrice: subscription.totalPrice,
        createdAt: subscription.createdAt, // 최초 구독일
        currentPeriodStart: subscription.currentPeriodStart,
        currentPeriodEnd: subscription.currentPeriodEnd,
        nextBillingDate: subscription.nextBillingDate,
        trialEndsAt: subscription.trialEndsAt,
        hasCard: !!subscription.billingKey,
        cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
      } : null,
      usage: {
        students: {
          current: academy._count.students,
          max: academy.maxStudents, // -1이면 무제한
        },
        aiGrading: {
          current: academy.aiGradingCount,
          max: planInfo.aiGradingLimit,
        },
        problemGen: {
          current: academy.problemGenCount,
          max: planInfo.problemGenLimit,
        },
        resetDate: academy.usageResetDate,
      },
      plan: {
        ...planInfo,
      },
    })
  } catch (error) {
    console.error('Get subscription error:', error)
    return NextResponse.json(
      { error: '구독 정보를 불러오는데 실패했습니다' },
      { status: 500 }
    )
  }
}

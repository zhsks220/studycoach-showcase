import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { deleteBillingKey, cancelPayment, TossError } from '@/lib/toss'

// POST - 구독 해지
export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: '인증이 필요합니다' }, { status: 401 })
    }

    if (session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: '원장만 구독을 해지할 수 있습니다' }, { status: 403 })
    }

    const { immediate = false, reason } = await request.json() as {
      immediate?: boolean // true: 즉시 해지 (환불), false: 기간 종료 후 해지
      reason?: string
    }

    const academyId = session.user.academyId

    const subscription = await prisma.subscription.findUnique({
      where: { academyId },
    })

    if (!subscription) {
      return NextResponse.json({ error: '구독 정보를 찾을 수 없습니다' }, { status: 404 })
    }

    if (!['ACTIVE', 'TRIALING'].includes(subscription.status)) {
      return NextResponse.json({ error: '이미 해지되었거나 활성화되지 않은 구독입니다' }, { status: 400 })
    }

    if (immediate) {
      // 즉시 해지 - 빌링키 삭제 및 환불 처리

      // 체험 기간 중이면 전액 환불
      const isTrialing = subscription.status === 'TRIALING' &&
        subscription.trialEndsAt &&
        new Date() < new Date(subscription.trialEndsAt)

      if (isTrialing) {
        // 가장 최근 결제 내역 조회
        const lastPayment = await prisma.payment.findFirst({
          where: {
            academyId,
            status: 'DONE',
          },
          orderBy: { paidAt: 'desc' },
        })

        if (lastPayment && lastPayment.paymentKey) {
          try {
            // 전액 환불
            await cancelPayment(
              lastPayment.paymentKey,
              '7일 체험 기간 내 취소 - 전액 환불'
            )

            // 결제 내역 업데이트
            await prisma.payment.update({
              where: { id: lastPayment.id },
              data: {
                status: 'CANCELED',
                canceledAt: new Date(),
              },
            })
          } catch (error) {
            console.error('Refund error:', error)
            // 환불 실패해도 해지는 진행
          }
        }
      }

      // 빌링키 삭제
      if (subscription.billingKey && subscription.customerKey) {
        try {
          await deleteBillingKey(subscription.billingKey, subscription.customerKey)
        } catch (error) {
          console.error('Delete billing key error:', error)
          // 빌링키 삭제 실패해도 해지는 진행
        }
      }

      // 구독 상태 업데이트
      await prisma.$transaction([
        prisma.subscription.update({
          where: { academyId },
          data: {
            status: 'CANCELED',
            canceledAt: new Date(),
            cancelReason: reason || '즉시 해지 요청',
            billingKey: null,
            customerKey: null,
            nextBillingDate: null,
          },
        }),
        prisma.academy.update({
          where: { id: academyId },
          data: {
            plan: 'FREE',
            maxStudents: 5, // 무료 플랜 기본 인원
            extraStudents: 0,
          },
        }),
      ])

      return NextResponse.json({
        success: true,
        message: isTrialing
          ? '구독이 해지되었습니다. 전액 환불됩니다.'
          : '구독이 즉시 해지되었습니다.',
        refunded: isTrialing,
      })
    } else {
      // 기간 종료 후 해지 예약
      await prisma.subscription.update({
        where: { academyId },
        data: {
          cancelAtPeriodEnd: true,
          cancelReason: reason || '기간 종료 후 해지 예약',
        },
      })

      return NextResponse.json({
        success: true,
        message: `구독 해지가 예약되었습니다. ${subscription.currentPeriodEnd?.toLocaleDateString('ko-KR')}까지 이용 가능합니다.`,
        cancelAt: subscription.currentPeriodEnd,
      })
    }
  } catch (error) {
    console.error('Cancel subscription error:', error)

    if (error instanceof TossError) {
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: '구독 해지에 실패했습니다' },
      { status: 500 }
    )
  }
}

// DELETE - 해지 예약 취소 (다시 구독 유지)
export async function DELETE() {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: '인증이 필요합니다' }, { status: 401 })
    }

    if (session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: '원장만 해지 예약을 취소할 수 있습니다' }, { status: 403 })
    }

    const academyId = session.user.academyId

    const subscription = await prisma.subscription.findUnique({
      where: { academyId },
    })

    if (!subscription?.cancelAtPeriodEnd) {
      return NextResponse.json({ error: '해지 예약된 구독이 없습니다' }, { status: 400 })
    }

    await prisma.subscription.update({
      where: { academyId },
      data: {
        cancelAtPeriodEnd: false,
        cancelReason: null,
      },
    })

    return NextResponse.json({
      success: true,
      message: '해지 예약이 취소되었습니다. 구독이 계속 유지됩니다.',
    })
  } catch (error) {
    console.error('Cancel reservation error:', error)
    return NextResponse.json(
      { error: '해지 예약 취소에 실패했습니다' },
      { status: 500 }
    )
  }
}

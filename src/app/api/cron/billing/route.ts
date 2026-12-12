import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { executeBilling, generateOrderId, PLANS, PlanType } from '@/lib/toss'

// Vercel Cron에서 호출 - 매일 자동 결제 처리
export async function GET(request: NextRequest) {
  try {
    // Vercel Cron 인증 확인
    const authHeader = request.headers.get('authorization')
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    // 오늘이 결제일인 구독들 조회 (해지 예약된 것 제외)
    const subscriptions = await prisma.subscription.findMany({
      where: {
        status: { in: ['ACTIVE', 'TRIALING'] },
        cancelAtPeriodEnd: false,
        nextBillingDate: {
          gte: today,
          lt: tomorrow,
        },
        billingKey: { not: null },
      },
      include: {
        academy: true,
      },
    })

    console.log(`[Cron Billing] Found ${subscriptions.length} subscriptions to process`)

    const results = {
      success: 0,
      failed: 0,
      canceled: 0,
      errors: [] as string[],
    }

    for (const subscription of subscriptions) {
      try {
        if (!subscription.billingKey || !subscription.customerKey) {
          results.errors.push(`Academy ${subscription.academyId}: No billing key`)
          results.failed++
          continue
        }

        const planInfo = PLANS[subscription.plan as PlanType]
        if (!planInfo) {
          results.errors.push(`Academy ${subscription.academyId}: Invalid plan`)
          results.failed++
          continue
        }

        const orderId = generateOrderId()
        const orderName = `StudyCoach ${planInfo.name} 플랜 월 정기결제`

        // 결제 실행 (기본 가격으로)
        const paymentResult = await executeBilling(
          subscription.billingKey,
          subscription.customerKey,
          planInfo.basePrice,
          orderId,
          orderName
        )

        // 다음 결제일 계산
        const nextBillingDate = new Date(subscription.nextBillingDate!)
        nextBillingDate.setMonth(nextBillingDate.getMonth() + 1)

        const periodStart = new Date()
        const periodEnd = new Date(nextBillingDate)

        // 트랜잭션으로 업데이트
        await prisma.$transaction([
          // 구독 정보 업데이트
          prisma.subscription.update({
            where: { id: subscription.id },
            data: {
              status: 'ACTIVE', // 체험 종료 후 ACTIVE로 변경
              totalPrice: planInfo.basePrice,
              currentPeriodStart: periodStart,
              currentPeriodEnd: periodEnd,
              nextBillingDate,
              trialEndsAt: null, // 체험 종료
            },
          }),
          // 사용량 초기화
          prisma.academy.update({
            where: { id: subscription.academyId },
            data: {
              aiGradingCount: 0,
              problemGenCount: 0,
              usageResetDate: periodStart,
            },
          }),
          // 결제 내역 저장
          prisma.payment.create({
            data: {
              academyId: subscription.academyId,
              paymentKey: paymentResult.paymentKey,
              orderId,
              amount: planInfo.basePrice,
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

        console.log(`[Cron Billing] Success: Academy ${subscription.academyId}, Amount: ${planInfo.basePrice}`)
        results.success++
      } catch (error: any) {
        console.error(`[Cron Billing] Failed: Academy ${subscription.academyId}`, error)
        results.errors.push(`Academy ${subscription.academyId}: ${error.message}`)
        results.failed++

        // 결제 실패 시 구독 상태 업데이트
        await prisma.subscription.update({
          where: { id: subscription.id },
          data: {
            status: 'PAST_DUE', // 결제 연체
          },
        })
      }
    }

    // 해지 예약된 구독 처리
    const canceledSubscriptions = await prisma.subscription.findMany({
      where: {
        cancelAtPeriodEnd: true,
        currentPeriodEnd: {
          gte: today,
          lt: tomorrow,
        },
      },
    })

    for (const sub of canceledSubscriptions) {
      await prisma.$transaction([
        prisma.subscription.update({
          where: { id: sub.id },
          data: {
            status: 'CANCELED',
            canceledAt: new Date(),
            billingKey: null,
            customerKey: null,
            nextBillingDate: null,
          },
        }),
        prisma.academy.update({
          where: { id: sub.academyId },
          data: {
            plan: 'FREE',
            maxStudents: 5,
          },
        }),
      ])
      results.canceled++
    }

    return NextResponse.json({
      message: 'Billing cron completed',
      processed: subscriptions.length,
      ...results,
    })
  } catch (error) {
    console.error('[Cron Billing] Error:', error)
    return NextResponse.json(
      { error: 'Billing cron failed' },
      { status: 500 }
    )
  }
}

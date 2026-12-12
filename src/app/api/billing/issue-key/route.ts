import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { issueBillingKey, generateCustomerKey, TossError } from '@/lib/toss'

// POST - 빌링키 발급 (카드 등록 완료 후 호출)
export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: '인증이 필요합니다' }, { status: 401 })
    }

    if (session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: '원장만 결제할 수 있습니다' }, { status: 403 })
    }

    const { authKey } = await request.json()

    if (!authKey) {
      return NextResponse.json({ error: 'authKey가 필요합니다' }, { status: 400 })
    }

    const academyId = session.user.academyId
    const customerKey = generateCustomerKey(academyId)

    // 토스페이먼츠에서 빌링키 발급
    const billingResult = await issueBillingKey(authKey, customerKey)

    // 구독 정보 업데이트 또는 생성
    await prisma.subscription.upsert({
      where: { academyId },
      update: {
        billingKey: billingResult.billingKey,
        customerKey,
        updatedAt: new Date(),
      },
      create: {
        academyId,
        billingKey: billingResult.billingKey,
        customerKey,
        plan: 'BASIC',
        status: 'ACTIVE',
        basePrice: 19900,
        totalPrice: 19900,
        currentPeriodStart: new Date(),
      },
    })

    return NextResponse.json({
      success: true,
      message: '카드가 등록되었습니다',
      card: {
        company: billingResult.card?.company,
        number: billingResult.card?.number,
      },
    })
  } catch (error) {
    console.error('Billing key issue error:', error)

    if (error instanceof TossError) {
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: '빌링키 발급에 실패했습니다' },
      { status: 500 }
    )
  }
}

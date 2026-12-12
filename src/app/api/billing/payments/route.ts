import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

// GET - 결제 내역 조회
export async function GET() {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: '인증이 필요합니다' }, { status: 401 })
    }

    const academyId = session.user.academyId

    const payments = await prisma.payment.findMany({
      where: { academyId },
      orderBy: { createdAt: 'desc' },
      take: 12, // 최근 12개월
    })

    return NextResponse.json({ payments })
  } catch (error) {
    console.error('Get payments error:', error)
    return NextResponse.json(
      { error: '결제 내역을 불러오는데 실패했습니다' },
      { status: 500 }
    )
  }
}

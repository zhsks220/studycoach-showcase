// 토스페이먼츠 API 유틸리티

const TOSS_SECRET_KEY = process.env.TOSS_SECRET_KEY!
const TOSS_API_URL = 'https://api.tosspayments.com/v1'

// Base64 인코딩된 시크릿 키 (Basic Auth용)
function getAuthHeader() {
  const encoded = Buffer.from(`${TOSS_SECRET_KEY}:`).toString('base64')
  return `Basic ${encoded}`
}

// 토스페이먼츠 API 호출
async function tossRequest(
  endpoint: string,
  method: 'GET' | 'POST' = 'POST',
  body?: object
) {
  const response = await fetch(`${TOSS_API_URL}${endpoint}`, {
    method,
    headers: {
      Authorization: getAuthHeader(),
      'Content-Type': 'application/json',
    },
    ...(body && { body: JSON.stringify(body) }),
  })

  const data = await response.json()

  if (!response.ok) {
    throw new TossError(data.code, data.message)
  }

  return data
}

// 토스 에러 클래스
export class TossError extends Error {
  code: string

  constructor(code: string, message: string) {
    super(message)
    this.code = code
    this.name = 'TossError'
  }
}

// ==================== 빌링 API ====================

// 빌링키 발급 (카드 등록 후 서버에서 호출)
export async function issueBillingKey(
  authKey: string,
  customerKey: string
) {
  return tossRequest('/billing/authorizations/issue', 'POST', {
    authKey,
    customerKey,
  })
}

// 빌링키로 자동결제 실행
export async function executeBilling(
  billingKey: string,
  customerKey: string,
  amount: number,
  orderId: string,
  orderName: string
) {
  return tossRequest(`/billing/${billingKey}`, 'POST', {
    customerKey,
    amount,
    orderId,
    orderName,
  })
}

// 빌링키 삭제 (구독 취소 시)
export async function deleteBillingKey(
  billingKey: string,
  customerKey: string
) {
  return tossRequest(`/billing/authorizations/${billingKey}`, 'POST', {
    customerKey,
  })
}

// ==================== 결제 조회 ====================

// 결제 조회
export async function getPayment(paymentKey: string) {
  return tossRequest(`/payments/${paymentKey}`, 'GET')
}

// 결제 취소
export async function cancelPayment(
  paymentKey: string,
  cancelReason: string,
  cancelAmount?: number
) {
  return tossRequest(`/payments/${paymentKey}/cancel`, 'POST', {
    cancelReason,
    ...(cancelAmount && { cancelAmount }),
  })
}

// ==================== 요금 계산 ====================

export const PLANS = {
  BASIC: {
    name: 'Basic',
    basePrice: 19900,
    maxStudents: 20,
    aiGradingLimit: 200,
    problemGenLimit: 50,
  },
  PRO: {
    name: 'Pro',
    basePrice: 39900,
    maxStudents: -1, // 무제한
    aiGradingLimit: -1, // 무제한
    problemGenLimit: -1, // 무제한
  },
} as const

export type PlanType = keyof typeof PLANS

// 총 결제 금액 계산
export function calculateTotalPrice(plan: PlanType) {
  const planInfo = PLANS[plan]
  return planInfo.basePrice
}

// 주문 ID 생성
export function generateOrderId() {
  const timestamp = Date.now().toString(36)
  const random = Math.random().toString(36).substring(2, 8)
  return `SC_${timestamp}_${random}`
}

// 고객 키 생성 (학원 ID 기반)
export function generateCustomerKey(academyId: string) {
  return `customer_${academyId}`
}

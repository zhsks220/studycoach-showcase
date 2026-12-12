import { Font } from '@react-pdf/renderer'

let fontsRegistered = false

export function registerKoreanFonts() {
  if (fontsRegistered) return
  fontsRegistered = true

  // 브라우저 환경에서 origin 기준 절대 URL 생성
  const baseUrl = typeof window !== 'undefined' ? window.location.origin : ''

  Font.register({
    family: 'NotoSansKR',
    src: `${baseUrl}/fonts/NotoSansKR-Regular.ttf`,
  })

  // 하이픈 처리 비활성화 (한글에 불필요)
  Font.registerHyphenationCallback((word) => [word])
}

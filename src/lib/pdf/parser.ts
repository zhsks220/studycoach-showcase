// PDF 텍스트 추출 유틸리티 - pdfjs-dist 직접 사용
import { resolve } from 'path'
import { pathToFileURL } from 'url'

// Node.js 서버 환경에서 pdfjs-dist가 필요로 하는 DOM API polyfill
function ensureDOMPolyfills() {
  const g = globalThis as Record<string, unknown>

  if (!g.DOMMatrix) {
    g.DOMMatrix = class DOMMatrix {
      a = 1; b = 0; c = 0; d = 1; e = 0; f = 0
      m11 = 1; m12 = 0; m13 = 0; m14 = 0
      m21 = 0; m22 = 1; m23 = 0; m24 = 0
      m31 = 0; m32 = 0; m33 = 1; m34 = 0
      m41 = 0; m42 = 0; m43 = 0; m44 = 1
      is2D = true; isIdentity = true
      inverse() { return new DOMMatrix() }
      multiply() { return new DOMMatrix() }
      translate() { return new DOMMatrix() }
      scale() { return new DOMMatrix() }
      rotate() { return new DOMMatrix() }
      transformPoint() { return { x: 0, y: 0, z: 0, w: 1 } }
    } as unknown as typeof globalThis.DOMMatrix
  }

  if (!g.Path2D) {
    g.Path2D = class Path2D {
      moveTo() {}
      lineTo() {}
      bezierCurveTo() {}
      quadraticCurveTo() {}
      arc() {}
      arcTo() {}
      ellipse() {}
      rect() {}
      closePath() {}
    } as unknown as typeof globalThis.Path2D
  }

  if (!g.ImageData) {
    g.ImageData = class ImageData {
      width: number
      height: number
      data: Uint8ClampedArray
      constructor(w: number, h: number) {
        this.width = w
        this.height = h
        this.data = new Uint8ClampedArray(w * h * 4)
      }
    } as unknown as typeof globalThis.ImageData
  }
}

/**
 * PDF 파일 버퍼에서 텍스트를 추출합니다.
 * pdfjs-dist를 직접 사용하여 각 페이지의 텍스트를 추출합니다.
 */
export async function extractTextFromPDF(buffer: Buffer): Promise<string> {
  ensureDOMPolyfills()

  // pdfjs-dist legacy 빌드 dynamic import (번들러 우회)
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const pdfjsLib = require('pdfjs-dist/legacy/build/pdf.mjs')

  // worker 설정
  const workerPath = resolve(process.cwd(), 'node_modules/pdfjs-dist/legacy/build/pdf.worker.mjs')
  pdfjsLib.GlobalWorkerOptions.workerSrc = pathToFileURL(workerPath).href

  try {
    const data = new Uint8Array(buffer)
    const loadingTask = pdfjsLib.getDocument({ data })
    const pdf = await loadingTask.promise

    const textParts: string[] = []

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i)
      const content = await page.getTextContent()
      const pageText = content.items
        .map((item: { str?: string }) => item.str || '')
        .join(' ')
      if (pageText.trim()) {
        textParts.push(pageText)
      }
    }

    const fullText = textParts.join('\n\n')

    if (!fullText || fullText.trim().length === 0) {
      throw new Error(
        'PDF에서 텍스트를 추출할 수 없습니다. 이미지 기반 PDF일 수 있습니다.'
      )
    }

    return fullText
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`PDF 파싱 실패: ${error.message}`)
    }
    throw new Error('PDF 파싱 중 알 수 없는 오류가 발생했습니다.')
  }
}

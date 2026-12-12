import { StyleSheet } from '@react-pdf/renderer'
import type { TemplateConfig, ColorPalette, MarginSize, SpacingSize, SolutionSpace, NumberStyle } from '../types'
import { COLOR_PALETTES } from '../presets'

// ─── 값 변환 유틸리티 ───

export function getColors(config: TemplateConfig): ColorPalette {
  if (config.colorTheme === 'custom') return config.customColors
  return COLOR_PALETTES[config.colorTheme] || COLOR_PALETTES.classic
}

export function getMarginValue(size: MarginSize): number {
  switch (size) {
    case 'narrow': return 25
    case 'normal': return 40
    case 'wide': return 55
  }
}

export function getSpacingValue(size: SpacingSize): number {
  switch (size) {
    case 'compact': return 8
    case 'normal': return 14
    case 'spacious': return 22
  }
}

export function getSolutionSpaceHeight(size: SolutionSpace): number {
  switch (size) {
    case 'none': return 0
    case 'small': return 40
    case 'medium': return 70
    case 'large': return 110
  }
}

export function getPaperSize(size: string): string {
  switch (size) {
    case 'B5': return 'B5'
    case 'Letter': return 'LETTER'
    default: return 'A4'
  }
}

export function getCircledNumber(key: string): string {
  const map: Record<string, string> = {
    '1': '\u2460', '2': '\u2461', '3': '\u2462',
    '4': '\u2463', '5': '\u2464',
  }
  return map[key] || key
}

export function formatProblemNumber(num: number, style: NumberStyle): string {
  switch (style) {
    case 'circle': return `${num}`
    case 'square': return `[${num}]`
    case 'plain': return `${num}.`
  }
}

export function getTypeLabel(type: string): string {
  switch (type) {
    case 'MULTIPLE_CHOICE': return '객관식'
    case 'SHORT_ANSWER': return '단답형'
    case 'ESSAY': return '서술형'
    default: return type
  }
}

export function getDifficultyLabel(level: number, style: string): string {
  if (style === 'stars') {
    return '★'.repeat(level) + '☆'.repeat(5 - level)
  }
  if (style === 'level') {
    const labels = ['', '하', '중하', '중', '중상', '상']
    return labels[level] || ''
  }
  return ''
}

// ─── 동적 스타일 생성 ───

export function createDynamicStyles(config: TemplateConfig) {
  const colors = getColors(config)
  const margin = getMarginValue(config.layout.margins)
  const spacing = getSpacingValue(config.layout.problemSpacing)
  const fs = Math.round(config.typography.fontSize)
  const lh = Number(config.typography.lineHeight.toFixed(1))
  const isMinimal = config.colorTheme === 'minimal'

  return StyleSheet.create({
    page: {
      padding: margin,
      paddingBottom: margin + 10,
      fontFamily: 'NotoSansKR',
      fontSize: fs,
      lineHeight: lh,
      color: colors.primary,
      backgroundColor: colors.background,
    },

    // ─── 헤더 ───
    header: {
      marginBottom: 16,
    },
    headerRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: 4,
    },
    mainTitle: {
      fontSize: fs + 6,
      fontFamily: 'NotoSansKR',
      textAlign: 'center',
      marginBottom: 2,
    },
    subtitle: {
      fontSize: fs + 1,
      fontFamily: 'NotoSansKR',
      textAlign: 'center',
      color: colors.secondary,
      marginBottom: 4,
    },
    headerInfo: {
      fontSize: fs - 1,
      color: colors.secondary,
    },
    headerLine: {
      borderBottomWidth: isMinimal ? 0.5 : 2,
      borderBottomColor: isMinimal ? colors.border : colors.headerBg,
      marginBottom: 12,
      marginTop: 6,
    },

    // ─── 학생 정보란 ───
    studentInfoRow: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      marginBottom: 8,
    },
    studentInfoField: {
      flexDirection: 'row',
      alignItems: 'center',
      marginLeft: 12,
    },
    studentInfoLabel: {
      fontSize: fs - 1,
      color: colors.secondary,
      marginRight: 4,
    },
    studentInfoLine: {
      width: 80,
      borderBottomWidth: 0.5,
      borderBottomColor: colors.border,
    },

    // ─── 기관명 ───
    institutionName: {
      fontSize: fs + 2,
      fontFamily: 'NotoSansKR',
      color: colors.accent,
      marginBottom: 2,
    },

    // ─── 2단 레이아웃 ───
    twoColumnContainer: {
      flexDirection: 'row',
    },
    columnLeft: {
      flex: 1,
      marginRight: 6,
    },
    columnRight: {
      flex: 1,
      marginLeft: 6,
    },

    // ─── 문제 블록 ───
    problemBlock: {
      marginBottom: spacing,
      paddingBottom: config.layout.dividerStyle !== 'none' ? Math.round(spacing / 2) : 0,
      borderBottomWidth: config.layout.dividerStyle !== 'none' ? 0.5 : 0,
      borderBottomColor: colors.border,
    },

    // ─── 문제 헤더 (번호 + 메타) ───
    problemHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 4,
    },
    // 원형 번호 배지
    problemNumberCircle: {
      width: 20,
      height: 20,
      borderRadius: 10,
      backgroundColor: colors.headerBg,
      color: '#ffffff',
      fontSize: fs - 1,
      fontFamily: 'NotoSansKR',
      textAlign: 'center',
      paddingTop: 3,
      marginRight: 6,
    },
    // 사각 번호
    problemNumberSquare: {
      fontSize: fs + 1,
      fontFamily: 'NotoSansKR',
      color: colors.accent,
      paddingHorizontal: 4,
      paddingVertical: 1,
      borderWidth: 1,
      borderColor: colors.accent,
      marginRight: 6,
    },
    // 일반 번호
    problemNumberPlain: {
      fontSize: fs + 1,
      fontFamily: 'NotoSansKR',
      color: colors.primary,
      marginRight: 6,
    },

    // 배점
    pointsBadge: {
      fontSize: fs - 2,
      color: colors.secondary,
      marginRight: 4,
    },
    // 난이도
    difficultyBadge: {
      fontSize: fs - 2,
      color: colors.accent,
      marginRight: 4,
    },
    // 문제유형 태그
    typeBadge: {
      fontSize: fs - 2,
      color: colors.secondary,
      paddingHorizontal: 4,
      paddingVertical: 1,
      backgroundColor: colors.background === '#ffffff' ? '#f5f5f5' : colors.border,
      borderRadius: 2,
      marginRight: 4,
    },

    // ─── 문제 본문 ───
    questionText: {
      fontSize: fs,
      fontFamily: 'NotoSansKR',
      lineHeight: lh,
      color: colors.primary,
      marginBottom: 6,
    },

    // ─── 선택지 ───
    optionsContainer: {
      marginLeft: 8,
      marginBottom: 4,
    },
    optionRow: {
      flexDirection: 'row',
      marginBottom: 2,
    },
    optionNumber: {
      fontSize: fs,
      fontFamily: 'NotoSansKR',
      color: colors.secondary,
      width: 18,
    },
    optionText: {
      fontSize: fs,
      fontFamily: 'NotoSansKR',
      color: colors.primary,
      flex: 1,
    },

    // ─── 풀이 공간 ───
    solutionSpace: {
      height: getSolutionSpaceHeight(config.layout.solutionSpace),
      borderWidth: config.layout.solutionSpace !== 'none' ? 0.5 : 0,
      borderColor: colors.border,
      borderRadius: 4,
      marginTop: 6,
    },

    // ─── 체크박스 ───
    checkbox: {
      width: 12,
      height: 12,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 2,
      marginRight: 6,
    },

    // ─── 워터마크 ───
    watermark: {
      position: 'absolute',
      top: 350,
      left: 100,
      fontSize: 48,
      color: colors.border,
    },

    // ─── 푸터 ───
    footer: {
      position: 'absolute',
      bottom: Math.round(margin / 2),
      left: margin,
      right: margin,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    footerText: {
      fontSize: fs - 2,
      color: colors.secondary,
    },
    pageNumber: {
      fontSize: fs - 2,
      color: colors.secondary,
    },
  })
}

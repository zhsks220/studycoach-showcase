import { Document, Page, View, Text } from '@react-pdf/renderer'
import type { WorkbookProblem, TemplateConfig } from '../types'
import {
  createDynamicStyles,
  getColors,
  getCircledNumber,
  formatProblemNumber,
  getTypeLabel,
  getDifficultyLabel,
  getPaperSize,
} from '../utils/style-generator'

interface DynamicTemplateProps {
  problems: WorkbookProblem[]
  config: TemplateConfig
}

// ─── 헤더 렌더링 ───
function TemplateHeader({ config, styles }: { config: TemplateConfig; styles: ReturnType<typeof createDynamicStyles> }) {
  const colors = getColors(config)
  const { display, branding } = config
  const fs = Math.round(config.typography.fontSize)

  return (
    <View style={styles.header} fixed>
      {branding.institutionName ? (
        <Text style={styles.institutionName}>{branding.institutionName}</Text>
      ) : null}

      <Text style={styles.mainTitle}>{config.title}</Text>

      {config.subtitle ? (
        <Text style={styles.subtitle}>{config.subtitle}</Text>
      ) : null}

      {(config.date || (display.showTimeLimit && config.timeLimit > 0)) ? (
        <View style={{ flexDirection: 'row', justifyContent: 'center', marginBottom: 4 }}>
          {config.date ? (
            <Text style={[styles.headerInfo, { marginRight: 20 }]}>{config.date}</Text>
          ) : null}
          {display.showTimeLimit && config.timeLimit > 0 ? (
            <Text style={styles.headerInfo}>제한시간: {config.timeLimit}분</Text>
          ) : null}
        </View>
      ) : null}

      <View style={styles.headerLine} />

      {display.showStudentInfo && display.studentInfoFields.length > 0 ? (
        <View style={styles.studentInfoRow}>
          {display.studentInfoFields.map((field) => (
            <View key={field} style={styles.studentInfoField}>
              <Text style={styles.studentInfoLabel}>{field}:</Text>
              <View style={styles.studentInfoLine} />
            </View>
          ))}
        </View>
      ) : null}

      {branding.headerText ? (
        <Text style={{ fontSize: fs - 1, color: colors.secondary, marginBottom: 4 }}>
          {branding.headerText}
        </Text>
      ) : null}
    </View>
  )
}

// ─── 문제 아이템 렌더링 ───
function ProblemItem({
  problem,
  index,
  config,
  styles,
}: {
  problem: WorkbookProblem
  index: number
  config: TemplateConfig
  styles: ReturnType<typeof createDynamicStyles>
}) {
  const num = index + 1
  const { typography, display } = config
  const numberStyle = typography.problemNumberStyle
  const colors = getColors(config)
  const fs = Math.round(config.typography.fontSize)

  return (
    <View style={styles.problemBlock} wrap={false}>
      <View style={styles.problemHeader}>
        {config.features.includeCheckboxes ? (
          <View style={styles.checkbox} />
        ) : null}

        {numberStyle === 'circle' ? (
          <Text style={styles.problemNumberCircle}>{num}</Text>
        ) : numberStyle === 'square' ? (
          <Text style={styles.problemNumberSquare}>{formatProblemNumber(num, 'square')}</Text>
        ) : (
          <Text style={styles.problemNumberPlain}>{formatProblemNumber(num, 'plain')}</Text>
        )}

        {display.showPoints && problem.points ? (
          <Text style={styles.pointsBadge}>
            {display.pointsPosition === 'inline' ? `(${problem.points}점)` : `${problem.points}점`}
          </Text>
        ) : null}

        {display.showDifficulty && problem.difficulty ? (
          <Text style={styles.difficultyBadge}>
            {getDifficultyLabel(problem.difficulty, display.difficultyStyle)}
          </Text>
        ) : null}

        {display.showProblemType ? (
          <Text style={styles.typeBadge}>{getTypeLabel(problem.problemType)}</Text>
        ) : null}
      </View>

      <Text style={styles.questionText}>{problem.question}</Text>

      {problem.problemType === 'MULTIPLE_CHOICE' && problem.options ? (
        <View style={styles.optionsContainer}>
          {Object.entries(problem.options).map(([key, value]) => (
            <View key={key} style={styles.optionRow}>
              <Text style={styles.optionNumber}>{getCircledNumber(key)}</Text>
              <Text style={styles.optionText}>{value}</Text>
            </View>
          ))}
        </View>
      ) : null}

      {problem.problemType === 'SHORT_ANSWER' ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4, marginLeft: 8 }}>
          <Text style={{ fontSize: fs - 1, color: colors.secondary, marginRight: 8 }}>답:</Text>
          <View style={{ width: 120, borderBottomWidth: 0.5, borderBottomColor: colors.border }} />
        </View>
      ) : null}

      {config.layout.solutionSpace !== 'none' ? (
        <View style={styles.solutionSpace} />
      ) : null}

      {config.features.includeWrongAnswerSpace ? (
        <View style={{ marginTop: 4 }}>
          <Text style={{ fontSize: fs - 2, color: colors.secondary, marginBottom: 2 }}>
            오답 메모:
          </Text>
          <View style={{ height: 30, borderWidth: 0.5, borderColor: colors.border, borderRadius: 2 }} />
        </View>
      ) : null}
    </View>
  )
}

// ─── 푸터 렌더링 ───
function TemplateFooter({ config, styles }: { config: TemplateConfig; styles: ReturnType<typeof createDynamicStyles> }) {
  return (
    <View style={styles.footer} fixed>
      <Text style={styles.footerText}>
        {config.branding.footerText || ''}
      </Text>
      {config.display.pageNumberFormat !== 'none' ? (
        <Text
          style={styles.pageNumber}
          render={({ pageNumber, totalPages }) => {
            if (config.display.pageNumberFormat === 'slash') {
              return `${pageNumber} / ${totalPages}`
            }
            return `${pageNumber}`
          }}
        />
      ) : null}
    </View>
  )
}

// ─── 메인 동적 템플릿 ───
export function DynamicTemplate({ problems, config }: DynamicTemplateProps) {
  const styles = createDynamicStyles(config)
  const { columns } = config.layout
  const paperSize = getPaperSize(config.layout.paperSize)

  const midPoint = Math.ceil(problems.length / 2)
  const leftProblems = columns === 2 ? problems.slice(0, midPoint) : problems
  const rightProblems = columns === 2 ? problems.slice(midPoint) : []

  return (
    <Document>
      <Page size={paperSize as 'A4'} style={styles.page}>
        {config.branding.watermark ? (
          <Text style={styles.watermark}>{config.branding.watermark}</Text>
        ) : null}

        <TemplateHeader config={config} styles={styles} />

        {columns === 2 ? (
          <View style={styles.twoColumnContainer}>
            <View style={styles.columnLeft}>
              {leftProblems.map((problem, i) => (
                <ProblemItem key={i} problem={problem} index={i} config={config} styles={styles} />
              ))}
            </View>
            <View style={styles.columnRight}>
              {rightProblems.map((problem, i) => (
                <ProblemItem key={midPoint + i} problem={problem} index={midPoint + i} config={config} styles={styles} />
              ))}
            </View>
          </View>
        ) : (
          <View>
            {problems.map((problem, i) => (
              <ProblemItem key={i} problem={problem} index={i} config={config} styles={styles} />
            ))}
          </View>
        )}

        <TemplateFooter config={config} styles={styles} />
      </Page>
    </Document>
  )
}

// ─── 답안지 템플릿 ───
export function DynamicAnswerSheet({ problems, config }: DynamicTemplateProps) {
  const styles = createDynamicStyles(config)
  const colors = getColors(config)
  const fs = Math.round(config.typography.fontSize)

  return (
    <Document>
      <Page size={getPaperSize(config.layout.paperSize) as 'A4'} style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.mainTitle}>정답 및 해설</Text>
          <Text style={styles.subtitle}>{config.title}</Text>
          <View style={styles.headerLine} />
        </View>

        {/* 정답표 */}
        <View style={{ marginBottom: 16 }}>
          <Text style={{
            fontSize: fs + 2,
            fontFamily: 'NotoSansKR',
            marginBottom: 8,
            paddingBottom: 4,
            borderBottomWidth: 1,
            borderBottomColor: colors.accent,
            color: colors.accent,
          }}>
            정답표
          </Text>

          <View style={{
            flexDirection: 'row',
            backgroundColor: colors.headerBg,
            paddingVertical: 4,
          }}>
            {Array.from({ length: 5 }).map((_, i) => (
              <View key={i} style={{ flex: 1, flexDirection: 'row' }}>
                <Text style={{
                  flex: 1, fontSize: 8, fontFamily: 'NotoSansKR',
                  color: '#ffffff', textAlign: 'center',
                }}>번호</Text>
                <Text style={{
                  flex: 1, fontSize: 8, fontFamily: 'NotoSansKR',
                  color: '#ffffff', textAlign: 'center',
                }}>정답</Text>
              </View>
            ))}
          </View>

          {Array.from({ length: Math.ceil(problems.length / 5) }).map((_, rowIdx) => (
            <View key={rowIdx} style={{
              flexDirection: 'row',
              borderBottomWidth: 0.5,
              borderBottomColor: colors.border,
            }}>
              {Array.from({ length: 5 }).map((_, colIdx) => {
                const idx = rowIdx * 5 + colIdx
                const problem = problems[idx]
                return (
                  <View key={colIdx} style={{ flex: 1, flexDirection: 'row' }}>
                    <Text style={{
                      flex: 1, fontSize: 9, fontFamily: 'NotoSansKR',
                      textAlign: 'center', paddingVertical: 3, color: colors.secondary,
                    }}>
                      {problem ? idx + 1 : ''}
                    </Text>
                    <Text style={{
                      flex: 1, fontSize: 9, fontFamily: 'NotoSansKR',
                      textAlign: 'center', paddingVertical: 3, color: colors.primary,
                    }}>
                      {problem?.answer ?? ''}
                    </Text>
                  </View>
                )
              })}
            </View>
          ))}
        </View>

        {/* 상세 해설 */}
        <Text style={{
          fontSize: fs + 2,
          fontFamily: 'NotoSansKR',
          marginBottom: 8,
          paddingBottom: 4,
          borderBottomWidth: 1,
          borderBottomColor: colors.accent,
          color: colors.accent,
        }}>
          상세 해설
        </Text>

        {problems.map((problem, i) => (
          <View key={i} wrap={false} style={{
            marginBottom: 10,
            paddingBottom: 8,
            borderBottomWidth: 0.5,
            borderBottomColor: colors.border,
          }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 3 }}>
              <Text style={{
                fontSize: fs, fontFamily: 'NotoSansKR',
                color: colors.accent, marginRight: 6,
              }}>
                {i + 1}.
              </Text>
              <Text style={{
                fontSize: fs - 1, fontFamily: 'NotoSansKR',
                color: colors.secondary, marginRight: 6,
              }}>
                정답: {problem.answer ?? '미제공'}
              </Text>
              <Text style={{
                fontSize: 8, fontFamily: 'NotoSansKR', color: colors.secondary,
              }}>
                ({getTypeLabel(problem.problemType)})
              </Text>
            </View>
            <Text style={{
              fontSize: fs - 1, fontFamily: 'NotoSansKR',
              lineHeight: 1.5, color: colors.secondary, marginLeft: 20,
            }}>
              {problem.question.length > 80
                ? problem.question.slice(0, 80) + '...'
                : problem.question}
            </Text>
            <Text style={{
              fontSize: fs - 1, fontFamily: 'NotoSansKR',
              lineHeight: 1.6, color: colors.secondary, marginLeft: 20, marginTop: 2,
            }}>
              {problem.explanation || '해설이 제공되지 않았습니다.'}
            </Text>
          </View>
        ))}

        <TemplateFooter config={config} styles={styles} />
      </Page>
    </Document>
  )
}

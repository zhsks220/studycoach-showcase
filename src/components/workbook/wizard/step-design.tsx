'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  GraduationCap,
  School,
  FileText,
  BookOpen,
  File,
  Check,
  Columns2,
  Type,
  Palette,
  Eye,
  Building2,
  Settings2,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useWorkbookWizard } from '../hooks/use-workbook-wizard'
import { PRESET_INFO } from '../types'
import { COLOR_PALETTES } from '../presets'
import type {
  StylePreset,
  PaperSize,
  MarginSize,
  SpacingSize,
  SolutionSpace,
  DividerStyle,
  NumberStyle,
  ColorTheme,
  PointsPosition,
  DifficultyStyle,
  PageNumberFormat,
} from '../types'

// ─── 프리셋 아이콘 매핑 ───
const PRESET_ICONS: Record<StylePreset, React.ElementType> = {
  suneung: GraduationCap,
  academy: School,
  notion: FileText,
  workbook: BookOpen,
  simple: File,
}

const PRESET_KEYS: StylePreset[] = ['suneung', 'academy', 'notion', 'workbook', 'simple']

// ─── 탭 정의 ───
type DesignTab = 'basic' | 'layout' | 'typo' | 'color' | 'display' | 'branding'

const TAB_CONFIG: { key: DesignTab; label: string; icon: React.ElementType }[] = [
  { key: 'basic', label: '기본', icon: Settings2 },
  { key: 'layout', label: '레이아웃', icon: Columns2 },
  { key: 'typo', label: '타이포', icon: Type },
  { key: 'color', label: '색상', icon: Palette },
  { key: 'display', label: '표시', icon: Eye },
  { key: 'branding', label: '브랜딩', icon: Building2 },
]

export function StepDesign() {
  const {
    templateConfig,
    setTemplateConfig,
    setPreset,
    setLayoutOption,
    setTypographyOption,
    setDisplayOption,
    setBrandingOption,
    setFeatureOption,
  } = useWorkbookWizard()

  const [activeTab, setActiveTab] = useState<DesignTab>('basic')

  return (
    <div className="space-y-6">
      {/* ═══ 프리셋 선택 그리드 ═══ */}
      <div>
        <h3 className="text-lg font-semibold mb-3">디자인 프리셋</h3>
        <div className="grid grid-cols-5 gap-2">
          {PRESET_KEYS.map((key, index) => {
            const info = PRESET_INFO[key]
            const Icon = PRESET_ICONS[key]
            const isSelected = templateConfig.preset === key

            return (
              <motion.div
                key={key}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <button
                  onClick={() => setPreset(key)}
                  className={`
                    w-full text-center p-3 rounded-lg border-2 transition-all duration-200
                    ${
                      isSelected
                        ? 'border-primary ring-2 ring-primary/20 bg-primary/5'
                        : 'border-border hover:border-primary/40 hover:bg-muted/50'
                    }
                  `}
                >
                  <div className="flex flex-col items-center gap-1.5">
                    <div
                      className={`
                        p-2 rounded-lg transition-colors
                        ${
                          isSelected
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted text-muted-foreground'
                        }
                      `}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-semibold text-xs">{info.name}</span>
                    <p className="text-[10px] text-muted-foreground leading-tight">
                      {info.description}
                    </p>
                    <div className="flex flex-wrap justify-center gap-0.5 mt-1">
                      {info.tags.map((tag) => (
                        <span
                          key={tag}
                          className="text-[9px] px-1 py-0.5 rounded bg-muted text-muted-foreground"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    {isSelected && (
                      <Check className="h-3.5 w-3.5 text-primary" />
                    )}
                  </div>
                </button>
              </motion.div>
            )
          })}
        </div>
      </div>

      {/* ═══ 세부 커스터마이징 탭 ═══ */}
      <Card>
        <CardContent className="p-4">
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as DesignTab)}>
            <TabsList className="w-full grid grid-cols-6 mb-4">
              {TAB_CONFIG.map(({ key, label, icon: TabIcon }) => (
                <TabsTrigger key={key} value={key} className="text-xs gap-1">
                  <TabIcon className="h-3.5 w-3.5" />
                  {label}
                </TabsTrigger>
              ))}
            </TabsList>

            {/* ─── 기본 정보 탭 ─── */}
            <TabsContent value="basic" className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="wb-title">문제지 제목</Label>
                <Input
                  id="wb-title"
                  value={templateConfig.title}
                  onChange={(e) => setTemplateConfig({ title: e.target.value })}
                  placeholder="문제지 제목을 입력하세요"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="wb-subtitle">부제목 <span className="text-muted-foreground text-xs">(선택)</span></Label>
                <Input
                  id="wb-subtitle"
                  value={templateConfig.subtitle}
                  onChange={(e) => setTemplateConfig({ subtitle: e.target.value })}
                  placeholder="예: 수학 영역"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="wb-date">날짜</Label>
                  <Input
                    id="wb-date"
                    value={templateConfig.date}
                    onChange={(e) => setTemplateConfig({ date: e.target.value })}
                    placeholder="예: 2024.01.15"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="wb-time">제한 시간 (분)</Label>
                  <Input
                    id="wb-time"
                    type="number"
                    value={templateConfig.timeLimit || ''}
                    onChange={(e) =>
                      setTemplateConfig({ timeLimit: e.target.value ? Number(e.target.value) : 0 })
                    }
                    placeholder="0이면 미표시"
                    min={0}
                  />
                </div>
              </div>

              {/* 특수 기능 체크박스 */}
              <div className="space-y-3 pt-2 border-t">
                <Label className="text-sm font-semibold">특수 기능</Label>
                <CheckboxRow
                  label="답안지 포함"
                  checked={templateConfig.features.includeAnswerSheet}
                  onChange={(v) => setFeatureOption('includeAnswerSheet', v)}
                />
                <CheckboxRow
                  label="오답노트 공간"
                  checked={templateConfig.features.includeWrongAnswerSpace}
                  onChange={(v) => setFeatureOption('includeWrongAnswerSpace', v)}
                />
                <CheckboxRow
                  label="학습 체크박스"
                  checked={templateConfig.features.includeCheckboxes}
                  onChange={(v) => setFeatureOption('includeCheckboxes', v)}
                />
              </div>
            </TabsContent>

            {/* ─── 레이아웃 탭 ─── */}
            <TabsContent value="layout" className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>용지 크기</Label>
                  <Select
                    value={templateConfig.layout.paperSize}
                    onValueChange={(v) => setLayoutOption('paperSize', v as PaperSize)}
                  >
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="A4">A4</SelectItem>
                      <SelectItem value="B5">B5</SelectItem>
                      <SelectItem value="Letter">Letter</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>단 설정</Label>
                  <div className="flex gap-2">
                    <Button
                      variant={templateConfig.layout.columns === 1 ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setLayoutOption('columns', 1)}
                      className="flex-1"
                    >
                      1단
                    </Button>
                    <Button
                      variant={templateConfig.layout.columns === 2 ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setLayoutOption('columns', 2)}
                      className="flex-1"
                    >
                      2단
                    </Button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>여백</Label>
                  <Select
                    value={templateConfig.layout.margins}
                    onValueChange={(v) => setLayoutOption('margins', v as MarginSize)}
                  >
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="narrow">좁게</SelectItem>
                      <SelectItem value="normal">보통</SelectItem>
                      <SelectItem value="wide">넓게</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>문제 간격</Label>
                  <Select
                    value={templateConfig.layout.problemSpacing}
                    onValueChange={(v) => setLayoutOption('problemSpacing', v as SpacingSize)}
                  >
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="compact">좁게</SelectItem>
                      <SelectItem value="normal">보통</SelectItem>
                      <SelectItem value="spacious">넓게</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>풀이 공간</Label>
                  <Select
                    value={templateConfig.layout.solutionSpace}
                    onValueChange={(v) => setLayoutOption('solutionSpace', v as SolutionSpace)}
                  >
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">없음</SelectItem>
                      <SelectItem value="small">소</SelectItem>
                      <SelectItem value="medium">중</SelectItem>
                      <SelectItem value="large">대</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>구분선</Label>
                  <Select
                    value={templateConfig.layout.dividerStyle}
                    onValueChange={(v) => setLayoutOption('dividerStyle', v as DividerStyle)}
                  >
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">없음</SelectItem>
                      <SelectItem value="solid">실선</SelectItem>
                      <SelectItem value="dotted">점선</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </TabsContent>

            {/* ─── 타이포그래피 탭 ─── */}
            <TabsContent value="typo" className="space-y-4">
              <div className="space-y-2">
                <Label>본문 크기: {templateConfig.typography.fontSize}pt</Label>
                <input
                  type="range"
                  min={9}
                  max={12}
                  step={0.5}
                  value={templateConfig.typography.fontSize}
                  onChange={(e) => setTypographyOption('fontSize', Number(e.target.value))}
                  className="w-full accent-primary"
                />
                <div className="flex justify-between text-[10px] text-muted-foreground">
                  <span>9pt</span><span>10pt</span><span>11pt</span><span>12pt</span>
                </div>
              </div>

              <div className="space-y-2">
                <Label>줄간격: {templateConfig.typography.lineHeight}</Label>
                <input
                  type="range"
                  min={1.2}
                  max={2.0}
                  step={0.1}
                  value={templateConfig.typography.lineHeight}
                  onChange={(e) => setTypographyOption('lineHeight', Number(e.target.value))}
                  className="w-full accent-primary"
                />
                <div className="flex justify-between text-[10px] text-muted-foreground">
                  <span>1.2</span><span>1.6</span><span>2.0</span>
                </div>
              </div>

              <div className="space-y-2">
                <Label>문제번호 스타일</Label>
                <div className="flex gap-2">
                  {([
                    { value: 'circle', label: '① ② ③', desc: '원형' },
                    { value: 'square', label: '[1] [2] [3]', desc: '사각' },
                    { value: 'plain', label: '1. 2. 3.', desc: '단순' },
                  ] as const).map((opt) => (
                    <Button
                      key={opt.value}
                      variant={templateConfig.typography.problemNumberStyle === opt.value ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setTypographyOption('problemNumberStyle', opt.value as NumberStyle)}
                      className="flex-1 flex-col h-auto py-2"
                    >
                      <span className="text-xs">{opt.label}</span>
                      <span className="text-[10px] text-muted-foreground">{opt.desc}</span>
                    </Button>
                  ))}
                </div>
              </div>
            </TabsContent>

            {/* ─── 색상 테마 탭 ─── */}
            <TabsContent value="color" className="space-y-4">
              <div className="space-y-2">
                <Label>색상 테마</Label>
                <div className="grid grid-cols-2 gap-2">
                  {([
                    { value: 'classic', label: '흑백 클래식' },
                    { value: 'blueGray', label: '블루 그레이' },
                    { value: 'pastel', label: '파스텔' },
                    { value: 'minimal', label: '미니멀' },
                  ] as const).map((theme) => {
                    const palette = COLOR_PALETTES[theme.value]
                    const isSelected = templateConfig.colorTheme === theme.value
                    return (
                      <button
                        key={theme.value}
                        onClick={() => {
                          setTemplateConfig({
                            colorTheme: theme.value as ColorTheme,
                            customColors: palette,
                          })
                        }}
                        className={`
                          p-3 rounded-lg border-2 transition-all text-left
                          ${isSelected ? 'border-primary ring-2 ring-primary/20' : 'border-border hover:border-primary/40'}
                        `}
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-sm font-medium">{theme.label}</span>
                          {isSelected && <Check className="h-3.5 w-3.5 text-primary" />}
                        </div>
                        <div className="flex gap-1">
                          {[palette.primary, palette.accent, palette.border, palette.headerBg].map((c, i) => (
                            <div
                              key={i}
                              className="w-5 h-5 rounded-full border border-border"
                              style={{ backgroundColor: c }}
                            />
                          ))}
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* 커스텀 색상 입력 */}
              <div className="space-y-2 pt-2 border-t">
                <Label className="text-sm font-semibold">커스텀 색상 (직접 입력)</Label>
                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs">주색상</Label>
                    <div className="flex gap-1 items-center">
                      <input
                        type="color"
                        value={templateConfig.customColors.primary}
                        onChange={(e) =>
                          setTemplateConfig({
                            colorTheme: 'custom' as ColorTheme,
                            customColors: { ...templateConfig.customColors, primary: e.target.value },
                          })
                        }
                        className="w-8 h-8 rounded border cursor-pointer"
                      />
                      <span className="text-[10px] text-muted-foreground">{templateConfig.customColors.primary}</span>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">강조색</Label>
                    <div className="flex gap-1 items-center">
                      <input
                        type="color"
                        value={templateConfig.customColors.accent}
                        onChange={(e) =>
                          setTemplateConfig({
                            colorTheme: 'custom' as ColorTheme,
                            customColors: { ...templateConfig.customColors, accent: e.target.value },
                          })
                        }
                        className="w-8 h-8 rounded border cursor-pointer"
                      />
                      <span className="text-[10px] text-muted-foreground">{templateConfig.customColors.accent}</span>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">헤더 배경</Label>
                    <div className="flex gap-1 items-center">
                      <input
                        type="color"
                        value={templateConfig.customColors.headerBg}
                        onChange={(e) =>
                          setTemplateConfig({
                            colorTheme: 'custom' as ColorTheme,
                            customColors: { ...templateConfig.customColors, headerBg: e.target.value },
                          })
                        }
                        className="w-8 h-8 rounded border cursor-pointer"
                      />
                      <span className="text-[10px] text-muted-foreground">{templateConfig.customColors.headerBg}</span>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>

            {/* ─── 정보 표시 탭 ─── */}
            <TabsContent value="display" className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-3">
                  <CheckboxRow
                    label="배점 표시"
                    checked={templateConfig.display.showPoints}
                    onChange={(v) => setDisplayOption('showPoints', v)}
                  />
                  {templateConfig.display.showPoints && (
                    <Select
                      value={templateConfig.display.pointsPosition}
                      onValueChange={(v) => setDisplayOption('pointsPosition', v as PointsPosition)}
                    >
                      <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="inline">문제 옆</SelectItem>
                        <SelectItem value="right">오른쪽 끝</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                </div>
                <div className="space-y-3">
                  <CheckboxRow
                    label="난이도 표시"
                    checked={templateConfig.display.showDifficulty}
                    onChange={(v) => setDisplayOption('showDifficulty', v)}
                  />
                  {templateConfig.display.showDifficulty && (
                    <Select
                      value={templateConfig.display.difficultyStyle}
                      onValueChange={(v) => setDisplayOption('difficultyStyle', v as DifficultyStyle)}
                    >
                      <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="stars">별 ★★★</SelectItem>
                        <SelectItem value="level">등급 Lv.3</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <CheckboxRow
                  label="문제 유형 표시"
                  checked={templateConfig.display.showProblemType}
                  onChange={(v) => setDisplayOption('showProblemType', v)}
                />
                <CheckboxRow
                  label="제한시간 표시"
                  checked={templateConfig.display.showTimeLimit}
                  onChange={(v) => setDisplayOption('showTimeLimit', v)}
                />
              </div>

              <div className="space-y-3 pt-2 border-t">
                <CheckboxRow
                  label="학생 정보란"
                  checked={templateConfig.display.showStudentInfo}
                  onChange={(v) => setDisplayOption('showStudentInfo', v)}
                />
                {templateConfig.display.showStudentInfo && (
                  <Input
                    value={templateConfig.display.studentInfoFields.join(', ')}
                    onChange={(e) =>
                      setDisplayOption(
                        'studentInfoFields',
                        e.target.value.split(',').map((s) => s.trim()).filter(Boolean)
                      )
                    }
                    placeholder="이름, 학번, 반 (쉼표로 구분)"
                    className="text-xs"
                  />
                )}
              </div>

              <div className="space-y-2">
                <Label>페이지 번호</Label>
                <Select
                  value={templateConfig.display.pageNumberFormat}
                  onValueChange={(v) => setDisplayOption('pageNumberFormat', v as PageNumberFormat)}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="simple">단순 (1)</SelectItem>
                    <SelectItem value="slash">분수 (1/8)</SelectItem>
                    <SelectItem value="none">숨김</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </TabsContent>

            {/* ─── 브랜딩 탭 ─── */}
            <TabsContent value="branding" className="space-y-4">
              <div className="space-y-2">
                <Label>기관명 / 학원명</Label>
                <Input
                  value={templateConfig.branding.institutionName}
                  onChange={(e) => setBrandingOption('institutionName', e.target.value)}
                  placeholder="예: OO학원, △△고등학교"
                />
              </div>
              <div className="space-y-2">
                <Label>워터마크 텍스트</Label>
                <Input
                  value={templateConfig.branding.watermark}
                  onChange={(e) => setBrandingOption('watermark', e.target.value)}
                  placeholder="예: CONFIDENTIAL, 비매품"
                />
              </div>
              <div className="space-y-2">
                <Label>커스텀 헤더 텍스트</Label>
                <Input
                  value={templateConfig.branding.headerText}
                  onChange={(e) => setBrandingOption('headerText', e.target.value)}
                  placeholder="헤더에 표시할 텍스트"
                />
              </div>
              <div className="space-y-2">
                <Label>커스텀 푸터 텍스트</Label>
                <Input
                  value={templateConfig.branding.footerText}
                  onChange={(e) => setBrandingOption('footerText', e.target.value)}
                  placeholder="푸터에 표시할 텍스트"
                />
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}

// ─── 체크박스 헬퍼 컴포넌트 ───
function CheckboxRow({
  label,
  checked,
  onChange,
}: {
  label: string
  checked: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <div className="flex items-center gap-2">
      <button
        onClick={() => onChange(!checked)}
        className={`
          flex items-center justify-center w-4.5 h-4.5 rounded border-2 transition-all
          ${
            checked
              ? 'bg-primary border-primary text-primary-foreground'
              : 'border-muted-foreground/30'
          }
        `}
      >
        {checked && <Check className="h-3 w-3" />}
      </button>
      <Label className="cursor-pointer text-sm" onClick={() => onChange(!checked)}>
        {label}
      </Label>
    </div>
  )
}

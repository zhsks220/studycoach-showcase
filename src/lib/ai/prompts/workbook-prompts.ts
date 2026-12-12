// 문제집 파싱용 AI 프롬프트

/**
 * 텍스트에서 문제를 추출/파싱하기 위한 Gemini 프롬프트를 생성합니다.
 * PDF, 엑셀, 직접 입력 텍스트에서 추출된 원문을 받아
 * 구조화된 JSON 형태의 문제 목록으로 변환하도록 지시합니다.
 *
 * @param content - 원본 텍스트 (PDF/엑셀에서 추출되었거나 직접 입력된 텍스트)
 * @param subject - 과목 힌트 (선택, 'MATH' | 'ENGLISH' 등)
 * @returns Gemini API에 전달할 프롬프트 문자열
 */
export function getProblemParsingPrompt(content: string, subject?: string): string {
  return `
# Role
당신은 교육 문서 분석 전문가입니다.
주어진 텍스트에서 개별 문제를 정확히 추출하여 구조화합니다.

# 입력 텍스트
"""
${content}
"""

${subject ? `# 과목 힌트: ${subject === 'MATH' ? '수학' : subject === 'ENGLISH' ? '영어' : subject}` : ''}

# 작업 지시
1. 텍스트에서 각 문제를 식별하세요 (번호, 들여쓰기, 구분선 등으로 구분)
2. 각 문제의 유형을 판별하세요:
   - MULTIPLE_CHOICE: 보기(선택지)가 있는 문제
   - SHORT_ANSWER: 단답형 문제
   - ESSAY: 서술형/풀이형 문제
3. 객관식은 보기를 추출하세요 (키: "1","2","3","4","5")
4. 정답과 해설이 있으면 추출, 없으면 null
5. 문제의 순서를 유지하세요

# 출력 형식 (JSON)
{
  "problems": [
    {
      "question": "문제 내용 (원문 그대로)",
      "problemType": "MULTIPLE_CHOICE" | "SHORT_ANSWER" | "ESSAY",
      "options": { "1": "보기1", "2": "보기2", "3": "보기3", "4": "보기4", "5": "보기5" } | null,
      "answer": "정답 (객관식은 번호, 주관식은 텍스트)" | null,
      "explanation": "해설" | null,
      "topic": "추정 주제" | null
    }
  ],
  "metadata": {
    "detectedSubject": "MATH" | "ENGLISH" | "OTHER",
    "detectedGrade": "추정 학년 (예: 중1, 고2)" | null,
    "totalDetected": 0
  }
}

# 주의사항
- 문제가 아닌 텍스트(서론, 안내문, 페이지 번호 등)는 제외
- 수식은 원본 표기 그대로 유지
- 객관식 보기 번호가 ①②③④⑤이면 "1","2","3","4","5"로 변환
- 해설/정답이 문제 뒤에 있거나, 별도 섹션에 있을 수 있음 - 매칭해주세요
- 정답이 없는 문제는 answer: null
- 반드시 유효한 JSON만 출력하세요
`
}

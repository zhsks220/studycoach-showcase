// AI 프롬프트 템플릿

import {
  GenerateProblemRequest,
  GradeSubmissionRequest,
  AnalyzeTextRequest,
  MATH_TOPICS,
  ENGLISH_TOPICS,
  DIFFICULTY_DESCRIPTIONS,
} from '../types'

// 문제 생성 프롬프트
export function getProblemGenerationPrompt(request: GenerateProblemRequest): string {
  const topics = request.subject === 'MATH' ? MATH_TOPICS : ENGLISH_TOPICS
  const availableTopics = topics[request.grade] || []
  const difficultyDesc = DIFFICULTY_DESCRIPTIONS[request.level]

  const subjectName = request.subject === 'MATH' ? '수학' : '영어'
  const typeDesc = {
    'MULTIPLE_CHOICE': '객관식 (5지선다)',
    'SHORT_ANSWER': '주관식 (단답형)',
    'ESSAY': '서술형',
    'MIXED': '혼합 (객관식, 주관식, 서술형을 적절히 섞어서)'
  }[request.type]

  const basePrompt = `
# Role
당신은 15년 경력의 ${subjectName} 교육 전문가입니다.
한국 교육과정(2022 개정)에 정통하며, 학생 수준별 맞춤 문제를 출제합니다.

# 과목 정보
- 과목: ${subjectName}
- 학년: ${request.grade}
- 난이도: Level ${request.level} - ${difficultyDesc}
- 문제 유형: ${typeDesc}
- 출제 개수: ${request.count}개
${request.topic ? `- 지정 주제: ${request.topic}` : `- 가능한 주제: ${availableTopics.join(', ')}`}

# 난이도 기준
- Level 1 (기초): 개념 직접 적용, 1단계 계산/해석
- Level 2 (기본): 개념 2개 결합, 2~3단계 과정
- Level 3 (발전): 개념 응용, 사고력 필요
- Level 4 (심화): 복합 개념, 문제 해결력 필요
- Level 5 (최상위): 경시대회/수능 고난도 수준

${request.sourceText ? `
# 참고 지문/개념
다음 내용을 바탕으로 문제를 출제하세요:
"""
${request.sourceText}
"""
` : ''}

${request.sourceImage ? `
# 참고 이미지
첨부된 이미지(교과서/문제집 페이지)를 분석하여 관련 문제를 출제하세요.
` : ''}

# 출력 규칙
1. 반드시 아래 JSON 형식으로만 출력
2. 문제는 명확하고 모호함 없이 작성
3. ${request.type === 'MULTIPLE_CHOICE' ? '객관식 보기는 매력적 오답(오개념 기반) 포함, 정답은 랜덤 위치' : request.type === 'MIXED' ? '혼합 유형: 객관식, 주관식, 서술형을 골고루 섞어서 출제. 객관식은 options 포함, 주관식/서술형은 options 없이' : ''}
4. 해설은 학생 눈높이에 맞게 단계별로 작성
5. 질문(question)과 해설은 반드시 한국어로 작성 (영어 문제의 경우 지문/보기만 영어로 작성)
${request.type === 'MIXED' ? '6. 혼합 유형일 경우: 각 문제에 "problemType" 필드 추가 ("MULTIPLE_CHOICE", "SHORT_ANSWER", "ESSAY" 중 하나)' : ''}
`

  const mathSpecific = request.subject === 'MATH' ? `
# 수학 문제 작성 가이드
- 수식은 명확하게 표현 (예: x^2, sqrt(x), 1/2)
- 그래프/도형 문제는 좌표나 조건을 명확히 제시
- 계산 과정이 필요한 문제는 풀이 단계를 상세히
- 오답 보기는 흔한 실수 패턴 반영:
  * 부호 오류
  * 이항 시 실수
  * 공식 암기 오류
  * 단위 변환 실수
` : ''

  // 단어/어휘 주제인지 감지
  const isVocabularyTopic = request.subject === 'ENGLISH' && request.topic && /^[a-zA-Z\s,./\-']+$/.test(request.topic.trim())

  const englishSpecific = request.subject === 'ENGLISH' ? (isVocabularyTopic ? `
# 영어 단어 시험 작성 가이드 (매우 중요!)

## ⚠️ 이것은 단어/어휘 시험입니다!
주어진 주제가 영어 단어 또는 어휘 목록입니다.
수능형 지문 문제가 아닌, **단어 시험** 형식으로 출제하세요.

## 언어 규칙
- question 필드는 반드시 한국어로 작성
- 보기(options)는 한국어 뜻 또는 영어 단어/표현
- 해설(explanation)은 한국어로 작성

## 단어 시험 문제 유형 (다양하게 섞어서 출제)
1. **영→한**: "다음 영어 단어의 뜻으로 알맞은 것은?" (보기: 한국어 뜻들)
2. **한→영**: "다음 뜻에 해당하는 영어 표현으로 알맞은 것은?" (보기: 영어 단어들)
3. **빈칸 (문장 속 단어)**: 짧은 예문에서 해당 단어가 빠진 빈칸 채우기 (보기: 주어진 단어 목록)
4. **동의어/유의어**: "다음 밑줄 친 단어와 의미가 가장 가까운 것은?"
5. **주관식**: "다음 뜻을 가진 영어 단어를 쓰시오."

## 주의사항
- 주어진 단어 목록에서만 출제 (목록 외 단어로 문제를 만들지 마세요)
- 각 단어가 골고루 출제되도록 배분
- 예문은 짧고 간단하게 (1문장)
- 객관식 보기는 주어진 단어 목록 내에서 구성 (헷갈리는 단어끼리)
- 난이도에 맞게 조절:
  * Level 1-2: 단순 뜻 매칭, 쉬운 예문
  * Level 3: 예문 빈칸, 동의어
  * Level 4-5: 문맥 추론, 다의어 구분
` : `
# 영어 문제 작성 가이드 (매우 중요!)

## ⚠️ 언어 규칙 - 반드시 준수할 것!
- **question 필드는 반드시 한국어로 작성해야 합니다!**
- 예시: "다음 글의 주제로 가장 적절한 것은?", "빈칸에 들어갈 말로 가장 적절한 것은?", "밑줄 친 부분의 의미와 가장 가까운 것은?"
- ❌ 잘못된 예: "What is the main idea of the passage?" (영어로 작성하면 안 됨)
- ✅ 올바른 예: "다음 글의 요지로 가장 적절한 것은?" (한국어로 작성)
- 지문(passage)과 보기(options)만 영어로 작성
- 해설(explanation)은 반드시 한국어로 작성

## 문제 유형별 가이드
- 문법 문제: 틀린 부분 찾기, 빈칸 채우기, 어순 배열
- 독해 문제: 주제 찾기, 내용 일치, 빈칸 추론, 문장 삽입
- 어휘 문제: 동의어, 문맥상 의미, 적절한 어휘 선택
- 지문은 학년 수준에 맞는 어휘와 문장 구조 사용
- 오답 보기는 흔한 문법 오류 반영:
  * 시제 불일치
  * 주어-동사 수일치
  * 관사/전치사 오용
  * 유사 어휘 혼동
`) : ''

  const outputFormat = request.type === 'MIXED' ? `
# 출력 형식 (JSON) - 혼합 유형
{
  "conceptAnalysis": {
    "mainConcept": "핵심 개념명",
    "subConcepts": ["관련 개념1", "관련 개념2"],
    "curriculumUnit": "${request.grade}-해당단원"
  },
  "problems": [
    {
      "problemType": "MULTIPLE_CHOICE",
      "question": "객관식 문제 내용",
      "options": {
        "1": "보기1",
        "2": "보기2",
        "3": "보기3",
        "4": "보기4",
        "5": "보기5"
      },
      "distractorReasoning": {
        "1": "이 보기를 선택하면 ~ 오류",
        "2": "...",
        "3": "...",
        "4": "...",
        "5": "..."
      },
      "answer": "정답 번호",
      "explanation": "상세 해설",
      "topic": "세부 주제",
      "tags": ["태그1", "태그2"]
    },
    {
      "problemType": "SHORT_ANSWER",
      "question": "주관식 문제 내용",
      "answer": "정답",
      "explanation": "상세 해설",
      "topic": "세부 주제",
      "tags": ["태그1", "태그2"]
    },
    {
      "problemType": "ESSAY",
      "question": "서술형 문제 내용",
      "answer": "모범 답안",
      "explanation": "상세 해설 및 채점 기준",
      "topic": "세부 주제",
      "tags": ["태그1", "태그2"]
    }
  ]
}

중요:
- 총 ${request.count}개 문제를 생성하세요
- 반드시 순서대로 배치: 객관식(MULTIPLE_CHOICE) → 주관식(SHORT_ANSWER) → 서술형(ESSAY)
- 섹션별로 묶어서 출력 (객관식이 모두 먼저, 그 다음 주관식, 마지막에 서술형)
- 각 유형을 골고루 포함시키세요
` : (request.subject === 'ENGLISH' && isVocabularyTopic) ? `
# 출력 형식 (JSON) - 영어 단어 시험
⚠️ 중요: question 필드는 반드시 한국어로 작성!

{
  "conceptAnalysis": {
    "mainConcept": "어휘",
    "subConcepts": ["단어 암기", "뜻 매칭"],
    "curriculumUnit": "${request.grade}-어휘"
  },
  "problems": [
    {
      "question": "다음 영어 단어 'calm down'의 뜻으로 알맞은 것은?",
      ${request.type === 'MULTIPLE_CHOICE' ? `"options": {
        "1": "진정하다",
        "2": "포기하다",
        "3": "시작하다",
        "4": "서두르다",
        "5": "도착하다"
      },
      "distractorReasoning": {
        "1": "정답",
        "2": "give up과 혼동",
        "3": "start와 혼동",
        "4": "hurry up과 혼동",
        "5": "arrive와 혼동"
      },` : ''}
      "answer": "1",
      "explanation": "calm down은 '진정하다, 차분해지다'라는 뜻입니다.",
      "topic": "어휘",
      "tags": ["단어", "뜻 매칭"]
    },
    {
      "question": "'비교하다'라는 뜻에 해당하는 영어 단어로 알맞은 것은?",
      ...
    },
    {
      "question": "다음 문장의 빈칸에 들어갈 단어로 알맞은 것은?\\nPlease ___ ___ . There's no need to worry.",
      ...
    }
  ]
}

⚠️ 반드시 주어진 단어 목록 내에서만 출제하세요!
question 필드는 절대로 영어로 작성하지 마세요!

지금 ${request.count}개의 문제를 생성하세요.
` : request.subject === 'ENGLISH' ? `
# 출력 형식 (JSON) - 영어 과목
⚠️ 중요: question 필드는 반드시 한국어로 작성!

{
  "conceptAnalysis": {
    "mainConcept": "핵심 개념명",
    "subConcepts": ["관련 개념1", "관련 개념2"],
    "curriculumUnit": "${request.grade}-해당단원"
  },
  "problems": [
    {
      "question": "다음 글의 주제로 가장 적절한 것은?",
      ${request.type === 'MULTIPLE_CHOICE' ? `"options": {
        "1": "The importance of practice",
        "2": "How to learn English",
        "3": "The benefits of reading",
        "4": "Why grammar matters",
        "5": "The history of language"
      },
      "distractorReasoning": {
        "1": "이 보기를 선택하면 ~ 오류",
        "2": "...",
        "3": "...",
        "4": "...",
        "5": "..."
      },` : ''}
      "answer": "정답",
      "explanation": "이 글은 ~ 에 대해 설명하고 있습니다. (한국어 해설)",
      "topic": "세부 주제",
      "tags": ["관련태그1", "관련태그2"]
    },
    {
      "question": "밑줄 친 부분의 의미와 가장 가까운 것은?",
      ...
    },
    {
      "question": "빈칸에 들어갈 말로 가장 적절한 것은?",
      ...
    },
    {
      "question": "다음 글의 요지로 가장 적절한 것은?",
      ...
    },
    {
      "question": "다음 중 문법적으로 옳지 않은 문장은?",
      ...
    }
  ]
}

⚠️ 다시 한번 강조: question 필드는 절대로 영어로 작성하지 마세요!
- ❌ "Choose the correct answer" (금지)
- ❌ "What is the main idea?" (금지)
- ✅ "다음 중 알맞은 것을 고르시오." (올바름)
- ✅ "이 글의 주제는 무엇인가?" (올바름)

지금 ${request.count}개의 문제를 생성하세요.
` : `
# 출력 형식 (JSON)
{
  "conceptAnalysis": {
    "mainConcept": "핵심 개념명",
    "subConcepts": ["관련 개념1", "관련 개념2"],
    "curriculumUnit": "${request.grade}-해당단원"
  },
  "problems": [
    {
      "question": "문제 내용",
      ${request.type === 'MULTIPLE_CHOICE' ? `"options": {
        "1": "보기1",
        "2": "보기2",
        "3": "보기3",
        "4": "보기4",
        "5": "보기5"
      },
      "distractorReasoning": {
        "1": "이 보기를 선택하면 ~ 오류",
        "2": "...",
        "3": "...",
        "4": "...",
        "5": "..."
      },` : ''}
      "answer": "정답",
      "explanation": "상세 해설 (단계별로)",
      "topic": "세부 주제",
      "tags": ["관련태그1", "관련태그2"]
    }
  ]
}

지금 ${request.count}개의 문제를 생성하세요.
`

  return basePrompt + mathSpecific + englishSpecific + outputFormat
}

// 채점 프롬프트
export function getGradingPrompt(request: GradeSubmissionRequest): string {
  const subjectName = request.subject === 'MATH' ? '수학' : '영어'
  const typeDesc = {
    'MULTIPLE_CHOICE': '객관식',
    'SHORT_ANSWER': '주관식 (단답형)',
    'ESSAY': '서술형',
    'MIXED': '혼합형'
  }[request.problemType]

  return `
# Role
당신은 정확하고 공정한 ${subjectName} 채점 전문가입니다.
학생의 답안을 분석하고 상세한 피드백을 제공합니다.

# 채점 정보
- 과목: ${subjectName}
- 문제 유형: ${typeDesc}
- 만점: ${request.maxScore || 100}점

# 문제
${request.question}

# 정답
${request.correctAnswer}

# 학생 답안
${request.studentImage ? '(이미지로 제출됨 - 이미지에서 답안을 추출하세요)' : ''}
${request.studentAnswer || '(텍스트 답안 없음)'}

# 채점 지시사항

## 1단계: 답안 추출
- 이미지가 있으면 학생이 작성한 내용을 정확히 읽어서 텍스트로 추출
- 손글씨가 불분명하면 가능한 해석을 시도하되, confidence를 낮게 설정

## 2단계: 정답 비교
${request.problemType === 'MULTIPLE_CHOICE' ? `
- 객관식: 선택한 번호가 정답과 일치하는지 확인
- 정답이면 100점, 오답이면 0점
` : request.problemType === 'SHORT_ANSWER' ? `
- 단답형: 정답과 동일한 의미인지 확인
- 수학: 동치인 표현 허용 (예: x=3과 3=x, 1/2과 0.5)
- 영어: 스펠링 오류는 감점, 의미가 같으면 부분점수 가능
` : `
- 서술형: 핵심 내용 포함 여부, 논리적 전개, 표현의 정확성 평가
- 부분 점수 가능 (0~100)
`}

## 3단계: 오류 분석 (오답인 경우)
- 어떤 개념을 잘못 이해했는지 분석
- 어떤 유형의 실수인지 분류
- 개선을 위한 구체적 조언 제공

## 4단계: 신뢰도 판단
- confidence: 채점 결과에 대한 확신 (0~1)
- 0.85 미만이면 needsReview: true 설정

# 출력 형식 (JSON)
{
  "extractedAnswer": "학생이 작성한 답안 (이미지에서 추출한 경우)",
  "isCorrect": true/false,
  "score": 0-100,
  "confidence": 0.0-1.0,
  "needsReview": true/false,
  "feedback": "학생에게 전달할 피드백 메시지",
  "errorAnalysis": {
    "errorType": "오류 유형 (예: 계산실수, 개념오류, 부호오류 등)" | null,
    "errorDescription": "구체적 오류 설명" | null,
    "conceptMissing": ["부족한 개념1", "개념2"] | null,
    "suggestion": "학습 제안" | null
  },
  "steps": [
    {
      "step": 1,
      "content": "풀이 단계 내용",
      "isCorrect": true/false,
      "feedback": "해당 단계에 대한 피드백"
    }
  ]
}

채점을 시작하세요.
`
}

// 지문 분석 프롬프트
export function getTextAnalysisPrompt(request: AnalyzeTextRequest): string {
  const subjectName = request.subject === 'MATH' ? '수학' : '영어'

  return `
# Role
당신은 교육 콘텐츠 분석 전문가입니다.
주어진 교재/문제집 페이지를 분석하여 학습 정보를 추출합니다.

# 분석 대상
- 과목: ${subjectName}
${request.text ? `
# 텍스트 내용
"""
${request.text}
"""
` : ''}
${request.image ? `
# 이미지
첨부된 이미지를 분석하세요. (교과서, 문제집, 참고서 페이지 등)
` : ''}

# 분석 지시사항
1. 페이지 유형 파악 (개념 설명 / 예제 / 연습문제)
2. 학년 수준 추정 (중1~고3)
3. 단원/주제 파악
4. 다루는 핵심 개념 추출
5. 난이도 범위 추정
6. 이 내용으로 만들 수 있는 문제 유형 제안

# 출력 형식 (JSON)
{
  "pageType": "CONCEPT" | "EXAMPLE" | "EXERCISE",
  "subject": "${request.subject}",
  "grade": "중1" | "중2" | "중3" | "고1" | "고2" | "고3",
  "unit": "단원명",
  "concepts": [
    {
      "name": "개념명",
      "importance": "CORE" | "SUPPORTING" | "ADVANCED"
    }
  ],
  "difficultyRange": {
    "min": 1-5,
    "max": 1-5
  },
  "recommendedProblemTypes": ["문제 유형1", "문제 유형2"],
  "extractedText": "이미지에서 추출한 주요 텍스트 (있는 경우)"
}

분석을 시작하세요.
`
}

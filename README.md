# StudyCoach (공개용 코드 사본)

학원용 학습 관리 SaaS의 소스 코드 일부를 공개용으로 정리한 사본입니다.
운영 데이터, 환경변수, 샘플 학생 데이터, 개발용 스크립트는 빼고 새 이력으로 만들었습니다.

## 주요 기능
- AI 문제 생성과 채점: Gemini API로 수학·영어 변형 문제를 만들고 답안을 채점 (`src/lib/ai`)
- 학생·성적·출결·목표 관리, 분석 대시보드 (`src/app/(dashboard)`)
- 엑셀 업로드와 검증, 템플릿 다운로드 (`src/lib/excel`)
- 문제집 PDF 파싱 (`src/lib/pdf`, `src/app/api/workbook`)
- 토스페이먼츠 빌링키 발급, 정기결제 크론, 해지·결제 내역 (`src/lib/toss.ts`, `src/app/api/billing`, `src/app/api/cron/billing`)
- 학원 단위 계정과 권한, NextAuth 로그인 (`src/auth.ts`, `src/middleware.ts`)

## 기술 스택
Next.js 16 (App Router), React 19, TypeScript, Prisma 5 + PostgreSQL(Supabase), NextAuth, Tailwind CSS, Vercel 배포

## 실행
```bash
cp .env.example .env   # 값은 직접 채워야 합니다
npm install
npx prisma migrate dev
npm run dev
```

랜딩 페이지의 소개 영상 파일은 이 사본에 포함하지 않았습니다.

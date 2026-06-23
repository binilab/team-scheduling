# OurTime (우리시간)

OurTime은 팀플, 동아리, 스터디, 소규모 팀을 위한 일정 조율 서비스입니다. 방을 만들고 링크 또는 6자리 코드로 공유하면 참여자가 가능한 시간을 입력하고, 결과 화면에서 겹치는 시간대를 확인할 수 있습니다.

## Deployment

- Production: _배포 링크 추가 예정_
- Demo: _데모 링크 추가 예정_

## Core Features

- 회원가입 없이 일정 투표 생성
- 날짜 범위, 회의 시간대, 회의 길이, 참여 인원, 마감 시간 설정
- 초대 링크 또는 6자리 코드로 참여
- 생성 완료 화면에서 링크 복사, 코드 복사, QR 확인
- 참여자 이름과 역할 입력
- 드래그 기반 가능 시간 선택
- 마감 시간 이후 수정 제한
- 참여 현황과 겹치는 시간대 히트맵 확인
- 문의 접수 및 간단한 관리자 조회 API

## Tech Stack

- Next.js 15 App Router
- React 19
- TypeScript
- Tailwind CSS 4
- Radix UI primitives
- Supabase
- react-hook-form
- Zod
- Sonner

## Getting Started

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

## Verification

```bash
npm run typecheck
npm run lint
npm run build
```

## Environment Variables

Create `.env.local` from `.env.example`.

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
ADMIN_TOKEN=replace-with-a-long-random-admin-token
```

Optional:

```bash
NEXT_PUBLIC_SITE_URL=https://ourstime.com
NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION=
NEXT_PUBLIC_KAKAO_JS_KEY=
```

Do not commit real Supabase keys or admin tokens.

## Supabase Table Overview

The current app expects these tables. Detailed RLS policies and migration files are planned for a later pass.

- `polls`: poll metadata such as title, invite code, date range, time range, duration, slot size, participant limit, deadline, and timezone
- `participants`: participant name, role, and poll relationship
- `availabilities`: selected time slots grouped by poll, participant, and date
- `support_tickets`: support form submissions and handling status

## Current Status

This repository is in a portfolio hardening phase. The basic product flow is implemented:

1. Create a poll.
2. Share the generated invite link, 6-digit code, or QR code.
3. Enter participant availability.
4. View result heatmap and recommended overlapping slots.

## Planned Improvements

- Supabase schema migrations and RLS policy documentation
- Mobile-first time grid improvements
- Result page refinements, including better empty states and participant summaries
- Landing page copy and visual polish
- Production deployment link and screenshots

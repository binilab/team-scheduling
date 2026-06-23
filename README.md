# OurTime / 우리시간

팀플, 동아리, 스터디를 위한 로그인 없는 팀 일정 조율 서비스

OurTime은 팀원이 각자 가능한 시간을 입력하면 가장 많이 겹치는 시간을 빠르게 확인할 수 있는 웹 서비스입니다. 일정 투표를 만들고, 링크/6자리 코드/QR로 공유하고, 참여자들이 가능한 시간을 입력하면 결과 페이지에서 히트맵과 추천 시간대를 확인할 수 있습니다.

## Deployment

- Deployment: 준비 중
- Status: 일정 생성, 공유, 참여, 결과 확인 플로우 구현 완료

## Overview

회의 시간을 정할 때 단톡방에서 가능한 시간을 하나씩 물어보면 정리가 어렵습니다. OurTime은 방장이 일정 투표를 만든 뒤 초대 링크나 참여 코드로 공유하고, 팀원은 이름만 입력해 가능한 시간을 선택하는 방식으로 전체 흐름을 단순화합니다.

결과 페이지에서는 참여자의 가능 시간이 히트맵으로 표시되고, 연속 가능한 시간대를 기준으로 추천 시간이 정리됩니다.

## Preview

<table>
  <tr>
    <td width="50%">
      <strong>Landing</strong><br />
      <sub>서비스 소개와 일정 만들기 진입 화면</sub><br /><br />
      <img src="docs/screenshots/landing.png" alt="OurTime landing page" />
    </td>
    <td width="50%">
      <strong>Create Poll</strong><br />
      <sub>제목, 날짜 범위, 시간대, 회의 길이, 참여 인원 설정</sub><br /><br />
      <img src="docs/screenshots/create.png" alt="Create schedule poll page" />
    </td>
  </tr>
  <tr>
    <td width="50%">
      <strong>Share</strong><br />
      <sub>일정 생성 후 링크, 6자리 코드, QR 공유</sub><br /><br />
      <img src="docs/screenshots/share.png" alt="Poll share card" />
    </td>
    <td width="50%">
      <strong>Availability</strong><br />
      <sub>참여자가 드래그로 가능한 시간 선택</sub><br /><br />
      <img src="docs/screenshots/availability.png" alt="Availability input grid" />
    </td>
  </tr>
  <tr>
    <td colspan="2">
      <strong>Result Heatmap</strong><br />
      <sub>겹치는 가능 시간과 추천 시간 확인</sub><br /><br />
      <img src="docs/screenshots/result.png" alt="Result heatmap page" />
    </td>
  </tr>
</table>

## Problem

팀플, 스터디, 동아리에서는 여러 명의 회의 가능 시간을 빠르게 모아야 하는 일이 자주 생깁니다. 하지만 카카오톡이나 단톡방에서 시간을 정하면 다음 문제가 반복됩니다.

- 각자의 가능 시간이 메시지로 흩어져 한눈에 보기 어렵습니다.
- 가능한 시간대를 다시 표로 정리해야 합니다.
- 참여자가 많아질수록 겹치는 시간을 찾는 데 시간이 오래 걸립니다.
- 회원가입이나 설치 없이 바로 쓸 수 있는 가벼운 도구가 필요합니다.

OurTime은 이 과정을 링크 공유와 시간 선택 그리드로 단순화하는 데 초점을 맞췄습니다.

## Core Features

- 회원가입 없는 일정 투표 생성
- 링크, 6자리 코드, QR 공유
- 참여자 이름과 역할 입력
- 드래그 기반 가능 시간 선택
- 마감 시간 이후 수정 제한
- 히트맵 기반 결과 확인
- 추천 시간 Top 3 표시
- 문의 접수 및 관리자 조회 기능

## User Flow

1. 일정 만들기
2. 링크 또는 6자리 코드 공유
3. 참여자 가능 시간 입력
4. 결과 히트맵 확인

## Tech Stack

- Next.js 15 App Router
- React 19
- TypeScript
- Tailwind CSS
- Supabase
- react-hook-form
- Zod
- Sonner
- Radix UI 기반 컴포넌트

## Data Model

| Table | Description |
| --- | --- |
| `polls` | 일정 투표 정보. 제목, 초대 코드, 날짜 범위, 시간대, 회의 길이, 참여 인원, 마감 시간 등을 저장합니다. |
| `participants` | 참여자 정보. 투표별 참여자 이름과 역할을 저장합니다. |
| `availabilities` | 참여자별 가능 시간. 날짜별 선택 슬롯을 저장하고 결과 히트맵 집계에 사용합니다. |
| `support_tickets` | 문의 접수 정보. 사용자 문의와 처리 상태를 저장합니다. |

## Getting Started

```bash
npm install
cp .env.example .env.local
npm run dev
```

개발 서버 실행 후 `http://localhost:3000`에서 확인할 수 있습니다.

## Environment Variables

`.env.example`을 기준으로 `.env.local`을 생성합니다.

| Name | Required | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Required | Supabase 프로젝트 URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Required | 클라이언트에서 사용하는 Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Required | 관리자 API에서 사용하는 service role key |
| `ADMIN_TOKEN` | Required | 관리자 조회 API 보호용 토큰 |
| `NEXT_PUBLIC_SITE_URL` | Optional | 배포 환경의 공개 사이트 URL |
| `NEXT_PUBLIC_KAKAO_JS_KEY` | Optional | Kakao JavaScript SDK 키 |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | Optional | Google Search Console 인증 값 |

실제 Supabase 키와 관리자 토큰은 저장소에 커밋하지 않습니다.

## Verification

```bash
npm run typecheck
npm run lint
npm run build
```

현재 프로젝트 상태 기준으로 typecheck, lint, build 통과를 확인했습니다.

## What I Focused On

- 사용자가 일정 생성부터 결과 확인까지 막히지 않도록 전체 플로우 정리
- 일정 생성, 공유, 참여, 결과 확인 흐름 구현
- Supabase 기반 일정/참여자/가능 시간 데이터 저장
- 결과 히트맵 집계와 색상 표시
- 모바일 우선 UI 개선과 반응형 화면 구성
- 포트폴리오에서 서비스 흐름이 바로 보이도록 README와 스크린샷 정리

## Roadmap

- Supabase migration/RLS 문서화
- 모바일 시간 선택 UX 추가 개선
- 배포 환경 정리
- 결과 공유 기능 개선
- 테스트 코드 추가

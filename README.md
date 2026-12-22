# OurTime / 우리시간

팀플이나 스터디 시간을 정할 때 쓰는 웹 서비스입니다. 단톡방에서 되는 시간을 하나씩 물어보면 정리하기가 어려워서, 각자 되는 시간을 칠하면 겹치는 시간이 바로 보이게 만들었습니다. 로그인은 필요 없습니다.

| 되는 시간 칠하기 | 겹치는 시간 보기 |
| --- | --- |
| ![가능한 시간을 드래그로 고르는 화면](docs/screenshots/availability.png) | ![겹치는 시간을 색으로 보여주는 결과 화면](docs/screenshots/result.png) |

1. 날짜 범위와 회의 길이를 정해서 일정을 만듭니다.
2. 링크, 6자리 코드, QR 중 편한 걸로 공유합니다.
3. 팀원은 이름만 넣고 되는 시간을 드래그로 고릅니다.
4. 결과 화면에서 많이 겹치는 시간과 추천 시간 3개를 봅니다.

마감 시간을 정해 두면 그 뒤로는 고칠 수 없습니다. 다른 화면은 [스크린샷 폴더](docs/screenshots)에 있습니다.

## 실행

Next.js 15, TypeScript, Tailwind CSS, Supabase를 썼습니다.

```bash
npm install
cp .env.example .env.local
npm run dev
```

`.env.local`에는 `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, 관리자 화면용 `ADMIN_TOKEN`이 필요합니다. 카카오 공유 키 같은 나머지는 없어도 됩니다.

## 더 해야 할 것

- 테스트 코드
- 휴대폰에서 시간 고르는 화면 다듬기
- Supabase 테이블과 권한 설정 정리

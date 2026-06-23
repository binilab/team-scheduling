import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "투표 만들기 | 우리시간",
  description:
    "날짜 범위, 회의 시간대, 참여 인원, 마감 시간을 설정하고 초대 링크와 6자리 코드를 생성하세요.",
}

export default function CreateLayout({ children }: { children: React.ReactNode }) {
  return children
}

"use client"

import { JoinPollCard } from "@/components/join-poll-card"
import { useAppSettings } from "@/components/app-providers"

export default function JoinPage() {
  const { language } = useAppSettings()
  const isEn = language === "en"

  return (
    <main className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-20 flex items-center justify-center">
        <div className="w-full max-w-md space-y-6">
          <div className="space-y-2 text-center">
            <span className="chip-accent mx-auto">
              {isEn ? "Join with link / code" : "링크 · 코드로 참여"}
            </span>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">
              {isEn ? "Join a poll" : "투표 참여하기"}
            </h1>
            <p className="text-muted-foreground text-sm">
              {isEn
                ? "Paste the invite link or 6-digit code to join right away."
                : "받은 링크나 6자리 코드를 입력하면 바로 참여할 수 있어요."}
            </p>
          </div>

          <JoinPollCard className="w-full" />
        </div>
      </div>
    </main>
  )
}

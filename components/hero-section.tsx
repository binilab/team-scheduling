"use client"

import Link from "next/link"
import { ArrowRight, Sparkles } from "lucide-react"

import { useAppSettings } from "@/components/app-providers"
import { JoinPollCard } from "@/components/join-poll-card"
import { Button } from "@/components/ui/button"

export function HeroSection() {
  const { language } = useAppSettings()
  const isEn = language === "en"

  return (
    <section className="grid gap-6 lg:grid-cols-[1fr_360px] lg:items-start">
      <div className="space-y-5">
        <div className="inline-flex items-center gap-2 rounded-full border border-amber-200/70 bg-amber-100/60 px-3 py-1.5 text-sm font-medium text-amber-700">
          <Sparkles className="h-4 w-4" />
          {isEn ? "Start without signup" : "가입 없이 바로 시작"}
        </div>
        <div className="space-y-3">
          <h1 className="text-4xl font-semibold tracking-tight lg:text-6xl">
            {isEn ? "Find the best team time" : "팀플 시간, 빠르게 정리"}
          </h1>
          <p className="max-w-xl text-lg text-muted-foreground">
            {isEn
              ? "Create a poll, share the invite link or 6-digit code, and collect availability in one flow."
              : "투표를 만들고 초대 링크나 6자리 코드를 공유해 가능한 시간을 한 번에 모으세요."}
          </p>
        </div>
        <Button asChild size="lg" className="gap-2">
          <Link href="/create">
            {isEn ? "Create poll" : "투표 만들기"}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>

      <JoinPollCard />
    </section>
  )
}

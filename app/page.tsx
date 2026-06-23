"use client"

import Link from "next/link"
import {
  ArrowRight,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Hash,
  Link2,
  Share2,
  Users,
} from "lucide-react"

import { useAppSettings } from "@/components/app-providers"
import { Button } from "@/components/ui/button"

const heatLevels = [1, 2, 4, 5, 3, 0, 1, 3, 5, 4, 2, 0, 2, 4, 5, 1, 3, 5, 4, 2]

function heatClass(level: number) {
  if (level === 0) return "bg-slate-100"
  if (level === 1) return "bg-blue-100"
  if (level === 2) return "bg-blue-200"
  if (level === 3) return "bg-blue-300"
  if (level === 4) return "bg-blue-500"
  return "bg-blue-600"
}

export default function HomePage() {
  const { language } = useAppSettings()
  const isEn = language === "en"

  const steps = isEn
    ? [
        { icon: CalendarDays, title: "Create a poll", desc: "Pick the dates, time range, and meeting length." },
        { icon: Share2, title: "Share the link", desc: "Send a link, 6-digit code, or QR — no signup." },
        { icon: BarChart3, title: "Find the best time", desc: "See overlapping availability at a glance." },
      ]
    : [
        { icon: CalendarDays, title: "일정 만들기", desc: "날짜, 시간대, 회의 길이를 정해요." },
        { icon: Share2, title: "링크 공유하기", desc: "링크·6자리 코드·QR로 바로 초대해요." },
        { icon: BarChart3, title: "겹치는 시간 확인하기", desc: "가장 많이 겹치는 시간을 한눈에 봐요." },
      ]

  return (
    <main className="min-h-screen bg-background">
      {/* HERO */}
      <section className="mx-auto max-w-6xl px-5 pb-16 pt-14 sm:pt-20 lg:pb-24">
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="space-y-7">
            <span className="chip-accent">
              {isEn ? "Free · No signup" : "가입 없이 · 1분이면 끝"}
            </span>
            <h1 className="text-[2.6rem] font-bold leading-[1.1] tracking-tight text-foreground sm:text-6xl lg:text-[4.2rem]">
              {isEn ? (
                <>
                  Plan team time
                  <br />
                  in one minute
                </>
              ) : (
                <>
                  팀플 시간,
                  <br />
                  1분이면 정리 끝
                </>
              )}
            </h1>
            <p className="max-w-xl text-lg leading-8 text-muted-foreground">
              {isEn
                ? "Share a link and your teammates fill in when they're free. The most overlapping time shows up instantly."
                : "링크를 공유하면 팀원들이 가능한 시간을 입력하고, 가장 많이 겹치는 시간을 바로 확인할 수 있어요."}
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" className="px-7">
                <Link href="/create">
                  {isEn ? "Create schedule" : "일정 만들기"}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="px-7">
                <Link href="/join">
                  <Hash className="h-4 w-4" />
                  {isEn ? "Join with code" : "코드로 참여하기"}
                </Link>
              </Button>
            </div>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 text-sm text-muted-foreground">
              {[
                isEn ? "No login" : "로그인 불필요",
                isEn ? "Link + QR share" : "링크 · QR 공유",
                isEn ? "Mobile ready" : "모바일 최적화",
              ].map((item) => (
                <span key={item} className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-primary" />
                  {item}
                </span>
              ))}
            </div>
          </div>

          {/* preview mockup */}
          <div className="surface-card p-5">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-muted-foreground">{isEn ? "Invite" : "초대장"}</p>
                <h2 className="mt-0.5 text-xl font-bold text-foreground">{isEn ? "Study sprint" : "스터디 회의"}</h2>
              </div>
              <span className="chip-neutral">6/24 – 6/26 · 60m</span>
            </div>

            <div className="surface-flat p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-sm font-semibold text-foreground">{isEn ? "Availability" : "가능 시간"}</span>
                <span className="text-xs text-muted-foreground">{isEn ? "5 responses" : "응답 5명"}</span>
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {heatLevels.map((level, index) => (
                  <div key={index} className={`h-8 rounded-md ${heatClass(level)}`} />
                ))}
              </div>
            </div>

            <div className="mt-3 grid grid-cols-[1fr_auto] gap-3">
              <div className="surface-flat flex items-center gap-2 px-4 py-3">
                <Link2 className="h-4 w-4 text-muted-foreground" />
                <span className="truncate text-sm text-muted-foreground">ourstime.com/poll/…</span>
              </div>
              <div className="surface-flat flex items-center gap-2 px-4 py-3">
                <span className="text-xs font-medium text-muted-foreground">{isEn ? "Code" : "코드"}</span>
                <span className="font-mono text-sm font-bold tracking-[0.18em] text-foreground">428931</span>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-3">
              {[
                { icon: CalendarDays, label: isEn ? "3 days" : "3일" },
                { icon: Clock3, label: "09–18" },
                { icon: Users, label: isEn ? "5 people" : "5명" },
              ].map((item) => (
                <div key={item.label} className="surface-flat flex flex-col items-center gap-1 py-3 text-sm font-medium text-foreground">
                  <item.icon className="h-4 w-4 text-muted-foreground" />
                  {item.label}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="mx-auto max-w-6xl px-5 py-16">
        <div className="mb-10 max-w-2xl">
          <span className="chip-neutral mb-3">{isEn ? "How it works" : "이용 방법"}</span>
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {isEn ? "Three steps to a decided time" : "세 단계로 시간 확정"}
          </h2>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {steps.map((step, index) => (
            <div key={step.title} className="surface-card p-6">
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent text-primary">
                  <step.icon className="h-5 w-5" />
                </div>
                <span className="text-sm font-bold text-muted-foreground/60">0{index + 1}</span>
              </div>
              <h3 className="mt-5 text-lg font-bold text-foreground">{step.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="mx-auto max-w-6xl px-5 pb-24">
        <div className="surface-muted flex flex-col items-center gap-5 px-6 py-14 text-center">
          <h2 className="max-w-xl text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {isEn ? "Find your team's time now" : "지금 팀의 시간을 정해보세요"}
          </h2>
          <p className="max-w-md text-muted-foreground">
            {isEn ? "No account, no install — just one link." : "가입도 설치도 없이, 링크 하나면 충분해요."}
          </p>
          <Button asChild size="lg" className="px-8">
            <Link href="/create">
              {isEn ? "Create schedule" : "일정 만들기"}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>
    </main>
  )
}

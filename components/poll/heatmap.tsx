"use client"

import { useMemo, Fragment } from "react"
import { format } from "date-fns"
import { cn } from "@/lib/utils"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Star, Users } from "lucide-react"
import { useAppSettings } from "@/components/app-providers"
import {
  addDaysToYmd,
  formatMonthDayWeekday,
  formatMonthDayWeekdayTime,
  formatYearMonthDay,
  getTimeZoneForLanguage,
  zonedDateFromYmd,
  zonedDateFromYmdTime,
} from "@/lib/date-format"

interface HeatmapProps {
  poll: {
    id: string
    start_date: string
    end_date: string
    start_time: string
    end_time: string
    duration: number
    slot_minutes?: number | null
    timezone?: string | null
  }
  participants: {
    id: string
    name: string
    role: string // 'leader' | 'member'
    weight?: number | null
  }[]
  availabilities: {
    participant_id: string
    date: string
    slots: string[]
  }[]
}

function normalizeDateKey(value: string) {
  if (!value) return ""
  return value.length >= 10 ? value.slice(0, 10) : value
}

function normalizeSlotTime(value: string) {
  if (!value) return ""
  const time = value.includes("T") ? value.split("T")[1] : value
  return time.length >= 5 ? time.slice(0, 5) : time
}

function normalizeSlots(slots: unknown) {
  if (Array.isArray(slots)) return slots.map((slot) => normalizeSlotTime(String(slot))).filter(Boolean)
  if (typeof slots === "string") {
    const trimmed = slots.trim()
    if (!trimmed) return []
    if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
      try {
        const parsed = JSON.parse(trimmed)
        return Array.isArray(parsed) ? parsed.map((slot) => normalizeSlotTime(String(slot))).filter(Boolean) : []
      } catch {
        return trimmed.split(",").map((slot) => normalizeSlotTime(slot.trim())).filter(Boolean)
      }
    }
    return trimmed.split(",").map((slot) => normalizeSlotTime(slot.trim())).filter(Boolean)
  }
  return []
}

export function Heatmap({ poll, availabilities }: HeatmapProps) {
  const { language } = useAppSettings()
  const timeZone = poll.timezone ?? getTimeZoneForLanguage(language)
  const t =
    language === "en"
      ? {
          rank: "Pick",
          best: "Best picks",
          minPeople: "min people available",
          overview: "Availability overview",
          score: "score",
          emptyTitle: "No availability yet",
          emptyDescription: "The heatmap will fill in after participants save their available times.",
        }
      : {
          rank: "순위 추천",
          best: "베스트 추천",
          minPeople: "최소 참여 가능",
          overview: "전체 가능 시간 현황",
          score: "점",
          emptyTitle: "아직 입력된 가능 시간이 없습니다",
          emptyDescription: "참여자가 가능한 시간을 저장하면 히트맵이 채워집니다.",
        }

  // 1. 데이터 가공 및 점수 계산 로직
  const { timeSlots, days, scoreMap, maxScore, bestSlots, totalSelectedSlots } = useMemo(() => {
    // 날짜/시간 축 생성
    const startDateKey = formatYearMonthDay(poll.start_date, language, timeZone)
    const endDateKey = formatYearMonthDay(poll.end_date, language, timeZone)
    const days: string[] = []
    let curr = startDateKey
    while (curr <= endDateKey) {
      days.push(curr)
      curr = addDaysToYmd(curr, 1)
    }

    const storedSlotMinutes =
      typeof window === "undefined" ? NaN : Number(localStorage.getItem(`poll:${poll.id}:slotMinutes`) || "")
    const slotMinutes =
      poll.slot_minutes ?? (Number.isFinite(storedSlotMinutes) && storedSlotMinutes > 0 ? storedSlotMinutes : 30)
    const timeSlots: string[] = []
    const [startH, startM] = poll.start_time.split(':').map(Number)
    const [endH, endM] = poll.end_time.split(':').map(Number)
    let t = new Date().setHours(startH, startM, 0, 0)
    const e = new Date().setHours(endH, endM, 0, 0)
    while (t < e) {
      timeSlots.push(format(new Date(t), 'HH:mm'))
      t = new Date(t).setMinutes(new Date(t).getMinutes() + slotMinutes)
    }

    // 점수 계산 (히트맵용)
    const scoreMap: Record<string, number> = {} // "2024-01-01_10:00" -> score
    const countMap: Record<string, number> = {} // 단순 인원수
    let maxScore = 0

    availabilities.forEach(av => {
      const weight = 1
      const dateKey = normalizeDateKey(av.date)
      const slots = normalizeSlots(av.slots)

      slots.forEach((time: string) => {
        const timeKey = normalizeSlotTime(time)
        if (!dateKey || !timeKey) return
        const key = `${dateKey}_${timeKey}`
        scoreMap[key] = (scoreMap[key] || 0) + weight
        countMap[key] = (countMap[key] || 0) + 1
        if (scoreMap[key] > maxScore) maxScore = scoreMap[key]
      })
    })

    // 베스트 시간 추천 알고리즘 (연속된 시간 찾기)
    const requiredSlots = Math.ceil(poll.duration / slotMinutes)
    const candidates: { date: string; time: string; score: number; count: number }[] = []

    days.forEach(day => {
      const dateStr = day
      for (let i = 0; i <= timeSlots.length - requiredSlots; i++) {
        let currentIntervalScore = 0
        let minCount = 999
        let valid = true

        // 연속된 구간 검사
        for (let j = 0; j < requiredSlots; j++) {
          const key = `${dateStr}_${timeSlots[i + j]}`
          const s = scoreMap[key] || 0
          const c = countMap[key] || 0
          
          if (s === 0) { valid = false; break; } // 중간에 빈 시간이 있으면 탈락
          currentIntervalScore += s
          if (c < minCount) minCount = c
        }

        if (valid) {
          candidates.push({
            date: dateStr,
            time: timeSlots[i],
            score: currentIntervalScore,
            count: minCount
          })
        }
      }
    })

    // 점수 높은 순 정렬 후 상위 3개
    candidates.sort((a, b) => b.score - a.score)
    const bestSlots = candidates.slice(0, 3)
    const totalSelectedSlots = Object.values(countMap).reduce((total, count) => total + count, 0)

    return { timeSlots, days, scoreMap, maxScore, bestSlots, totalSelectedSlots }
  }, [poll, availabilities, language, timeZone])

  const getHeatClass = (score: number) => {
    if (!score || maxScore === 0) return "bg-muted/30"
    const ratio = score / maxScore
    if (ratio >= 0.8) return "bg-primary"
    if (ratio >= 0.6) return "bg-primary/80"
    if (ratio >= 0.4) return "bg-primary/60"
    if (ratio >= 0.2) return "bg-primary/40"
    return "bg-primary/25"
  }

  return (
    <div className="space-y-8">
      {totalSelectedSlots === 0 && (
        <div className="rounded-md border border-dashed bg-muted/20 p-6 text-center">
          <p className="font-medium">{t.emptyTitle}</p>
          <p className="mt-1 text-sm text-muted-foreground">{t.emptyDescription}</p>
        </div>
      )}

      {/* 베스트 추천 섹션 */}
      {bestSlots.length > 0 && (
        <div className="grid gap-4 md:grid-cols-3">
          {bestSlots.map((slot, index) => (
            <Card key={index} className={cn("border-2", index === 0 ? "border-primary" : "")}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground flex justify-between">
                  {index + 1}
                  {t.rank}
                  {index === 0 && <Star className="h-4 w-4 fill-primary text-primary" />}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {formatMonthDayWeekdayTime(zonedDateFromYmdTime(slot.date, slot.time, timeZone), language, timeZone)}
                </div>
                <div className="text-xs text-muted-foreground mt-1 flex items-center">
                  <Users className="h-3 w-3 mr-1" />
                  {t.minPeople} {slot.count}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* 히트맵 그리드 */}
      <div className="rounded-md border p-4 bg-white/50 overflow-x-auto dark:bg-slate-900/60 dark:border-slate-700/60">
        <h3 className="font-semibold mb-4">{t.overview}</h3>
        <div className="grid" style={{ gridTemplateColumns: `auto repeat(${days.length}, minmax(80px, 1fr))` }}>
           {/* 헤더 */}
           <div className="p-2"></div>
           {days.map(d => (
             <div key={d} className="text-center p-2 text-sm font-medium border-b">
               {formatMonthDayWeekday(zonedDateFromYmd(d, timeZone), language, timeZone)}
             </div>
           ))}

           {/* 바디 */}
           {timeSlots.map(time => (
             <Fragment key={time}>
                <div className="text-xs text-right p-2 text-muted-foreground">{time}</div>
                {days.map(d => {
                  const key = `${d}_${time}`
                  const score = scoreMap[key] || 0
                  return (
                    <div
                      key={key}
                      className={cn(
                        "m-0.5 rounded-sm h-8 transition-all hover:ring-2 ring-primary/50 relative group",
                        getHeatClass(score),
                      )}
                    >
                      {score > 0 && (
                         <div className="opacity-0 group-hover:opacity-100 absolute -top-8 left-1/2 -translate-x-1/2 bg-black text-white text-[10px] px-2 py-1 rounded whitespace-nowrap z-10 pointer-events-none">
                           {score}
                           {t.score}
                         </div>
                      )}
                    </div>
                  )
                })}
             </Fragment>
           ))}
        </div>
      </div>
    </div>
  )
}

"use client"

export const runtime = "edge"

import { use, useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import { Heatmap } from "@/components/poll/heatmap"
import { Button } from "@/components/ui/button"
import { Loader2, Share2 } from "lucide-react"
import { toast } from "sonner"
import { useRouter } from "next/navigation"
import { useAppSettings } from "@/components/app-providers"
import { formatDateTime, getTimeZoneForLanguage } from "@/lib/date-format"

type PollData = {
  id: string
  title: string
  start_date: string
  end_date: string
  start_time: string
  end_time: string
  duration: number
  slot_minutes?: number | null
  participant_limit?: number | null
  deadline?: string | null
  timezone?: string | null
}

type ParticipantData = {
  id: string
  name: string
  role: string
  weight?: number | null
}

type AvailabilityData = {
  participant_id: string
  date: string
  slots: string[]
}

type ResultData = {
  poll: PollData
  participants: ParticipantData[]
  availabilities: AvailabilityData[]
}

export default function ResultPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: pollId } = use(params)
  
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState<ResultData | null>(null)
  
  const router = useRouter()
  const { language } = useAppSettings()
  const t =
    language === "en"
      ? {
          back: "Back",
          loadingFail: "Unable to load data.",
          participants: "responses so far",
          deadline: "Deadline:",
          closed: "(closed)",
          edit: "Edit my availability",
          copy: "Copy invite link",
          linkCopied: "Invite link copied!",
          copyIcon: "Copy invite link",
          subtitle: "Live availability view",
          legend: "Availability count:",
          legendHelp: "Darker means more people are available.",
          people: "people",
          pollMissing: "This poll does not exist.",
        }
      : {
          back: "뒤로가기",
          loadingFail: "데이터를 불러올 수 없습니다.",
          participants: "명이 참여했습니다.",
          deadline: "마감:",
          closed: "(마감됨)",
          edit: "내 시간 수정하기",
          copy: "초대 링크 복사",
          linkCopied: "초대 링크가 복사되었습니다!",
          copyIcon: "초대 링크 복사",
          subtitle: "현재 저장된 가능 시간 결과",
          legend: "가능 인원 수:",
          legendHelp: "색이 진할수록 그 시간에 가능한 인원이 많아요",
          people: "명",
          pollMissing: "존재하지 않는 방입니다.",
        }
  const safeBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back()
    } else {
      router.push(`/poll/${pollId}`)
    }
  }

  useEffect(() => {
    async function fetchData() {
      const [pollResult, participantsResult, availabilitiesResult] = await Promise.all([
        supabase.from("polls").select("*").eq("id", pollId).single(),
        supabase.from("participants").select("id,name,role").eq("poll_id", pollId),
        supabase.from("availabilities").select("participant_id,date,slots").eq("poll_id", pollId),
      ])

      if (pollResult.error) {
        console.error("Error fetching poll:", pollResult.error)
        setData(null)
        setLoading(false)
        return
      }

      if (participantsResult.error) {
        console.error("Error fetching participants:", participantsResult.error)
      }
      if (availabilitiesResult.error) {
        console.error("Error fetching availabilities:", availabilitiesResult.error)
      }

      if (pollResult.data) {
        setData({
          poll: pollResult.data as PollData,
          participants: (participantsResult.data ?? []) as ParticipantData[],
          availabilities: (availabilitiesResult.data ?? []) as AvailabilityData[],
        })
      }
      setLoading(false)
    }
    fetchData()
  }, [pollId])

  const copyLink = () => {
    const url = `${window.location.origin}/poll/${pollId}`
    navigator.clipboard.writeText(url)
    toast.success(t.linkCopied)
  }

  if (loading) return <div className="flex h-screen items-center justify-center"><Loader2 className="animate-spin" /></div>
  if (!data) return <div className="p-8 text-center">{t.pollMissing || t.loadingFail}</div>

  const deadline = data.poll?.deadline ? new Date(data.poll.deadline) : null
  const timeZone = data.poll?.timezone ?? getTimeZoneForLanguage(language)
  const isClosed = deadline ? Date.now() > deadline.getTime() : false
  const participantLimit = data.poll.participant_limit ?? data.participants.length
  const responsePercent =
    participantLimit > 0 ? Math.min(100, Math.round((data.participants.length / participantLimit) * 100)) : 0

  return (
    <div className="container max-w-5xl mx-auto py-10 px-4">
      <div className="mb-6">
        <Button variant="ghost" onClick={safeBack}>
          ← {t.back}
        </Button>
      </div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold">
            {language === "en" ? `${data.poll.title} Results` : `${data.poll.title} 결과`}
          </h1>
          <p className="text-muted-foreground">
            {language === "en"
              ? `${data.participants.length} ${t.participants}`
              : `현재까지 ${data.participants.length}${t.participants}`}
          </p>
          {deadline && (
            <p className="text-xs text-muted-foreground mt-1">
              {t.deadline} {formatDateTime(deadline, language, timeZone)} {isClosed ? t.closed : ""}
            </p>
          )}
        </div>
        <div className="flex gap-2">
           <Button variant="outline" onClick={() => router.push(`/poll/${pollId}`)} disabled={isClosed}>
             {t.edit}
           </Button>
           <Button onClick={copyLink}>
             <Share2 className="mr-2 h-4 w-4" />
             {t.copy}
           </Button>
        </div>
      </div>

      {/* stats */}
      <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
        <div className="surface-card p-4">
          <p className="text-xs font-medium text-muted-foreground">{language === "en" ? "Participants" : "참여자"}</p>
          <p className="mt-1 text-2xl font-bold text-foreground">{data.participants.length}{language === "en" ? "" : "명"}</p>
        </div>
        <div className="surface-card p-4">
          <p className="text-xs font-medium text-muted-foreground">{language === "en" ? "Response rate" : "응답률"}</p>
          <p className="mt-1 text-2xl font-bold text-foreground">{responsePercent}%</p>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-primary" style={{ width: `${responsePercent}%` }} />
          </div>
        </div>
        <div className="surface-card col-span-2 p-4 sm:col-span-1">
          <p className="text-xs font-medium text-muted-foreground">{language === "en" ? "Date range" : "기간"}</p>
          <p className="mt-1 text-sm font-semibold text-foreground">{data.poll.start_date} ~ {data.poll.end_date}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">{data.poll.duration}{language === "en" ? " min meeting" : "분 회의"}</p>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold">
            {language === "en" ? "Results" : "결과 보기"}
          </h2>
          <p className="text-sm text-muted-foreground">{t.subtitle}</p>
        </div>
        <div className="surface-card p-5 space-y-5">
          <Heatmap 
            poll={data.poll} 
            participants={data.participants} 
            availabilities={data.availabilities} 
          />
          <div className="space-y-1">
            <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
              <span className="text-foreground font-medium">{t.legend}</span>
              <div className="flex items-center gap-1">
                <span>0{t.people}</span>
                <div className="flex gap-0.5">
                  <div className="w-4 h-4 rounded bg-primary/20" />
                  <div className="w-4 h-4 rounded bg-primary/40" />
                  <div className="w-4 h-4 rounded bg-primary/60" />
                  <div className="w-4 h-4 rounded bg-primary/80" />
                  <div className="w-4 h-4 rounded bg-primary" />
                </div>
                <span>
                  {data.participants.length}
                  {t.people}
                </span>
              </div>
            </div>
            <p className="text-[11px] text-muted-foreground/70 text-center">{t.legendHelp}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

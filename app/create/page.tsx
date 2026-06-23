"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, useWatch } from "react-hook-form"
import { z } from "zod"
import { CalendarIcon, Clock, Loader2, Users } from "lucide-react"
import { ko } from "date-fns/locale"

import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { PollCreatedCard } from "@/components/poll-created-card"
import { useAppSettings } from "@/components/app-providers"
import { formatDateTimeInput, formatYearMonthDay, getTimeZoneForLanguage, zonedTimeToUtc } from "@/lib/date-format"
import { cn } from "@/lib/utils"
import { createPoll, DEFAULT_SLOT_MINUTES, isValidTimeRange } from "@/lib/poll-create"
import { toast } from "sonner"

const formSchema = z.object({
  title: z.string().trim().refine((value) => value.length === 0 || value.length >= 2, {
    message: "제목은 2글자 이상 입력해주세요.",
  }),
  dateRange: z.object({
    from: z.date({ required_error: "시작 날짜를 선택해주세요." }),
    to: z.date({ required_error: "종료 날짜를 선택해주세요." }),
  }),
  startTime: z.string().regex(/^\d{2}:\d{2}$/),
  endTime: z.string().regex(/^\d{2}:\d{2}$/),
  duration: z.string(),
  participantLimit: z.coerce.number().min(1).max(99),
  deadline: z.string().optional(),
})

type CreateFormValues = z.infer<typeof formSchema>

type CreatedPollState = {
  id: string
  code: string
  inviteLink: string
}

function getDefaultDateRange() {
  const today = new Date()
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  const end = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 2)
  return { from: start, to: end }
}

function getAutoTitle(language: "ko" | "en", startDate?: Date) {
  if (!startDate) return language === "en" ? "Team meeting schedule" : "팀플 회의 일정"
  return language === "en"
    ? `Team meeting (${startDate.getMonth() + 1}/${startDate.getDate()})`
    : `팀플 회의 (${startDate.getMonth() + 1}/${startDate.getDate()})`
}

export default function CreatePollPage() {
  const router = useRouter()
  const { language } = useAppSettings()
  const timeZone = getTimeZoneForLanguage(language)
  const [isLoading, setIsLoading] = useState(false)
  const [deadlineTouched, setDeadlineTouched] = useState(false)
  const [createdPoll, setCreatedPoll] = useState<CreatedPollState | null>(null)

  const isEn = language === "en"
  const t = isEn
    ? {
        back: "Back",
        title: "Create a meeting poll",
        subtitle: "Set the dates, time range, and sharing options in one flow.",
        nameLabel: "Schedule title",
        nameHint: "Leave it blank to use an automatic title.",
        namePlaceholder: "e.g. Capstone meeting #1",
        dateLabel: "Date range",
        dateHint: "Choose the dates your team can vote on.",
        dateRequired: "Select date range",
        timeRangeLabel: "Meeting time range",
        timeRangeHint: "The availability grid will only show this range.",
        startTime: "Start",
        endTime: "End",
        participantLabel: "Expected participants",
        participantHint: "Used for context and admin review.",
        deadlineLabel: "Deadline",
        deadlineHint: "Edits are locked after this time.",
        durationLabel: "Meeting length",
        durationHint: "Recommendations are based on continuous slots of this length.",
        create: "Create invite link",
        creating: "Creating...",
        createSuccess: "Poll created.",
        createError: "Failed to create the poll.",
        timeRangeError: "End time must be later than start time.",
        another: "Create another poll",
      }
    : {
        back: "뒤로가기",
        title: "새 일정 투표 만들기",
        subtitle: "날짜, 회의 시간대, 공유 정보를 한 번에 설정하세요.",
        nameLabel: "일정 제목",
        nameHint: "비워두면 날짜 기준으로 자동 제목이 저장됩니다.",
        namePlaceholder: "예: 캡스톤 디자인 1차 회의",
        dateLabel: "날짜 범위",
        dateHint: "팀원들이 선택할 날짜 범위를 지정해주세요.",
        dateRequired: "날짜 범위 선택",
        timeRangeLabel: "회의 시간대",
        timeRangeHint: "시간 선택 그리드는 이 범위만 보여줍니다.",
        startTime: "시작",
        endTime: "종료",
        participantLabel: "참여 인원",
        participantHint: "예상 참여 인원으로 기록됩니다.",
        deadlineLabel: "마감 시간",
        deadlineHint: "마감 이후에는 시간 입력이 잠깁니다.",
        durationLabel: "회의 길이",
        durationHint: "이 길이만큼 연속 가능한 시간대를 추천합니다.",
        create: "초대 링크 만들기",
        creating: "생성 중...",
        createSuccess: "투표가 생성되었습니다.",
        createError: "투표 생성 중 오류가 발생했습니다.",
        timeRangeError: "종료 시간이 시작 시간보다 늦어야 합니다.",
        another: "새 투표 만들기",
      }

  const form = useForm<CreateFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      dateRange: getDefaultDateRange(),
      startTime: "09:00",
      endTime: "22:00",
      duration: "60",
      participantLimit: 4,
      deadline: "",
    },
  })

  const dateRange = useWatch({ control: form.control, name: "dateRange" })

  useEffect(() => {
    if (!dateRange?.to || deadlineTouched) return
    const deadlineUtc = zonedTimeToUtc(
      {
        year: dateRange.to.getFullYear(),
        month: dateRange.to.getMonth() + 1,
        day: dateRange.to.getDate(),
        hour: 23,
        minute: 59,
        second: 0,
      },
      timeZone,
    )
    form.setValue("deadline", formatDateTimeInput(deadlineUtc, timeZone))
  }, [dateRange, deadlineTouched, form, timeZone])

  async function onSubmit(values: CreateFormValues) {
    if (!isValidTimeRange(values.startTime, values.endTime)) {
      toast.error(t.timeRangeError)
      return
    }

    try {
      setIsLoading(true)
      const title = values.title.trim() || getAutoTitle(language, values.dateRange.from)
      const created = await createPoll({
        title,
        startDate: values.dateRange.from,
        endDate: values.dateRange.to,
        startTime: values.startTime,
        endTime: values.endTime,
        duration: parseInt(values.duration, 10),
        participantLimit: values.participantLimit,
        deadline: values.deadline || undefined,
        timezone: timeZone,
      })
      const inviteLink = `${window.location.origin}/poll/${created.id}`
      localStorage.setItem(`poll:${created.id}:slotMinutes`, String(DEFAULT_SLOT_MINUTES))
      setCreatedPoll({ ...created, inviteLink })
      toast.success(t.createSuccess)
    } catch (error) {
      console.error(error)
      toast.error(t.createError)
    } finally {
      setIsLoading(false)
    }
  }

  const resetForm = () => {
    form.reset({
      title: "",
      dateRange: getDefaultDateRange(),
      startTime: "09:00",
      endTime: "22:00",
      duration: "60",
      participantLimit: 4,
      deadline: "",
    })
    setDeadlineTouched(false)
    setCreatedPoll(null)
  }

  return (
    <div className="container mx-auto max-w-2xl px-4 py-10">
      <div className="mb-4">
        <Button
          variant="ghost"
          onClick={() => {
            if (typeof window !== "undefined" && window.history.length > 1) {
              router.back()
            } else {
              router.push("/")
            }
          }}
        >
          ← {t.back}
        </Button>
      </div>

      <div className="mb-8 text-center">
        <h1 className="mb-2 text-3xl font-bold">{t.title}</h1>
        <p className="text-muted-foreground">{t.subtitle}</p>
      </div>

      {createdPoll ? (
        <PollCreatedCard
          pollId={createdPoll.id}
          inviteLink={createdPoll.inviteLink}
          inviteCode={createdPoll.code}
          language={language}
          onCreateAnother={resetForm}
        />
      ) : (
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 rounded-xl border bg-card p-5 shadow-sm">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t.nameLabel}</FormLabel>
                  <FormControl>
                    <Input placeholder={t.namePlaceholder} {...field} />
                  </FormControl>
                  <FormDescription>{t.nameHint}</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="dateRange"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>{t.dateLabel}</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          type="button"
                          variant="outline"
                          className={cn("w-full justify-start pl-3 text-left font-normal", !field.value && "text-muted-foreground")}
                        >
                          {field.value?.from ? (
                            field.value.to ? (
                              <>
                                {formatYearMonthDay(field.value.from, language)} ~{" "}
                                {formatYearMonthDay(field.value.to, language)}
                              </>
                            ) : (
                              formatYearMonthDay(field.value.from, language)
                            )
                          ) : (
                            <span>{t.dateRequired}</span>
                          )}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="range"
                        selected={field.value}
                        onSelect={field.onChange}
                        disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                        locale={isEn ? undefined : ko}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormDescription>{t.dateHint}</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-medium">
                <Clock className="h-4 w-4 text-muted-foreground" />
                {t.timeRangeLabel}
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="startTime"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t.startTime}</FormLabel>
                      <FormControl>
                        <Input type="time" step={1800} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="endTime"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t.endTime}</FormLabel>
                      <FormControl>
                        <Input type="time" step={1800} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <p className="text-xs text-muted-foreground">{t.timeRangeHint}</p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="duration"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t.durationLabel}</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="30">{isEn ? "30 minutes" : "30분"}</SelectItem>
                        <SelectItem value="60">{isEn ? "1 hour" : "1시간"}</SelectItem>
                        <SelectItem value="90">{isEn ? "1 hour 30 minutes" : "1시간 30분"}</SelectItem>
                        <SelectItem value="120">{isEn ? "2 hours" : "2시간"}</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormDescription>{t.durationHint}</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="participantLimit"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      {t.participantLabel}
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={1}
                        max={99}
                        value={field.value}
                        onChange={(event) => field.onChange(Number(event.target.value))}
                      />
                    </FormControl>
                    <FormDescription>{t.participantHint}</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="deadline"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t.deadlineLabel}</FormLabel>
                  <FormControl>
                    <Input
                      type="datetime-local"
                      value={field.value || ""}
                      onChange={(event) => {
                        field.onChange(event.target.value)
                        setDeadlineTouched(true)
                      }}
                    />
                  </FormControl>
                  <FormDescription>{t.deadlineHint}</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isLoading ? t.creating : t.create}
            </Button>
          </form>
        </Form>
      )}
    </div>
  )
}

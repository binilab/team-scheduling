"use client"

import { useState, useRef, useEffect, Fragment } from "react"
import { format } from "date-fns"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Loader2, Save } from "lucide-react"
import { supabase } from "@/lib/supabase"
import { toast } from "sonner"
import { useAppSettings } from "@/components/app-providers"
import {
  addDaysToYmd,
  formatMonthDay,
  formatWeekday,
  formatYearMonthDay,
  getTimeZoneForLanguage,
  zonedDateFromYmd,
} from "@/lib/date-format"

interface TimeGridProps {
  poll: {
    id: string
    start_date: string
    end_date: string
    start_time: string
    end_time: string
    slot_minutes?: number | null
    timezone?: string | null
  }
  participantId: string
  isClosed?: boolean
}

function normalizeDateKey(value: string) {
  return value.length >= 10 ? value.slice(0, 10) : value
}

function normalizeSlotTime(value: string) {
  const time = value.includes("T") ? value.split("T")[1] : value
  return time.length >= 5 ? time.slice(0, 5) : time
}

export function TimeGrid({ poll, participantId, isClosed = false }: TimeGridProps) {
  const { language } = useAppSettings()
  const timeZone = poll.timezone ?? getTimeZoneForLanguage(language)
  const t =
    language === "en"
      ? {
          title: "Select your availability",
          hint: "Drag to paint time slots. Drag again to erase.",
          closed: "This poll is closed.",
          save: "Save",
          reset: "Reset",
          resetConfirm: "Clear all your selections?",
          saved: "Availability saved.",
          saveError: "Failed to save.",
          resetDone: "Selections cleared.",
          resetError: "Failed to reset.",
        }
      : {
          title: "가능한 시간 선택",
          hint: "드래그로 시간을 칠하고, 다시 드래그하면 지워져요.",
          closed: "마감되어 수정할 수 없습니다.",
          save: "저장하기",
          reset: "초기화",
          resetConfirm: "내가 선택한 시간을 모두 초기화할까요?",
          saved: "시간이 저장되었습니다!",
          saveError: "저장 실패",
          resetDone: "입력이 초기화되었습니다.",
          resetError: "초기화 실패",
        }
  const [selectedSlots, setSelectedSlots] = useState<Set<string>>(new Set())
  const [isSaving, setIsSaving] = useState(false)
  const isDragging = useRef(false)
  const isAdding = useRef(true) // 드래그 시작 시 추가 모드인지 삭제 모드인지
  
  // 날짜 범위 계산
  const startDateKey = formatYearMonthDay(poll.start_date, language, timeZone)
  const endDateKey = formatYearMonthDay(poll.end_date, language, timeZone)
  const days: string[] = []
  let currDate = startDateKey
  while (currDate <= endDateKey) {
    days.push(currDate)
    currDate = addDaysToYmd(currDate, 1)
  }

  // 시간 슬롯 생성 (기본 30분 단위)
  const storedSlotMinutes =
    typeof window === "undefined" ? NaN : Number(localStorage.getItem(`poll:${poll.id}:slotMinutes`) || "")
  const slotMinutes =
    poll.slot_minutes ?? (Number.isFinite(storedSlotMinutes) && storedSlotMinutes > 0 ? storedSlotMinutes : 30)
  const timeSlots: string[] = []
  const [startHour, startMin] = poll.start_time.split(':').map(Number)
  const [endHour, endMin] = poll.end_time.split(':').map(Number)
  
  let currentObj = new Date().setHours(startHour, startMin, 0, 0)
  const endObj = new Date().setHours(endHour, endMin, 0, 0) // 종료 시간보다 전까지만 (예: 22:00 종료면 21:30이 마지막 슬롯)

  while (currentObj < endObj) {
    const d = new Date(currentObj)
    const timeString = format(d, 'HH:mm')
    timeSlots.push(timeString)
    currentObj = d.setMinutes(d.getMinutes() + slotMinutes)
  }

  // 데이터 불러오기 (이미 저장된 시간)
  useEffect(() => {
    async function fetchAvailability() {
      const { data } = await supabase
        .from('availabilities')
        .select('date, slots')
        .eq('poll_id', poll.id)
        .eq('participant_id', participantId)

      if (data) {
        const newSet = new Set<string>()
        data.forEach((row) => {
          row.slots.forEach((time: string) => {
            newSet.add(`${normalizeDateKey(row.date)}_${normalizeSlotTime(time)}`)
          })
        })
        setSelectedSlots(newSet)
      }
    }
    fetchAvailability()
  }, [poll.id, participantId])

  // 슬롯 ID 생성 유틸
  const getSlotId = (dateKey: string, time: string) => {
    return `${dateKey}_${time}`
  }

  // 드래그 핸들러
  const handleMouseDown = (slotId: string) => {
    if (isClosed) return
    isDragging.current = true
    const newSet = new Set(selectedSlots)
    
    if (newSet.has(slotId)) {
      newSet.delete(slotId)
      isAdding.current = false
    } else {
      newSet.add(slotId)
      isAdding.current = true
    }
    setSelectedSlots(newSet)
  }

  const handleMouseEnter = (slotId: string) => {
    if (!isDragging.current) return
    if (isClosed) return
    
    const newSet = new Set(selectedSlots)
    if (isAdding.current) {
      newSet.add(slotId)
    } else {
      newSet.delete(slotId)
    }
    setSelectedSlots(newSet)
  }

  const handleMouseUp = () => {
    isDragging.current = false
  }

  // 저장 핸들러
  const handleSave = async () => {
    if (isClosed) return
    try {
      setIsSaving(true)
      
      // 데이터를 DB에 저장하기 좋게 변환 (날짜별로 그룹화)
      const dataToSave: Record<string, string[]> = {}
      
      Array.from(selectedSlots).forEach(slotId => {
        const [dateStr, timeStr] = slotId.split('_')
        if (!dataToSave[dateStr]) {
          dataToSave[dateStr] = []
        }
        dataToSave[dateStr].push(normalizeSlotTime(timeStr))
      })

      // 1. 기존 데이터 삭제
      await supabase
        .from('availabilities')
        .delete()
        .eq('poll_id', poll.id)
        .eq('participant_id', participantId)

      // 2. 새 데이터 입력
      const insertPayload = Object.entries(dataToSave).map(([date, slots]) => ({
        poll_id: poll.id,
        participant_id: participantId,
        date: normalizeDateKey(date),
        slots: Array.from(new Set(slots)).sort()
      }))

      if (insertPayload.length > 0) {
        const { error } = await supabase
          .from('availabilities')
          .insert(insertPayload)
        
        if (error) throw error
      }

      toast.success(t.saved)
    } catch (error) {
      console.error(error)
      toast.error(t.saveError)
    } finally {
      setIsSaving(false)
    }
  }

  const handleReset = async () => {
    if (isClosed) return
    if (!confirm(t.resetConfirm)) return
    try {
      setIsSaving(true)
      await supabase
        .from("availabilities")
        .delete()
        .eq("poll_id", poll.id)
        .eq("participant_id", participantId)
      setSelectedSlots(new Set())
      toast.success(t.resetDone)
    } catch (error) {
      console.error(error)
      toast.error(t.resetError)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="space-y-4 select-none" onMouseUp={handleMouseUp} onMouseLeave={handleMouseUp}>
      <div className="flex justify-between items-center mb-4 sticky top-0 bg-background/95 backdrop-blur z-10 py-2">
        <div>
          <h3 className="font-semibold">{t.title}</h3>
          <p className="text-sm text-muted-foreground">{isClosed ? t.closed : t.hint}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleReset} disabled={isSaving || isClosed}>
            {t.reset}
          </Button>
          <Button onClick={handleSave} disabled={isSaving || isClosed}>
            {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
            {t.save}
          </Button>
        </div>
      </div>

      <div className="overflow-x-auto border rounded-md shadow-sm">
        <div className="grid" style={{ gridTemplateColumns: `auto repeat(${days.length}, minmax(80px, 1fr))` }}>
          
          {/* 헤더: 날짜 */}
          <div className="p-2 bg-muted/50 border-b border-r sticky left-0 z-20"></div>
          {days.map((day) => {
            const dayDate = zonedDateFromYmd(day, timeZone)
            return (
            <div key={day} className="p-2 text-center bg-muted/50 border-b border-r min-w-[80px]">
              <div className="text-xs text-muted-foreground">{formatWeekday(dayDate, language, timeZone)}</div>
              <div className="font-bold">{formatMonthDay(dayDate, language, timeZone)}</div>
            </div>
            )
          })}

          {/* 바디: 시간 슬롯 */}
          {timeSlots.map((time) => (
            <Fragment key={time}>
              {/* 시간 라벨 (왼쪽 고정) */}
              <div className="py-1 px-2 text-xs text-right text-muted-foreground border-b border-r sticky left-0 bg-background z-10 h-8 flex items-center justify-end">
                {time}
              </div>

              {/* 그리드 셀 */}
              {days.map((day) => {
                const slotId = getSlotId(day, time)
                const isSelected = selectedSlots.has(slotId)
                
                return (
                  <div
                    key={slotId}
                    className={cn(
                      "border-b border-r h-8 cursor-pointer transition-colors relative",
                      isSelected ? "bg-primary/80" : "hover:bg-muted"
                    )}
                    onMouseDown={() => handleMouseDown(slotId)}
                    onMouseEnter={() => handleMouseEnter(slotId)}
                  />
                )
              })}
            </Fragment>
          ))}
        </div>
      </div>
    </div>
  )
}

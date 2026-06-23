import { supabase } from "@/lib/supabase"
import { parseDateTimeInput, zonedTimeToUtc } from "@/lib/date-format"

export const DEFAULT_SLOT_MINUTES = 30

export type CreatePollInput = {
  title: string
  startDate: Date
  endDate: Date
  startTime: string
  endTime: string
  duration: number
  participantLimit: number
  deadline?: string
  timezone: string
}

export type CreatedPoll = {
  id: string
  code: string
}

export function generatePollCode() {
  return Math.floor(100000 + Math.random() * 900000).toString()
}

export function timeToMinutes(time: string) {
  const [hour, minute] = time.split(":").map(Number)
  return hour * 60 + minute
}

export function isValidTimeRange(startTime: string, endTime: string) {
  return timeToMinutes(endTime) > timeToMinutes(startTime)
}

export async function resolveUniquePollCode() {
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const candidate = generatePollCode()
    const { data, error } = await supabase.from("polls").select("id").eq("code", candidate).maybeSingle()
    if (error) throw error
    if (!data) return candidate
  }
  return generatePollCode()
}

export async function createPoll(input: CreatePollInput): Promise<CreatedPoll> {
  const code = await resolveUniquePollCode()
  const startDateUtc = zonedTimeToUtc(
    {
      year: input.startDate.getFullYear(),
      month: input.startDate.getMonth() + 1,
      day: input.startDate.getDate(),
      hour: 0,
      minute: 0,
      second: 0,
    },
    input.timezone,
  )
  const endDateUtc = zonedTimeToUtc(
    {
      year: input.endDate.getFullYear(),
      month: input.endDate.getMonth() + 1,
      day: input.endDate.getDate(),
      hour: 0,
      minute: 0,
      second: 0,
    },
    input.timezone,
  )
  const deadlineParts = input.deadline ? parseDateTimeInput(input.deadline) : null
  const deadlineUtc = deadlineParts ? zonedTimeToUtc(deadlineParts, input.timezone) : null

  const { data, error } = await supabase
    .from("polls")
    .insert([
      {
        title: input.title,
        code,
        start_date: startDateUtc.toISOString(),
        end_date: endDateUtc.toISOString(),
        start_time: input.startTime,
        end_time: input.endTime,
        duration: input.duration,
        slot_minutes: DEFAULT_SLOT_MINUTES,
        participant_limit: input.participantLimit,
        deadline: deadlineUtc ? deadlineUtc.toISOString() : null,
        timezone: input.timezone,
      },
    ])
    .select("id, code")
    .single()

  if (error) throw error
  if (!data?.id || !data?.code) throw new Error("Poll creation did not return an id and code.")

  return {
    id: data.id,
    code: data.code,
  }
}

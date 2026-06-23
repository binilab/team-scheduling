"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowRight, Check, Copy, Link2, Loader2, QrCode } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"

type PollCreatedCardProps = {
  pollId: string
  inviteLink: string
  inviteCode: string
  language: "ko" | "en"
  onCreateAnother?: () => void
}

export function PollCreatedCard({
  pollId,
  inviteLink,
  inviteCode,
  language,
  onCreateAnother,
}: PollCreatedCardProps) {
  const isEn = language === "en"
  const [copiedLink, setCopiedLink] = useState(false)
  const [copiedCode, setCopiedCode] = useState(false)
  const [showQr, setShowQr] = useState(false)
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null)
  const [qrLoading, setQrLoading] = useState(false)
  const [qrError, setQrError] = useState<string | null>(null)

  const t = isEn
    ? {
        title: "Your poll is ready",
        description: "Share the link or 6-digit code with your team.",
        linkLabel: "Invite link",
        codeLabel: "6-digit join code",
        copyLink: "Copy link",
        copyCode: "Copy code",
        copiedLink: "Invite link copied.",
        copiedCode: "Invite code copied.",
        qr: "Show QR",
        hideQr: "Hide QR",
        qrError: "Failed to generate QR code.",
        enter: "Enter my availability",
        another: "Create another poll",
      }
    : {
        title: "일정 투표가 만들어졌어요",
        description: "팀원에게 링크 또는 6자리 코드를 공유하세요.",
        linkLabel: "초대 링크",
        codeLabel: "6자리 참여 코드",
        copyLink: "링크 복사",
        copyCode: "코드 복사",
        copiedLink: "초대 링크가 복사되었습니다.",
        copiedCode: "참여 코드가 복사되었습니다.",
        qr: "QR 보기",
        hideQr: "QR 숨기기",
        qrError: "QR 생성에 실패했습니다.",
        enter: "내 시간 입력하기",
        another: "새 투표 만들기",
      }

  useEffect(() => {
    if (!showQr || qrDataUrl) return
    let active = true
    setQrLoading(true)
    setQrError(null)
    import("qrcode")
      .then(({ toDataURL }) =>
        toDataURL(inviteLink, {
          width: 240,
          margin: 1,
          color: {
            dark: "#15181e",
            light: "#ffffff",
          },
        }),
      )
      .then((url) => {
        if (!active) return
        setQrDataUrl(url)
      })
      .catch((error) => {
        console.error(error)
        if (!active) return
        setQrError(t.qrError)
      })
      .finally(() => {
        if (!active) return
        setQrLoading(false)
      })

    return () => {
      active = false
    }
  }, [inviteLink, qrDataUrl, showQr, t.qrError])

  const copyText = async (text: string, type: "link" | "code") => {
    await navigator.clipboard.writeText(text)
    if (type === "link") {
      setCopiedLink(true)
      toast.success(t.copiedLink)
      setTimeout(() => setCopiedLink(false), 1800)
    } else {
      setCopiedCode(true)
      toast.success(t.copiedCode)
      setTimeout(() => setCopiedCode(false), 1800)
    }
  }

  return (
    <section className="mx-auto max-w-xl">
      {/* success header */}
      <div className="flex flex-col items-center text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-accent">
          <Check className="h-7 w-7 text-primary" strokeWidth={2.5} />
        </div>
        <h2 className="mt-4 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">{t.title}</h2>
        <p className="mt-2 text-muted-foreground">{t.description}</p>
      </div>

      <div className="surface-card mt-7 space-y-5 p-5 sm:p-6">
        {/* code */}
        <div className="rounded-xl bg-muted p-5 text-center">
          <p className="text-xs font-semibold text-muted-foreground">{t.codeLabel}</p>
          <p className="mt-2 font-mono text-4xl font-bold tracking-[0.2em] text-foreground sm:text-5xl">{inviteCode}</p>
          <Button
            type="button"
            variant="outline"
            className="mt-4 h-11 w-full"
            onClick={() => copyText(inviteCode, "code")}
          >
            {copiedCode ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {t.copyCode}
          </Button>
        </div>

        {/* link */}
        <div>
          <p className="mb-1.5 text-sm font-medium text-foreground">{t.linkLabel}</p>
          <div className="flex items-center gap-2 rounded-xl border border-input bg-card px-3.5 py-3">
            <Link2 className="h-4 w-4 shrink-0 text-muted-foreground" />
            <span className="min-w-0 flex-1 truncate font-mono text-sm text-foreground">{inviteLink}</span>
          </div>
          <Button
            type="button"
            variant="outline"
            className="mt-2 h-11 w-full"
            onClick={() => copyText(inviteLink, "link")}
          >
            {copiedLink ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {t.copyLink}
          </Button>
        </div>

        {/* QR */}
        <div>
          <Button type="button" variant="outline" className="h-11 w-full" onClick={() => setShowQr((value) => !value)}>
            <QrCode className="h-4 w-4" />
            {showQr ? t.hideQr : t.qr}
          </Button>
          {showQr && (
            <div className="mt-3 flex items-center justify-center rounded-xl border border-border bg-muted p-5">
              {qrLoading ? (
                <div className="flex h-44 w-44 items-center justify-center text-muted-foreground">
                  <Loader2 className="h-6 w-6 animate-spin" />
                </div>
              ) : qrError ? (
                <div className="py-10 text-center text-sm text-destructive">{qrError}</div>
              ) : (
                qrDataUrl && (
                  // eslint-disable-next-line @next/next/no-img-element -- QR codes are runtime data URLs.
                  <img src={qrDataUrl} alt="Invite QR code" className="h-44 w-44 rounded-lg border border-border bg-white" />
                )
              )}
            </div>
          )}
        </div>
      </div>

      {/* primary CTA */}
      <Button asChild size="lg" className="mt-5 h-12 w-full text-base">
        <Link href={`/poll/${pollId}`}>
          {t.enter}
          <ArrowRight className="h-5 w-5" />
        </Link>
      </Button>

      {onCreateAnother && (
        <div className="mt-2 text-center">
          <Button type="button" variant="ghost" className="text-muted-foreground" onClick={onCreateAnother}>
            {t.another}
          </Button>
        </div>
      )}
    </section>
  )
}

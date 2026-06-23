"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Check, Copy, Hash, Link2, Loader2, QrCode } from "lucide-react"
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
        title: "Poll created",
        description: "Share this link or code with your team.",
        linkLabel: "Invite link",
        codeLabel: "6-digit code",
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
        title: "투표가 생성되었습니다",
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
            dark: "#111827",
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
    <div className="rounded-xl border bg-card p-5 shadow-sm">
      <div className="mb-5 flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/15">
          <Check className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h2 className="text-xl font-semibold">{t.title}</h2>
          <p className="text-sm text-muted-foreground">{t.description}</p>
        </div>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <div className="text-sm font-medium">{t.linkLabel}</div>
          <div className="flex items-center gap-2 rounded-lg border bg-background px-3 py-2">
            <Link2 className="h-4 w-4 shrink-0 text-muted-foreground" />
            <span className="min-w-0 flex-1 truncate font-mono text-sm">{inviteLink}</span>
            <Button type="button" size="sm" variant="outline" onClick={() => copyText(inviteLink, "link")}>
              {copiedLink ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              <span className="ml-2 hidden sm:inline">{t.copyLink}</span>
            </Button>
          </div>
        </div>

        <div className="space-y-2">
          <div className="text-sm font-medium">{t.codeLabel}</div>
          <div className="flex items-center gap-2 rounded-lg border bg-background px-3 py-2">
            <Hash className="h-4 w-4 shrink-0 text-muted-foreground" />
            <span className="min-w-0 flex-1 font-mono text-lg tracking-[0.25em]">{inviteCode}</span>
            <Button type="button" size="sm" variant="outline" onClick={() => copyText(inviteCode, "code")}>
              {copiedCode ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              <span className="ml-2 hidden sm:inline">{t.copyCode}</span>
            </Button>
          </div>
        </div>

        <Button type="button" variant="outline" className="w-full gap-2" onClick={() => setShowQr((value) => !value)}>
          <QrCode className="h-4 w-4" />
          {showQr ? t.hideQr : t.qr}
        </Button>

        {showQr && (
          <div className="flex justify-center rounded-lg border bg-background p-4">
            {qrLoading ? (
              <div className="flex h-40 w-40 items-center justify-center text-muted-foreground">
                <Loader2 className="h-6 w-6 animate-spin" />
              </div>
            ) : qrError ? (
              <div className="py-8 text-sm text-destructive">{qrError}</div>
            ) : (
              qrDataUrl && (
                // eslint-disable-next-line @next/next/no-img-element -- QR codes are runtime data URLs.
                <img src={qrDataUrl} alt="Invite QR code" className="h-40 w-40 rounded-md border" />
              )
            )}
          </div>
        )}

        <Button asChild className="w-full">
          <Link href={`/poll/${pollId}`}>{t.enter}</Link>
        </Button>

        {onCreateAnother && (
          <Button type="button" variant="ghost" className="w-full" onClick={onCreateAnother}>
            {t.another}
          </Button>
        )}
      </div>
    </div>
  )
}

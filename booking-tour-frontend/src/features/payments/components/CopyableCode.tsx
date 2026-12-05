"use client"
import { useEffect, useRef, useState } from "react"
import { Check, Copy } from "lucide-react"

interface Props {
  value: string
  className?: string
}

export default function CopyableCode({ value, className = "" }: Props) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current) }, [])

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value)
    } catch {
      // Dự phòng khi trình duyệt không cho dùng clipboard API (http, iframe...)
      const ta = document.createElement("textarea")
      ta.value = value
      ta.style.position = "fixed"
      ta.style.opacity = "0"
      document.body.appendChild(ta)
      ta.select()
      document.execCommand("copy")
      document.body.removeChild(ta)
    }
    setCopied(true)
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className="group flex items-center gap-1.5">
      <span
        title={value}
        className={`max-w-[170px] truncate ${className}`}
      >
        {value}
      </span>

      <button
        type="button"
        onClick={handleCopy}
        aria-label="Sao chép mã giao dịch"
        title={copied ? "Đã sao chép" : "Sao chép"}
        className={
          "inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md transition " +
          "hover:bg-gray-100 " +
          // desktop: chỉ hiện khi rê chuột vào dòng mã; điện thoại không có hover nên luôn hiện
          (copied
            ? "opacity-100 text-emerald-600"
            : "text-gray-400 opacity-100 md:opacity-0 md:group-hover:opacity-100 focus-visible:opacity-100")
        }
      >
        {copied ? <Check size={14} /> : <Copy size={14} />}
      </button>
    </div>
  )
}
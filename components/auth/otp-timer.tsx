'use client'

// React Imports
import { useEffect, useState } from 'react'

// shadcn Imports
import { Button } from '@/components/ui/button'

// lucide-react Imports
import { Loader2 } from 'lucide-react'

// type declaration
interface OTPTimerProps {
  onResend: () => Promise<void>
  isResending: boolean
}

export function OTPTimer({ onResend, isResending }: OTPTimerProps) {
  const [timeLeft, setTimeLeft] = useState(120) // 2 minutes in seconds
  const [canResend, setCanResend] = useState(false)

  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setInterval(() => {
        setTimeLeft(prev => prev - 1)
      }, 1000)
      return () => clearInterval(timer)
    } else {
      setCanResend(true)
    }
  }, [timeLeft])

  const handleResend = async () => {
    await onResend()
    setTimeLeft(120)
    setCanResend(false)
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className="flex justify-center">
      {!canResend ? (
        <p className="text-sm text-gray-500">
          Resend code in {formatTime(timeLeft)}
        </p>
      ) : (
        <Button
          type="button"
          variant="link"
          onClick={handleResend}
          disabled={isResending}
          className="p-0 h-auto text-brand-600 hover:text-brand-700"
        >
          {isResending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Sending...
            </>
          ) : (
            'Resend code'
          )}
        </Button>
      )}
    </div>
  )
}
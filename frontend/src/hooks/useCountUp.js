/**
 * hooks/useCountUp.js
 * Lightweight count-up hook using requestAnimationFrame and cubic ease-out.
 * Zero external animation dependencies.
 */

import { useState, useEffect, useRef } from 'react'

export function useCountUp(targetValue, { duration = 800, decimals = 0 } = {}) {
  const [displayValue, setDisplayValue] = useState(() => {
    const num = parseFloat(targetValue)
    return isNaN(num) ? 0 : num
  })

  const prevValueRef = useRef(0)
  const animFrameRef = useRef(null)

  useEffect(() => {
    const numericTarget = typeof targetValue === 'number'
      ? targetValue
      : parseFloat(String(targetValue).replace(/[^0-9.-]/g, ''))

    if (isNaN(numericTarget)) {
      return
    }

    const startValue = prevValueRef.current
    const delta = numericTarget - startValue
    const startTime = performance.now()

    if (startValue === numericTarget) {
      setDisplayValue(numericTarget)
      return
    }

    const animate = (currentTime) => {
      const elapsed = currentTime - startTime
      const progress = Math.min(1, elapsed / duration)

      // Cubic ease-out: fast start, soft deceleration landing
      const easeProgress = 1 - Math.pow(1 - progress, 3)
      const currentVal = startValue + delta * easeProgress

      setDisplayValue(currentVal)

      if (progress < 1) {
        animFrameRef.current = requestAnimationFrame(animate)
      } else {
        setDisplayValue(numericTarget)
        prevValueRef.current = numericTarget
      }
    }

    animFrameRef.current = requestAnimationFrame(animate)

    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current)
      }
    }
  }, [targetValue, duration])

  if (decimals === 0) {
    return Math.round(displayValue).toLocaleString()
  }

  return displayValue.toFixed(decimals)
}

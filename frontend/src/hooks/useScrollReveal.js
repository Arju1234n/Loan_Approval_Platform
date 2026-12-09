import { useEffect, useRef, useState } from 'react'

/**
 * Lightweight IntersectionObserver scroll-reveal helper.
 * Falls back immediately to visible when IntersectionObserver is unavailable (e.g. JSDOM tests).
 */
export function useScrollReveal(options = {}) {
  const ref = useRef(null)
  const [visible, setVisible] = useState(() => typeof IntersectionObserver === 'undefined')

  useEffect(() => {
    if (visible) return undefined
    const node = ref.current
    if (!node || typeof IntersectionObserver === 'undefined') {
      return undefined
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { threshold: options.threshold ?? 0.12, rootMargin: options.rootMargin ?? '0px 0px -24px 0px' },
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [visible, options.threshold, options.rootMargin])

  return [ref, visible]
}

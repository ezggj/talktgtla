'use client'

import { useEffect, useRef, useState } from 'react'
import { drawFrame } from '@/cut/draw'
import { sourceAt, timelineDuration, type Span } from '@/cut/model'

function clock(seconds: number): string {
  const safe = Math.max(0, seconds)
  const min = Math.floor(safe / 60)
  const sec = Math.floor(safe % 60)
  return `${min}:${sec.toString().padStart(2, '0')}`
}

export function ReelStage({
  spans,
  cut,
  onToggleCut,
  portrait = false,
}: {
  spans: Span[]
  cut: boolean
  onToggleCut?: () => void
  portrait?: boolean
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)
  const duration = timelineDuration(spans, cut)
  const frame = sourceAt(spans, Math.min(time, Math.max(0, duration - 0.001)), cut)
  const shape = spans.map((span) => `${span.id}:${span.mark}:${span.start}:${span.end}`).join('|')

  useEffect(() => {
    setTime(0)
    setPlaying(false)
  }, [cut, shape])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !frame) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const local = frame.source - frame.span.start
    drawFrame(ctx, canvas.width, canvas.height, frame.span.scene, cut || frame.span.mark === 'keep' ? frame.span.caption : frame.span.caption, local)
  }, [frame, cut])

  useEffect(() => {
    if (!playing) return
    let last = performance.now()
    let raf = 0
    const tick = (now: number) => {
      const delta = (now - last) / 1000
      last = now
      setTime((current) => {
        const next = current + delta
        if (next >= duration) {
          setPlaying(false)
          return 0
        }
        return next
      })
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [playing, duration])

  return (
    <div className={portrait ? 'stage portrait' : 'stage'}>
      <canvas ref={canvasRef} width={720} height={portrait ? 1280 : 405} aria-label="成片預覽" />
      <div className="transport">
        <button type="button" onClick={() => setPlaying((value) => !value)}>
          {playing ? '暫停' : '播放'}
        </button>
        <span>
          {clock(time)} / {clock(duration)}
        </span>
        {onToggleCut ? (
          <button type="button" className={cut ? 'on' : ''} onClick={onToggleCut}>
            {cut ? '已剪走多餘' : '剪走多餘'}
          </button>
        ) : null}
      </div>
      <div className="strip" role="list">
        {spans.map((span) => {
          const hidden = cut && span.mark !== 'keep'
          return (
            <button
              key={span.id}
              type="button"
              role="listitem"
              className={`bit ${span.mark}${hidden ? ' hide' : ''}${frame?.span.id === span.id ? ' now' : ''}`}
              onClick={() => {
                let cursor = 0
                for (const item of spans) {
                  if (cut && item.mark !== 'keep') continue
                  if (item.id === span.id) {
                    setTime(cursor)
                    return
                  }
                  cursor += item.end - item.start
                }
              }}
            >
              <b>{span.label}</b>
              <small>{(span.end - span.start).toFixed(1)}s</small>
            </button>
          )
        })}
      </div>
    </div>
  )
}

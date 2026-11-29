'use client'

import { useEffect, useRef, useState } from 'react'
import { drawFrame } from '@/cut/draw'
import { sourceAt, timelineDuration, type Span } from '@/cut/model'

function clock(seconds: number): string {
  const whole = Math.max(0, Math.floor(seconds))
  const minutes = Math.floor(whole / 60)
  const secs = whole % 60
  return `${minutes}:${secs.toString().padStart(2, '0')}`
}

export function ReelStage({
  spans,
  cut,
  onToggleCut,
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
  const sourceEnd = spans.reduce((max, span) => Math.max(max, span.end), 1)
  const play = frame ? (frame.source / sourceEnd) * 100 : 0

  useEffect(() => {
    setTime(0)
    setPlaying(false)
  }, [cut, shape])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !frame) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    drawFrame(ctx, canvas.width, canvas.height, frame.span.scene, frame.span.caption, frame.source - frame.span.start)
  }, [frame])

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

  const seek = (span: Span) => {
    if (cut && span.mark !== 'keep') return
    let cursor = 0
    for (const item of spans) {
      if (cut && item.mark !== 'keep') continue
      if (item.id === span.id) {
        setTime(cursor)
        return
      }
      cursor += item.end - item.start
    }
  }

  return (
    <div className="stage">
      <div className="monitor">
        <canvas ref={canvasRef} width={960} height={540} aria-label="成片預覽" />
        <span className="player-time">
          {clock(time)} / {clock(duration)}
        </span>
      </div>
      <div className="transport">
        <button type="button" onClick={() => setPlaying((value) => !value)}>
          {playing ? '暫停' : '播放'}
        </button>
        {onToggleCut ? (
          <div className="seg">
            <button type="button" className={cut ? '' : 'on'} onClick={() => cut && onToggleCut()}>
              剪前
            </button>
            <button type="button" className={cut ? 'on' : ''} onClick={() => !cut && onToggleCut()}>
              剪後
            </button>
          </div>
        ) : null}
      </div>
      <div className="lanes">
        <Lane label="畫面" spans={spans} cut={cut} sourceEnd={sourceEnd} activeId={frame?.span.id} play={play} onSeek={seek} kind="video" />
        <Lane label="聲" spans={spans} cut={cut} sourceEnd={sourceEnd} activeId={frame?.span.id} play={play} onSeek={seek} kind="audio" />
        <Lane label="字幕" spans={spans} cut={cut} sourceEnd={sourceEnd} activeId={frame?.span.id} play={play} onSeek={seek} kind="caption" />
      </div>
    </div>
  )
}

function Lane({
  label,
  spans,
  cut,
  sourceEnd,
  activeId,
  play,
  onSeek,
  kind,
}: {
  label: string
  spans: Span[]
  cut: boolean
  sourceEnd: number
  activeId?: string
  play: number
  onSeek: (span: Span) => void
  kind: 'video' | 'audio' | 'caption'
}) {
  return (
    <div className="lane">
      <span>{label}</span>
      <div className="lane-track" role="list">
        <i className="playhead" style={{ left: `${play}%` }} />
        {spans.map((span) => {
          if (kind === 'caption' && !span.caption) return null
          const dropped = cut && span.mark !== 'keep'
          const left = (span.start / sourceEnd) * 100
          const width = ((span.end - span.start) / sourceEnd) * 100
          return (
            <button
              key={`${kind}-${span.id}`}
              type="button"
              role="listitem"
              className={`clip ${span.mark} ${kind}${dropped ? ' hide' : ''}${activeId === span.id ? ' now' : ''}`}
              style={{ left: `${left}%`, width: `${width}%` }}
              onClick={() => onSeek(span)}
            >
              {kind === 'audio' ? <i className="wave" style={{ height: `${8 + (span.label.length % 5) * 3}px` }} /> : kind === 'caption' ? span.caption : span.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

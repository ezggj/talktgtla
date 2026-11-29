'use client'

import { useEffect, useRef, useState } from 'react'
import { drawFrame } from '@/cut/draw'
import { sourceAt, timelineDuration, type Span } from '@/cut/model'

function tc(seconds: number): string {
  const frames = Math.max(0, Math.floor(seconds * 24))
  const f = frames % 24
  const s = Math.floor(frames / 24) % 60
  const m = Math.floor(frames / 1440)
  const pad = (value: number) => value.toString().padStart(2, '0')
  return `00:${pad(m)}:${pad(s)}:${pad(f)}`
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
    <div className={portrait ? 'stage portrait' : 'stage'}>
      <div className="monitor">
        <span className="hud tl" />
        <span className="hud tr" />
        <span className="hud bl" />
        <span className="hud br" />
        <span className="rec-dot">{playing ? 'REC' : 'STANDBY'}</span>
        <span className="tc">{tc(time)}</span>
        <canvas ref={canvasRef} width={720} height={portrait ? 1280 : 405} aria-label="成片預覽" />
      </div>
      <div className="transport">
        <button type="button" onClick={() => setPlaying((value) => !value)}>
          {playing ? '暫停' : '播放'}
        </button>
        <span className="tc">{tc(time)} / {tc(duration)}</span>
        {onToggleCut ? (
          <>
            <button type="button" className={cut ? '' : 'on'} onClick={() => cut && onToggleCut()}>
              剪前
            </button>
            <button type="button" className={cut ? 'on' : ''} onClick={() => !cut && onToggleCut()}>
              剪後
            </button>
          </>
        ) : null}
      </div>
      <div className="lanes" style={{ ['--play' as string]: `${duration ? (time / duration) * 100 : 0}%` }}>
        <Lane label="V1 畫面" spans={spans} cut={cut} activeId={frame?.span.id} onSeek={seek} kind="video" />
        <Lane label="A1 聲" spans={spans} cut={cut} activeId={frame?.span.id} onSeek={seek} kind="audio" />
        <Lane label="S1 字幕" spans={spans} cut={cut} activeId={frame?.span.id} onSeek={seek} kind="caption" />
      </div>
    </div>
  )
}

function Lane({
  label,
  spans,
  cut,
  activeId,
  onSeek,
  kind,
}: {
  label: string
  spans: Span[]
  cut: boolean
  activeId?: string
  onSeek: (span: Span) => void
  kind: 'video' | 'audio' | 'caption'
}) {
  return (
    <div className="lane">
      <span>{label}</span>
      <div className="lane-track" role="list">
        {spans.map((span) => {
          if (kind === 'caption' && !span.caption) return null
          const hidden = cut && span.mark !== 'keep'
          return (
            <button
              key={`${kind}-${span.id}`}
              type="button"
              role="listitem"
              className={`clip ${span.mark} ${kind}${hidden ? ' hide' : ''}${activeId === span.id ? ' now' : ''}`}
              style={{ flexGrow: hidden ? 0.35 : span.end - span.start }}
              onClick={() => onSeek(span)}
            >
              {kind === 'audio' ? <i className="wave" /> : kind === 'caption' ? span.caption : span.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

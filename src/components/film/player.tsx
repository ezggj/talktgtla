'use client'

import { useEffect, useState } from 'react'
import { sourceAt, timelineDuration, type Span } from '@/cut/model'
import { stillFor, stillIsQuiet } from '@/cut/stills'

function clock(seconds: number): string {
  const whole = Math.max(0, Math.floor(seconds))
  return `${Math.floor(whole / 60)}:${(whole % 60).toString().padStart(2, '0')}`
}

export function Player({
  spans,
  cut,
  onToggleCut,
}: {
  spans: Span[]
  cut: boolean
  onToggleCut?: () => void
}) {
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)
  const [still, setStill] = useState(true)
  const duration = timelineDuration(spans, cut)
  const frame = sourceAt(spans, Math.min(time, Math.max(0, duration - 0.001)), cut)
  const shape = spans.map((span) => `${span.id}:${span.mark}:${span.start}:${span.end}`).join('|')
  const sourceEnd = Math.max(1, ...spans.map((span) => span.end))
  const play = frame ? (frame.source / sourceEnd) * 100 : 0
  const src = frame ? stillFor(frame.span.scene) : stillFor('street')
  const quiet = frame ? stillIsQuiet(frame.span.scene) : false
  const slate = frame ? frame.span.scene === 'slate' || frame.span.mark === 'mistake' : false
  const progress = frame ? (frame.source - frame.span.start) / Math.max(0.2, frame.span.end - frame.span.start) : 0

  useEffect(() => {
    setStill(window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  }, [])

  useEffect(() => {
    setTime(0)
    setPlaying(false)
  }, [cut, shape])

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
    <div className="player">
      <div className="screen">
        {src ? (
          <img
            src={src}
            alt=""
            className={quiet ? 'quiet' : ''}
            style={still ? undefined : { transform: `scale(${1.06 + progress * 0.04}) translateY(${progress * -1.5}%)` }}
          />
        ) : null}
        {slate ? (
          <div className="slate">
            <b>再講一次</b>
            <span>呢段唔留</span>
          </div>
        ) : null}
        {frame?.span.caption ? <p className="cap">{frame.span.caption}</p> : null}
      </div>
      <div className="controls">
        <button type="button" className="play" onClick={() => setPlaying((value) => !value)}>
          {playing ? '暫停' : '播放'}
        </button>
        <span className="time">
          {clock(time)} / {clock(duration)}
        </span>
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
      <div className="tl">
        <div className="tl-scroll">
          <div className="tl-names">
            <span />
            <span>畫面</span>
            <span>聲</span>
            <span>字幕</span>
          </div>
          <div className="tl-rails">
            <i className="head" style={{ left: `${play}%` }} />
            <div className="ruler">
              {Array.from({ length: Math.floor(sourceEnd) + 1 }, (_, mark) => (
                <span key={mark} style={{ left: `${(mark / sourceEnd) * 100}%` }}>
                  {mark}s
                </span>
              ))}
            </div>
            <Rail kind="video" spans={spans} cut={cut} sourceEnd={sourceEnd} activeId={frame?.span.id} onSeek={seek} />
            <Rail kind="audio" spans={spans} cut={cut} sourceEnd={sourceEnd} activeId={frame?.span.id} onSeek={seek} />
            <Rail kind="caption" spans={spans} cut={cut} sourceEnd={sourceEnd} activeId={frame?.span.id} onSeek={seek} />
          </div>
        </div>
      </div>
    </div>
  )
}

function Rail({
  kind,
  spans,
  cut,
  sourceEnd,
  activeId,
  onSeek,
}: {
  kind: 'video' | 'audio' | 'caption'
  spans: Span[]
  cut: boolean
  sourceEnd: number
  activeId?: string
  onSeek: (span: Span) => void
}) {
  return (
    <div className="rail" role="list">
      {spans.map((span) => {
        if (kind === 'caption' && !span.caption) return null
        const dropped = cut && span.mark !== 'keep'
        return (
          <button
            key={`${kind}-${span.id}`}
            type="button"
            className={`block ${kind} ${span.mark}${dropped ? ' off' : ''}${activeId === span.id ? ' now' : ''}`}
            style={{ left: `${(span.start / sourceEnd) * 100}%`, width: `${((span.end - span.start) / sourceEnd) * 100}%` }}
            onClick={() => onSeek(span)}
          >
            {kind === 'caption' ? span.caption : span.label}
          </button>
        )
      })}
    </div>
  )
}

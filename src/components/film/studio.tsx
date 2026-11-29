'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { cutSheet, detectSilences, outlineToSpans, sourceAt, spansFromSilences, timelineDuration, type Span } from '@/cut/model'
import { paintStill } from '@/cut/paint'
import { SAMPLE_NOTE, SAMPLE_SPANS } from '@/cut/sample'
import { Player } from './player'
import './film.css'

function download(filename: string, blob: Blob) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1500)
}

export function StudioFilm() {
  const [mode, setMode] = useState<'outline' | 'clip'>('clip')
  const [outline, setOutline] = useState('開門見山\n今日甜品三樣\n叫人儲存片')
  const [spans, setSpans] = useState<Span[]>(SAMPLE_SPANS)
  const [cut, setCut] = useState(true)
  const [note, setNote] = useState(SAMPLE_NOTE)
  const [videoUrl, setVideoUrl] = useState<string | null>(null)
  const duration = useMemo(() => timelineDuration(spans, cut), [spans, cut])

  const applyOutline = () => {
    const next = outlineToSpans(outline)
    if (!next.length) {
      setNote('寫至少一行，先至砌到鏡頭。')
      return
    }
    setSpans(next)
    setCut(true)
    setVideoUrl(null)
    setNote('大綱已變成鏡頭同字幕。呢條片用原創畫面砌，唔係實拍。')
  }

  const useSample = () => {
    setSpans(SAMPLE_SPANS)
    setCut(true)
    setVideoUrl(null)
    setNote(SAMPLE_NOTE)
  }

  const onFile = async (file: File | undefined) => {
    if (!file) return
    setVideoUrl(URL.createObjectURL(file))
    try {
      const audio = new AudioContext()
      const decoded = await audio.decodeAudioData(await file.arrayBuffer())
      const silences = detectSilences(decoded.getChannelData(0), decoded.sampleRate)
      const next = spansFromSilences(decoded.duration, silences)
      setSpans(next.length ? next : spansFromSilences(decoded.duration, []))
      setCut(true)
      setNote(silences.length ? `讀到聲軌，標咗 ${silences.length} 段靜音。字幕要你自己打。` : '聲軌有聲，未見長靜音。可以自己改字幕。')
      await audio.close()
    } catch {
      setSpans([{ id: 'whole', label: '成條', start: 0, end: 8, mark: 'keep', caption: '', scene: 'street' }])
      setNote('呢條片嘅聲軌讀唔到，未標靜音。你可以當預覽，或者下載剪接表自己改。')
    }
  }

  const exportCut = async () => {
    const sheet = cutSheet(spans, cut)
    const canvas = document.createElement('canvas')
    canvas.width = 960
    canvas.height = 540
    const ctx = canvas.getContext('2d')
    const mime = typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported('video/webm')
    if (!ctx || !mime || typeof canvas.captureStream !== 'function') {
      download('chut-pin.txt', new Blob([sheet], { type: 'text/plain' }))
      setNote('呢個瀏覽器未支援直接出片，已下載剪接表。')
      return
    }
    const length = Math.max(0.4, duration)
    const first = sourceAt(spans, 0, cut)
    if (first) await paintStill(ctx, canvas.width, canvas.height, first.span.scene, first.span.caption)
    const stream = canvas.captureStream(12)
    const recorder = new MediaRecorder(stream, { mimeType: 'video/webm' })
    const chunks: Blob[] = []
    recorder.ondataavailable = (event) => {
      if (event.data.size) chunks.push(event.data)
    }
    const done = new Promise<void>((resolve) => {
      recorder.onstop = () => resolve()
    })
    recorder.start()
    const started = performance.now()
    await new Promise<void>((resolve) => {
      const tick = (now: number) => {
        const edit = Math.min(length, (now - started) / 1000)
        const at = sourceAt(spans, Math.min(edit, Math.max(0, length - 0.001)), cut)
        const next = () => (edit >= length ? resolve() : requestAnimationFrame(tick))
        if (!at) {
          next()
          return
        }
        void paintStill(ctx, canvas.width, canvas.height, at.span.scene, at.span.caption).then(next)
      }
      requestAnimationFrame(tick)
    })
    recorder.stop()
    await done
    download('chut-pin.webm', new Blob(chunks, { type: 'video/webm' }))
    download('chut-pin.txt', new Blob([sheet], { type: 'text/plain' }))
    setNote(videoUrl ? '已下載畫面預覽同剪接表。上傳片嘅畫面未燒入成片，剪接表先係準。' : '已下載成片同剪接表。成片係瀏覽器本地砌，唔係雲端渲染。')
  }

  return (
    <div className="film">
      <header className="bar">
        <Link href="/" className="logo">
          試剪台
        </Link>
        <Link href="/">返出去片啦</Link>
      </header>
      <div className="bench">
        <Player spans={spans} cut={cut} onToggleCut={() => setCut((value) => !value)} />
        <section className="edits">
          <div className="seg">
            <button type="button" className={mode === 'outline' ? 'on' : ''} onClick={() => setMode('outline')}>
              大綱出片
            </button>
            <button type="button" className={mode === 'clip' ? 'on' : ''} onClick={() => setMode('clip')}>
              有片就剪
            </button>
          </div>
          {mode === 'outline' ? (
            <>
              <label>
                一行一個鏡頭
                <textarea value={outline} onChange={(event) => setOutline(event.target.value)} />
              </label>
              <button type="button" className="hot" onClick={applyOutline}>
                砌一條
              </button>
            </>
          ) : (
            <div className="actions">
              <button type="button" onClick={useSample}>
                用樣本
              </button>
              <label className="upload">
                上傳片
                <input type="file" accept="video/*,audio/*" onChange={(event) => void onFile(event.target.files?.[0])} />
              </label>
            </div>
          )}
          <div className="caps">
            {spans
              .filter((span) => span.mark === 'keep')
              .map((span) => (
                <label key={span.id}>
                  {span.label}
                  <input
                    type="text"
                    value={span.caption}
                    onChange={(event) => {
                      const value = event.target.value
                      setSpans((current) => current.map((item) => (item.id === span.id ? { ...item, caption: value } : item)))
                    }}
                  />
                </label>
              ))}
          </div>
          <button type="button" className="hot" onClick={() => void exportCut()}>
            下載成片
          </button>
          <p>{note}</p>
          <p>剪完約 {duration.toFixed(1)} 秒。雲端渲染同自動語音轉字未有。</p>
          {videoUrl ? <video src={videoUrl} controls /> : null}
        </section>
      </div>
    </div>
  )
}

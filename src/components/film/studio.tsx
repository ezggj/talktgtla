'use client'

import Link from 'next/link'
import { useMemo, useRef, useState } from 'react'
import { concatChannel, cutSheet, detectSilences, keptSpans, outlineToSpans, sourceAt, spansFromSilences, timelineDuration, type Span } from '@/cut/model'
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
  const [busy, setBusy] = useState('')
  const audioRef = useRef<AudioBuffer | null>(null)
  const duration = useMemo(() => timelineDuration(spans, cut), [spans, cut])

  const applyOutline = () => {
    const next = outlineToSpans(outline)
    if (!next.length) {
      setNote('寫至少一行，先至砌到鏡頭。')
      return
    }
    setSpans(next)
    setCut(true)
    clearClip()
    setNote('大綱已變成鏡頭同字幕。呢條片用原創畫面砌，唔係實拍。')
  }

  const clearClip = () => {
    if (videoUrl) URL.revokeObjectURL(videoUrl)
    setVideoUrl(null)
    audioRef.current = null
  }

  const useSample = () => {
    setSpans(SAMPLE_SPANS)
    setCut(true)
    clearClip()
    setNote(SAMPLE_NOTE)
  }

  const onFile = async (file: File | undefined) => {
    if (!file) return
    if (file.type && !file.type.startsWith('video/') && !file.type.startsWith('audio/')) {
      setNote('請上傳影片或者聲音檔。')
      return
    }
    clearClip()
    const url = URL.createObjectURL(file)
    setVideoUrl(url)
    setBusy('讀緊聲軌…')
    try {
      const audio = new AudioContext()
      const decoded = await audio.decodeAudioData(await file.arrayBuffer())
      audioRef.current = decoded
      const silences = detectSilences(decoded.getChannelData(0), decoded.sampleRate)
      const next = spansFromSilences(decoded.duration, silences)
      setSpans(next.length ? next : spansFromSilences(decoded.duration, []))
      setCut(true)
      setNote(silences.length ? `讀到你條片，標咗 ${silences.length} 段靜音。播放同下載都係呢條片。` : '讀到你條片。聲軌有聲，未見長靜音。')
      await audio.close()
    } catch {
      audioRef.current = null
      setSpans([{ id: 'whole', label: '成條', start: 0, end: 8, mark: 'keep', caption: '', scene: 'street' }])
      setNote('畫面睇到，但聲軌讀唔到。下載會有你嘅畫面，未必有聲。')
    } finally {
      setBusy('')
    }
  }

  const exportCut = async () => {
    const sheet = cutSheet(spans, cut)
    const mime = ['video/webm;codecs=vp8,opus', 'video/webm;codecs=vp9,opus', 'video/webm'].find(
      (type) => typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(type),
    )
    if (!mime || typeof document.createElement('canvas').captureStream !== 'function') {
      download('chut-pin.txt', new Blob([sheet], { type: 'text/plain;charset=utf-8' }))
      setNote('呢個瀏覽器未支援直接出片，已下載剪接表。')
      return
    }
    setBusy(videoUrl ? '砌緊你條片，等佢播完…' : '砌緊樣本…')
    const heard = videoUrl && audioRef.current ? new AudioContext() : null
    if (heard) void heard.resume()
    try {
      const film = videoUrl
        ? await recordUpload(videoUrl, spans, cut, audioRef.current, mime, heard)
        : { blob: await recordStills(spans, cut, mime), sound: false }
      download('chut-pin.webm', film.blob)
      download('chut-pin.txt', new Blob([sheet], { type: 'text/plain;charset=utf-8' }))
      setNote(
        videoUrl
          ? film.sound
            ? '已下載你條片剪完嘅畫面、聲同字幕，以及剪接表。唔係雲端渲染。'
            : '已下載你條片剪完嘅畫面同字幕，以及剪接表。呢次成片未包到聲，播放器仍然有聲。'
          : '已下載樣本成片同剪接表。樣本唔係你上傳嘅片。',
      )
    } catch {
      download('chut-pin.txt', new Blob([sheet], { type: 'text/plain;charset=utf-8' }))
      setNote('成片砌唔到，已下載剪接表。')
    } finally {
      if (heard && heard.state !== 'closed') await heard.close().catch(() => undefined)
      setBusy('')
    }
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
        <Player spans={spans} cut={cut} videoUrl={videoUrl} onToggleCut={() => setCut((value) => !value)} />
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
                <input
                  type="file"
                  accept="video/*,audio/*"
                  onChange={(event) => {
                    void onFile(event.target.files?.[0])
                    event.target.value = ''
                  }}
                />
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
                    placeholder="打呢段字幕"
                    onChange={(event) => {
                      const value = event.target.value
                      setSpans((current) => current.map((item) => (item.id === span.id ? { ...item, caption: value } : item)))
                    }}
                  />
                </label>
              ))}
          </div>
          <button type="button" className="hot" disabled={Boolean(busy)} onClick={() => void exportCut()}>
            {busy || '下載成片'}
          </button>
          <p>{note}</p>
          <p>剪完約 {duration.toFixed(1)} 秒。雲端渲染同自動語音轉字未有。</p>
        </section>
      </div>
    </div>
  )
}

function captionOf(ctx: CanvasRenderingContext2D, width: number, height: number, caption: string) {
  if (!caption) return
  ctx.font = `600 ${Math.round(height * 0.055)}px "PingFang HK", sans-serif`
  ctx.textAlign = 'center'
  const boxH = height * 0.18
  const y = height * 0.68
  ctx.fillStyle = '#090a0c'
  ctx.fillRect(0, y, width, height - y)
  ctx.fillStyle = '#f4f1ea'
  ctx.fillText(caption, width / 2, y + boxH * 0.62, width * 0.9)
  ctx.textAlign = 'left'
}

function keptAudio(buffer: AudioBuffer, spans: Span[], cut: boolean, context: AudioContext): AudioBuffer {
  const channels = Array.from({ length: buffer.numberOfChannels }, (_, index) =>
    concatChannel(buffer.getChannelData(index), buffer.sampleRate, spans, cut),
  )
  const mixed = context.createBuffer(channels.length, channels[0]?.length ?? 1, buffer.sampleRate)
  channels.forEach((channel, index) => {
    const copy = new Float32Array(channel.length)
    copy.set(channel)
    mixed.copyToChannel(copy, index)
  })
  return mixed
}

async function recordBlob(stream: MediaStream, mime: string, run: () => Promise<void>): Promise<Blob> {
  const recorder = new MediaRecorder(stream, { mimeType: mime })
  const chunks: Blob[] = []
  recorder.ondataavailable = (event) => {
    if (event.data.size) chunks.push(event.data)
  }
  recorder.start(200)
  await run()
  const done = new Promise<void>((resolve) => {
    const timer = window.setTimeout(resolve, 2000)
    recorder.onstop = () => {
      window.clearTimeout(timer)
      resolve()
    }
    recorder.onerror = () => {
      window.clearTimeout(timer)
      resolve()
    }
  })
  if (recorder.state === 'recording') {
    recorder.requestData()
    recorder.stop()
  }
  await done
  const blob = new Blob(chunks, { type: 'video/webm' })
  if (blob.size < 1000) throw new Error('empty')
  return blob
}

async function recordStills(spans: Span[], cut: boolean, mime: string): Promise<Blob> {
  const canvas = document.createElement('canvas')
  canvas.width = 960
  canvas.height = 540
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('canvas')
  const length = Math.max(0.4, timelineDuration(spans, cut))
  return recordBlob(canvas.captureStream(12), mime, async () => {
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
  })
}

function seekTo(video: HTMLVideoElement, at: number): Promise<void> {
  return new Promise((resolve) => {
    if (Math.abs(video.currentTime - at) < 0.08 && video.readyState >= 2) {
      resolve()
      return
    }
    let settled = false
    const finish = () => {
      if (settled) return
      settled = true
      resolve()
    }
    const timer = window.setTimeout(finish, 800)
    video.addEventListener(
      'seeked',
      () => {
        window.clearTimeout(timer)
        finish()
      },
      { once: true },
    )
    try {
      video.currentTime = at
    } catch {
      window.clearTimeout(timer)
      finish()
    }
  })
}

function drawFrame(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, video: HTMLVideoElement, caption: string) {
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  if (video.readyState >= 2 && video.videoWidth) {
    const scale = Math.max(canvas.width / video.videoWidth, canvas.height / video.videoHeight)
    const dw = video.videoWidth * scale
    const dh = video.videoHeight * scale
    ctx.drawImage(video, (canvas.width - dw) / 2, (canvas.height - dh) / 2, dw, dh)
  }
  captionOf(ctx, canvas.width, canvas.height, caption)
}

function within(work: Promise<unknown> | undefined, ms: number) {
  return Promise.race([work ?? Promise.resolve(), new Promise((resolve) => window.setTimeout(resolve, ms))])
}

async function recordUpload(
  url: string,
  spans: Span[],
  cut: boolean,
  audio: AudioBuffer | null,
  mime: string,
  context: AudioContext | null,
): Promise<{ blob: Blob; sound: boolean }> {
  const canvas = document.createElement('canvas')
  canvas.width = 960
  canvas.height = 540
  const ctx = canvas.getContext('2d')
  const video = document.createElement('video')
  video.muted = false
  video.volume = 1
  video.playsInline = true
  video.preload = 'auto'
  video.style.cssText = 'position:fixed;left:-48px;top:0;width:16px;height:9px;opacity:0.02;pointer-events:none'
  document.body.appendChild(video)
  video.src = url
  if (!ctx) throw new Error('canvas')
  try {
    await new Promise<void>((resolve, reject) => {
      const timer = window.setTimeout(() => reject(new Error('video')), 8000)
      const ready = () => {
        window.clearTimeout(timer)
        resolve()
      }
      if (video.readyState >= 2) ready()
      else {
        video.addEventListener('loadeddata', ready, { once: true })
        video.addEventListener('error', () => {
          window.clearTimeout(timer)
          reject(new Error('video'))
        }, { once: true })
      }
    })
    const picture = canvas.captureStream(30)
    const fromClip = (video as HTMLVideoElement & { captureStream?: () => MediaStream }).captureStream?.() ?? new MediaStream()
    const stream = new MediaStream([...picture.getVideoTracks(), ...fromClip.getAudioTracks()])
    let sound = fromClip.getAudioTracks().length > 0
    if (!sound && context && audio && audio.getChannelData(0).length && context.state === 'running') {
      const mixed = keptAudio(audio, spans, cut, context)
      if (mixed.length > 0) {
        const node = context.createBufferSource()
        node.buffer = mixed
        const dest = context.createMediaStreamDestination()
        node.connect(dest)
        dest.stream.getAudioTracks().forEach((track) => stream.addTrack(track))
        try { node.start(0) } catch { /* already running */ }
        sound = stream.getAudioTracks().length > 0
      }
    }
    const playKept = async () => {
      let seeking = false
      for (const span of keptSpans(spans, cut)) {
        await seekTo(video, span.start)
        const played = video.play()
        if (played) void played.catch(() => undefined)
        await within(context?.resume(), 500)
        const dur = Math.max(0.2, span.end - span.start)
        const started = performance.now()
        await new Promise<void>((resolve) => {
          let settled = false
          const finish = () => {
            if (settled) return
            settled = true
            window.clearTimeout(cap)
            resolve()
          }
          const cap = window.setTimeout(finish, (dur + 1.2) * 1000)
          const tick = () => {
            if (settled) return
            const elapsed = (performance.now() - started) / 1000
            const target = Math.min(span.end, span.start + elapsed)
            if (!seeking && Math.abs(video.currentTime - target) > 0.28) {
              seeking = true
              video.addEventListener('seeked', () => { seeking = false }, { once: true })
              try { video.currentTime = target } catch { seeking = false }
            }
            drawFrame(ctx, canvas, video, span.caption)
            if (elapsed >= dur - 0.03) {
              finish()
              return
            }
            requestAnimationFrame(tick)
          }
          requestAnimationFrame(tick)
        })
        video.pause()
      }
    }
    try {
      return { blob: await recordBlob(stream, mime, playKept), sound }
    } catch {
      const pictureOnly = ['video/webm;codecs=vp8', 'video/webm;codecs=vp9', 'video/webm'].find((type) => MediaRecorder.isTypeSupported(type))
      if (!pictureOnly) throw new Error('empty')
      return { blob: await recordBlob(canvas.captureStream(30), pictureOnly, playKept), sound: false }
    }
  } finally {
    video.pause()
    video.removeAttribute('src')
    video.load()
    video.remove()
  }
}

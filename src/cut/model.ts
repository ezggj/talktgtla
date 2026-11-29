export type Mark = 'keep' | 'silence' | 'mistake'

export interface Span {
  id: string
  label: string
  start: number
  end: number
  mark: Mark
  caption: string
  scene: string
}

export function keptSpans(spans: readonly Span[], cut: boolean): Span[] {
  return spans.filter((span) => span.end > span.start && (!cut || span.mark === 'keep'))
}

export function timelineDuration(spans: readonly Span[], cut: boolean): number {
  return keptSpans(spans, cut).reduce((sum, span) => sum + (span.end - span.start), 0)
}

export function sourceAt(spans: readonly Span[], editTime: number, cut: boolean): { span: Span; source: number } | null {
  let cursor = 0
  for (const span of keptSpans(spans, cut)) {
    const length = span.end - span.start
    if (editTime < cursor + length) {
      return { span, source: span.start + (editTime - cursor) }
    }
    cursor += length
  }
  const last = keptSpans(spans, cut).at(-1)
  if (!last || editTime < 0) return null
  return { span: last, source: last.end }
}

/** Low-energy stretches. Windows shorter than minSeconds are ignored. */
export function detectSilences(channel: Float32Array, sampleRate: number, threshold = 0.015, minSeconds = 0.4): Array<{ start: number; end: number }> {
  if (sampleRate <= 0 || channel.length === 0) return []
  const windowSize = Math.max(1, Math.floor(sampleRate * 0.05))
  const found: Array<{ start: number; end: number }> = []
  let run: number | null = null
  const flush = (endTime: number) => {
    if (run != null && endTime - run >= minSeconds) found.push({ start: round2(run), end: round2(endTime) })
    run = null
  }
  for (let index = 0; index < channel.length; index += windowSize) {
    const end = Math.min(channel.length, index + windowSize)
    let sum = 0
    for (let sample = index; sample < end; sample += 1) sum += channel[sample] * channel[sample]
    const rms = Math.sqrt(sum / Math.max(1, end - index))
    const time = index / sampleRate
    if (rms < threshold) {
      if (run == null) run = time
    } else {
      flush(time)
    }
  }
  flush(channel.length / sampleRate)
  return found
}

export function spansFromSilences(duration: number, silences: readonly { start: number; end: number }[]): Span[] {
  if (duration <= 0) return []
  const points = [0, duration]
  for (const silence of silences) {
    points.push(clamp(silence.start, 0, duration), clamp(silence.end, 0, duration))
  }
  const cuts = [...new Set(points.map(round2))].sort((a, b) => a - b)
  const spans: Span[] = []
  const scenes = ['street', 'counter', 'bowl', 'sign']
  for (let index = 0; index < cuts.length - 1; index += 1) {
    const start = cuts[index]
    const end = cuts[index + 1]
    if (end - start < 0.05) continue
    const silence = silences.some((item) => start >= item.start - 0.05 && end <= item.end + 0.05)
    spans.push({
      id: `up-${spans.length}`,
      label: silence ? '靜音' : `鏡頭 ${spans.filter((span) => span.mark === 'keep').length + 1}`,
      start,
      end,
      mark: silence ? 'silence' : 'keep',
      caption: '',
      scene: silence ? 'dim' : scenes[spans.length % scenes.length],
    })
  }
  return spans
}

export function outlineToSpans(text: string): Span[] {
  const lines = text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 6)
  let cursor = 0
  const scenes = ['street', 'counter', 'bowl', 'sign', 'window', 'night']
  return lines.map((line, index) => {
    const length = Math.min(4.2, Math.max(1.8, line.length * 0.16))
    const span: Span = {
      id: `beat-${index}`,
      label: `第 ${index + 1} 段`,
      start: round2(cursor),
      end: round2(cursor + length),
      mark: 'keep',
      caption: line,
      scene: scenes[index % scenes.length],
    }
    cursor += length
    return span
  })
}

/** Copy only the kept ranges, in order, so an export can drop silences. */
export function concatChannel(channel: Float32Array, sampleRate: number, spans: readonly Span[], cut: boolean): Float32Array {
  if (sampleRate <= 0) return new Float32Array()
  const pieces: Float32Array[] = []
  let total = 0
  for (const span of keptSpans(spans, cut)) {
    const start = Math.max(0, Math.min(channel.length, Math.floor(span.start * sampleRate)))
    const end = Math.max(start, Math.min(channel.length, Math.floor(span.end * sampleRate)))
    if (end <= start) continue
    pieces.push(channel.subarray(start, end))
    total += end - start
  }
  const out = new Float32Array(total)
  let offset = 0
  for (const piece of pieces) {
    out.set(piece, offset)
    offset += piece.length
  }
  return out
}

export function cutSheet(spans: readonly Span[], cut: boolean): string {
  const rows = keptSpans(spans, cut).map((span) => {
    const caption = span.caption ? `｜${span.caption}` : ''
    return `${span.start.toFixed(1)}–${span.end.toFixed(1)} ${span.label}${caption}`
  })
  return [`出片啦剪接表`, cut ? '已剪走靜音同講錯' : '未剪，原片順序', ...rows].join('\n')
}

function round2(value: number): number {
  return Math.round(value * 100) / 100
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

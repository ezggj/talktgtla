import assert from 'node:assert/strict'
import test from 'node:test'
import { concatChannel, cutSheet, detectSilences, keptSpans, outlineToSpans, sourceAt, spansFromSilences, timelineDuration } from './model'
import { SAMPLE_SPANS } from './sample'

test('auto-cut drops silences and mistakes and shortens the reel', () => {
  const full = timelineDuration(SAMPLE_SPANS, false)
  const cut = timelineDuration(SAMPLE_SPANS, true)
  assert.ok(cut < full)
  assert.deepEqual(
    keptSpans(SAMPLE_SPANS, true).map((span) => span.id),
    ['open', 'talk', 'retake', 'end'],
  )
  const at = sourceAt(SAMPLE_SPANS, 2.5, true)
  assert.equal(at?.span.id, 'talk')
  assert.ok(at && at.source > 3.6)
  assert.equal(sourceAt(SAMPLE_SPANS, 0, false)?.span.id, 'open')
})

test('silence detection ignores a short dip and keeps a long quiet stretch', () => {
  const rate = 100
  const channel = new Float32Array(250)
  channel.fill(0.4)
  channel.fill(0, 100, 150)
  channel.fill(0, 180, 190)
  const silences = detectSilences(channel, rate, 0.02, 0.4)
  assert.equal(silences.length, 1)
  assert.ok(silences[0].start >= 0.9 && silences[0].start <= 1.1)
  assert.ok(silences[0].end >= 1.4 && silences[0].end <= 1.6)
  const spans = spansFromSilences(2.5, silences)
  assert.equal(spans.some((span) => span.mark === 'silence'), true)
  assert.equal(spans.some((span) => span.mark === 'keep'), true)
  assert.equal(spansFromSilences(0, silences).length, 0)
})

test('kept audio drops the silent ranges and stays in order', () => {
  const rate = 10
  const channel = new Float32Array(100)
  channel.fill(1)
  channel.fill(0, 20, 40)
  const spans = spansFromSilences(10, [{ start: 2, end: 4 }])
  const cut = concatChannel(channel, rate, spans, true)
  assert.equal(cut.length, 80)
  assert.equal(cut.every((sample) => sample === 1), true)
  assert.equal(concatChannel(channel, 0, spans, true).length, 0)
})

test('an outline becomes captioned beats and an empty outline stays empty', () => {
  const spans = outlineToSpans('開門\n介紹今日甜品\n叫人保存')
  assert.equal(spans.length, 3)
  assert.equal(spans[1].caption, '介紹今日甜品')
  assert.equal(spans.every((span) => span.mark === 'keep'), true)
  assert.ok(timelineDuration(spans, true) > 0)
  assert.deepEqual(outlineToSpans('   \n'), [])
  assert.match(cutSheet(spans, true), /介紹今日甜品/)
})

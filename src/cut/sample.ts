import type { Span } from './model'

/** Original sample story. Not a real shop and not someone else's footage. */
export const SAMPLE_SPANS: Span[] = [
  { id: 'open', label: '開場', start: 0, end: 2.4, mark: 'keep', caption: '灣仔呢盞燈，今晚先開。', scene: 'street' },
  { id: 'um', label: '停頓', start: 2.4, end: 3.6, mark: 'silence', caption: '', scene: 'dim' },
  { id: 'talk', label: '賣點', start: 3.6, end: 6.2, mark: 'keep', caption: '糖水唔使排隊，但要趁熱。', scene: 'counter' },
  { id: 'again', label: '講錯', start: 6.2, end: 7.8, mark: 'mistake', caption: '等陣，講多次。', scene: 'slate' },
  { id: 'retake', label: '再講', start: 7.8, end: 10.4, mark: 'keep', caption: '一碗夠兩個人分。', scene: 'bowl' },
  { id: 'gap', label: '靜音', start: 10.4, end: 11.5, mark: 'silence', caption: '', scene: 'dim' },
  { id: 'end', label: '收結', start: 11.5, end: 14.2, mark: 'keep', caption: '拍完記得出片。', scene: 'sign' },
]

export const SAMPLE_NOTE = '樣本係原創動畫鏡頭，唔係真人片，亦唔係真舖。上傳先至剪你自己條片。而家自動搵到嘅係靜音；樣本入面嘅講錯位係預先標好。'

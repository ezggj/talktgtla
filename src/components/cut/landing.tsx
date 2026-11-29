'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { SAMPLE_SPANS } from '@/cut/sample'
import { ReelStage } from './reel-stage'
import './cut.css'

const USES = ['IG Reels', 'YouTube Shorts', '小紅書', '舖頭宣傳', '飲食探店', '開箱', '樓盤', '教學短片']

export function Landing() {
  const [intro, setIntro] = useState(false)
  const [cut, setCut] = useState(true)

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const seen = sessionStorage.getItem('chutpin:intro')
    if (reduce || seen) return
    setIntro(true)
    const timer = window.setTimeout(() => {
      setIntro(false)
      sessionStorage.setItem('chutpin:intro', '1')
    }, 2800)
    return () => window.clearTimeout(timer)
  }, [])

  const skip = () => {
    setIntro(false)
    sessionStorage.setItem('chutpin:intro', '1')
  }

  return (
    <div className="reel-app">
      {intro ? (
        <div className="intro" role="dialog" aria-label="開場">
          <span className="hud tl" />
          <span className="hud tr" />
          <span className="hud bl" />
          <span className="hud br" />
          <button className="skip" type="button" onClick={skip}>
            跳過
          </button>
          <div className="intro-frame">
            <p className="rec-pill">
              <i />
              REC
            </p>
            <h1>出片啦</h1>
            <p className="tc">00:00:02:08</p>
          </div>
        </div>
      ) : null}
      <header className="top">
        <span className="brand">出片啦</span>
        <Link className="quiet" href="/studio">
          試剪台
        </Link>
      </header>
      <section className="hero">
        <div>
          <p className="kicker">AUTO-CUT · 香港</p>
          <h1>出片啦</h1>
          <p className="lede">自動剪走多餘。停頓同講錯唔留喺成片。寫大綱就砌，有片就剪，字幕跟住落。</p>
          <div className="hero-actions">
            <Link className="solid" href="/studio">
              即刻試剪
            </Link>
            <a className="ghost" href="#paths">
              兩條路
            </a>
          </div>
        </div>
        <ReelStage spans={SAMPLE_SPANS} cut={cut} onToggleCut={() => setCut((value) => !value)} />
      </section>
      <section className="block" id="paths">
        <h2>兩條路，都出到片</h2>
        <div className="paths">
          <article>
            <h3>冇鏡都砌到</h3>
            <p>寫三五行大綱。每一行變一個鏡頭同字幕。適合舖頭宣傳、教學重點、樓盤賣點，未出門口都預到節奏。</p>
          </article>
          <article>
            <h3>有片就剪走多餘</h3>
            <p>用樣本，或者上傳自己條片。靜音會被標出。樣本入面講錯嗰下係預先標好，方便你睇剪完差幾多。</p>
          </article>
        </div>
      </section>
      <section className="block">
        <h2>香港人日常會出嘅片</h2>
        <div className="uses">
          {USES.map((item) => (
            <span key={item}>{item}</span>
          ))}
        </div>
      </section>
      <section className="block">
        <h2>點出</h2>
        <div className="steps">
          <div>
            <b>1. 講你想出咩</b>
            <p>大綱或者一條粗剪。唔使先學一套剪片軟件。</p>
          </div>
          <div>
            <b>2. 標走唔要嘅</b>
            <p>靜音、講錯，可以一齊收起。時間表會即刻縮短。</p>
          </div>
          <div>
            <b>3. 落字幕，下載</b>
            <p>而家可以喺瀏覽器播、改字幕，再下載成片或者剪接表。雲端大批渲染同自動語音轉字，之後先有。</p>
          </div>
        </div>
      </section>
      <p className="note foot">出片啦 · Talk tgt la。樣本係原創動畫，唔係真人片。今晚食乜收咗檔，留喺 archive/tonight-eat。</p>
    </div>
  )
}

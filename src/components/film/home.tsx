'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { SAMPLE_SPANS } from '@/cut/sample'
import { Player } from './player'
import './film.css'

const USES = ['IG Reels', 'YouTube Shorts', '小紅書', '舖頭宣傳', '飲食探店', '開箱', '樓盤', '教學短片']

export function HomeFilm() {
  const [intro, setIntro] = useState(false)
  const [cut, setCut] = useState(true)

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce || sessionStorage.getItem('chutpin:intro')) return
    setIntro(true)
    const timer = window.setTimeout(() => {
      setIntro(false)
      sessionStorage.setItem('chutpin:intro', '1')
    }, 3400)
    return () => window.clearTimeout(timer)
  }, [])

  const skip = () => {
    setIntro(false)
    sessionStorage.setItem('chutpin:intro', '1')
  }

  return (
    <div className="film">
      {intro ? (
        <div className="open" role="dialog" aria-label="開場">
          <img src="/cut/frame-street.jpg" alt="" />
          <button type="button" onClick={skip}>
            跳過
          </button>
          <div>
            <p>一條短片</p>
            <h1>出片啦</h1>
          </div>
        </div>
      ) : null}
      <header className="bar">
        <Link href="/" className="logo">
          出片啦
        </Link>
        <Link href="/studio">試剪台</Link>
      </header>
      <section className="hero">
        <div className="intro-copy">
          <p className="eyebrow">香港短片剪輯</p>
          <h1>出片啦</h1>
          <p>停頓同講錯，剪走先出街。寫幾行就砌到分鏡；有片就標靜音，字幕跟住落。</p>
          <div className="actions">
            <Link className="hot" href="/studio">
              即刻試剪
            </Link>
            <a href="#ways">兩條路</a>
          </div>
        </div>
        <Player spans={SAMPLE_SPANS} cut={cut} onToggleCut={() => setCut((value) => !value)} />
      </section>
      <section className="ways" id="ways">
        <article>
          <h2>冇鏡都砌到</h2>
          <p>一行一個鏡頭。舖頭宣傳、教學重點、樓盤賣點，未出門口都預到節奏。</p>
        </article>
        <article>
          <h2>有片就剪走多餘</h2>
          <p>用下面條樣本，或者上傳自己條片。長靜音會被標出。樣本入面講錯嗰段係預先標好。</p>
        </article>
      </section>
      <section className="uses">
        {USES.map((item) => (
          <span key={item}>{item}</span>
        ))}
      </section>
      <section className="steps">
        <div>
          <b>01</b>
          <p>講你想出咩。大綱或者一條粗剪。</p>
        </div>
        <div>
          <b>02</b>
          <p>標走唔要嘅。靜音同講錯可以一齊收起。</p>
        </div>
        <div>
          <b>03</b>
          <p>落字幕，下載。雲端大批渲染同自動語音轉字，之後先有。</p>
        </div>
      </section>
      <footer>出片啦 · Talk tgt la。樣本係原創畫面，唔係真人片。今晚食乜留喺 archive/tonight-eat。</footer>
    </div>
  )
}

import Link from 'next/link'
import '@/components/film/film.css'

export function RetiredEat() {
  return (
    <main className="film" style={{ padding: 28 }}>
      <p className="eyebrow">今晚食乜</p>
      <h1 className="logo">食店版收咗檔</h1>
      <p>名單留喺 archive/tonight-eat。而家個網係出片啦。</p>
      <p>
        <Link className="hot" href="/">
          返去出片啦
        </Link>
      </p>
    </main>
  )
}

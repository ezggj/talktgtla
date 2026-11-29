import Link from 'next/link'
import './cut.css'

export function RetiredEat() {
  return (
    <main className="reel-app block">
      <p className="kicker">今晚食乜</p>
      <h2>食店版收咗檔</h2>
      <p>名單留喺 archive/tonight-eat，冇改寫 git history。而家個網係出片啦。</p>
      <p>
        <Link href="/">返去出片啦</Link>
      </p>
    </main>
  )
}

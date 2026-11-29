import Link from 'next/link'
import './city.css'

/** Old city, fitness, chat, and meal routes. The product lives on the home page. */
export function RetiredNotice() {
  return (
    <main className="retired">
      <p>舊版</p>
      <h1>呢版已經收檔</h1>
      <p>健身、傾偈、我座城、試盤同今晚食乜都收埋咗。而家個網係出片啦。</p>
      <Link href="/">返去出片啦</Link>
    </main>
  )
}

import { ArrowRight } from 'lucide-react'
import { categories, money } from './demo'

function Doodles() {
  return <svg className="doodles" viewBox="0 0 1200 350" fill="none" aria-hidden="true" preserveAspectRatio="none">
    <defs>
      <g id="pepper" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 64C16 55 33 47 35 24C36 6 57 11 61 22C67 42 40 65 5 64ZM36 21C42 17 48 24 48 24L50 20Q55 26 61 24M51 15Q58 3 69 5M43 29Q39 40 33 44"/>
      </g>
      <path id="star" d="M0 -12 Q2 -2 10 0 Q2 2 0 12 Q-2 2 -10 0 Q-2 -2 0 -12" fill="currentColor"/>
    </defs>
    <g color="#fff" opacity=".17">
      <use href="#pepper" transform="translate(-3 -22) rotate(19) scale(1.25)"/>
      <use href="#pepper" transform="translate(376 279) rotate(14) scale(1.4)"/>
      <use href="#pepper" transform="translate(1163 151) rotate(28) scale(1.5)"/>
      <use href="#pepper" transform="translate(920 36) rotate(-60) scale(1.4)"/>
      <path stroke="currentColor" strokeWidth="4" d="M-15 310C22 330 35 285 9 287C-12 289 3 321 34 337S117 343 136 379"/>
    </g>
    <g color="#ffdc56">
      <use href="#star" x="515" y="50"/><use href="#star" transform="translate(540 61) scale(.46)"/>
      <use href="#star" x="1114" y="285"/><use href="#star" transform="translate(1135 302) scale(.6)"/>
      <use href="#star" transform="translate(325 271) scale(.73)"/>
    </g>
    <g stroke="#ffe993" strokeLinecap="round" strokeWidth="4.5">
      <path d="M641 94L620 73M655 82L645 56M631 111L606 105"/>
      <path d="M1059 242L1080 249M1066 224L1096 222M1061 205L1080 197"/>
    </g>
    <g transform="translate(-75 0)" stroke="#fff4d5" strokeLinecap="round" strokeWidth="3.5">
      <path d="M494 267C538 284 592 263 588 236C585 219 559 223 561 245C565 283 609 301 652 265" strokeDasharray="8 9"/>
      <path d="M631 264L657 260L650 284" strokeLinejoin="round"/>
    </g>
  </svg>
}

export default function Hero({ menu, browse }) {
  const prices = menu.filter(m => m.category === categories[0] && m.enabled).map(m => m.price)
  const min = Math.min(...prices)
  return <section className="hero">
    <div className="rays"/>
    <Doodles/>
    <img className="hero-photo" src="/geprek.webp" alt="Ayam geprek sambal merah dengan nasi dan lalapan" fetchPriority="high"/>
    {min < Infinity && <div className="burst">
      <small>Mulai dari</small>
      {min % 1000 === 0 && min < 100000 ? <span><sup>Rp</sup>{min / 1000}<i>rb</i></span> : <b>{money(min)}</b>}
    </div>}
    <div className="hero-copy">
      <h1>Ayam Geprek,<br/><em>Pedasnya <span>WOW!
        <svg viewBox="0 0 150 17" aria-hidden="true"><path fill="currentColor" d="M1 12Q45 -3 143 3Q156 6 143 7Q61 7 5 16Q0 17 1 12M50 13Q105 7 137 11Q144 14 135 14L50 16Z"/></svg>
      </span></em></h1>
      <p>Ayam krispi, sambal dadakan, pedas sesuai selera.</p>
      <button onClick={browse} className="btn yellow">Pesan Sekarang <ArrowRight size={19} strokeWidth={2.6}/></button>
    </div>
  </section>
}

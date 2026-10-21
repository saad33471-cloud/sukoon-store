// Conventional home-page banner: three promotional slides that change by themselves every 4 seconds.
import { useEffect, useState } from 'react'

const SLIDES = [
  { title: 'MEGA GROCERY SALE', text: 'Up to 40% off on daily essentials', colour: '#7a2e8e' },
  { title: 'FREE DELIVERY WEEK', text: 'On all orders over Rs 3,000', colour: '#0b5d3b' },
  { title: 'NEW: SUKOON APP', text: 'Download now and get 10% off', colour: '#b5450b' },
]

export default function PromoCarousel() {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => setIndex((i) => (i + 1) % SLIDES.length), 4000)
    return () => clearInterval(timer)
  }, [])

  const slide = SLIDES[index]
  return (
    <section className="conv-carousel" aria-label="Promotions" style={{ background: slide.colour }}>
      <p className="conv-carousel__title">{slide.title}</p>
      <p className="conv-carousel__text">{slide.text}</p>
      <div className="conv-carousel__dots">
        {SLIDES.map((s, i) => (
          <button
            key={s.title}
            type="button"
            aria-label={`Show slide ${i + 1}`}
            className={i === index ? 'is-active' : ''}
            onClick={() => setIndex(i)}
          />
        ))}
      </div>
    </section>
  )
}

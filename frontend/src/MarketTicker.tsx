import { useEffect, useState } from 'react'

type Quote = { price: number; updatedAt?: string }
type TickerItem = { key: string; label: string; value: number; unit: string; updatedAt?: string; tone: 'gold' | 'silver' }

const formatInr = (value: number) => `₹${Math.round(value).toLocaleString('en-IN')}`

export function MarketTicker() {
  const [items, setItems] = useState<TickerItem[]>([])
  const [loading, setLoading] = useState(true)
  const [feedError, setFeedError] = useState(false)

  useEffect(() => {
    let active = true
    const update = async () => {
      try {
        const [goldResponse, silverResponse] = await Promise.all([
          fetch('https://api.gold-api.com/price/XAU/INR', { cache: 'no-store' }),
          fetch('https://api.gold-api.com/price/XAG/INR', { cache: 'no-store' }),
        ])
        if (!goldResponse.ok || !silverResponse.ok) throw new Error('Live spot feed unavailable')
        const [gold, silver] = await Promise.all([goldResponse.json() as Promise<Quote>, silverResponse.json() as Promise<Quote>])
        const goldPerGram = Number(gold.price) / 31.1034768
        const silverPerGram = Number(silver.price) / 31.1034768
        if (![goldPerGram, silverPerGram].every(value => Number.isFinite(value) && value > 0)) throw new Error('Invalid spot quote')
        if (!active) return
        setItems([
          { key: 'gold24', label: '24K Gold', value: goldPerGram, unit: '/g', updatedAt: gold.updatedAt, tone: 'gold' },
          { key: 'gold22', label: '22K Gold', value: goldPerGram * 22 / 24, unit: '/g', updatedAt: gold.updatedAt, tone: 'gold' },
          { key: 'silver', label: 'Silver 999', value: silverPerGram * 1000, unit: '/kg', updatedAt: silver.updatedAt, tone: 'silver' },
        ])
        setFeedError(false)
      } catch {
        if (active) setFeedError(true)
      } finally {
        if (active) setLoading(false)
      }
    }
    void update()
    const timer = window.setInterval(update, 30_000)
    return () => { active = false; window.clearInterval(timer) }
  }, [])

  const visibleItems = items.length ? [...items, ...items] : []
  return <section className="market-ticker" aria-label="Live Indian precious metal spot prices">
    <div className="market-ticker-label"><i className={items.length ? 'is-live' : ''}/><span>INDIA SPOT</span></div>
    {visibleItems.length ? <div className="market-ticker-window"><div className="market-ticker-track">{visibleItems.map((item, index) => <div className={`market-ticker-item ${item.tone}`} key={`${item.key}-${index}`} aria-hidden={index >= items.length}><span>{item.label}</span><b>{formatInr(item.value)}<small>{item.unit}</small></b></div>)}</div></div> : <div className="market-ticker-placeholder">{loading ? 'Connecting to live spot prices…' : feedError ? 'Live spot prices are temporarily unavailable' : 'No live spot quotes available'}</div>}
    <span className="market-ticker-note">Indicative international spot converted to INR · updates every 30 sec</span>
  </section>
}

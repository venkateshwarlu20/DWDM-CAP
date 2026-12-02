import { useEffect, useState } from 'react'

type Quote = { price: number; updatedAt?: string }
type TickerItem = { key: string; label: string; value: number; unit: string; updatedAt?: string; tone: 'gold' | 'silver' }

const formatInr = (value: number) => `₹${value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

export function MarketTicker() {
  const [items, setItems] = useState<TickerItem[]>([])
  const [loading, setLoading] = useState(true)
  const [feedError, setFeedError] = useState(false)
  const [lastUpdated, setLastUpdated] = useState('')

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
        const quotes = [gold, silver]
        const timestamps = quotes.map(quote => Date.parse(quote.updatedAt || ''))
        const now = Date.now()
        // Gold API refreshes its spot quotes every 30 seconds. Hide an old quote
        // instead of leaving it on screen with a misleading live indicator.
        if (timestamps.some(timestamp => !Number.isFinite(timestamp) || timestamp > now + 30_000 || now - timestamp > 180_000)) throw new Error('Spot quote is stale')
        if (Math.abs(timestamps[0] - timestamps[1]) > 90_000) throw new Error('Spot quotes are out of sync')
        const goldPerGram = Number(gold.price) / 31.1034768
        const silverPerGram = Number(silver.price) / 31.1034768
        if (![goldPerGram, silverPerGram].every(value => Number.isFinite(value) && value > 0)) throw new Error('Invalid spot quote')
        if (!active) return
        const oldestTimestamp = Math.min(...timestamps)
        setLastUpdated(new Date(oldestTimestamp).toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' }))
        setItems([
          { key: 'gold24', label: '24K Gold', value: goldPerGram, unit: '/g', updatedAt: gold.updatedAt, tone: 'gold' },
          { key: 'gold22', label: '22K Gold', value: goldPerGram * 22 / 24, unit: '/g', updatedAt: gold.updatedAt, tone: 'gold' },
          { key: 'silver', label: 'Silver 999', value: silverPerGram * 1000, unit: '/kg', updatedAt: silver.updatedAt, tone: 'silver' },
        ])
        setFeedError(false)
      } catch {
        if (active) {
          setFeedError(true)
          setItems([])
          setLastUpdated('')
        }
      } finally {
        if (active) setLoading(false)
      }
    }
    void update()
    const timer = window.setInterval(update, 30_000)
    return () => { active = false; window.clearInterval(timer) }
  }, [])

  const visibleItems = items.length ? [...items, ...items] : []
  return <section className="market-ticker" aria-label="Live international precious metal spot prices converted to Indian rupees">
    <div className="market-ticker-label"><i className={items.length ? 'is-live' : ''}/><span>GLOBAL SPOT · INR</span></div>
    {visibleItems.length ? <div className="market-ticker-window"><div className="market-ticker-track">{visibleItems.map((item, index) => <div className={`market-ticker-item ${item.tone}`} key={`${item.key}-${index}`} aria-hidden={index >= items.length}><span>{item.label}</span><b>{formatInr(item.value)}<small>{item.unit}</small></b></div>)}</div></div> : <div className="market-ticker-placeholder">{loading ? 'Connecting to live spot prices…' : feedError ? 'Live spot prices are temporarily unavailable' : 'No live spot quotes available'}</div>}
    <span className="market-ticker-note">{items.length ? `Updated ${lastUpdated} IST · international spot estimate; excludes Indian taxes and retail premiums` : 'Live quote unavailable or stale · try again shortly'}</span>
  </section>
}

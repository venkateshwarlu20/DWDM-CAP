import React, { useEffect, useRef, useState } from 'react'
import { Bot, MessageCircle, Send, X } from 'lucide-react'

type Message = { role: 'assistant' | 'user'; text: string }

const quickQuestions = ['How do I use this page?', 'How do I run a prediction?', 'How do I fix Failed to fetch?']

function answerFor(question: string, page: string) {
  const q = question.toLowerCase()
  if (/forgot|reset|password|login|sign in|account|admin/.test(q)) return 'Sign in with the email you registered and your Metals Intelligence app password. If you forgot it, reset it locally: open Terminal, go to the project’s backend folder, and run `./.venv/bin/python reset_admin_password.py`. The first registered account is the admin; later accounts are regular users.'
  if (/fetch|connect|server|not open|not working|error|loading/.test(q)) return '“Failed to fetch” usually means the backend is stopped. Start it in one Terminal from the backend folder with `./.venv/bin/uvicorn app.main:app --reload --port 8000`. Start the website in another Terminal from the frontend folder with `npm run dev`. Then refresh this page.'
  if (/prediction|forecast|model/.test(q)) return 'Open Predictions, choose Gold or Silver, set the forecast horizon and model, then run the forecast. The result compares the model with a last-close baseline. Forecasts use historical data and are estimates, not guaranteed future prices.'
  if (/trade|buy|sell|profit|loss|p&l/.test(q)) return 'Open My account and use Record a trade. Select gold or silver, Buy or Sell, enter grams, your INR price per gram, and the trade date, then save. The entry appears in your trade journal and can be reviewed by the project administrator.'
  if (/gold|silver|live|price|chart|graph/.test(q)) return 'Open Overview for the live gold and silver spot estimates in INR per gram. Use Gold live or Silver live, choose a weight such as 1g or 10g, and select a time range. Dataset history shows the supplied historical futures prices in USD per troy ounce.'
  if (/olap|cube|schema|star|snowflake|roll|drill/.test(q)) return 'Open Warehouse & OLAP. Use the cube controls to rotate and zoom, or inspect the star and snowflake schema cards to open their table and relationship diagrams. Change the time grain and asset controls to explore aggregations.'
  if (/dataset|upload|csv|excel|file/.test(q)) return 'Open Dataset manager, choose a CSV or Excel file, and review its columns, missing values, duplicates, and preview. Inspected uploads are saved with your account on this computer.'
  if (/model evaluation|evaluation|accuracy|metric/.test(q)) return 'Open Model evaluation to compare the Random Forest forecast against the last-close baseline. The evaluation uses a chronological holdout and reports metrics such as MAE, RMSE, and MAPE.'
  if (/help|page|what is|how do i use/.test(q)) return `You are on ${page}. Use the left menu to open Overview, Gold analysis, Silver analysis, Predictions, Warehouse & OLAP, Dataset manager, My account, or Project details. Ask me about any of these sections and I’ll guide you.`
  return `I can help with the project’s charts, live prices, predictions, OLAP cube, schemas, datasets, accounts, and setup. You’re on ${page}. Try asking “How do I run a prediction?” or “How do I fix Failed to fetch?”`
}

export function HelpAssistant({ page }: { page: string }) {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState('')
  const [messages, setMessages] = useState<Message[]>([{ role: 'assistant', text: `Hi! I’m your Metals Intelligence guide. You’re viewing ${page}. What would you like help with?` }])
  const scrollRef = useRef<HTMLDivElement>(null)
  useEffect(() => { scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' }) }, [messages, open])

  const ask = (text = draft) => {
    const question = text.trim()
    if (!question) return
    setMessages(current => [...current, { role: 'user', text: question }, { role: 'assistant', text: answerFor(question, page) }])
    setDraft('')
  }

  return <div className="help-assistant">
    {open && <section className="help-panel" aria-label="Project assistant">
      <header className="help-header"><div className="help-avatar"><Bot size={18}/></div><div><b>AI Project Assistant</b><small>Here to help with this website</small></div><button aria-label="Close assistant" onClick={() => setOpen(false)}><X size={17}/></button></header>
      <div className="help-messages" ref={scrollRef} aria-live="polite">{messages.map((message, index) => <div key={index} className={`help-message ${message.role}`}>{message.role === 'assistant' && <span className="help-mini-avatar"><Bot size={13}/></span>}<p>{message.text}</p></div>)}{messages.length === 1 && <div className="help-suggestions">{quickQuestions.map(question => <button key={question} onClick={() => ask(question)}>{question}</button>)}</div>}</div>
      <form className="help-compose" onSubmit={event => { event.preventDefault(); ask() }}><input value={draft} onChange={event => setDraft(event.target.value)} placeholder="Ask for help…" aria-label="Ask for help"/><button aria-label="Send question" disabled={!draft.trim()}><Send size={16}/></button></form>
      <div className="help-footnote">Project help runs locally. Don’t enter passwords or private information.</div>
    </section>}
    <button className={`help-launch ${open ? 'is-open' : ''}`} onClick={() => setOpen(value => !value)} aria-label={open ? 'Close help assistant' : 'Open help assistant'} title="Need help?"><span>{open ? <X size={20}/> : <MessageCircle size={20}/>}</span>{!open && <b>AI help</b>}</button>
  </div>
}

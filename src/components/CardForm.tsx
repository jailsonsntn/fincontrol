import { useState, useEffect } from 'react'
import { CreditCard } from '../types/cards'
import { useCards } from '../context/CardsContext'

const CARD_COLORS = [
  '#6366f1', '#8b5cf6', '#ec4899', '#f43f5e',
  '#f97316', '#f59e0b', '#10b981', '#06b6d4',
  '#3b82f6', '#64748b',
]

const empty = {
  name: '',
  owner: '',
  closingDay: 1,
  dueDay: 10,
  color: CARD_COLORS[0],
  limit: '' as string | number,
}

interface CardFormProps {
  card?: CreditCard
  onSave: () => void
}

export default function CardForm({ card, onSave }: CardFormProps) {
  const { addCard, updateCard } = useCards()
  const [form, setForm] = useState({ ...empty })

  useEffect(() => {
    if (card) {
      setForm({
        name: card.name,
        owner: card.owner,
        closingDay: card.closingDay,
        dueDay: card.dueDay,
        color: card.color,
        limit: card.limit ?? '',
      })
    } else {
      setForm({ ...empty })
    }
  }, [card])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const data = {
      name: form.name.trim(),
      owner: form.owner.trim(),
      closingDay: Number(form.closingDay),
      dueDay: Number(form.dueDay),
      color: form.color,
      limit: form.limit !== '' ? Number(form.limit) : undefined,
    }
    if (!data.name || !data.owner) return
    if (card) {
      updateCard(card.id, data)
    } else {
      addCard(data)
    }
    onSave()
  }

  return (
    <form onSubmit={handleSubmit} id="card-form">
      <div className="grid-2" style={{ gap: 12 }}>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">Nome do cartão *</label>
          <input
            className="form-input"
            placeholder="Ex: Nubank, Inter..."
            value={form.name}
            onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
            required
          />
        </div>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">Titular *</label>
          <input
            className="form-input"
            placeholder="Ex: Esposa, João..."
            value={form.owner}
            onChange={e => setForm(p => ({ ...p, owner: e.target.value }))}
            required
          />
        </div>
      </div>

      <div className="grid-3 mt-16" style={{ gap: 12 }}>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">Fechamento *</label>
          <input
            className="form-input"
            type="number"
            min="1" max="31"
            placeholder="Dia"
            value={form.closingDay}
            onChange={e => setForm(p => ({ ...p, closingDay: Number(e.target.value) }))}
            required
          />
        </div>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">Vencimento *</label>
          <input
            className="form-input"
            type="number"
            min="1" max="31"
            placeholder="Dia"
            value={form.dueDay}
            onChange={e => setForm(p => ({ ...p, dueDay: Number(e.target.value) }))}
            required
          />
        </div>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">Limite (R$)</label>
          <input
            className="form-input"
            type="number"
            min="0"
            step="0.01"
            placeholder="Opcional"
            value={form.limit}
            onChange={e => setForm(p => ({ ...p, limit: e.target.value }))}
          />
        </div>
      </div>

      <div className="form-group mt-16" style={{ marginBottom: 0 }}>
        <label className="form-label">Cor</label>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {CARD_COLORS.map(color => (
            <button
              key={color}
              type="button"
              onClick={() => setForm(p => ({ ...p, color }))}
              style={{
                width: 30,
                height: 30,
                borderRadius: 9,
                background: color,
                border: form.color === color ? '3px solid white' : '3px solid transparent',
                cursor: 'pointer',
                outline: form.color === color ? `2px solid ${color}` : 'none',
                transition: 'all 0.15s',
              }}
            />
          ))}
        </div>
      </div>
    </form>
  )
}

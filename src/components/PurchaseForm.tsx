import { useState, useEffect } from 'react'
import { CardPurchase } from '../types/cards'
import { useCards } from '../context/CardsContext'
import { getBillingMonths } from '../context/CardsContext'
import { formatCurrency } from '../utils/formatters'

interface PurchaseFormProps {
  purchase?: CardPurchase
  defaultCardId?: string
  onSave: () => void
}

const empty = {
  cardId: '',
  description: '',
  totalAmount: '' as string | number,
  installments: 1,
  purchaseDate: new Date().toISOString().split('T')[0],
  categoryLabel: '',
  notes: '',
}

export default function PurchaseForm({ purchase, defaultCardId, onSave }: PurchaseFormProps) {
  const { cards, addPurchase, updatePurchase } = useCards()
  const [form, setForm] = useState({ ...empty, cardId: defaultCardId ?? '' })

  useEffect(() => {
    if (purchase) {
      setForm({
        cardId: purchase.cardId,
        description: purchase.description,
        totalAmount: purchase.totalAmount,
        installments: purchase.installments,
        purchaseDate: purchase.purchaseDate,
        categoryLabel: purchase.categoryLabel ?? '',
        notes: purchase.notes ?? '',
      })
    } else {
      setForm({ ...empty, cardId: defaultCardId ?? '' })
    }
  }, [purchase, defaultCardId])

  const selectedCard = cards.find(c => c.id === form.cardId)
  const installmentValue = form.totalAmount !== '' && Number(form.totalAmount) > 0
    ? Number(form.totalAmount) / form.installments
    : 0

  // Preview billing months
  const billingMonths = selectedCard && form.purchaseDate && form.totalAmount
    ? getBillingMonths(form.purchaseDate, selectedCard.closingDay, form.installments)
    : []

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const data = {
      cardId: form.cardId,
      description: form.description.trim(),
      totalAmount: Number(form.totalAmount),
      installments: form.installments,
      purchaseDate: form.purchaseDate,
      categoryLabel: form.categoryLabel.trim() || undefined,
      notes: form.notes.trim() || undefined,
    }
    if (!data.cardId || !data.description || !data.totalAmount || !data.purchaseDate) return
    if (purchase) {
      updatePurchase(purchase.id, data)
    } else {
      addPurchase(data)
    }
    onSave()
  }

  return (
    <form onSubmit={handleSubmit} id="purchase-form">
      <div className="form-group">
        <label className="form-label">Cartão *</label>
        <select
          className="form-select"
          value={form.cardId}
          onChange={e => setForm(p => ({ ...p, cardId: e.target.value }))}
          required
        >
          <option value="">Selecione o cartão...</option>
          {cards.map(c => (
            <option key={c.id} value={c.id}>{c.name} — {c.owner}</option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label className="form-label">Descrição *</label>
        <input
          className="form-input"
          placeholder="Ex: Mercado, Netflix, Roupa..."
          value={form.description}
          onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
          required
        />
      </div>

      <div className="grid-2" style={{ gap: 12 }}>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">Valor total (R$) *</label>
          <input
            className="form-input"
            type="number"
            min="0.01"
            step="0.01"
            placeholder="0,00"
            value={form.totalAmount}
            onChange={e => setForm(p => ({ ...p, totalAmount: e.target.value }))}
            required
          />
        </div>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">Data da compra *</label>
          <input
            className="form-input"
            type="date"
            value={form.purchaseDate}
            onChange={e => setForm(p => ({ ...p, purchaseDate: e.target.value }))}
            required
          />
        </div>
      </div>

      <div className="form-group mt-16">
        <label className="form-label">Parcelamento</label>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(n => (
            <button
              key={n}
              type="button"
              onClick={() => setForm(p => ({ ...p, installments: n }))}
              style={{
                width: 42,
                height: 36,
                border: `1px solid ${form.installments === n ? 'var(--accent)' : 'var(--border)'}`,
                borderRadius: 8,
                background: form.installments === n ? 'rgba(99,102,241,0.2)' : 'rgba(255,255,255,0.03)',
                color: form.installments === n ? '#a5b4fc' : 'var(--text-muted)',
                cursor: 'pointer',
                fontSize: 13,
                fontWeight: form.installments === n ? 700 : 400,
                transition: 'all 0.15s',
              }}
            >
              {n === 1 ? 'À\nvista' : `${n}x`}
            </button>
          ))}
        </div>

        {installmentValue > 0 && form.installments > 1 && (
          <div style={{
            marginTop: 10,
            padding: '8px 12px',
            background: 'rgba(99,102,241,0.08)',
            border: '1px solid rgba(99,102,241,0.2)',
            borderRadius: 8,
            fontSize: 13,
            color: '#a5b4fc',
          }}>
            {form.installments}x de {formatCurrency(installmentValue)}
            {billingMonths.length > 0 && (
              <span style={{ color: 'var(--text-muted)', marginLeft: 8 }}>
                · {billingMonths[0].split('-').reverse().join('/')} → {billingMonths[billingMonths.length - 1].split('-').reverse().join('/')}
              </span>
            )}
          </div>
        )}
      </div>

      <div className="grid-2" style={{ gap: 12 }}>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">Categoria</label>
          <input
            className="form-input"
            placeholder="Ex: Alimentação, Viagem..."
            value={form.categoryLabel}
            onChange={e => setForm(p => ({ ...p, categoryLabel: e.target.value }))}
          />
        </div>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">Observações</label>
          <input
            className="form-input"
            placeholder="Opcional..."
            value={form.notes}
            onChange={e => setForm(p => ({ ...p, notes: e.target.value }))}
          />
        </div>
      </div>
    </form>
  )
}

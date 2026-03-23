import { useState, useEffect } from 'react'
import { Transaction, TransactionType, PaymentMethod } from '../types'
import { CardPurchase } from '../types/cards'
import { useFinance } from '../context/FinanceContext'
import { useCards } from '../context/CardsContext'
import { getBillingMonths } from '../context/CardsContext'
import { formatCurrency } from '../utils/formatters'
import { format, parseISO, addMonths } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { CreditCard as CreditCardIcon } from 'lucide-react'

interface TransactionFormProps {
  transaction?: Transaction
  cardPurchase?: CardPurchase
  onSave: () => void
}

const PAY_LABELS: Record<PaymentMethod, string> = {
  dinheiro: '💵 Dinheiro',
  pix:      '⚡ PIX',
  debito:   '💳 Débito',
  credito:  '💳 Crédito',
}

const emptyTx = {
  description: '',
  amount: '' as string | number,
  type: 'expense' as TransactionType,
  categoryId: '',
  date: new Date().toISOString().split('T')[0],
  notes: '',
  paymentMethod: 'dinheiro' as PaymentMethod,
  paid: false,
}

const emptyCard = {
  cardId: '',
  description: '',
  totalAmount: '' as string | number,
  installments: 1,
  purchaseDate: new Date().toISOString().split('T')[0],
  categoryLabel: '',
  notes: '',
}

export default function TransactionForm({ transaction, cardPurchase, onSave }: TransactionFormProps) {
  const { categories, addTransaction, updateTransaction } = useFinance()
  const { cards, addPurchase, updatePurchase } = useCards()

  // Determine initial payment method
  const initialPay: PaymentMethod = cardPurchase
    ? 'credito'
    : (transaction?.paymentMethod ?? 'dinheiro')

  const [payMethod, setPayMethod] = useState<PaymentMethod>(initialPay)
  const [txForm, setTxForm]       = useState({ ...emptyTx })
  const [cardForm, setCardForm]   = useState({ ...emptyCard })

  useEffect(() => {
    if (cardPurchase) {
      setPayMethod('credito')
      setCardForm({
        cardId:        cardPurchase.cardId,
        description:   cardPurchase.description,
        totalAmount:   cardPurchase.totalAmount,
        installments:  cardPurchase.installments,
        purchaseDate:  cardPurchase.purchaseDate,
        categoryLabel: cardPurchase.categoryLabel ?? '',
        notes:         cardPurchase.notes ?? '',
      })
    } else if (transaction) {
      setPayMethod(transaction.paymentMethod ?? 'dinheiro')
      setTxForm({
        description:   transaction.description,
        amount:        transaction.amount,
        type:          transaction.type,
        categoryId:    transaction.categoryId,
        date:          transaction.date,
        notes:         transaction.notes ?? '',
        paymentMethod: transaction.paymentMethod ?? 'dinheiro',
        paid:          transaction.paid ?? false,
      })
    } else {
      setPayMethod('dinheiro')
      setTxForm({ ...emptyTx })
      setCardForm({ ...emptyCard })
    }
  }, [transaction, cardPurchase])

  // Billing months preview for credit card
  const billingMonths = payMethod === 'credito' && cardForm.cardId && cardForm.purchaseDate
    ? (() => {
        const card = cards.find(c => c.id === cardForm.cardId)
        if (!card) return []
        return getBillingMonths(cardForm.purchaseDate, card.closingDay, cardForm.installments)
      })()
    : []

  const filteredCats = categories.filter(c => c.type === txForm.type || c.type === 'both')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (payMethod === 'credito') {
      // credit card purchase
      const data = {
        cardId:        cardForm.cardId,
        description:   cardForm.description.trim(),
        totalAmount:   Number(cardForm.totalAmount),
        installments:  cardForm.installments,
        purchaseDate:  cardForm.purchaseDate,
        categoryLabel: cardForm.categoryLabel || undefined,
        notes:         cardForm.notes || undefined,
      }
      if (!data.cardId || !data.description || !data.totalAmount || !data.purchaseDate) return
      if (cardPurchase) {
        updatePurchase(cardPurchase.id, data)
      } else {
        addPurchase(data)
      }
    } else {
      // manual transaction
      const data = {
        description:   txForm.description.trim(),
        amount:        Number(txForm.amount),
        type:          txForm.type,
        categoryId:    txForm.categoryId,
        date:          txForm.date,
        notes:         txForm.notes || undefined,
        paymentMethod: payMethod,
        paid:          txForm.type === 'expense' ? txForm.paid : false,
      }
      if (!data.description || !data.amount || !data.categoryId || !data.date) return
      if (transaction) {
        updateTransaction(transaction.id, data)
      } else {
        addTransaction(data)
      }
    }
    onSave()
  }

  const isEditing = !!(transaction || cardPurchase)

  return (
    <form onSubmit={handleSubmit} id="tx-form">
      {/* Payment method selector (só para novos lançamentos ou edição da mesma classe) */}
      {!isEditing && (
        <div className="form-group">
          <label className="form-label">Forma de pagamento</label>
          <div className="pay-method-grid">
            {(Object.keys(PAY_LABELS) as PaymentMethod[]).map(m => (
              <button
                key={m}
                type="button"
                className={`pay-method-btn${payMethod === m ? ' active' : ''}`}
                onClick={() => setPayMethod(m)}
              >
                {PAY_LABELS[m]}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── Cartão de crédito ── */}
      {payMethod === 'credito' ? (
        <>
          <div className="form-group">
            <label className="form-label">Cartão *</label>
            {cards.length === 0 ? (
              <p className="text-muted" style={{ fontSize: 13 }}>Cadastre um cartão primeiro na página Cartões.</p>
            ) : (
              <div className="card-pick-grid">
                {cards.map(c => (
                  <button
                    key={c.id}
                    type="button"
                    className={`card-pick-btn${cardForm.cardId === c.id ? ' active' : ''}`}
                    style={{
                      '--card-color': c.color,
                      borderColor: cardForm.cardId === c.id ? c.color : undefined,
                      boxShadow: cardForm.cardId === c.id ? `0 0 0 2px ${c.color}44` : undefined,
                    } as React.CSSProperties}
                    onClick={() => setCardForm(p => ({ ...p, cardId: c.id }))}
                  >
                    <CreditCardIcon size={14} style={{ color: c.color }} />
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{c.name}</div>
                      <div style={{ fontSize: 11, opacity: 0.6 }}>{c.owner}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Descrição *</label>
            <input
              className="form-input"
              placeholder="Ex: Geladeira Samsung"
              value={cardForm.description}
              onChange={e => setCardForm(p => ({ ...p, description: e.target.value }))}
              required
            />
          </div>

          <div className="grid-2" style={{ gap: 12 }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Valor total (R$) *</label>
              <input
                className="form-input"
                type="number" min="0.01" step="0.01"
                placeholder="0,00"
                value={cardForm.totalAmount}
                onChange={e => setCardForm(p => ({ ...p, totalAmount: e.target.value }))}
                required
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Data da compra *</label>
              <input
                className="form-input"
                type="date"
                value={cardForm.purchaseDate}
                onChange={e => setCardForm(p => ({ ...p, purchaseDate: e.target.value }))}
                required
              />
            </div>
          </div>

          <div className="form-group mt-16">
            <label className="form-label">Parcelas</label>
            <div className="installment-pills">
              {[1,2,3,4,5,6,7,8,9,10,11,12].map(n => (
                <button
                  key={n}
                  type="button"
                  className={`installment-pill${cardForm.installments === n ? ' active' : ''}`}
                  onClick={() => setCardForm(p => ({ ...p, installments: n }))}
                >
                  {n === 1 ? 'À vista' : `${n}x`}
                </button>
              ))}
            </div>
            {Number(cardForm.totalAmount) > 0 && cardForm.installments > 1 && (
              <p className="text-muted mt-8" style={{ fontSize: 12 }}>
                {cardForm.installments}x de {formatCurrency(Number(cardForm.totalAmount) / cardForm.installments)}
              </p>
            )}
          </div>

          {/* Billing preview */}
          {billingMonths.length > 0 && (
            <div className="billing-preview">
              <CreditCardIcon size={13} style={{ color: 'var(--accent)', flexShrink: 0 }} />
              <span>
                Faturas: <strong>{format(parseISO(billingMonths[0] + '-01'), 'MMM/yyyy', { locale: ptBR })}</strong>
                {billingMonths.length > 1 && (
                  <> → <strong>{format(addMonths(parseISO(billingMonths[0] + '-01'), billingMonths.length - 1), 'MMM/yyyy', { locale: ptBR })}</strong></>
                )}
              </span>
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Categoria (livre)</label>
            <input
              className="form-input"
              placeholder="Ex: Eletrodomésticos"
              value={cardForm.categoryLabel}
              onChange={e => setCardForm(p => ({ ...p, categoryLabel: e.target.value }))}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Observações</label>
            <textarea
              className="form-textarea"
              placeholder="Anotações opcionais..."
              value={cardForm.notes}
              onChange={e => setCardForm(p => ({ ...p, notes: e.target.value }))}
            />
          </div>
        </>
      ) : (
        /* ── Transação manual ── */
        <>
          <div className="form-group">
            <label className="form-label">Tipo</label>
            <div className="type-tabs">
              {(['income', 'expense'] as TransactionType[]).map(t => (
                <button
                  key={t}
                  type="button"
                  className={`type-tab ${t} ${txForm.type === t ? 'active' : ''}`}
                  onClick={() => setTxForm(p => ({ ...p, type: t, categoryId: '' }))}
                >
                  {t === 'income' ? '↑ Receita' : '↓ Despesa'}
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Descrição *</label>
            <input
              className="form-input"
              placeholder="Ex: Salário de fevereiro"
              value={txForm.description}
              onChange={e => setTxForm(p => ({ ...p, description: e.target.value }))}
              required
            />
          </div>

          <div className="grid-2" style={{ gap: 12 }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Valor (R$) *</label>
              <input
                className="form-input"
                type="number" min="0.01" step="0.01"
                placeholder="0,00"
                value={txForm.amount}
                onChange={e => setTxForm(p => ({ ...p, amount: e.target.value }))}
                required
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Data *</label>
              <input
                className="form-input"
                type="date"
                value={txForm.date}
                onChange={e => setTxForm(p => ({ ...p, date: e.target.value }))}
                required
              />
            </div>
          </div>

          <div className="form-group mt-16">
            <label className="form-label">Categoria *</label>
            <select
              className="form-select"
              value={txForm.categoryId}
              onChange={e => setTxForm(p => ({ ...p, categoryId: e.target.value }))}
              required
            >
              <option value="">Selecione...</option>
              {filteredCats.map(c => (
                <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Observações</label>
            <textarea
              className="form-textarea"
              placeholder="Anotações opcionais..."
              value={txForm.notes}
              onChange={e => setTxForm(p => ({ ...p, notes: e.target.value }))}
            />
          </div>

          {txForm.type === 'expense' && (
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  cursor: 'pointer',
                  padding: '10px 14px',
                  borderRadius: 10,
                  border: `1.5px solid ${txForm.paid ? '#10b981' : 'var(--border)'}`,
                  background: txForm.paid ? 'rgba(16,185,129,0.08)' : 'transparent',
                  transition: 'all 0.2s',
                  userSelect: 'none',
                }}
              >
                <input
                  type="checkbox"
                  checked={txForm.paid}
                  onChange={e => setTxForm(p => ({ ...p, paid: e.target.checked }))}
                  style={{ width: 16, height: 16, accentColor: '#10b981', cursor: 'pointer' }}
                />
                <span style={{ fontSize: 14, fontWeight: 600, color: txForm.paid ? '#10b981' : 'var(--text-muted)' }}>
                  {txForm.paid ? '✓ Marcada como paga' : 'Marcar como paga'}
                </span>
              </label>
            </div>
          )}
        </>
      )}
    </form>
  )
}

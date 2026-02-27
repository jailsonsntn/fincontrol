import { useState, useEffect } from 'react'
import { Transaction, TransactionType } from '../types'
import { useFinance } from '../context/FinanceContext'

interface TransactionFormProps {
  transaction?: Transaction
  onSave: () => void
}

const empty = {
  description: '',
  amount: '',
  type: 'expense' as TransactionType,
  categoryId: '',
  date: new Date().toISOString().split('T')[0],
  notes: '',
}

export default function TransactionForm({ transaction, onSave }: TransactionFormProps) {
  const { categories, addTransaction, updateTransaction } = useFinance()
  const [form, setForm] = useState({ ...empty, amount: '' as string | number })

  useEffect(() => {
    if (transaction) {
      setForm({
        description: transaction.description,
        amount: transaction.amount,
        type: transaction.type,
        categoryId: transaction.categoryId,
        date: transaction.date,
        notes: transaction.notes ?? '',
      })
    } else {
      setForm({ ...empty })
    }
  }, [transaction])

  const filteredCats = categories.filter(c => c.type === form.type || c.type === 'both')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const data = {
      description: form.description.trim(),
      amount: Number(form.amount),
      type: form.type,
      categoryId: form.categoryId,
      date: form.date,
      notes: form.notes,
    }
    if (!data.description || !data.amount || !data.categoryId || !data.date) return
    if (transaction) {
      updateTransaction(transaction.id, data)
    } else {
      addTransaction(data)
    }
    onSave()
  }

  return (
    <form onSubmit={handleSubmit} id="tx-form">
      <div className="form-group">
        <label className="form-label">Tipo</label>
        <div className="type-tabs">
          {(['income', 'expense'] as TransactionType[]).map(t => (
            <button
              key={t}
              type="button"
              className={`type-tab ${t} ${form.type === t ? 'active' : ''}`}
              onClick={() => setForm(p => ({ ...p, type: t, categoryId: '' }))}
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
          value={form.description}
          onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
          required
        />
      </div>

      <div className="grid-2" style={{ gap: 12 }}>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">Valor (R$) *</label>
          <input
            className="form-input"
            type="number"
            min="0.01"
            step="0.01"
            placeholder="0,00"
            value={form.amount}
            onChange={e => setForm(p => ({ ...p, amount: e.target.value }))}
            required
          />
        </div>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">Data *</label>
          <input
            className="form-input"
            type="date"
            value={form.date}
            onChange={e => setForm(p => ({ ...p, date: e.target.value }))}
            required
          />
        </div>
      </div>

      <div className="form-group mt-16">
        <label className="form-label">Categoria *</label>
        <select
          className="form-select"
          value={form.categoryId}
          onChange={e => setForm(p => ({ ...p, categoryId: e.target.value }))}
          required
        >
          <option value="">Selecione...</option>
          {filteredCats.map(c => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label className="form-label">Observações</label>
        <textarea
          className="form-textarea"
          placeholder="Anotações opcionais..."
          value={form.notes}
          onChange={e => setForm(p => ({ ...p, notes: e.target.value }))}
        />
      </div>
    </form>
  )
}

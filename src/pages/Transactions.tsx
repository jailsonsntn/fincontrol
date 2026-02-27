import { useMemo, useState } from 'react'
import { Plus, Pencil, Trash2, Search } from 'lucide-react'
import { useFinance } from '../context/FinanceContext'
import { Transaction } from '../types'
import { formatCurrency } from '../utils/formatters'
import Modal from '../components/Modal'
import TransactionForm from '../components/TransactionForm'

export default function Transactions() {
  const { transactions, categories, deleteTransaction } = useFinance()
  const [search, setSearch] = useState('')
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all')
  const [filterCat, setFilterCat] = useState('')
  const [filterMonth, setFilterMonth] = useState('')
  const [editTx, setEditTx] = useState<Transaction | undefined>()
  const [showModal, setShowModal] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const filtered = useMemo(() => {
    return transactions.filter(t => {
      if (filterType !== 'all' && t.type !== filterType) return false
      if (filterCat && t.categoryId !== filterCat) return false
      if (filterMonth && !t.date.startsWith(filterMonth)) return false
      if (search) {
        const q = search.toLowerCase()
        const cat = categories.find(c => c.id === t.categoryId)
        if (!t.description.toLowerCase().includes(q) && !(cat?.name.toLowerCase().includes(q))) return false
      }
      return true
    })
  }, [transactions, filterType, filterCat, filterMonth, search, categories])

  const totalIncome = useMemo(() => filtered.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0), [filtered])
  const totalExpense = useMemo(() => filtered.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0), [filtered])

  function openEdit(tx: Transaction) {
    setEditTx(tx)
    setShowModal(true)
  }

  function openNew() {
    setEditTx(undefined)
    setShowModal(true)
  }

  function closeModal() {
    setShowModal(false)
    setEditTx(undefined)
  }

  function confirmDelete(id: string) {
    setDeletingId(id)
  }

  function handleDelete() {
    if (deletingId) {
      deleteTransaction(deletingId)
      setDeletingId(null)
    }
  }

  // Unique months from transactions
  const months = useMemo(() => {
    const set = new Set(transactions.map(t => t.date.slice(0, 7)))
    return Array.from(set).sort((a, b) => b.localeCompare(a))
  }, [transactions])

  return (
    <>
      <div className="flex items-center justify-between mb-28">
        <div className="page-heading" style={{ marginBottom: 0 }}>
          <h1>Transações</h1>
          <p>{filtered.length} transações encontradas</p>
        </div>
        <button className="btn btn-primary" onClick={openNew}>
          <Plus size={15} /> Nova Transação
        </button>
      </div>

      {/* Summary */}
      <div className="grid-3 mb-16">
        <div className="card card-glow-green" style={{ padding: 16 }}>
          <div className="card-title">Receitas filtradas</div>
          <div className="text-green fw-700" style={{ fontSize: 20 }}>{formatCurrency(totalIncome)}</div>
        </div>
        <div className="card card-glow-red" style={{ padding: 16 }}>
          <div className="card-title">Despesas filtradas</div>
          <div className="text-red fw-700" style={{ fontSize: 20 }}>{formatCurrency(totalExpense)}</div>
        </div>
        <div className="card" style={{ padding: 16 }}>
          <div className="card-title">Saldo filtrado</div>
          <div className={`fw-700 ${totalIncome - totalExpense >= 0 ? 'text-green' : 'text-red'}`} style={{ fontSize: 20 }}>
            {formatCurrency(totalIncome - totalExpense)}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="card mb-16" style={{ padding: '14px 16px' }}>
        <div className="filters-bar">
          <div className="flex items-center gap-4" style={{ flex: 1, minWidth: 180 }}>
            <Search size={15} style={{ color: 'var(--text-muted)' }} />
            <input
              className="form-input"
              placeholder="Buscar..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ flex: 1 }}
            />
          </div>
          <select className="form-select" value={filterType} onChange={e => setFilterType(e.target.value as 'all' | 'income' | 'expense')}>
            <option value="all">Todos os tipos</option>
            <option value="income">Receitas</option>
            <option value="expense">Despesas</option>
          </select>
          <select className="form-select" value={filterCat} onChange={e => setFilterCat(e.target.value)}>
            <option value="">Todas as categorias</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <select className="form-select" value={filterMonth} onChange={e => setFilterMonth(e.target.value)}>
            <option value="">Todos os meses</option>
            {months.map(m => (
              <option key={m} value={m}>
                {m.split('-').reverse().join('/')}
              </option>
            ))}
          </select>
          {(search || filterType !== 'all' || filterCat || filterMonth) && (
            <button className="btn btn-secondary btn-sm" onClick={() => { setSearch(''); setFilterType('all'); setFilterCat(''); setFilterMonth('') }}>
              Limpar
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="card">
        {filtered.length === 0 ? (
          <div className="empty-state">
            <p>Nenhuma transação encontrada.</p>
            {transactions.length === 0 && (
              <button className="btn btn-primary mt-16" onClick={openNew}>
                <Plus size={14} /> Adicionar primeira transação
              </button>
            )}
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Descrição</th>
                  <th>Categoria</th>
                  <th>Data</th>
                  <th>Tipo</th>
                  <th style={{ textAlign: 'right' }}>Valor</th>
                  <th style={{ textAlign: 'right' }}>Ações</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(tx => {
                  const cat = categories.find(c => c.id === tx.categoryId)
                  return (
                    <tr key={tx.id}>
                      <td>
                        <div className="fw-600">{tx.description}</div>
                        {tx.notes && <div className="text-muted" style={{ fontSize: 12 }}>{tx.notes}</div>}
                      </td>
                      <td>
                        {cat && <><span className="cat-dot" style={{ background: cat.color }} />{cat.name}</>}
                      </td>
                      <td className="text-muted">{tx.date.split('-').reverse().join('/')}</td>
                      <td>
                        <span className={`badge badge-${tx.type}`}>
                          {tx.type === 'income' ? '↑ Receita' : '↓ Despesa'}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <span className={`fw-600 ${tx.type === 'income' ? 'text-green' : 'text-red'}`}>
                          {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button className="btn-icon" onClick={() => openEdit(tx)} title="Editar"><Pencil size={15} /></button>
                        <button className="btn-icon" onClick={() => confirmDelete(tx.id)} title="Excluir" style={{ color: 'var(--red)' }}><Trash2 size={15} /></button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      <Modal
        isOpen={showModal}
        onClose={closeModal}
        title={editTx ? 'Editar Transação' : 'Nova Transação'}
        footer={
          <>
            <button className="btn btn-secondary" onClick={closeModal}>Cancelar</button>
            <button className="btn btn-primary" type="submit" form="tx-form">Salvar</button>
          </>
        }
      >
        <TransactionForm transaction={editTx} onSave={closeModal} />
      </Modal>

      {/* Delete Confirm Modal */}
      <Modal
        isOpen={deletingId !== null}
        onClose={() => setDeletingId(null)}
        title="Confirmar exclusão"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setDeletingId(null)}>Cancelar</button>
            <button className="btn btn-danger" onClick={handleDelete}>Excluir</button>
          </>
        }
      >
        <p style={{ color: 'var(--text-muted)' }}>Tem certeza que deseja excluir esta transação? Esta ação não pode ser desfeita.</p>
      </Modal>
    </>
  )
}

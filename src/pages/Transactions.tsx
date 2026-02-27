import { useMemo, useState } from 'react'
import { Plus, Pencil, Trash2, Search, CreditCard as CreditCardIcon, ChevronLeft, ChevronRight } from 'lucide-react'
import { useFinance } from '../context/FinanceContext'
import { useCards } from '../context/CardsContext'
import { Transaction, PaymentMethod } from '../types'
import { CardPurchase } from '../types/cards'
import { formatCurrency, capitalizeFirst, getMonthKey } from '../utils/formatters'
import { format, addMonths, subMonths } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import Modal from '../components/Modal'
import TransactionForm from '../components/TransactionForm'

// ── Helpers de exibição ──────────────────────────────────────
const PAY_BADGE: Record<PaymentMethod, { label: string; color: string }> = {
  dinheiro: { label: '💵 Dinheiro', color: '#10b981' },
  pix:      { label: '⚡ PIX',     color: '#6366f1' },
  debito:   { label: '💳 Débito',  color: '#f59e0b' },
  credito:  { label: '💳 Crédito', color: '#f43f5e' },
}

type UnifiedItem =
  | { kind: 'tx';   tx: Transaction;    sortDate: string; sortCreated: string }
  | { kind: 'card'; purchase: CardPurchase; cardName: string; cardColor: string; sortDate: string; sortCreated: string }

export default function Transactions() {
  const { transactions, categories, deleteTransaction } = useFinance()
  const { cards, purchases, deletePurchase } = useCards()

  const [search, setSearch]             = useState('')
  const [filterType, setFilterType]     = useState<'all' | 'income' | 'expense' | 'card'>('all')
  const [filterPay, setFilterPay]       = useState<'' | PaymentMethod>('')
  const [refDate, setRefDate]           = useState<Date | null>(null) // null = todos os meses
  const [editTx, setEditTx]             = useState<Transaction | undefined>()
  const [editPurchase, setEditPurchase] = useState<CardPurchase | undefined>()
  const [showModal, setShowModal]       = useState(false)
  const [deletingId, setDeletingId]     = useState<{ id: string; kind: 'tx' | 'card' } | null>(null)

  const monthKey  = refDate ? getMonthKey(refDate) : null
  const monthLabel = refDate
    ? capitalizeFirst(format(refDate, 'MMMM yyyy', { locale: ptBR }))
    : 'Todos os meses'

  // ── Mescla transações manuais + compras de cartão ──────────
  const allItems = useMemo<UnifiedItem[]>(() => {
    const txItems: UnifiedItem[] = transactions.map(tx => ({
      kind: 'tx', tx,
      sortDate:    tx.date,
      sortCreated: tx.createdAt,
    }))
    const cardItems: UnifiedItem[] = purchases.map(p => {
      const card = cards.find(c => c.id === p.cardId)
      return {
        kind: 'card', purchase: p,
        cardName:    card?.name    ?? 'Cartão',
        cardColor:   card?.color   ?? '#6366f1',
        sortDate:    p.purchaseDate,
        sortCreated: p.createdAt,
      }
    })
    return [...txItems, ...cardItems].sort((a, b) =>
      b.sortDate.localeCompare(a.sortDate) || b.sortCreated.localeCompare(a.sortCreated)
    )
  }, [transactions, purchases, cards])

  // ── Aplicar filtros ──────────────────────────────────────────
  const filtered = useMemo(() => {
    return allItems.filter(item => {
      // filtro de mês
      const dateStr = item.kind === 'tx' ? item.tx.date : item.purchase.purchaseDate
      if (monthKey && !dateStr.startsWith(monthKey)) return false

      // filtro de tipo
      if (filterType === 'card'    && item.kind !== 'card') return false
      if (filterType === 'income'  && (item.kind !== 'tx' || item.tx.type !== 'income')) return false
      if (filterType === 'expense' && (item.kind !== 'tx' || item.tx.type !== 'expense')) return false

      // filtro de forma de pagamento
      if (filterPay) {
        if (filterPay === 'credito' && item.kind !== 'card') return false
        if (filterPay !== 'credito' && (item.kind !== 'tx' || item.tx.paymentMethod !== filterPay)) return false
      }

      // busca por texto
      if (search) {
        const q = search.toLowerCase()
        const desc = item.kind === 'tx' ? item.tx.description : item.purchase.description
        const cat  = item.kind === 'tx' ? (categories.find(c => c.id === item.tx.categoryId)?.name ?? '') : (item.purchase.categoryLabel ?? '')
        const cardName = item.kind === 'card' ? item.cardName : ''
        if (!desc.toLowerCase().includes(q) && !cat.toLowerCase().includes(q) && !cardName.toLowerCase().includes(q)) return false
      }
      return true
    })
  }, [allItems, monthKey, filterType, filterPay, search, categories])

  // ── Totais dos itens filtrados ───────────────────────────────
  const { totalIncome, totalExpense, totalCard } = useMemo(() => {
    let inc = 0, exp = 0, card = 0
    filtered.forEach(item => {
      if (item.kind === 'tx') {
        if (item.tx.type === 'income') inc += item.tx.amount
        else exp += item.tx.amount
      } else {
        card += item.purchase.totalAmount
      }
    })
    return { totalIncome: inc, totalExpense: exp, totalCard: card }
  }, [filtered])

  function openNew()   { setEditTx(undefined); setEditPurchase(undefined); setShowModal(true) }
  function closeModal() { setShowModal(false); setEditTx(undefined); setEditPurchase(undefined) }

  function openEditTx(tx: Transaction) {
    setEditTx(tx); setEditPurchase(undefined); setShowModal(true)
  }
  function openEditPurchase(p: CardPurchase) {
    setEditPurchase(p); setEditTx(undefined); setShowModal(true)
  }

  function handleDelete() {
    if (!deletingId) return
    if (deletingId.kind === 'tx') deleteTransaction(deletingId.id)
    else deletePurchase(deletingId.id)
    setDeletingId(null)
  }

  const hasFilters = !!search || filterType !== 'all' || !!filterPay || !!monthKey
  const modalTitle = editPurchase ? 'Editar compra no cartão' : editTx ? 'Editar transação' : 'Novo lançamento'

  return (
    <>
      <div className="flex items-center justify-between mb-28">
        <div className="page-heading" style={{ marginBottom: 0 }}>
          <h1>Transações</h1>
          <p>{filtered.length} lançamento{filtered.length !== 1 ? 's' : ''} encontrado{filtered.length !== 1 ? 's' : ''}</p>
        </div>
        <div className="flex items-center gap-8">
          {/* Navegador de mês */}
          <div className="month-nav">
            <button className="btn-icon" onClick={() => setRefDate(d => subMonths(d ?? new Date(), 1))}><ChevronLeft size={16} /></button>
            <span
              className="month-display"
              onClick={() => setRefDate(null)}
              title="Clique para ver todos os meses"
              style={{ cursor: refDate ? 'pointer' : 'default' }}
            >
              {monthLabel}
            </span>
            <button className="btn-icon" onClick={() => setRefDate(d => addMonths(d ?? new Date(), 1))}><ChevronRight size={16} /></button>
          </div>
          <button className="btn btn-primary" onClick={openNew}>
            <Plus size={15} /> Novo lançamento
          </button>
        </div>
      </div>

      {/* Resumo */}
      <div className="grid-4 mb-16">
        <div className="card card-glow-green" style={{ padding: '14px 18px' }}>
          <div className="card-title" style={{ fontSize: 12 }}>Receitas</div>
          <div className="text-green fw-700" style={{ fontSize: 18 }}>{formatCurrency(totalIncome)}</div>
        </div>
        <div className="card card-glow-red" style={{ padding: '14px 18px' }}>
          <div className="card-title" style={{ fontSize: 12 }}>Despesas manuais</div>
          <div className="text-red fw-700" style={{ fontSize: 18 }}>{formatCurrency(totalExpense)}</div>
        </div>
        <div className="card card-glow-accent" style={{ padding: '14px 18px' }}>
          <div className="card-title" style={{ fontSize: 12 }}>Compras cartão</div>
          <div className="fw-700" style={{ fontSize: 18, color: 'var(--accent)' }}>{formatCurrency(totalCard)}</div>
        </div>
        <div className="card" style={{ padding: '14px 18px' }}>
          <div className="card-title" style={{ fontSize: 12 }}>Saldo (sem cartão)</div>
          <div className={`fw-700 ${totalIncome - totalExpense >= 0 ? 'text-green' : 'text-red'}`} style={{ fontSize: 18 }}>
            {formatCurrency(totalIncome - totalExpense)}
          </div>
        </div>
      </div>

      {/* Filtros */}
      <div className="card mb-16" style={{ padding: '14px 16px' }}>
        <div className="filters-bar">
          <div className="flex items-center gap-4" style={{ flex: 1, minWidth: 160 }}>
            <Search size={15} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
            <input
              className="form-input"
              placeholder="Buscar..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ flex: 1 }}
            />
          </div>
          <select
            className="form-select"
            value={filterType}
            onChange={e => setFilterType(e.target.value as typeof filterType)}
          >
            <option value="all">Todos os tipos</option>
            <option value="income">Receitas</option>
            <option value="expense">Despesas</option>
            <option value="card">Cartão de crédito</option>
          </select>
          <select className="form-select" value={filterPay} onChange={e => setFilterPay(e.target.value as '' | PaymentMethod)}>
            <option value="">Todas as formas</option>
            <option value="dinheiro">💵 Dinheiro</option>
            <option value="pix">⚡ PIX</option>
            <option value="debito">💳 Débito</option>
            <option value="credito">💳 Crédito</option>
          </select>
          {hasFilters && (
            <button className="btn btn-secondary btn-sm" onClick={() => { setSearch(''); setFilterType('all'); setFilterPay('') }}>
              Limpar
            </button>
          )}
        </div>
      </div>

      {/* Tabela */}
      <div className="card">
        {filtered.length === 0 ? (
          <div className="empty-state">
            <p>Nenhum lançamento encontrado.</p>
            {allItems.length === 0 && (
              <button className="btn btn-primary mt-16" onClick={openNew}>
                <Plus size={14} /> Adicionar primeiro lançamento
              </button>
            )}
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Descrição</th>
                  <th>Categoria / Cartão</th>
                  <th>Data</th>
                  <th>Pagamento</th>
                  <th style={{ textAlign: 'right' }}>Valor</th>
                  <th style={{ textAlign: 'right' }}>Ações</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item, idx) => {
                  if (item.kind === 'tx') {
                    const tx = item.tx
                    const cat = categories.find(c => c.id === tx.categoryId)
                    const pay = PAY_BADGE[tx.paymentMethod ?? 'dinheiro']
                    return (
                      <tr key={`tx-${tx.id}`}>
                        <td>
                          <div className="fw-600">{tx.description}</div>
                          {tx.notes && <div className="text-muted" style={{ fontSize: 12 }}>{tx.notes}</div>}
                        </td>
                        <td>
                          {cat && <><span className="cat-dot" style={{ background: cat.color }} />{cat.icon} {cat.name}</>}
                        </td>
                        <td className="text-muted">{tx.date.split('-').reverse().join('/')}</td>
                        <td>
                          <span className="badge" style={{ background: `${pay.color}18`, color: pay.color }}>
                            {pay.label}
                          </span>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <span className={`fw-600 ${tx.type === 'income' ? 'text-green' : 'text-red'}`}>
                            {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                          </span>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <button className="btn-icon" onClick={() => openEditTx(tx)} title="Editar"><Pencil size={15} /></button>
                          <button className="btn-icon" onClick={() => setDeletingId({ id: tx.id, kind: 'tx' })} title="Excluir" style={{ color: 'var(--red)' }}><Trash2 size={15} /></button>
                        </td>
                      </tr>
                    )
                  } else {
                    const p = item.purchase
                    const installAmt = p.totalAmount / p.installments
                    return (
                      <tr key={`card-${p.id}`} style={{ opacity: 0.95 }}>
                        <td>
                          <div className="fw-600">{p.description}</div>
                          {p.installments > 1 && (
                            <div className="text-muted" style={{ fontSize: 12 }}>
                              {p.installments}x de {formatCurrency(installAmt)}
                            </div>
                          )}
                          {p.notes && <div className="text-muted" style={{ fontSize: 12 }}>{p.notes}</div>}
                        </td>
                        <td>
                          <div className="flex items-center gap-4">
                            <span style={{ width: 8, height: 8, borderRadius: '50%', background: item.cardColor, display: 'inline-block', flexShrink: 0 }} />
                            <CreditCardIcon size={12} style={{ color: item.cardColor, flexShrink: 0 }} />
                            <span style={{ color: item.cardColor, fontSize: 13 }}>{item.cardName}</span>
                            {p.categoryLabel && <span className="text-muted" style={{ fontSize: 12 }}>· {p.categoryLabel}</span>}
                          </div>
                        </td>
                        <td className="text-muted">{p.purchaseDate.split('-').reverse().join('/')}</td>
                        <td>
                          <span className="badge" style={{ background: 'rgba(244,63,94,0.12)', color: '#fb7185' }}>
                            💳 {p.installments === 1 ? 'À vista' : `${p.installments}x`}
                          </span>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <span className="text-red fw-600">-{formatCurrency(p.totalAmount)}</span>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <button className="btn-icon" onClick={() => openEditPurchase(p)} title="Editar"><Pencil size={15} /></button>
                          <button className="btn-icon" onClick={() => setDeletingId({ id: p.id, kind: 'card' })} title="Excluir" style={{ color: 'var(--red)' }}><Trash2 size={15} /></button>
                        </td>
                      </tr>
                    )
                  }
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Add/Edit */}
      <Modal
        isOpen={showModal}
        onClose={closeModal}
        title={modalTitle}
        footer={
          <>
            <button className="btn btn-secondary" onClick={closeModal}>Cancelar</button>
            <button className="btn btn-primary" type="submit" form="tx-form">Salvar</button>
          </>
        }
      >
        <TransactionForm transaction={editTx} cardPurchase={editPurchase} onSave={closeModal} />
      </Modal>

      {/* Modal Confirmar Exclusão */}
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
        <p style={{ color: 'var(--text-muted)' }}>
          {deletingId?.kind === 'card'
            ? 'Isso excluirá a compra e todas as suas parcelas. Esta ação não pode ser desfeita.'
            : 'Tem certeza que deseja excluir esta transação? Esta ação não pode ser desfeita.'}
        </p>
      </Modal>
    </>
  )
}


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

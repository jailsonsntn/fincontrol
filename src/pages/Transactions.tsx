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

// â”€â”€ Helpers de exibiÃ§Ã£o â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const PAY_BADGE: Record<PaymentMethod, { label: string; color: string }> = {
  dinheiro: { label: 'ðŸ’µ Dinheiro', color: '#10b981' },
  pix:      { label: 'âš¡ PIX',     color: '#6366f1' },
  debito:   { label: 'ðŸ’³ DÃ©bito',  color: '#f59e0b' },
  credito:  { label: 'ðŸ’³ CrÃ©dito', color: '#f43f5e' },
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

  // â”€â”€ Mescla transaÃ§Ãµes manuais + compras de cartÃ£o â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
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
        cardName:    card?.name    ?? 'CartÃ£o',
        cardColor:   card?.color   ?? '#6366f1',
        sortDate:    p.purchaseDate,
        sortCreated: p.createdAt,
      }
    })
    return [...txItems, ...cardItems].sort((a, b) =>
      b.sortDate.localeCompare(a.sortDate) || b.sortCreated.localeCompare(a.sortCreated)
    )
  }, [transactions, purchases, cards])

  // â”€â”€ Aplicar filtros â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const filtered = useMemo(() => {
    return allItems.filter(item => {
      // filtro de mÃªs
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

  // â”€â”€ Totais dos itens filtrados â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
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
  const modalTitle = editPurchase ? 'Editar compra no cartÃ£o' : editTx ? 'Editar transaÃ§Ã£o' : 'Novo lanÃ§amento'

  return (
    <>
      <div className="flex items-center justify-between mb-28">
        <div className="page-heading" style={{ marginBottom: 0 }}>
          <h1>TransaÃ§Ãµes</h1>
          <p>{filtered.length} lanÃ§amento{filtered.length !== 1 ? 's' : ''} encontrado{filtered.length !== 1 ? 's' : ''}</p>
        </div>
        <div className="flex items-center gap-8">
          {/* Navegador de mÃªs */}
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
            <Plus size={15} /> Novo lanÃ§amento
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
          <div className="card-title" style={{ fontSize: 12 }}>Compras cartÃ£o</div>
          <div className="fw-700" style={{ fontSize: 18, color: 'var(--accent)' }}>{formatCurrency(totalCard)}</div>
        </div>
        <div className="card" style={{ padding: '14px 18px' }}>
          <div className="card-title" style={{ fontSize: 12 }}>Saldo (sem cartÃ£o)</div>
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
            <option value="card">CartÃ£o de crÃ©dito</option>
          </select>
          <select className="form-select" value={filterPay} onChange={e => setFilterPay(e.target.value as '' | PaymentMethod)}>
            <option value="">Todas as formas</option>
            <option value="dinheiro">ðŸ’µ Dinheiro</option>
            <option value="pix">âš¡ PIX</option>
            <option value="debito">ðŸ’³ DÃ©bito</option>
            <option value="credito">ðŸ’³ CrÃ©dito</option>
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
            <p>Nenhum lanÃ§amento encontrado.</p>
            {allItems.length === 0 && (
              <button className="btn btn-primary mt-16" onClick={openNew}>
                <Plus size={14} /> Adicionar primeiro lanÃ§amento
              </button>
            )}
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>DescriÃ§Ã£o</th>
                  <th>Categoria / CartÃ£o</th>
                  <th>Data</th>
                  <th>Pagamento</th>
                  <th style={{ textAlign: 'right' }}>Valor</th>
                  <th style={{ textAlign: 'right' }}>AÃ§Ãµes</th>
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
                            {p.categoryLabel && <span className="text-muted" style={{ fontSize: 12 }}>Â· {p.categoryLabel}</span>}
                          </div>
                        </td>
                        <td className="text-muted">{p.purchaseDate.split('-').reverse().join('/')}</td>
                        <td>
                          <span className="badge" style={{ background: 'rgba(244,63,94,0.12)', color: '#fb7185' }}>
                            ðŸ’³ {p.installments === 1 ? 'Ã€ vista' : `${p.installments}x`}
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

      {/* Modal Confirmar ExclusÃ£o */}
      <Modal
        isOpen={deletingId !== null}
        onClose={() => setDeletingId(null)}
        title="Confirmar exclusÃ£o"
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

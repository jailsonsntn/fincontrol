import { useMemo, useState } from 'react'
import {
  AreaChart, Area, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts'
import { ArrowDownCircle, ArrowUpCircle, Wallet, TrendingUp, Plus, ChevronLeft, ChevronRight, CreditCard, Pencil, Trash2, CheckCircle2, Circle } from 'lucide-react'
import { useFinance } from '../context/FinanceContext'
import { useCards } from '../context/CardsContext'
import { Transaction } from '../types'
import { formatCurrency, getMonthKey, capitalizeFirst } from '../utils/formatters'
import { format, addMonths, subMonths } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import Modal from '../components/Modal'
import TransactionForm from '../components/TransactionForm'

export default function Dashboard() {
  const { transactions, categories, deleteTransaction, togglePaid } = useFinance()
  const { getInstallmentsForMonth, getMonthTotal, cards, purchases } = useCards()
  const [txModal, setTxModal] = useState(false)
  const [editTx, setEditTx] = useState<Transaction | undefined>()
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [refDate, setRefDate] = useState(new Date())

  const monthKey = getMonthKey(refDate)
  const monthLabel = capitalizeFirst(format(refDate, 'MMMM yyyy', { locale: ptBR }))

  // ── Transações manuais do mês ──
  const monthTx = useMemo(
    () => transactions.filter(t => t.date.startsWith(monthKey)),
    [transactions, monthKey]
  )
  const manualIncome  = useMemo(() => monthTx.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0), [monthTx])
  const manualExpense = useMemo(() => monthTx.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0), [monthTx])

  // ── Parcelas de cartão que vencem neste mês ──
  const cardEntries      = useMemo(() => getInstallmentsForMonth(monthKey), [getInstallmentsForMonth, monthKey])
  const cardExpenseMonth = useMemo(() => getMonthTotal(monthKey), [getMonthTotal, monthKey])

  // ── Totais do mês (manual + cartão) ──
  const income  = manualIncome
  const expense = manualExpense + cardExpenseMonth
  const balance = income - expense

  // ── Saldo geral histórico ──
  // Receitas - despesas manuais - total de todas as compras de cartão (totalAmount)
  const totalBalance = useMemo(() => {
    const manualNet   = transactions.reduce((s, t) => t.type === 'income' ? s + t.amount : s - t.amount, 0)
    const cardTotal   = purchases.reduce((s, p) => s + p.totalAmount, 0)
    return manualNet - cardTotal
  }, [transactions, purchases])

  // ── Gráfico de área: últimos 6 meses ──
  const areaData = useMemo(() => {
    return Array.from({ length: 6 }, (_, i) => {
      const d = subMonths(refDate, 5 - i)
      const k = getMonthKey(d)
      const txs = transactions.filter(t => t.date.startsWith(k))
      const inc = txs.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0)
      const manExp = txs.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
      const cardExp = getMonthTotal(k)
      return {
        name: capitalizeFirst(format(d, 'MMM', { locale: ptBR })),
        Receitas: inc,
        Despesas: manExp + cardExp,
        Cartões: cardExp,
      }
    })
  }, [transactions, refDate, getMonthTotal])

  // ── Pizza: despesas manuais por categoria + parcela de cartão agrupada por cartão ──
  const pieData = useMemo(() => {
    // manual
    const map: Record<string, { name: string; value: number; color: string }> = {}
    monthTx.filter(t => t.type === 'expense').forEach(t => {
      const cat = categories.find(c => c.id === t.categoryId)
      const key = t.categoryId
      if (!map[key]) map[key] = { name: cat?.name ?? 'Outros', value: 0, color: cat?.color ?? '#6b7280' }
      map[key].value += t.amount
    })
    const entries = Object.values(map)

    // cartões: agrupa por cartão
    const cardMap: Record<string, number> = {}
    cardEntries.forEach(e => {
      cardMap[e.card.id] = (cardMap[e.card.id] ?? 0) + e.installmentAmount
    })
    Object.entries(cardMap).forEach(([cardId, total]) => {
      const card = cards.find(c => c.id === cardId)
      entries.push({ name: card ? `💳 ${card.name}` : '💳 Cartão', value: total, color: card?.color ?? '#6366f1' })
    })

    return entries.sort((a, b) => b.value - a.value).slice(0, 10)
  }, [monthTx, categories, cardEntries, cards])

  // ── Lançamentos recentes: manuais + parcelas do mês, ordenados por data desc ──
  const recentItems = useMemo(() => {
    type Item =
      | { kind: 'tx'; id: string; date: string; description: string; amount: number; type: 'income' | 'expense'; categoryId: string; paid?: boolean }
      | { kind: 'card'; date: string; description: string; amount: number; cardName: string; cardColor: string; installmentNumber: number; installments: number }

    const txItems: Item[] = transactions.slice(0, 30).map(t => ({
      kind: 'tx',
      id: t.id,
      date: t.date,
      description: t.description,
      amount: t.amount,
      type: t.type,
      categoryId: t.categoryId,
      paid: t.paid,
    }))

    const cardItems: Item[] = cardEntries.map(e => ({
      kind: 'card',
      date: e.purchase.purchaseDate,
      description: e.purchase.description,
      amount: e.installmentAmount,
      cardName: e.card.name,
      cardColor: e.card.color,
      installmentNumber: e.installmentNumber,
      installments: e.purchase.installments,
    }))

    return [...txItems, ...cardItems]
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 12)
  }, [transactions, cardEntries])

  return (
    <>
      {/* Header */}
      <div className="page-top-row mb-28">
        <div className="page-heading" style={{ marginBottom: 0 }}>
          <h1>Dashboard</h1>
          <p>Visão geral das suas finanças</p>
        </div>
        <div className="flex items-center gap-8" style={{ flexWrap: 'wrap' }}>
          <div className="month-nav">
            <button className="btn-icon" onClick={() => setRefDate(d => subMonths(d, 1))}><ChevronLeft size={16} /></button>
            <span className="month-display">{monthLabel}</span>
            <button className="btn-icon" onClick={() => setRefDate(d => addMonths(d, 1))}><ChevronRight size={16} /></button>
          </div>
          <button className="btn btn-primary btn-page-action" onClick={() => { setEditTx(undefined); setTxModal(true) }}>
            <Plus size={15} /> Nova Transação
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid-4 mb-24">
        <div className="card card-glow-accent">
          <div className="flex items-center justify-between mb-8">
            <div className="card-title" style={{ marginBottom: 0 }}>Saldo Total</div>
            <div className="stat-icon" style={{ background: 'rgba(99,102,241,0.15)' }}>
              <Wallet size={16} color="var(--accent)" />
            </div>
          </div>
          <div className={`stat-value ${totalBalance >= 0 ? 'text-green' : 'text-red'}`}>{formatCurrency(totalBalance)}</div>
          <p className="text-muted mt-8" style={{ fontSize: 12 }}>Considera todas as compras de cartão</p>
        </div>
        <div className="card card-glow-green">
          <div className="flex items-center justify-between mb-8">
            <div className="card-title" style={{ marginBottom: 0 }}>Receitas</div>
            <div className="stat-icon" style={{ background: 'rgba(16,185,129,0.15)' }}>
              <ArrowUpCircle size={16} color="var(--green)" />
            </div>
          </div>
          <div className="stat-value text-green">{formatCurrency(income)}</div>
          <p className="text-muted mt-8" style={{ fontSize: 12 }}>{monthLabel}</p>
        </div>
        <div className="card card-glow-red">
          <div className="flex items-center justify-between mb-8">
            <div className="card-title" style={{ marginBottom: 0 }}>Despesas</div>
            <div className="stat-icon" style={{ background: 'rgba(244,63,94,0.15)' }}>
              <ArrowDownCircle size={16} color="var(--red)" />
            </div>
          </div>
          <div className="stat-value text-red">{formatCurrency(expense)}</div>
          <div className="flex items-center justify-between mt-8" style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
            <span>Manual: {formatCurrency(manualExpense)}</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
              <CreditCard size={11} /> {formatCurrency(cardExpenseMonth)}
            </span>
          </div>
        </div>
        <div className="card card-glow-amber">
          <div className="flex items-center justify-between mb-8">
            <div className="card-title" style={{ marginBottom: 0 }}>Saldo do Mês</div>
            <div className="stat-icon" style={{ background: 'rgba(245,158,11,0.15)' }}>
              <TrendingUp size={16} color="var(--amber)" />
            </div>
          </div>
          <div className={`stat-value ${balance >= 0 ? 'text-green' : 'text-red'}`}>{formatCurrency(balance)}</div>
          <p className="text-muted mt-8" style={{ fontSize: 12 }}>{monthLabel}</p>
        </div>
      </div>

      {/* Charts row */}
      <div className="grid-2-1 mb-24">
        <div className="card">
          <div className="section-title">Evolução dos últimos 6 meses</div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={areaData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="gradInc" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gradExp" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#f43f5e" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gradCard" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="name" stroke="#94a3b8" tick={{ fontSize: 12 }} />
              <YAxis stroke="#94a3b8" tick={{ fontSize: 11 }} tickFormatter={v => `R$${(v/1000).toFixed(0)}k`} />
              <Tooltip
                contentStyle={{ background: '#0e1018', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }}
                formatter={(v: number) => formatCurrency(v)}
              />
              <Legend />
              <Area type="monotone" dataKey="Receitas" stroke="#10b981" fill="url(#gradInc)" strokeWidth={2} dot={{ r: 3 }} />
              <Area type="monotone" dataKey="Despesas" stroke="#f43f5e" fill="url(#gradExp)" strokeWidth={2} dot={{ r: 3 }} />
              <Area type="monotone" dataKey="Cartões" stroke="#6366f1" fill="url(#gradCard)" strokeWidth={1.5} strokeDasharray="4 2" dot={{ r: 2 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="section-title">Gastos por categoria</div>
          {pieData.length === 0 ? (
            <div className="empty-state" style={{ padding: '40px 0' }}>
              <p>Sem despesas neste mês</p>
            </div>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={2} dataKey="value">
                    {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: '#0e1018', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }}
                    formatter={(v: number) => formatCurrency(v)}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {pieData.map((item) => (
                  <div key={item.name} className="flex items-center justify-between" style={{ fontSize: 13 }}>
                    <div className="flex items-center gap-4">
                      <span className="cat-dot" style={{ background: item.color }} />
                      <span className="text-muted">{item.name}</span>
                    </div>
                    <span className="fw-600">{formatCurrency(item.value)}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Recent transactions */}
      <div className="card">
        <div className="flex items-center justify-between mb-16">
          <div className="section-title" style={{ marginBottom: 0 }}>Lançamentos recentes</div>
          {cardExpenseMonth > 0 && (
            <span style={{ fontSize: 12, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
              <CreditCard size={13} /> {cardEntries.length} parcela(s) de cartão em {monthLabel}
            </span>
          )}
        </div>
        {recentItems.length === 0 ? (
          <div className="empty-state">
            <p>Nenhuma transação registrada ainda.</p>
            <button className="btn btn-primary mt-16" onClick={() => setTxModal(true)}>
              <Plus size={14} /> Adicionar
            </button>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Descrição</th>
                  <th>Categoria / Cartão</th>
                  <th>Data</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Valor</th>
                  <th style={{ textAlign: 'right' }}>Ações</th>
                </tr>
              </thead>
              <tbody>
                {recentItems.map((item, idx) => {
                  if (item.kind === 'tx') {
                    const cat = categories.find(c => c.id === item.categoryId)
                    return (
                      <tr key={`tx-${idx}`} style={item.type === 'expense' && item.paid ? { opacity: 0.65 } : undefined}>
                        <td className="fw-600">{item.description}</td>
                        <td>
                          {cat && <><span className="cat-dot" style={{ background: cat.color }} />{cat.name}</>}
                        </td>
                        <td className="text-muted">{item.date.split('-').reverse().join('/')}</td>
                        <td>
                          {item.type === 'expense' ? (
                            <button
                              className="btn-icon"
                              title={item.paid ? 'Marcar como não pago' : 'Marcar como pago'}
                              onClick={() => togglePaid(item.id, !item.paid)}
                              style={{
                                display: 'flex', alignItems: 'center', gap: 4, padding: '3px 8px',
                                borderRadius: 20, fontSize: 11, fontWeight: 600,
                                background: item.paid ? 'rgba(16,185,129,0.12)' : 'rgba(255,255,255,0.05)',
                                border: `1px solid ${item.paid ? '#10b981' : 'var(--border)'}`,
                                color: item.paid ? '#10b981' : 'var(--text-muted)',
                              }}
                            >
                              {item.paid
                                ? <><CheckCircle2 size={13} /><span>Pago</span></>
                                : <><Circle size={13} /><span>Pendente</span></>}
                            </button>
                          ) : (
                            <span className={`badge badge-${item.type}`}>
                              {item.type === 'income' ? '↑ Receita' : '↓ Despesa'}
                            </span>
                          )}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <span className={item.type === 'income' ? 'text-green fw-600' : 'text-red fw-600'}>
                            {item.type === 'income' ? '+' : '-'}{formatCurrency(item.amount)}
                          </span>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <button className="btn-icon" onClick={() => { setEditTx(transactions.find(t => t.id === item.id)); setTxModal(true) }} title="Editar"><Pencil size={14} /></button>
                          <button className="btn-icon" onClick={() => setDeletingId(item.id)} title="Excluir" style={{ color: 'var(--red)' }}><Trash2 size={14} /></button>
                        </td>
                      </tr>
                    )
                  } else {
                    return (
                      <tr key={`card-${idx}`}>
                        <td className="fw-600">{item.description}</td>
                        <td>
                          <div className="flex items-center gap-4">
                            <span style={{ width: 8, height: 8, borderRadius: '50%', background: item.cardColor, display: 'inline-block', flexShrink: 0 }} />
                            <CreditCard size={12} style={{ color: item.cardColor, flexShrink: 0 }} />
                            <span style={{ color: item.cardColor }}>{item.cardName}</span>
                          </div>
                        </td>
                        <td className="text-muted">{item.date.split('-').reverse().join('/')}</td>
                        <td>
                          <span className="badge" style={{ background: `${item.cardColor}22`, color: item.cardColor }}>
                            {item.installments === 1 ? '💳 à vista' : `💳 ${item.installmentNumber}/${item.installments}x`}
                          </span>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <span className="text-red fw-600">-{formatCurrency(item.amount)}</span>
                        </td>
                        <td style={{ textAlign: 'right' }} />
                      </tr>
                    )
                  }
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        isOpen={txModal}
        onClose={() => { setTxModal(false); setEditTx(undefined) }}
        title={editTx ? 'Editar transação' : 'Nova Transação'}
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => { setTxModal(false); setEditTx(undefined) }}>Cancelar</button>
            <button className="btn btn-primary" type="submit" form="tx-form">Salvar</button>
          </>
        }
      >
        <TransactionForm transaction={editTx} onSave={() => { setTxModal(false); setEditTx(undefined) }} />
      </Modal>

      <Modal
        isOpen={deletingId !== null}
        onClose={() => setDeletingId(null)}
        title="Confirmar exclusão"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setDeletingId(null)}>Cancelar</button>
            <button className="btn btn-danger" onClick={() => { if (deletingId) { deleteTransaction(deletingId); setDeletingId(null) } }}>Excluir</button>
          </>
        }
      >
        <p style={{ color: 'var(--text-muted)' }}>Tem certeza que deseja excluir esta transação? Esta ação não pode ser desfeita.</p>
      </Modal>
    </>
  )
}

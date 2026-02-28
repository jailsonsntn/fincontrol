import { useState, useMemo } from 'react'
import {
  CreditCard as CreditCardIcon,
  Plus,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Trash2,
  ShoppingBag,
  CalendarDays,
  User,
  Layers,
  X,
} from 'lucide-react'
import { addMonths, subMonths, format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { useCards } from '../context/CardsContext'
import { CreditCard, CardPurchase } from '../types/cards'
import { formatCurrency, capitalizeFirst, getMonthKey } from '../utils/formatters'
import Modal from '../components/Modal'
import CardForm from '../components/CardForm'
import PurchaseForm from '../components/PurchaseForm'

type ActiveTab = 'overview' | 'purchases'

export default function CreditCards() {
  const { cards, purchases, deleteCard, deletePurchase, getInstallmentsForMonth, getMonthTotal } = useCards()

  const [refDate, setRefDate] = useState(new Date())
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview')
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null)

  // Modals
  const [cardModal, setCardModal] = useState(false)
  const [editCard, setEditCard] = useState<CreditCard | undefined>()
  const [purchaseModal, setPurchaseModal] = useState(false)
  const [editPurchase, setEditPurchase] = useState<CardPurchase | undefined>()
  const [defaultCardId, setDefaultCardId] = useState<string | undefined>()
  const [deletingCard, setDeletingCard] = useState<string | null>(null)
  const [deletingPurchase, setDeletingPurchase] = useState<string | null>(null)

  const monthKey = getMonthKey(refDate)
  const monthLabel = capitalizeFirst(format(refDate, 'MMMM yyyy', { locale: ptBR }))

  // Stats
  const totalThisMonth = useMemo(() => getMonthTotal(monthKey), [monthKey, getMonthTotal])
  const monthEntries = useMemo(() => getInstallmentsForMonth(monthKey), [monthKey, getInstallmentsForMonth])

  // Per-card monthly totals
  const cardTotals = useMemo(() =>
    cards.map(card => ({
      card,
      total: getMonthTotal(monthKey, card.id),
      entries: getInstallmentsForMonth(monthKey, card.id),
    })),
    [cards, monthKey, getMonthTotal, getInstallmentsForMonth]
  )

  // All upcoming installment burden (next 12 months) for selected card
  const upcomingBurden = useMemo(() => {
    if (!selectedCardId) return []
    return Array.from({ length: 12 }, (_, i) => {
      const d = addMonths(refDate, i)
      const mk = getMonthKey(d)
      return {
        month: capitalizeFirst(format(d, 'MMM/yy', { locale: ptBR })),
        total: getMonthTotal(mk, selectedCardId),
      }
    }).filter(x => x.total > 0)
  }, [selectedCardId, refDate, getMonthTotal])

  // Purchases tab filtering
  const [filterCardId, setFilterCardId] = useState('')
  const [filterSearch, setFilterSearch] = useState('')

  const filteredPurchases = useMemo(() => {
    return [...purchases]
      .filter(p => {
        if (filterCardId && p.cardId !== filterCardId) return false
        if (filterSearch) {
          const q = filterSearch.toLowerCase()
          if (!p.description.toLowerCase().includes(q) && !(p.categoryLabel?.toLowerCase().includes(q))) return false
        }
        return true
      })
      .sort((a, b) => b.purchaseDate.localeCompare(a.purchaseDate))
  }, [purchases, filterCardId, filterSearch])

  // Handlers
  function openAddCard() { setEditCard(undefined); setCardModal(true) }
  function openEditCard(c: CreditCard) { setEditCard(c); setCardModal(true) }
  function openAddPurchase(cardId?: string) {
    setEditPurchase(undefined)
    setDefaultCardId(cardId)
    setPurchaseModal(true)
  }
  function openEditPurchase(p: CardPurchase) { setEditPurchase(p); setDefaultCardId(undefined); setPurchaseModal(true) }

  const selectedCardData = selectedCardId ? cardTotals.find(ct => ct.card.id === selectedCardId) : null

  return (
    <>
      {/* ── Header ── */}
      <div className="page-top-row mb-28">
        <div className="page-heading" style={{ marginBottom: 0 }}>
          <h1>Cartões de Crédito</h1>
          <p>{cards.length} cartão(s) cadastrado(s) · {purchases.length} compra(s)</p>
        </div>
        <div className="flex items-center gap-8" style={{ flexWrap: 'wrap' }}>
          <button className="btn btn-secondary btn-page-action" onClick={openAddCard}>
            <CreditCardIcon size={15} /> Novo Cartão
          </button>
          <button className="btn btn-primary btn-page-action" onClick={() => openAddPurchase()}>
            <Plus size={15} /> Nova Compra
          </button>
        </div>
      </div>

      {/* ── Tabs ── */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 24, background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border)', borderRadius: 10, padding: 4, width: 'fit-content' }}>
        {([
          { key: 'overview', label: 'Visão Geral', icon: <Layers size={14} /> },
          { key: 'purchases', label: 'Compras', icon: <ShoppingBag size={14} /> },
        ] as const).map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`btn btn-sm ${activeTab === tab.key ? 'btn-primary' : ''}`}
            style={activeTab !== tab.key ? { color: 'var(--text-muted)', background: 'none', border: 'none' } : {}}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* ══════════════════ OVERVIEW TAB ══════════════════ */}
      {activeTab === 'overview' && (
        <>
          {/* Month nav */}
          <div className="flex items-center gap-8 mb-24">
            <div className="month-nav">
              <button className="btn-icon" onClick={() => setRefDate(d => subMonths(d, 1))}><ChevronLeft size={16} /></button>
              <span className="month-display">{monthLabel}</span>
              <button className="btn-icon" onClick={() => setRefDate(d => addMonths(d, 1))}><ChevronRight size={16} /></button>
            </div>
            <span className="text-muted" style={{ fontSize: 13 }}>
              {monthEntries.length} lançamento(s) neste mês
            </span>
          </div>

          {/* Total + cards count */}
          <div className="grid-4 mb-24">
            <div className="card card-glow-accent" style={{ gridColumn: 'span 2' }}>
              <div className="flex items-center justify-between mb-8">
                <div className="card-title" style={{ marginBottom: 0 }}>Total em cartões este mês</div>
                <div className="stat-icon" style={{ background: 'rgba(99,102,241,0.15)' }}>
                  <CreditCardIcon size={16} color="var(--accent)" />
                </div>
              </div>
              <div className="stat-value text-accent">{formatCurrency(totalThisMonth)}</div>
              <p className="text-muted mt-8" style={{ fontSize: 12 }}>Soma de todas as faturas em {monthLabel}</p>
            </div>

            {cards.slice(0, 2).map(card => (
              <div
                key={card.id}
                className="card"
                style={{
                  borderColor: `${card.color}30`,
                  boxShadow: `0 0 0 1px ${card.color}18, inset 0 1px 0 ${card.color}0a`,
                  cursor: 'pointer',
                }}
                onClick={() => setSelectedCardId(id => id === card.id ? null : card.id)}
              >
                <div className="flex items-center justify-between mb-8">
                  <div className="card-title" style={{ marginBottom: 0 }}>{card.name}</div>
                  <div className="stat-icon" style={{ background: `${card.color}22` }}>
                    <CreditCardIcon size={15} color={card.color} />
                  </div>
                </div>
                <div className="fw-700" style={{ fontSize: 20, color: card.color }}>
                  {formatCurrency(getMonthTotal(monthKey, card.id))}
                </div>
                <p className="text-muted mt-8" style={{ fontSize: 12 }}>{card.owner} · fecha dia {card.closingDay}</p>
              </div>
            ))}
          </div>

          {cards.length === 0 ? (
            <div className="card empty-state">
              <CreditCardIcon size={40} style={{ margin: '0 auto 12px', opacity: 0.3 }} />
              <p style={{ marginBottom: 16 }}>Nenhum cartão cadastrado ainda.</p>
              <button className="btn btn-primary" onClick={openAddCard}>
                <Plus size={14} /> Cadastrar cartão
              </button>
            </div>
          ) : (
            <>
              {/* Cards grid */}
              <div className="section-title">Cartões ({monthLabel})</div>
              <div className="grid-3 mb-24">
                {cardTotals.map(({ card, total, entries }) => {
                  const isSelected = selectedCardId === card.id
                  return (
                    <div
                      key={card.id}
                      onClick={() => setSelectedCardId(id => id === card.id ? null : card.id)}
                      style={{
                        background: 'var(--bg-card)',
                        border: `1px solid ${isSelected ? card.color : 'var(--border)'}`,
                        borderRadius: 16,
                        padding: 20,
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                        boxShadow: isSelected ? `0 0 20px ${card.color}30` : 'none',
                      }}
                    >
                      {/* Card visual */}
                      <div style={{
                        background: `linear-gradient(135deg, ${card.color}cc, ${card.color}66)`,
                        borderRadius: 12,
                        padding: '14px 16px',
                        marginBottom: 14,
                        position: 'relative',
                        overflow: 'hidden',
                      }}>
                        <div style={{ position: 'absolute', top: -15, right: -15, width: 80, height: 80, borderRadius: '50%', background: 'rgba(255,255,255,0.08)' }} />
                        <div style={{ position: 'absolute', bottom: -20, right: 20, width: 60, height: 60, borderRadius: '50%', background: 'rgba(255,255,255,0.06)' }} />
                        <div className="flex items-center justify-between mb-4">
                          <span style={{ fontSize: 16, fontWeight: 800, color: '#fff', letterSpacing: '-0.01em' }}>{card.name}</span>
                          <CreditCardIcon size={18} color="rgba(255,255,255,0.8)" />
                        </div>
                        <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)', display: 'flex', alignItems: 'center', gap: 4 }}>
                          <User size={11} />{card.owner}
                        </div>
                        <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.55)', marginTop: 6, display: 'flex', gap: 12 }}>
                          <span>Fecha dia {card.closingDay}</span>
                          <span>Vence dia {card.dueDay}</span>
                        </div>
                      </div>

                      {/* Stats */}
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-muted" style={{ fontSize: 12 }}>Fatura {monthLabel}</span>
                        <span style={{ fontSize: 18, fontWeight: 800, color: card.color }}>
                          {formatCurrency(total)}
                        </span>
                      </div>
                      {card.limit && (
                        <>
                          <div className="progress-bar">
                            <div
                              className="progress-fill"
                              style={{
                                width: `${Math.min(100, (total / card.limit) * 100)}%`,
                                background: card.color,
                              }}
                            />
                          </div>
                          <div className="flex items-center justify-between mt-8" style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                            <span>{((total / card.limit) * 100).toFixed(0)}% do limite</span>
                            <span>Limite: {formatCurrency(card.limit)}</span>
                          </div>
                        </>
                      )}
                      <div style={{ marginTop: 10, fontSize: 12, color: 'var(--text-muted)' }}>
                        {entries.length} lançamento(s) no mês
                      </div>

                      {/* Actions */}
                      <div className="flex gap-4 mt-16" onClick={e => e.stopPropagation()}>
                        <button
                          className="btn btn-sm btn-secondary"
                          style={{ flex: 1, fontSize: 11 }}
                          onClick={() => openAddPurchase(card.id)}
                        >
                          <Plus size={12} /> Compra
                        </button>
                        <button className="btn-icon" onClick={() => openEditCard(card)}><Pencil size={14} /></button>
                        <button className="btn-icon" onClick={() => setDeletingCard(card.id)} style={{ color: 'var(--red)' }}><Trash2 size={14} /></button>
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Selected card detail */}
              {selectedCardData && (
                <div className="card mb-24" style={{ borderColor: `${selectedCardData.card.color}40` }}>
                  <div className="flex items-center justify-between mb-16">
                    <div>
                      <div className="section-title" style={{ marginBottom: 2 }}>
                        {selectedCardData.card.name} — {monthLabel}
                      </div>
                      <span className="text-muted" style={{ fontSize: 13 }}>
                        {selectedCardData.entries.length} lançamento(s) · Total: {formatCurrency(selectedCardData.total)}
                      </span>
                    </div>
                    <div className="flex items-center gap-8">
                      {upcomingBurden.length > 0 && (
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                          Parcelas futuras:
                          {upcomingBurden.slice(0, 4).map(b => (
                            <span key={b.month} style={{ marginLeft: 8, color: selectedCardData.card.color }}>
                              {b.month}: {formatCurrency(b.total)}
                            </span>
                          ))}
                        </div>
                      )}
                      <button className="btn-icon" onClick={() => setSelectedCardId(null)}><X size={16} /></button>
                    </div>
                  </div>

                  {selectedCardData.entries.length === 0 ? (
                    <div className="empty-state" style={{ padding: '20px 0' }}>
                      <p>Nenhuma compra neste mês para {selectedCardData.card.name}.</p>
                      <button className="btn btn-primary mt-16" onClick={() => openAddPurchase(selectedCardData.card.id)}>
                        <Plus size={14} /> Adicionar compra
                      </button>
                    </div>
                  ) : (
                    <div className="table-wrapper">
                      <table>
                        <thead>
                          <tr>
                            <th>Descrição</th>
                            <th>Categoria</th>
                            <th>Data da compra</th>
                            <th>Parcelamento</th>
                            <th style={{ textAlign: 'right' }}>Parcela</th>
                            <th style={{ textAlign: 'right' }}>Total</th>
                            <th style={{ textAlign: 'right' }}>Ações</th>
                          </tr>
                        </thead>
                        <tbody>
                          {selectedCardData.entries.map(entry => (
                            <tr key={entry.purchase.id}>
                              <td>
                                <div className="fw-600">{entry.purchase.description}</div>
                                {entry.purchase.notes && <div className="text-muted" style={{ fontSize: 11 }}>{entry.purchase.notes}</div>}
                              </td>
                              <td className="text-muted">{entry.purchase.categoryLabel || '—'}</td>
                              <td className="text-muted">
                                <div className="flex items-center gap-4">
                                  <CalendarDays size={12} />
                                  {entry.purchase.purchaseDate.split('-').reverse().join('/')}
                                </div>
                              </td>
                              <td>
                                {entry.purchase.installments === 1 ? (
                                  <span className="badge" style={{ background: 'rgba(16,185,129,0.12)', color: 'var(--green)' }}>
                                    À vista
                                  </span>
                                ) : (
                                  <span className="badge" style={{ background: 'rgba(99,102,241,0.12)', color: '#a5b4fc' }}>
                                    {entry.installmentNumber}/{entry.purchase.installments}x
                                  </span>
                                )}
                              </td>
                              <td style={{ textAlign: 'right' }} className="fw-700" >
                                {formatCurrency(entry.installmentAmount)}
                              </td>
                              <td style={{ textAlign: 'right' }} className="text-muted">
                                {entry.purchase.installments > 1 ? formatCurrency(entry.purchase.totalAmount) : '—'}
                              </td>
                              <td style={{ textAlign: 'right' }}>
                                <button className="btn-icon" onClick={() => openEditPurchase(entry.purchase)}><Pencil size={14} /></button>
                                <button className="btn-icon" onClick={() => setDeletingPurchase(entry.purchase.id)} style={{ color: 'var(--red)' }}><Trash2 size={14} /></button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </>
      )}

      {/* ══════════════════ PURCHASES TAB ══════════════════ */}
      {activeTab === 'purchases' && (
        <>
          <div className="card mb-16" style={{ padding: '14px 16px' }}>
            <div className="filters-bar" style={{ marginBottom: 0 }}>
              <input
                className="form-input"
                placeholder="Buscar compra..."
                value={filterSearch}
                onChange={e => setFilterSearch(e.target.value)}
                style={{ flex: 1, minWidth: 180 }}
              />
              <select
                className="form-select"
                value={filterCardId}
                onChange={e => setFilterCardId(e.target.value)}
              >
                <option value="">Todos os cartões</option>
                {cards.map(c => (
                  <option key={c.id} value={c.id}>{c.name} — {c.owner}</option>
                ))}
              </select>
              {(filterSearch || filterCardId) && (
                <button className="btn btn-secondary btn-sm" onClick={() => { setFilterSearch(''); setFilterCardId('') }}>
                  Limpar
                </button>
              )}
              <button className="btn btn-primary" onClick={() => openAddPurchase(filterCardId || undefined)} style={{ marginLeft: 'auto' }}>
                <Plus size={14} /> Nova compra
              </button>
            </div>
          </div>

          <div className="card">
            {filteredPurchases.length === 0 ? (
              <div className="empty-state">
                <ShoppingBag size={40} style={{ margin: '0 auto 12px', opacity: 0.3 }} />
                <p>Nenhuma compra encontrada.</p>
                {purchases.length === 0 && (
                  <button className="btn btn-primary mt-16" onClick={() => openAddPurchase()}>
                    <Plus size={14} /> Registrar primeira compra
                  </button>
                )}
              </div>
            ) : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Descrição</th>
                      <th>Cartão</th>
                      <th>Categoria</th>
                      <th>Data</th>
                      <th>Parcelamento</th>
                      <th style={{ textAlign: 'right' }}>Valor total</th>
                      <th style={{ textAlign: 'right' }}>Parcela</th>
                      <th style={{ textAlign: 'right' }}>Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPurchases.map(p => {
                      const card = cards.find(c => c.id === p.cardId)
                      const installmentValue = p.totalAmount / p.installments
                      return (
                        <tr key={p.id}>
                          <td>
                            <div className="fw-600">{p.description}</div>
                            {p.notes && <div className="text-muted" style={{ fontSize: 11 }}>{p.notes}</div>}
                          </td>
                          <td>
                            {card && (
                              <div className="flex items-center gap-4">
                                <span style={{ width: 8, height: 8, borderRadius: '50%', background: card.color, display: 'inline-block', flexShrink: 0 }} />
                                <span>{card.name}</span>
                                <span className="text-muted" style={{ fontSize: 12 }}>· {card.owner}</span>
                              </div>
                            )}
                          </td>
                          <td className="text-muted">{p.categoryLabel || '—'}</td>
                          <td className="text-muted">
                            <div className="flex items-center gap-4">
                              <CalendarDays size={12} />
                              {p.purchaseDate.split('-').reverse().join('/')}
                            </div>
                          </td>
                          <td>
                            {p.installments === 1 ? (
                              <span className="badge" style={{ background: 'rgba(16,185,129,0.12)', color: 'var(--green)' }}>À vista</span>
                            ) : (
                              <span className="badge" style={{ background: 'rgba(99,102,241,0.12)', color: '#a5b4fc' }}>
                                {p.installments}x de {formatCurrency(installmentValue)}
                              </span>
                            )}
                          </td>
                          <td style={{ textAlign: 'right' }} className="fw-700">
                            {formatCurrency(p.totalAmount)}
                          </td>
                          <td style={{ textAlign: 'right' }} className="text-muted">
                            {formatCurrency(installmentValue)}
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <button className="btn-icon" onClick={() => openEditPurchase(p)}><Pencil size={14} /></button>
                            <button className="btn-icon" onClick={() => setDeletingPurchase(p.id)} style={{ color: 'var(--red)' }}><Trash2 size={14} /></button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {/* ── Modals ── */}
      <Modal
        isOpen={cardModal}
        onClose={() => setCardModal(false)}
        title={editCard ? 'Editar Cartão' : 'Novo Cartão'}
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setCardModal(false)}>Cancelar</button>
            <button className="btn btn-primary" type="submit" form="card-form">Salvar</button>
          </>
        }
      >
        <CardForm card={editCard} onSave={() => setCardModal(false)} />
      </Modal>

      <Modal
        isOpen={purchaseModal}
        onClose={() => setPurchaseModal(false)}
        title={editPurchase ? 'Editar Compra' : 'Nova Compra'}
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setPurchaseModal(false)}>Cancelar</button>
            <button className="btn btn-primary" type="submit" form="purchase-form">Salvar</button>
          </>
        }
      >
        <PurchaseForm purchase={editPurchase} defaultCardId={defaultCardId} onSave={() => setPurchaseModal(false)} />
      </Modal>

      <Modal
        isOpen={deletingCard !== null}
        onClose={() => setDeletingCard(null)}
        title="Excluir cartão"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setDeletingCard(null)}>Cancelar</button>
            <button className="btn btn-danger" onClick={() => { if (deletingCard) { deleteCard(deletingCard); setDeletingCard(null) } }}>Excluir</button>
          </>
        }
      >
        <p style={{ color: 'var(--text-muted)' }}>
          Ao excluir este cartão, <strong style={{ color: 'var(--text)' }}>todas as compras associadas</strong> também serão removidas. Esta ação não pode ser desfeita.
        </p>
      </Modal>

      <Modal
        isOpen={deletingPurchase !== null}
        onClose={() => setDeletingPurchase(null)}
        title="Excluir compra"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setDeletingPurchase(null)}>Cancelar</button>
            <button className="btn btn-danger" onClick={() => { if (deletingPurchase) { deletePurchase(deletingPurchase); setDeletingPurchase(null) } }}>Excluir</button>
          </>
        }
      >
        <p style={{ color: 'var(--text-muted)' }}>Tem certeza que deseja excluir esta compra? Esta ação não pode ser desfeita.</p>
      </Modal>
    </>
  )
}

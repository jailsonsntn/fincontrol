import { useState } from 'react'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { useFinance } from '../context/FinanceContext'
import { Category } from '../types'
import { CATEGORY_COLORS } from '../data/categories'
import Modal from '../components/Modal'
import { formatCurrency } from '../utils/formatters'

const emptyForm = { name: '', color: CATEGORY_COLORS[0], type: 'expense' as Category['type'] }

export default function Categories() {
  const { categories, transactions, addCategory, updateCategory, deleteCategory } = useFinance()
  const [showModal, setShowModal] = useState(false)
  const [editCat, setEditCat] = useState<Category | undefined>()
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all')

  function openNew() {
    setEditCat(undefined)
    setForm(emptyForm)
    setShowModal(true)
  }

  function openEdit(cat: Category) {
    setEditCat(cat)
    setForm({ name: cat.name, color: cat.color, type: cat.type })
    setShowModal(true)
  }

  function closeModal() {
    setShowModal(false)
    setEditCat(undefined)
  }

  function handleSave() {
    if (!form.name.trim()) return
    if (editCat) {
      updateCategory(editCat.id, { name: form.name.trim(), color: form.color, type: form.type, icon: editCat.icon })
    } else {
      addCategory({ name: form.name.trim(), color: form.color, type: form.type, icon: 'tag' })
    }
    closeModal()
  }

  function getTxCount(catId: string) {
    return transactions.filter(t => t.categoryId === catId).length
  }

  function getTxTotal(catId: string) {
    return transactions.filter(t => t.categoryId === catId).reduce((s, t) => s + t.amount, 0)
  }

  const filtered = categories.filter(c => filterType === 'all' || c.type === filterType || c.type === 'both')

  const incomeCategories = filtered.filter(c => c.type === 'income' || c.type === 'both')
  const expenseCategories = filtered.filter(c => c.type === 'expense' || c.type === 'both')

  function renderGroup(title: string, cats: Category[], badge: string) {
    if (cats.length === 0) return null
    return (
      <div className="mb-24">
        <div className="flex items-center gap-8 mb-16">
          <span className={`badge badge-${badge}`} style={{ fontSize: 13 }}>{title}</span>
          <span className="text-muted" style={{ fontSize: 13 }}>{cats.length} categorias</span>
        </div>
        <div className="grid-3">
          {cats.map(cat => {
            const count = getTxCount(cat.id)
            const total = getTxTotal(cat.id)
            return (
              <div key={cat.id} className="card" style={{ padding: 16 }}>
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-8">
                    <div style={{
                      width: 36,
                      height: 36,
                      borderRadius: 10,
                      background: cat.color + '22',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                      <span style={{ width: 14, height: 14, borderRadius: '50%', background: cat.color, display: 'block' }} />
                    </div>
                    <span className="fw-600">{cat.name}</span>
                  </div>
                  <div className="flex gap-4">
                    <button className="btn-icon" onClick={() => openEdit(cat)}><Pencil size={14} /></button>
                    <button className="btn-icon" onClick={() => setDeletingId(cat.id)} style={{ color: 'var(--red)' }}><Trash2 size={14} /></button>
                  </div>
                </div>
                <div className="flex items-center justify-between" style={{ fontSize: 13 }}>
                  <span className="text-muted">{count} transações</span>
                  <span className="fw-600">{formatCurrency(total)}</span>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  return (
    <>
      <div className="flex items-center justify-between mb-28">
        <div className="page-heading" style={{ marginBottom: 0 }}>
          <h1>Categorias</h1>
          <p>{categories.length} categorias cadastradas</p>
        </div>
        <div className="flex items-center gap-8">
          <select className="form-select" value={filterType} onChange={e => setFilterType(e.target.value as 'all' | 'income' | 'expense')}>
            <option value="all">Todas</option>
            <option value="income">Receitas</option>
            <option value="expense">Despesas</option>
          </select>
          <button className="btn btn-primary" onClick={openNew}>
            <Plus size={15} /> Nova Categoria
          </button>
        </div>
      </div>

      {renderGroup('Receitas', incomeCategories, 'income')}
      {renderGroup('Despesas', expenseCategories, 'expense')}

      {filtered.length === 0 && (
        <div className="empty-state card">
          <p>Nenhuma categoria encontrada.</p>
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal
        isOpen={showModal}
        onClose={closeModal}
        title={editCat ? 'Editar Categoria' : 'Nova Categoria'}
        footer={
          <>
            <button className="btn btn-secondary" onClick={closeModal}>Cancelar</button>
            <button className="btn btn-primary" onClick={handleSave}>Salvar</button>
          </>
        }
      >
        <div className="form-group">
          <label className="form-label">Tipo</label>
          <div className="type-tabs">
            {(['income', 'expense'] as const).map(t => (
              <button
                key={t}
                type="button"
                className={`type-tab ${t} ${form.type === t ? 'active' : ''}`}
                onClick={() => setForm(p => ({ ...p, type: t }))}
              >
                {t === 'income' ? '↑ Receita' : '↓ Despesa'}
              </button>
            ))}
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Nome *</label>
          <input
            className="form-input"
            placeholder="Ex: Alimentação"
            value={form.name}
            onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Cor</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {CATEGORY_COLORS.map(color => (
              <button
                key={color}
                type="button"
                onClick={() => setForm(p => ({ ...p, color }))}
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 8,
                  background: color,
                  border: form.color === color ? '3px solid white' : '3px solid transparent',
                  cursor: 'pointer',
                  outline: form.color === color ? `2px solid ${color}` : 'none',
                }}
              />
            ))}
          </div>
        </div>
      </Modal>

      {/* Delete Confirm Modal */}
      <Modal
        isOpen={deletingId !== null}
        onClose={() => setDeletingId(null)}
        title="Confirmar exclusão"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setDeletingId(null)}>Cancelar</button>
            <button className="btn btn-danger" onClick={() => { if (deletingId) { deleteCategory(deletingId); setDeletingId(null) } }}>Excluir</button>
          </>
        }
      >
        <p style={{ color: 'var(--text-muted)' }}>
          Tem certeza que deseja excluir esta categoria? As transações associadas não serão excluídas.
        </p>
      </Modal>
    </>
  )
}

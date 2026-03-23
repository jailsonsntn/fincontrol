import React, { createContext, useContext, useCallback, useEffect, useRef, useState } from 'react'
import { Transaction, Category, PaymentMethod } from '../types'
import { DEFAULT_CATEGORIES } from '../data/categories'
import { supabase } from '../lib/supabase'
import { useAuth } from './AuthContext'

interface FinanceContextType {
  transactions: Transaction[]
  categories: Category[]
  loading: boolean
  addTransaction: (t: Omit<Transaction, 'id' | 'createdAt'>) => Promise<void>
  updateTransaction: (id: string, t: Omit<Transaction, 'id' | 'createdAt'>) => Promise<void>
  deleteTransaction: (id: string) => Promise<void>
  togglePaid: (id: string, paid: boolean) => Promise<void>
  addCategory: (c: Omit<Category, 'id'>) => Promise<void>
  updateCategory: (id: string, c: Omit<Category, 'id'>) => Promise<void>
  deleteCategory: (id: string) => Promise<void>
  getCategoryById: (id: string) => Category | undefined
}

const FinanceContext = createContext<FinanceContextType | null>(null)

// ── Migração de ícones antigos (nomes lucide → emoji) ──────
const ICON_MIGRATION: Record<string, string> = {
  'briefcase': '💼', 'laptop': '💻', 'trending-up': '📈', 'plus-circle': '➕',
  'home': '🏠', 'utensils': '🍽️', 'car': '🚗', 'heart': '❤️',
  'gamepad': '🎮', 'book': '📚', 'shopping-bag': '🛍️', 'minus-circle': '💸',
  'tag': '🏷️', 'star': '⭐', 'music': '🎵', 'plane': '✈️',
}

// ── Mappers snake_case → camelCase ─────────────────────────
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapCategory(row: any): Category {
  const icon = ICON_MIGRATION[row.icon] ?? row.icon
  return { id: row.id, name: row.name, color: row.color, icon, type: row.type }
}
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapTransaction(row: any): Transaction {
  return {
    id:            row.id,
    description:   row.description,
    amount:        Number(row.amount),
    type:          row.type,
    categoryId:    row.category_id ?? '',
    date:          row.date,
    notes:         row.notes ?? undefined,
    paymentMethod: (row.payment_method as PaymentMethod) ?? 'dinheiro',
    paid:          row.paid ?? false,
    createdAt:     row.created_at,
  }
}

export function FinanceProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [categories, setCategories]     = useState<Category[]>([])
  const [loading, setLoading]           = useState(true)
  const seedingRef = useRef(false)

  // Carrega dados ao logar / sair
  useEffect(() => {
    if (!user) {
      setTransactions([])
      setCategories([])
      setLoading(false)
      seedingRef.current = false
      return
    }
    let cancelled = false
    const load = async () => {
      setLoading(true)
      const [catRes, txRes] = await Promise.all([
        supabase.from('categories').select('*').eq('user_id', user.id).order('name'),
        supabase.from('transactions').select('*').eq('user_id', user.id).order('date', { ascending: false }),
      ])
      if (cancelled) return
      let cats: Category[] = catRes.data?.map(mapCategory) ?? []
      // Seed categorias padrão no primeiro acesso (guard evita race condition do StrictMode)
      if (cats.length === 0 && !seedingRef.current) {
        seedingRef.current = true
        const seeds = DEFAULT_CATEGORIES.map(c => ({
          user_id: user.id, name: c.name, color: c.color, icon: c.icon, type: c.type,
        }))
        const { data } = await supabase.from('categories').insert(seeds).select()
        if (!cancelled) cats = data?.map(mapCategory) ?? []
      }
      if (cancelled) return
      // Deduplicar por nome (caso haja duplicatas no banco)
      const seen = new Set<string>()
      const uniqueCats = cats.filter(c => { if (seen.has(c.name)) return false; seen.add(c.name); return true })
      // Limpar duplicatas do banco silenciosamente
      if (uniqueCats.length < cats.length) {
        const idsToDelete = cats
          .filter((c, idx) => cats.findIndex(x => x.name === c.name) !== idx)
          .map(c => c.id)
        supabase.from('categories').delete().in('id', idsToDelete).then(() => {})
      }
      setCategories(uniqueCats)
      setTransactions(txRes.data?.map(mapTransaction) ?? [])
      setLoading(false)
    }
    load()
    return () => { cancelled = true }
  }, [user])

  const addTransaction = useCallback(async (t: Omit<Transaction, 'id' | 'createdAt'>) => {
    if (!user) return
    const { data, error } = await supabase.from('transactions').insert({
      user_id: user.id, description: t.description, amount: t.amount,
      type: t.type, category_id: t.categoryId || null, date: t.date,
      notes: t.notes ?? null, payment_method: t.paymentMethod ?? 'dinheiro',
      paid: t.paid ?? false,
    }).select().single()
    if (!error && data) setTransactions(prev => [mapTransaction(data), ...prev])
  }, [user])

  const updateTransaction = useCallback(async (id: string, t: Omit<Transaction, 'id' | 'createdAt'>) => {
    if (!user) return
    const { data, error } = await supabase.from('transactions').update({
      description: t.description, amount: t.amount, type: t.type,
      category_id: t.categoryId || null, date: t.date,
      notes: t.notes ?? null, payment_method: t.paymentMethod ?? 'dinheiro',
      paid: t.paid ?? false,
    }).eq('id', id).eq('user_id', user.id).select().single()
    if (!error && data) setTransactions(prev => prev.map(tx => tx.id === id ? mapTransaction(data) : tx))
  }, [user])

  const deleteTransaction = useCallback(async (id: string) => {
    if (!user) return
    const { error } = await supabase.from('transactions').delete().eq('id', id).eq('user_id', user.id)
    if (!error) setTransactions(prev => prev.filter(tx => tx.id !== id))
  }, [user])

  const togglePaid = useCallback(async (id: string, paid: boolean) => {
    if (!user) return
    const { data, error } = await supabase.from('transactions')
      .update({ paid })
      .eq('id', id)
      .eq('user_id', user.id)
      .select()
      .single()
    if (!error && data) setTransactions(prev => prev.map(tx => tx.id === id ? mapTransaction(data) : tx))
  }, [user])

  const addCategory = useCallback(async (c: Omit<Category, 'id'>) => {
    if (!user) return
    const { data, error } = await supabase.from('categories').insert({
      user_id: user.id, name: c.name, color: c.color, icon: c.icon, type: c.type,
    }).select().single()
    if (!error && data) setCategories(prev => [...prev, mapCategory(data)])
  }, [user])

  const updateCategory = useCallback(async (id: string, c: Omit<Category, 'id'>) => {
    if (!user) return
    const { data, error } = await supabase.from('categories').update({
      name: c.name, color: c.color, icon: c.icon, type: c.type,
    }).eq('id', id).eq('user_id', user.id).select().single()
    if (!error && data) setCategories(prev => prev.map(cat => cat.id === id ? mapCategory(data) : cat))
  }, [user])

  const deleteCategory = useCallback(async (id: string) => {
    if (!user) return
    const { error } = await supabase.from('categories').delete().eq('id', id).eq('user_id', user.id)
    if (!error) setCategories(prev => prev.filter(cat => cat.id !== id))
  }, [user])

  const getCategoryById = useCallback((id: string) => categories.find(c => c.id === id), [categories])

  return (
    <FinanceContext.Provider value={{
      transactions, categories, loading,
      addTransaction, updateTransaction, deleteTransaction, togglePaid,
      addCategory, updateCategory, deleteCategory,
      getCategoryById,
    }}>
      {children}
    </FinanceContext.Provider>
  )
}

export function useFinance(): FinanceContextType {
  const ctx = useContext(FinanceContext)
  if (!ctx) throw new Error('useFinance must be used within FinanceProvider')
  return ctx
}


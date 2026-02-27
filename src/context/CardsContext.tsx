import React, { createContext, useContext, useCallback, useMemo, useEffect, useState } from 'react'
import { addMonths, getDate, startOfMonth, format } from 'date-fns'
import { parseISO } from 'date-fns'
import { CreditCard, CardPurchase, InstallmentEntry } from '../types/cards'
import { supabase } from '../lib/supabase'
import { useAuth } from './AuthContext'

interface CardsContextType {
  cards: CreditCard[]
  purchases: CardPurchase[]
  loading: boolean
  addCard: (c: Omit<CreditCard, 'id' | 'createdAt'>) => Promise<void>
  updateCard: (id: string, c: Omit<CreditCard, 'id' | 'createdAt'>) => Promise<void>
  deleteCard: (id: string) => Promise<void>
  addPurchase: (p: Omit<CardPurchase, 'id' | 'createdAt'>) => Promise<void>
  updatePurchase: (id: string, p: Omit<CardPurchase, 'id' | 'createdAt'>) => Promise<void>
  deletePurchase: (id: string) => Promise<void>
  getInstallmentsForMonth: (monthKey: string, cardId?: string) => InstallmentEntry[]
  getMonthTotal: (monthKey: string, cardId?: string) => number
}

const CardsContext = createContext<CardsContextType | null>(null)

/** Calcula os meses de fatura para uma compra parcelada.
 *  Se a compra foi DEPOIS do fechamento → 1ª parcela no mês seguinte.
 *  Se foi ANTES ou NO dia do fechamento → 1ª parcela no mês atual.
 */
export function getBillingMonths(purchaseDate: string, closingDay: number, installments: number): string[] {
  const date = parseISO(purchaseDate)
  const day = getDate(date)
  let firstMonth = startOfMonth(date)
  if (day > closingDay) {
    firstMonth = startOfMonth(addMonths(date, 1))
  }
  return Array.from({ length: installments }, (_, i) =>
    format(addMonths(firstMonth, i), 'yyyy-MM')
  )
}

// ── Mappers snake_case → camelCase ─────────────────────────
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapCard(row: any): CreditCard {
  return {
    id: row.id, name: row.name, owner: row.owner,
    closingDay: row.closing_day, dueDay: row.due_day, color: row.color,
    limit: row.limit != null ? Number(row.limit) : undefined,
    createdAt: row.created_at,
  }
}
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapPurchase(row: any): CardPurchase {
  return {
    id: row.id, cardId: row.card_id, description: row.description,
    totalAmount: Number(row.total_amount), installments: row.installments,
    purchaseDate: row.purchase_date, categoryLabel: row.category_label ?? undefined,
    notes: row.notes ?? undefined, createdAt: row.created_at,
  }
}

export function CardsProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()
  const [cards, setCards]         = useState<CreditCard[]>([])
  const [purchases, setPurchases] = useState<CardPurchase[]>([])
  const [loading, setLoading]     = useState(true)

  useEffect(() => {
    if (!user) { setCards([]); setPurchases([]); setLoading(false); return }
    const load = async () => {
      setLoading(true)
      const [cardsRes, purchasesRes] = await Promise.all([
        supabase.from('cards').select('*').eq('user_id', user.id).order('created_at'),
        supabase.from('card_purchases').select('*').eq('user_id', user.id).order('purchase_date', { ascending: false }),
      ])
      setCards(cardsRes.data?.map(mapCard) ?? [])
      setPurchases(purchasesRes.data?.map(mapPurchase) ?? [])
      setLoading(false)
    }
    load()
  }, [user])

  const addCard = useCallback(async (c: Omit<CreditCard, 'id' | 'createdAt'>) => {
    if (!user) return
    const { data, error } = await supabase.from('cards').insert({
      user_id: user.id, name: c.name, owner: c.owner,
      closing_day: c.closingDay, due_day: c.dueDay, color: c.color, limit: c.limit ?? null,
    }).select().single()
    if (!error && data) setCards(prev => [...prev, mapCard(data)])
  }, [user])

  const updateCard = useCallback(async (id: string, c: Omit<CreditCard, 'id' | 'createdAt'>) => {
    if (!user) return
    const { data, error } = await supabase.from('cards').update({
      name: c.name, owner: c.owner, closing_day: c.closingDay,
      due_day: c.dueDay, color: c.color, limit: c.limit ?? null,
    }).eq('id', id).eq('user_id', user.id).select().single()
    if (!error && data) setCards(prev => prev.map(x => x.id === id ? mapCard(data) : x))
  }, [user])

  const deleteCard = useCallback(async (id: string) => {
    if (!user) return
    const { error } = await supabase.from('cards').delete().eq('id', id).eq('user_id', user.id)
    if (!error) { setCards(prev => prev.filter(x => x.id !== id)); setPurchases(prev => prev.filter(x => x.cardId !== id)) }
  }, [user])

  const addPurchase = useCallback(async (p: Omit<CardPurchase, 'id' | 'createdAt'>) => {
    if (!user) return
    const { data, error } = await supabase.from('card_purchases').insert({
      user_id: user.id, card_id: p.cardId, description: p.description,
      total_amount: p.totalAmount, installments: p.installments,
      purchase_date: p.purchaseDate, category_label: p.categoryLabel ?? null, notes: p.notes ?? null,
    }).select().single()
    if (!error && data) setPurchases(prev => [mapPurchase(data), ...prev])
  }, [user])

  const updatePurchase = useCallback(async (id: string, p: Omit<CardPurchase, 'id' | 'createdAt'>) => {
    if (!user) return
    const { data, error } = await supabase.from('card_purchases').update({
      card_id: p.cardId, description: p.description, total_amount: p.totalAmount,
      installments: p.installments, purchase_date: p.purchaseDate,
      category_label: p.categoryLabel ?? null, notes: p.notes ?? null,
    }).eq('id', id).eq('user_id', user.id).select().single()
    if (!error && data) setPurchases(prev => prev.map(x => x.id === id ? mapPurchase(data) : x))
  }, [user])

  const deletePurchase = useCallback(async (id: string) => {
    if (!user) return
    const { error } = await supabase.from('card_purchases').delete().eq('id', id).eq('user_id', user.id)
    if (!error) setPurchases(prev => prev.filter(x => x.id !== id))
  }, [user])

  const getInstallmentsForMonth = useCallback((monthKey: string, cardId?: string): InstallmentEntry[] => {
    const result: InstallmentEntry[] = []
    const filteredPurchases = cardId ? purchases.filter(p => p.cardId === cardId) : purchases

    for (const purchase of filteredPurchases) {
      const card = cards.find(c => c.id === purchase.cardId)
      if (!card) continue

      const months = getBillingMonths(purchase.purchaseDate, card.closingDay, purchase.installments)
      const idx = months.indexOf(monthKey)
      if (idx !== -1) {
        result.push({
          purchase, card,
          installmentNumber: idx + 1,
          installmentAmount: purchase.totalAmount / purchase.installments,
          billingMonth: monthKey,
        })
      }
    }
    return result
  }, [purchases, cards])

  const getMonthTotal = useCallback((monthKey: string, cardId?: string): number => {
    return getInstallmentsForMonth(monthKey, cardId)
      .reduce((s, e) => s + e.installmentAmount, 0)
  }, [getInstallmentsForMonth])

  const value = useMemo(() => ({
    cards, purchases, loading,
    addCard, updateCard, deleteCard,
    addPurchase, updatePurchase, deletePurchase,
    getInstallmentsForMonth, getMonthTotal,
  }), [cards, purchases, loading, addCard, updateCard, deleteCard, addPurchase, updatePurchase, deletePurchase, getInstallmentsForMonth, getMonthTotal])

  return <CardsContext.Provider value={value}>{children}</CardsContext.Provider>
}

export function useCards(): CardsContextType {
  const ctx = useContext(CardsContext)
  if (!ctx) throw new Error('useCards must be used within CardsProvider')
  return ctx
}

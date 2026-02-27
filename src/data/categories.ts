import { Category } from '../types'

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat-1', name: 'Salário', color: '#22c55e', icon: 'briefcase', type: 'income' },
  { id: 'cat-2', name: 'Freelance', color: '#3b82f6', icon: 'laptop', type: 'income' },
  { id: 'cat-3', name: 'Investimentos', color: '#a855f7', icon: 'trending-up', type: 'income' },
  { id: 'cat-4', name: 'Outros Ganhos', color: '#06b6d4', icon: 'plus-circle', type: 'income' },

  { id: 'cat-5', name: 'Moradia', color: '#ef4444', icon: 'home', type: 'expense' },
  { id: 'cat-6', name: 'Alimentação', color: '#f97316', icon: 'utensils', type: 'expense' },
  { id: 'cat-7', name: 'Transporte', color: '#eab308', icon: 'car', type: 'expense' },
  { id: 'cat-8', name: 'Saúde', color: '#ec4899', icon: 'heart', type: 'expense' },
  { id: 'cat-9', name: 'Lazer', color: '#8b5cf6', icon: 'gamepad', type: 'expense' },
  { id: 'cat-10', name: 'Educação', color: '#14b8a6', icon: 'book', type: 'expense' },
  { id: 'cat-11', name: 'Vestuário', color: '#f59e0b', icon: 'shopping-bag', type: 'expense' },
  { id: 'cat-12', name: 'Outros Gastos', color: '#6b7280', icon: 'minus-circle', type: 'expense' },
]

export const CATEGORY_COLORS = [
  '#ef4444', '#f97316', '#eab308', '#22c55e', '#14b8a6',
  '#3b82f6', '#8b5cf6', '#ec4899', '#06b6d4', '#a855f7',
  '#f59e0b', '#6b7280',
]

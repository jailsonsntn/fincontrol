export type TransactionType = 'income' | 'expense'

export interface Category {
  id: string
  name: string
  color: string
  icon: string
  type: TransactionType | 'both'
}

export interface Transaction {
  id: string
  description: string
  amount: number
  type: TransactionType
  categoryId: string
  date: string // ISO date string
  notes?: string
  createdAt: string
}

export interface MonthlyData {
  month: string
  income: number
  expense: number
  balance: number
}

export interface CategorySummary {
  categoryId: string
  categoryName: string
  color: string
  total: number
  count: number
  percentage: number
}

export interface CreditCard {
  id: string
  name: string        // ex: 'Nubank'
  owner: string       // ex: 'Esposa'
  closingDay: number  // dia do fechamento da fatura (1-31)
  dueDay: number      // dia do vencimento (1-31)
  color: string
  limit?: number
  createdAt: string
}

export interface CardPurchase {
  id: string
  cardId: string
  description: string
  totalAmount: number          // valor total da compra
  installments: number         // 1 = à vista, 2+ = parcelado
  purchaseDate: string         // ISO date string (YYYY-MM-DD)
  categoryLabel?: string       // categoria livre
  notes?: string
  createdAt: string
}

// Parcela calculada para um mês específico
export interface InstallmentEntry {
  purchase: CardPurchase
  card: CreditCard
  installmentNumber: number   // qual parcela (1, 2, 3...)
  installmentAmount: number   // valor = totalAmount / installments
  billingMonth: string        // 'YYYY-MM'
}

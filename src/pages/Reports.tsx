import { useMemo, useState } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts'
import { subMonths } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { format } from 'date-fns'
import { useFinance } from '../context/FinanceContext'
import { formatCurrency, getMonthKey, capitalizeFirst } from '../utils/formatters'

type Period = '3' | '6' | '12'

export default function Reports() {
  const { transactions, categories } = useFinance()
  const [period, setPeriod] = useState<Period>('6')

  const months = useMemo(() => {
    const n = parseInt(period)
    const now = new Date()
    return Array.from({ length: n }, (_, i) => {
      const d = subMonths(now, n - 1 - i)
      return {
        key: getMonthKey(d),
        label: capitalizeFirst(format(d, 'MMM/yy', { locale: ptBR })),
      }
    })
  }, [period])

  const barData = useMemo(() => {
    return months.map(({ key, label }) => {
      const txs = transactions.filter(t => t.date.startsWith(key))
      const income = txs.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0)
      const expense = txs.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
      return { name: label, Receitas: income, Despesas: expense, Saldo: income - expense }
    })
  }, [transactions, months])

  // Category breakdown for entire period
  const catBreakdown = useMemo(() => {
    const firstKey = months[0]?.key ?? ''
    const filtered = transactions.filter(t => t.date >= firstKey)

    const byType = { income: {} as Record<string, number>, expense: {} as Record<string, number> }
    filtered.forEach(t => {
      byType[t.type][t.categoryId] = (byType[t.type][t.categoryId] ?? 0) + t.amount
    })

    const toCatData = (map: Record<string, number>) =>
      Object.entries(map)
        .map(([catId, total]) => {
          const cat = categories.find(c => c.id === catId)
          return { name: cat?.name ?? 'Outros', value: total, color: cat?.color ?? '#6b7280' }
        })
        .sort((a, b) => b.value - a.value)

    return { income: toCatData(byType.income), expense: toCatData(byType.expense) }
  }, [transactions, months, categories])

  const totalIncome = useMemo(() => barData.reduce((s, d) => s + d.Receitas, 0), [barData])
  const totalExpense = useMemo(() => barData.reduce((s, d) => s + d.Despesas, 0), [barData])
  const avgMonthlyIncome = totalIncome / parseInt(period)
  const avgMonthlyExpense = totalExpense / parseInt(period)

  const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: { name: string; value: number; color: string }[]; label?: string }) => {
    if (!active || !payload) return null
    return (
      <div style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, padding: '10px 14px' }}>
        <p style={{ marginBottom: 6, fontWeight: 600 }}>{label}</p>
        {payload.map(p => (
          <p key={p.name} style={{ color: p.color, fontSize: 13 }}>{p.name}: {formatCurrency(p.value)}</p>
        ))}
      </div>
    )
  }

  return (
    <>
      <div className="flex items-center justify-between mb-28">
        <div className="page-heading" style={{ marginBottom: 0 }}>
          <h1>Relatórios</h1>
          <p>Análise financeira por período</p>
        </div>
        <div className="flex items-center gap-8">
          <span className="text-muted" style={{ fontSize: 13 }}>Período:</span>
          {(['3', '6', '12'] as Period[]).map(p => (
            <button
              key={p}
              className={`btn btn-sm ${period === p ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setPeriod(p)}
            >
              {p} meses
            </button>
          ))}
        </div>
      </div>

      {/* KPIs */}
      <div className="grid-4 mb-24">
        <div className="card card-glow-green">
          <div className="card-title">Total de receitas</div>
          <div className="text-green fw-700" style={{ fontSize: 20 }}>{formatCurrency(totalIncome)}</div>
        </div>
        <div className="card card-glow-red">
          <div className="card-title">Total de despesas</div>
          <div className="text-red fw-700" style={{ fontSize: 20 }}>{formatCurrency(totalExpense)}</div>
        </div>
        <div className="card card-glow-green">
          <div className="card-title">Média mensal de receitas</div>
          <div className="text-green fw-700" style={{ fontSize: 20 }}>{formatCurrency(avgMonthlyIncome)}</div>
        </div>
        <div className="card card-glow-red">
          <div className="card-title">Média mensal de despesas</div>
          <div className="text-red fw-700" style={{ fontSize: 20 }}>{formatCurrency(avgMonthlyExpense)}</div>
        </div>
      </div>

      {/* Bar chart */}
      <div className="card mb-24">
        <div className="section-title">Receitas vs Despesas por mês</div>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={barData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="name" stroke="#94a3b8" tick={{ fontSize: 12 }} />
            <YAxis stroke="#94a3b8" tick={{ fontSize: 11 }} tickFormatter={v => `R$${(v / 1000).toFixed(0)}k`} />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Bar dataKey="Receitas" fill="#22c55e" radius={[4, 4, 0, 0]} />
            <Bar dataKey="Despesas" fill="#ef4444" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Saldo mensal */}
      <div className="card mb-24">
        <div className="section-title">Saldo mensal acumulado</div>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={barData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="name" stroke="#94a3b8" tick={{ fontSize: 12 }} />
            <YAxis stroke="#94a3b8" tick={{ fontSize: 11 }} tickFormatter={v => `R$${(v / 1000).toFixed(0)}k`} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="Saldo" radius={[4, 4, 0, 0]}
              fill="#6366f1"
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Category breakdown */}
      <div className="grid-2">
        {[{ title: 'Receitas por categoria', data: catBreakdown.income }, { title: 'Despesas por categoria', data: catBreakdown.expense }].map(({ title, data }) => (
          <div key={title} className="card">
            <div className="section-title">{title}</div>
            {data.length === 0 ? (
              <div className="empty-state" style={{ padding: '20px 0' }}><p>Sem dados</p></div>
            ) : (
              <>
                <ResponsiveContainer width="100%" height={160}>
                  <PieChart>
                    <Pie data={data} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={2} dataKey="value">
                      {data.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                    </Pie>
                    <Tooltip
                      contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8 }}
                      formatter={(v: number) => formatCurrency(v)}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
                  {data.map(item => {
                    const total = data.reduce((s, d) => s + d.value, 0)
                    const pct = total > 0 ? (item.value / total * 100).toFixed(1) : '0.0'
                    return (
                      <div key={item.name}>
                        <div className="flex items-center justify-between" style={{ fontSize: 13, marginBottom: 4 }}>
                          <div className="flex items-center gap-4">
                            <span className="cat-dot" style={{ background: item.color }} />
                            <span className="text-muted">{item.name}</span>
                          </div>
                          <div className="flex items-center gap-8">
                            <span className="text-muted" style={{ fontSize: 12 }}>{pct}%</span>
                            <span className="fw-600">{formatCurrency(item.value)}</span>
                          </div>
                        </div>
                        <div className="progress-bar">
                          <div className="progress-fill" style={{ width: `${pct}%`, background: item.color }} />
                        </div>
                      </div>
                    )
                  })}
                </div>
              </>
            )}
          </div>
        ))}
      </div>
    </>
  )
}

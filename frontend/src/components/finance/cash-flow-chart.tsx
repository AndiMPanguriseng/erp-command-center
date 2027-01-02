import type { ReactNode } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { formatCompactCurrency, formatCurrency } from '@/lib/format'
import type { MonthlyCashFlowPoint } from '@/lib/finance'

export function CashFlowChart({
  data,
  isLoading,
  title = 'Arus Kas Masuk vs Biaya Disetujui',
  description = 'Perbandingan pembayaran masuk dan biaya disetujui dalam 6 bulan terakhir.',
  footer,
}: {
  data: MonthlyCashFlowPoint[]
  isLoading: boolean
  title?: string
  description?: string
  footer?: ReactNode
}) {
  return (
    <Card className="h-full justify-between">
      <CardHeader className="pb-1">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <CardTitle className="text-base font-bold text-ink-primary">
              {title}
            </CardTitle>
            <CardDescription className="mt-0.5 text-xs text-ink-muted">
              {description}
            </CardDescription>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50/90 px-2.5 py-1 text-emerald-800">
              <span className="size-2 rounded-full bg-sem-success" />
              Kas Masuk
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200/80 bg-rose-50/90 px-2.5 py-1 text-rose-800">
              <span className="size-2 rounded-full bg-sem-danger" />
              Biaya Disetujui
            </span>
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col justify-between gap-5">
        {isLoading ? (
          <div className="h-[240px] w-full animate-pulse rounded-2xl bg-white/70" />
        ) : (
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={data}
                margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="cashInGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#059669" stopOpacity={0.28} />
                    <stop offset="100%" stopColor="#059669" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="costGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#E11D48" stopOpacity={0.20} />
                    <stop offset="100%" stopColor="#E11D48" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="4 4"
                  vertical={false}
                  stroke="#E2E8F0"
                />
                <XAxis
                  dataKey="label"
                  tickLine={false}
                  axisLine={{ stroke: '#CBD5E1' }}
                  tick={{ fontSize: 11, fill: '#4E5D73', fontWeight: 600 }}
                  dy={6}
                />
                <YAxis
                  tickFormatter={(value: number) => formatCompactCurrency(value)}
                  tickLine={false}
                  axisLine={false}
                  width={74}
                  tick={{
                    fontSize: 11,
                    fill: '#4E5D73',
                    fontFamily: 'JetBrains Mono, monospace',
                  }}
                />
                <Tooltip
                  formatter={(value) => formatCurrency(Number(value))}
                  contentStyle={{
                    borderRadius: 16,
                    border: '1px solid rgba(255, 255, 255, 0.92)',
                    background: 'rgba(255, 255, 255, 0.94)',
                    boxShadow: '0 10px 30px -10px rgba(15, 23, 42, 0.14)',
                    backdropFilter: 'blur(16px)',
                    fontSize: 12,
                    fontFamily: 'JetBrains Mono, monospace',
                  }}
                  labelStyle={{
                    fontFamily: 'Plus Jakarta Sans, sans-serif',
                    fontWeight: 700,
                    color: '#0F172A',
                    marginBottom: 4,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="masuk"
                  name="Kas Masuk"
                  stroke="#059669"
                  strokeWidth={3}
                  fill="url(#cashInGrad)"
                  activeDot={{ r: 5, strokeWidth: 2, stroke: '#FFFFFF' }}
                />
                <Area
                  type="monotone"
                  dataKey="keluar"
                  name="Biaya Disetujui"
                  stroke="#E11D48"
                  strokeWidth={2.5}
                  fill="url(#costGrad)"
                  activeDot={{ r: 5, strokeWidth: 2, stroke: '#FFFFFF' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}

        {footer ? (
          <div className="border-t border-slate-200/70 pt-4">{footer}</div>
        ) : null}
      </CardContent>
    </Card>
  )
}

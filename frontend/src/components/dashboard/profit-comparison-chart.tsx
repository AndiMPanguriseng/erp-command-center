import {
  Bar,
  BarChart,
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
import type { ProfitComparisonPoint } from '@/types/dashboard'

export function ProfitComparisonChart({
  data,
  isLoading,
}: {
  data: ProfitComparisonPoint[]
  isLoading: boolean
}) {
  const chartData = [...data]
    .sort((a, b) => b.realProfit - a.realProfit)
    .slice(0, 8)

  return (
    <Card className="flex h-full flex-col justify-between">
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <CardTitle>Estimasi vs Profit Riil</CardTitle>
          <CardDescription className="mt-0.5 text-ink-muted">
            Perbandingan margin rencana RAB terhadap realisasi biaya lapangan (8
            proyek teratas).
          </CardDescription>
        </div>
        <div className="flex shrink-0 items-center gap-3 text-xs font-semibold text-ink-secondary">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-sky-400" />
            Estimasi
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-emerald-500" />
            Profit Riil
          </span>
        </div>
      </CardHeader>
      <CardContent className="flex-1">
        {isLoading ? (
          <div className="h-[300px] w-full animate-pulse rounded-2xl bg-slate-200/70" />
        ) : chartData.length === 0 ? (
          <div className="flex h-[300px] items-center justify-center rounded-2xl border border-dashed border-slate-300/80 bg-white/50 text-sm font-medium text-ink-muted">
            Belum ada proyek berjalan untuk dihitung.
          </div>
        ) : (
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 10, right: 8, left: 0, bottom: 4 }}
                barGap={6}
              >
                <CartesianGrid
                  strokeDasharray="4 4"
                  vertical={false}
                  stroke="#CBD5E1"
                  strokeOpacity={0.6}
                />
                <XAxis
                  dataKey="projectCode"
                  tickLine={false}
                  axisLine={false}
                  tick={{
                    fontSize: 11,
                    fill: '#4E5D73',
                    fontFamily: 'JetBrains Mono, monospace',
                  }}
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
                  cursor={{ fill: 'rgba(14, 165, 233, 0.08)', radius: 12 }}
                  formatter={(value) => formatCurrency(Number(value))}
                  contentStyle={{
                    borderRadius: 16,
                    border: '1px solid rgba(255, 255, 255, 0.92)',
                    backgroundColor: 'rgba(255, 255, 255, 0.94)',
                    boxShadow: '0 12px 30px -10px rgba(15, 23, 42, 0.12)',
                    fontSize: 12,
                    fontFamily: 'JetBrains Mono, monospace',
                  }}
                  labelStyle={{
                    fontWeight: 700,
                    color: '#0F172A',
                    marginBottom: 4,
                  }}
                />
                <Bar
                  dataKey="estimatedProfit"
                  name="Estimasi"
                  fill="#38BDF8"
                  fillOpacity={0.78}
                  radius={[999, 999, 0, 0]}
                  maxBarSize={20}
                />
                <Bar
                  dataKey="realProfit"
                  name="Profit Riil"
                  fill="#10B981"
                  radius={[999, 999, 0, 0]}
                  maxBarSize={20}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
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
    <Card className="border border-slate-200 shadow-sm">
      <CardHeader>
        <CardTitle className="text-base font-semibold text-slate-900">
          Profit Estimasi vs Profit Riil
        </CardTitle>
        <CardDescription className="text-xs">
          Perbandingan profit rencana dengan realisasi setelah biaya disetujui
          (8 proyek teratas).
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="h-[280px] w-full animate-pulse rounded-lg bg-slate-100" />
        ) : chartData.length === 0 ? (
          <div className="flex h-[280px] items-center justify-center rounded-lg border border-dashed border-slate-200 text-sm text-slate-400">
            Belum ada proyek berjalan untuk dihitung.
          </div>
        ) : (
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                barGap={4}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e2e8f0"
                />
                <XAxis
                  dataKey="projectCode"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 11, fill: '#64748b' }}
                />
                <YAxis
                  tickFormatter={(value: number) => formatCompactCurrency(value)}
                  tickLine={false}
                  axisLine={false}
                  width={70}
                  tick={{ fontSize: 11, fill: '#64748b' }}
                />
                <Tooltip
                  formatter={(value) => formatCurrency(Number(value))}
                  contentStyle={{
                    borderRadius: 12,
                    border: '1px solid #e2e8f0',
                    fontSize: 12,
                  }}
                />
                <Legend
                  iconType="circle"
                  wrapperStyle={{ fontSize: 12, color: '#475569' }}
                />
                <Bar
                  dataKey="estimatedProfit"
                  name="Profit Estimasi"
                  fill="#c7d2fe"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={28}
                />
                <Bar
                  dataKey="realProfit"
                  name="Profit Riil"
                  fill="#059669"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={28}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

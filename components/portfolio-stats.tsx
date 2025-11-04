"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowUpRight, ArrowDownRight, TrendingUp } from "lucide-react"

interface PortfolioStatsProps {
  balance: number
  profit: number
  profitPercent: number
  tradesCount: number
  winRate: number
}

export function PortfolioStats({ balance, profit, profitPercent, tradesCount, winRate }: PortfolioStatsProps) {
  const isPositive = profit >= 0

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card className="bg-gradient-to-br from-slate-900 to-slate-800 border-slate-700">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-slate-200">Balance</CardTitle>
          <div className="text-xs font-semibold px-2 py-1 bg-slate-700 rounded text-slate-100">USD</div>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-white">
            ${balance.toLocaleString("en-US", { maximumFractionDigits: 2 })}
          </div>
          <p className="text-xs text-slate-400 mt-1">Total capital</p>
        </CardContent>
      </Card>

      <Card
        className={`bg-gradient-to-br ${isPositive ? "from-emerald-950 to-emerald-900 border-emerald-700" : "from-red-950 to-red-900 border-red-700"}`}
      >
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-slate-200">P&L</CardTitle>
          {isPositive ? (
            <ArrowUpRight className="w-4 h-4 text-emerald-400" />
          ) : (
            <ArrowDownRight className="w-4 h-4 text-red-400" />
          )}
        </CardHeader>
        <CardContent>
          <div className={`text-2xl font-bold ${isPositive ? "text-emerald-400" : "text-red-400"}`}>
            ${profit.toLocaleString("en-US", { maximumFractionDigits: 2 })}
          </div>
          <p className={`text-xs ${isPositive ? "text-emerald-500" : "text-red-500"} mt-1`}>
            {isPositive ? "+" : ""}
            {profitPercent.toFixed(2)}% return
          </p>
        </CardContent>
      </Card>

      <Card className="bg-gradient-to-br from-blue-950 to-blue-900 border-blue-700">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-slate-200">Trades</CardTitle>
          <TrendingUp className="w-4 h-4 text-blue-400" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-blue-400">{tradesCount}</div>
          <p className="text-xs text-slate-400 mt-1">Total executed</p>
        </CardContent>
      </Card>

      <Card className="bg-gradient-to-br from-purple-950 to-purple-900 border-purple-700">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-slate-200">Win Rate</CardTitle>
          <div className="text-xs font-semibold px-2 py-1 bg-purple-700 rounded text-purple-100">
            {winRate.toFixed(1)}%
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-purple-400">{winRate.toFixed(1)}%</div>
          <p className="text-xs text-slate-400 mt-1">Success rate</p>
        </CardContent>
      </Card>
    </div>
  )
}

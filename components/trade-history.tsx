"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { TrendingUp, TrendingDown, AlertCircle } from "lucide-react"
import useSWR from "swr"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

interface Trade {
  id: string
  timestamp: number
  type: string
  pair: string
  quantity: number
  price: number
  fee: number
  executedPrice: number
  profitLoss: number
}

const fetcher = async () => {
  const res = await fetch("/api/portfolio")
  return res.json()
}

export function TradeHistory() {
  const { data, isLoading } = useSWR("/api/portfolio", fetcher, {
    refreshInterval: 5000,
  })

  const trades: Trade[] = data?.portfolio?.trades || []
  const totalProfit = trades.reduce((sum, t) => sum + t.profitLoss, 0)
  const winningTrades = trades.filter((t) => t.profitLoss > 0).length
  const winRate = trades.length > 0 ? ((winningTrades / trades.length) * 100).toFixed(1) : "0"

  if (isLoading) {
    return <div className="text-slate-400">Loading trades...</div>
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-white">Trade History</h3>
        <div className="flex items-center gap-4 text-sm">
          <div className="text-right">
            <p className="text-slate-400">Total P&L</p>
            <p className={`text-lg font-bold ${totalProfit >= 0 ? "text-emerald-400" : "text-red-400"}`}>
              ${totalProfit.toFixed(2)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-slate-400">Win Rate</p>
            <p className="text-lg font-bold text-blue-400">{winRate}%</p>
          </div>
        </div>
      </div>

      <Card className="bg-gradient-to-br from-slate-900 to-slate-800 border-slate-700">
        <CardContent className="pt-6">
          {trades.length === 0 ? (
            <div className="text-center py-8">
              <AlertCircle className="w-12 h-12 text-slate-600 mx-auto mb-3" />
              <p className="text-slate-400">No trades executed yet</p>
              <p className="text-xs text-slate-500 mt-2">Waiting for arbitrage opportunities...</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-slate-700 hover:bg-transparent">
                    <TableHead className="text-slate-300">Type</TableHead>
                    <TableHead className="text-slate-300">Pair</TableHead>
                    <TableHead className="text-right text-slate-300">Quantity</TableHead>
                    <TableHead className="text-right text-slate-300">Price</TableHead>
                    <TableHead className="text-right text-slate-300">Executed</TableHead>
                    <TableHead className="text-right text-slate-300">Fee</TableHead>
                    <TableHead className="text-right text-slate-300">P&L</TableHead>
                    <TableHead className="text-slate-300">Time</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {trades
                    .slice()
                    .reverse()
                    .map((trade) => (
                      <TableRow key={trade.id} className="border-slate-700 hover:bg-slate-800/50">
                        <TableCell>
                          <Badge variant={trade.type === "buy" ? "default" : "secondary"} className="text-xs">
                            {trade.type.toUpperCase()}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-mono text-sm text-slate-200">{trade.pair}</TableCell>
                        <TableCell className="text-right text-slate-300 font-mono">
                          {trade.quantity.toFixed(4)}
                        </TableCell>
                        <TableCell className="text-right text-slate-300 font-mono">${trade.price.toFixed(2)}</TableCell>
                        <TableCell className="text-right text-slate-300 font-mono">
                          ${trade.executedPrice.toFixed(2)}
                        </TableCell>
                        <TableCell className="text-right text-slate-400 font-mono text-xs">
                          ${trade.fee.toFixed(2)}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            {trade.profitLoss >= 0 ? (
                              <TrendingUp className="w-4 h-4 text-emerald-400" />
                            ) : (
                              <TrendingDown className="w-4 h-4 text-red-400" />
                            )}
                            <span
                              className={`font-mono font-semibold ${
                                trade.profitLoss >= 0 ? "text-emerald-400" : "text-red-400"
                              }`}
                            >
                              {trade.profitLoss >= 0 ? "+" : ""}${trade.profitLoss.toFixed(2)}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-slate-400 text-xs whitespace-nowrap">
                          {new Date(trade.timestamp).toLocaleTimeString()}
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

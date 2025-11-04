"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowUpRight, ArrowDownRight, Activity, TrendingUp } from "lucide-react"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import useSWR from "swr"

interface PriceData {
  symbol: string
  bid: number
  ask: number
  timestamp: number
}

interface ChartData {
  time: string
  price: number
  symbol: string
}

const fetcher = async () => {
  const res = await fetch("/api/prices")
  return res.json()
}

export function PriceMonitor() {
  const { data, isLoading } = useSWR("/api/prices", fetcher, {
    refreshInterval: 2000,
  })

  const [chartData, setChartData] = useState<Record<string, ChartData[]>>({
    "BTC/USD": [],
    "ETH/USD": [],
    "BTC/ETH": [],
  })

  const [stats, setStats] = useState<Record<string, any>>({})

  useEffect(() => {
    if (data?.prices) {
      const now = new Date()
      const timeStr = `${now.getHours()}:${String(now.getMinutes()).padStart(2, "0")}`

      Object.entries(data.prices).forEach(([symbol, price]: any) => {
        setChartData((prev) => {
          const existing = prev[symbol] || []
          const newData = [
            ...existing.slice(-19),
            {
              time: timeStr,
              price: (price.bid + price.ask) / 2,
              symbol,
            },
          ]
          return { ...prev, [symbol]: newData }
        })

        // Calculate stats
        setStats((prev) => {
          const midPrice = (price.bid + price.ask) / 2
          const oldPrice = prev[symbol]?.[0]?.price || midPrice
          const change = ((midPrice - oldPrice) / oldPrice) * 100

          return {
            ...prev,
            [symbol]: {
              current: midPrice,
              change,
              bid: price.bid,
              ask: price.ask,
            },
          }
        })
      })
    }
  }, [data])

  if (isLoading) {
    return <div className="text-slate-400">Loading prices...</div>
  }

  const prices = data?.prices || {}

  return (
    <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-3">
      {Object.entries(prices).map(([symbol, price]: any) => {
        const stat = stats[symbol] || {}
        const isUp = (stat.change || 0) >= 0
        const chart = chartData[symbol] || []

        return (
          <div key={symbol} className="space-y-3">
            <Card className="bg-gradient-to-br from-slate-900 to-slate-800 border-slate-700">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-semibold text-slate-200 flex items-center gap-2">
                    {symbol}
                    <Activity className="w-4 h-4 text-emerald-400 animate-pulse" />
                  </CardTitle>
                  {isUp ? (
                    <ArrowUpRight className="w-5 h-5 text-emerald-400" />
                  ) : (
                    <ArrowDownRight className="w-5 h-5 text-red-400" />
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <div className="text-2xl font-bold text-white">
                    ${stat.current?.toFixed(2) || price.bid.toFixed(2)}
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    bid: ${price.bid.toFixed(2)} | ask: ${price.ask.toFixed(2)}
                  </p>
                </div>

                <div
                  className={`flex items-center gap-2 text-sm font-semibold ${isUp ? "text-emerald-400" : "text-red-400"}`}
                >
                  <TrendingUp className={`w-4 h-4 ${isUp ? "" : "rotate-180"}`} />
                  {isUp ? "+" : ""}
                  {stat.change?.toFixed(2)}% (5m)
                </div>

                {chart.length > 1 && (
                  <div className="h-[100px] -mx-4 -mb-2">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chart}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
                        <XAxis dataKey="time" stroke="#9CA3AF" fontSize={12} hide />
                        <YAxis stroke="#9CA3AF" fontSize={12} hide domain="dataMin" />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "#1F2937",
                            border: "1px solid #4B5563",
                            borderRadius: "6px",
                            padding: "8px",
                          }}
                          formatter={(value: any) => `$${value.toFixed(2)}`}
                          labelStyle={{ color: "#9CA3AF", fontSize: "12px" }}
                        />
                        <Line
                          type="monotone"
                          dataKey="price"
                          stroke={isUp ? "#10B981" : "#EF4444"}
                          dot={false}
                          strokeWidth={2}
                          isAnimationActive={false}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )
      })}
    </div>
  )
}

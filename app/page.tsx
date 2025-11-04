"use client"

import { useEffect, useState } from "react"
import { PortfolioStats } from "@/components/portfolio-stats"
import { PriceMonitor } from "@/components/price-monitor"
import { ArbitrageOpportunities } from "@/components/arbitrage-opportunities"
import { TradeHistory } from "@/components/trade-history"
import { SettingsPanel } from "@/components/settings-panel"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import useSWR from "swr"

const fetcher = async (url: string) => {
  const res = await fetch(url)
  return res.json()
}

export default function Dashboard() {
  const { data: portfolioData, isLoading: portfolioLoading } = useSWR("/api/portfolio", fetcher, {
    refreshInterval: 2000,
  })

  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
  }, [])

  if (!isClient || portfolioLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-8 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-slate-700 border-t-cyan-400 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-400">Initializing Arbitrage Bot...</p>
        </div>
      </div>
    )
  }

  const portfolio = portfolioData?.portfolio
  const stats = portfolioData?.stats || {}

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <div className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                Crypto Arbitrage Bot
              </h1>
              <p className="text-xs text-slate-400 mt-1">Paper Trading • Real-time Arbitrage Detection</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-500">Portfolio ID: {portfolio?.id}</p>
              <p className="text-xs text-slate-500 mt-1">
                Active since {new Date(portfolio?.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        <SettingsPanel />

        <PortfolioStats
          balance={portfolio?.currentBalance || 0}
          profit={portfolio?.realizedProfits || 0}
          profitPercent={(portfolio?.realizedProfits / portfolio?.initialCapital) * 100 || 0}
          tradesCount={portfolio?.trades?.length || 0}
          winRate={stats.winRate || 0}
        />

        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-8">
            <div>
              <h2 className="text-lg font-semibold text-white mb-4">Live Price Feed</h2>
              <PriceMonitor />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-white mb-4">Market Opportunities</h2>
              <ArbitrageOpportunities />
            </div>
          </div>

          <div className="space-y-8">
            <div>
              <TradeHistory />
            </div>

            <Card className="bg-gradient-to-br from-slate-900 to-slate-800 border-slate-700">
              <CardHeader>
                <CardTitle className="text-sm text-slate-200">Bot Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Status</span>
                  <span className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
                    <span className="text-emerald-400 font-semibold">Active</span>
                  </span>
                </div>
                <div className="h-px bg-slate-700" />
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Update Frequency</span>
                  <span className="text-slate-300">2s</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Scan Mode</span>
                  <span className="text-slate-300">Triangular</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}

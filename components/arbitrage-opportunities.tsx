"use client"

import { useState, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Zap, TrendingUp, Timer } from "lucide-react"
import useSWR from "swr"

interface Opportunity {
  id: string
  type: string
  pairs: string[]
  profit: number
  profitPercent: number
  timestamp: number
  executed: boolean
}

const fetcher = async () => {
  const res = await fetch("/api/prices")
  return res.json()
}

export function ArbitrageOpportunities() {
  const { data, isLoading } = useSWR("/api/prices", fetcher, {
    refreshInterval: 3000,
  })

  const [executing, setExecuting] = useState<string | null>(null)

  const opportunities: Opportunity[] = useMemo(() => {
    const opps = data?.opportunities || []
    return opps.sort((a: Opportunity, b: Opportunity) => b.profitPercent - a.profitPercent)
  }, [data])

  const handleExecute = async (id: string) => {
    setExecuting(id)
    try {
      const res = await fetch("/api/execute-arbitrage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ opportunityId: id }),
      })
      const result = await res.json()
      if (result.success) {
        window.location.reload()
      }
    } finally {
      setExecuting(null)
    }
  }

  if (isLoading) {
    return <div className="text-slate-400">Scanning for opportunities...</div>
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Zap className="w-5 h-5 text-yellow-400" />
        <h3 className="text-lg font-semibold text-white">Arbitrage Opportunities</h3>
        <span className="ml-auto text-sm font-semibold px-3 py-1 bg-yellow-500/20 text-yellow-300 rounded-full">
          {opportunities.length} detected
        </span>
      </div>

      {opportunities.length === 0 ? (
        <Card className="bg-gradient-to-br from-slate-900 to-slate-800 border-slate-700">
          <CardContent className="pt-6 text-center text-slate-400">
            Scanning markets... No opportunities detected yet.
          </CardContent>
        </Card>
      ) : (
        opportunities.map((opp) => {
          const age = Date.now() - opp.timestamp
          const ageSeconds = Math.floor(age / 1000)

          return (
            <Card
              key={opp.id}
              className="bg-gradient-to-br from-slate-900 to-slate-800 border-slate-700 hover:border-slate-600 transition"
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-yellow-500/20 rounded-lg">
                      <TrendingUp className="w-4 h-4 text-yellow-400" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <CardTitle className="text-sm text-slate-200">{opp.type.toUpperCase()} Arbitrage</CardTitle>
                        <Badge variant="outline" className="text-xs">
                          {opp.type === "triangular" ? "3-way" : "2-exchange"}
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-400 mt-1">{opp.pairs.join(" → ")}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-emerald-400">{opp.profitPercent.toFixed(3)}%</div>
                    <div className="flex items-center gap-1 text-xs text-slate-500 mt-1">
                      <Timer className="w-3 h-3" />
                      {ageSeconds}s ago
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Button
                  onClick={() => handleExecute(opp.id)}
                  disabled={executing === opp.id}
                  className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white font-semibold"
                >
                  {executing === opp.id ? "Executing..." : "Execute Trade"}
                </Button>
              </CardContent>
            </Card>
          )
        })
      )}
    </div>
  )
}

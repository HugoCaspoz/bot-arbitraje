"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { toggleDataSource } from "@/app/actions"

export function SettingsPanel() {
  const [useRealData, setUseRealData] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleToggle = async () => {
    setLoading(true)
    try {
      const result = await toggleDataSource(!useRealData)
      if (result.success) {
        setUseRealData(!useRealData)
      }
    } catch (error) {
      console.error("Error toggling data source:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="bg-gradient-to-br from-slate-900 to-slate-800 border-slate-700">
      <CardHeader>
        <CardTitle className="text-base text-slate-200">Data Source Settings</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg border border-slate-700">
          <div>
            <p className="text-sm font-semibold text-slate-100">
              Mode:{" "}
              <span className={useRealData ? "text-emerald-400" : "text-cyan-400"}>
                {useRealData ? "Real Data (Binance)" : "Simulated Data"}
              </span>
            </p>
            <p className="text-xs text-slate-400 mt-1">
              {useRealData ? "Fetching live prices from Binance API" : "Using simulated market data for testing"}
            </p>
          </div>
          <Button onClick={handleToggle} disabled={loading} variant={useRealData ? "default" : "outline"} size="sm">
            {loading ? "Switching..." : "Toggle"}
          </Button>
        </div>

        <div className="p-3 bg-slate-800/50 rounded-lg border border-slate-700">
          <p className="text-xs text-slate-300 font-semibold mb-2">Available Exchanges:</p>
          <ul className="text-xs text-slate-400 space-y-1">
            <li>✓ Binance - Primary (No auth required)</li>
            <li>✓ Kraken - Fallback (No auth required)</li>
            <li>✓ CoinGecko - Data provider</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  )
}

import { getPricesAndOpportunities } from "@/app/actions"
import { priceHistoryTracker } from "@/lib/price-history"

export async function GET() {
  const result = await getPricesAndOpportunities()

  Object.entries(result.prices).forEach(([symbol, price]: any) => {
    priceHistoryTracker.recordPrice({
      symbol,
      bid: price.bid,
      ask: price.ask,
      timestamp: price.timestamp,
    })
  })

  // Calculate statistics for each symbol
  const priceStats: Record<string, any> = {}
  Object.keys(result.prices).forEach((symbol) => {
    priceStats[symbol] = priceHistoryTracker.calculateStats(symbol, 20)
  })

  return Response.json({
    ...result,
    priceStats,
  })
}

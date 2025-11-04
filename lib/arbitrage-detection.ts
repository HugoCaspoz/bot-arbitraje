import type { Price, ArbitrageOpportunity } from "./types"

export class AdvancedArbitrageDetector {
  private minProfitThreshold = 0.005 // 0.5% minimum profit
  private maxSpreadThreshold = 0.02 // 2% maximum spread to consider

  /**
   * Detect triangular arbitrage opportunities
   * Example: BTC/USD -> ETH/USD -> BTC/ETH
   */
  detectTriangularArbitrage(prices: Map<string, Price>): ArbitrageOpportunity[] {
    const opportunities: ArbitrageOpportunity[] = []

    const btcUsd = prices.get("BTC/USD")
    const ethUsd = prices.get("ETH/USD")
    const btcEth = prices.get("BTC/ETH")

    if (!btcUsd || !ethUsd || !btcEth) return opportunities

    // Path 1: BTC -> ETH -> BTC (via USD)
    // Start with 1 BTC
    const step1BTC = 1
    const step1USD = step1BTC * btcUsd.bid // Sell BTC for USD
    const step2ETH = step1USD / ethUsd.ask // Buy ETH with USD
    const step3BTC = step2ETH / btcEth.ask // Sell ETH for BTC

    const profit1 = step3BTC - step1BTC
    const profitPercent1 = (profit1 / step1BTC) * 100

    if (profitPercent1 > this.minProfitThreshold) {
      opportunities.push({
        id: `tri-${Date.now()}-1`,
        type: "triangular",
        pairs: ["BTC/USD", "ETH/USD", "BTC/ETH"],
        profit: profit1,
        profitPercent: profitPercent1,
        timestamp: Date.now(),
        executed: false,
      })
    }

    // Path 2: BTC -> USD -> ETH -> BTC (reverse)
    const step1BTC2 = 1
    const step1BTC2_ETH = step1BTC2 * btcEth.bid // Sell BTC for ETH
    const step2BTC2_USD = step1BTC2_ETH * ethUsd.bid // Sell ETH for USD
    const step3BTC2 = step2BTC2_USD / btcUsd.ask // Buy BTC with USD

    const profit2 = step3BTC2 - step1BTC2
    const profitPercent2 = (profit2 / step1BTC2) * 100

    if (profitPercent2 > this.minProfitThreshold) {
      opportunities.push({
        id: `tri-${Date.now()}-2`,
        type: "triangular",
        pairs: ["BTC/ETH", "ETH/USD", "BTC/USD"],
        profit: profit2,
        profitPercent: profitPercent2,
        timestamp: Date.now(),
        executed: false,
      })
    }

    return opportunities
  }

  /**
   * Detect spatial arbitrage opportunities
   * (Same trading pair on different exchanges)
   */
  detectSpatialArbitrage(
    prices: Map<string, Price>,
    exchangePairs: Array<{ exchange: string; pair: string }>,
  ): ArbitrageOpportunity[] {
    const opportunities: ArbitrageOpportunity[] = []
    const groupedByPair = new Map<string, Price[]>()

    // Group prices by pair across exchanges
    prices.forEach((price, key) => {
      if (!groupedByPair.has(price.symbol)) {
        groupedByPair.set(price.symbol, [])
      }
      groupedByPair.get(price.symbol)!.push(price)
    })

    // Find price discrepancies
    groupedByPair.forEach((priceList, pair) => {
      if (priceList.length < 2) return

      const sorted = priceList.sort((a, b) => a.ask - b.ask)
      const lowest = sorted[0]
      const highest = sorted[sorted.length - 1]

      const spread = highest.bid - lowest.ask
      const spreadPercent = (spread / lowest.ask) * 100

      if (spreadPercent > this.minProfitThreshold && spreadPercent < this.maxSpreadThreshold) {
        opportunities.push({
          id: `spatial-${Date.now()}-${pair}`,
          type: "spatial",
          pairs: [pair, pair], // Same pair, different exchanges
          profit: spread,
          profitPercent: spreadPercent,
          timestamp: Date.now(),
          executed: false,
        })
      }
    })

    return opportunities
  }

  /**
   * Score opportunities by profitability and risk
   */
  scoreOpportunity(opp: ArbitrageOpportunity): number {
    // Higher profit percentage = higher score
    const profitScore = Math.min(opp.profitPercent, 5) * 20 // Cap at 5%
    // Older opportunities are less valuable
    const ageScore = Math.max(0, 10 - (Date.now() - opp.timestamp) / 1000)
    return profitScore + ageScore
  }

  /**
   * Get top N opportunities sorted by score
   */
  getTopOpportunities(opportunities: ArbitrageOpportunity[], limit = 5): ArbitrageOpportunity[] {
    return opportunities.sort((a, b) => this.scoreOpportunity(b) - this.scoreOpportunity(a)).slice(0, limit)
  }
}

export const advancedDetector = new AdvancedArbitrageDetector()

"use server"

import type { Portfolio } from "@/lib/types"
import { arbitrageEngine } from "@/lib/arbitrage-engine"
import { tradeExecutor } from "@/lib/trade-executor"
import { updatePrices, setUseRealData } from "@/lib/price-simulator"

const portfolioState: Portfolio = {
  id: "portfolio-1",
  initialCapital: 10000,
  currentBalance: 10000,
  totalInvested: 0,
  realizedProfits: 0,
  unrealizedProfits: 0,
  trades: [],
  createdAt: Date.now(),
}

let useRealDataMode = false

export async function initializePortfolio() {
  return portfolioState
}

export async function getPortfolioUpdate() {
  return {
    portfolio: portfolioState,
    stats: arbitrageEngine.calculatePortfolioStats(portfolioState),
  }
}

export async function executeTrade(amount: number, pair: string, price: number, type: "buy" | "sell") {
  const result = tradeExecutor.executeTrade(portfolioState, amount, pair, price, type)

  if (result.success && result.trade) {
    portfolioState.trades.push(result.trade)
    portfolioState.currentBalance = result.newBalance
    portfolioState.realizedProfits += result.trade.profitLoss
  }

  return result
}

export async function getPricesAndOpportunities() {
  const prices = await updatePrices()
  const opportunities = arbitrageEngine.detectTriangularArbitrage(prices)

  return {
    prices: Object.fromEntries(prices),
    opportunities,
  }
}

export async function autoExecuteArbitrage(opportunityId: string) {
  const prices = await updatePrices()
  const opportunities = arbitrageEngine.detectTriangularArbitrage(prices)
  const opportunity = opportunities.find((o) => o.id === opportunityId)

  if (!opportunity || !opportunity.pairs[0]) {
    return { success: false }
  }

  const amount = Math.min(1000, portfolioState.currentBalance * 0.1)
  const price = (prices.get(opportunity.pairs[0]) as any)?.ask || 0

  const result = tradeExecutor.executeTrade(portfolioState, amount, opportunity.pairs[0], price, "buy", {
    maxRiskPerTrade: 0.1,
  })

  if (result.success && result.trade) {
    portfolioState.trades.push(result.trade)
    portfolioState.currentBalance = result.newBalance
    const profit = amount * (opportunity.profitPercent / 100)
    portfolioState.realizedProfits += profit
  }

  return {
    success: result.success,
    profit: opportunity.profitPercent,
  }
}

export async function toggleDataSource(useReal: boolean) {
  useRealDataMode = useReal
  setUseRealData(useReal)
  return {
    success: true,
    message: `Switched to ${useReal ? "real" : "simulated"} data mode`,
    useRealData: useReal,
  }
}

export async function getCurrentDataSource() {
  return {
    useRealData: useRealDataMode,
  }
}

import type { Trade, Price, ArbitrageOpportunity, Portfolio } from "./types"
import { advancedDetector } from "./arbitrage-detection"

const TRADING_FEE = 0.001 // 0.1% per trade
const SLIPPAGE = 0.0002 // 0.02% slippage per trade
const CRYPTO_PAIRS = [
  { base: "BTC", quote: "USD", exchange: "simulated" },
  { base: "ETH", quote: "USD", exchange: "simulated" },
  { base: "BTC", quote: "ETH", exchange: "simulated" },
]

export class ArbitrageEngine {
  detectTriangularArbitrage(prices: Map<string, Price>): ArbitrageOpportunity[] {
    return advancedDetector.detectTriangularArbitrage(prices)
  }

  executeTrade(
    portfolio: Portfolio,
    amount: number,
    pair: string,
    price: number,
    type: "buy" | "sell",
  ): { success: boolean; trade?: Trade; newBalance: number } {
    const fee = amount * TRADING_FEE
    const slippageAmount = price * SLIPPAGE
    const executedPrice = type === "buy" ? price + slippageAmount : price - slippageAmount
    const totalCost = amount + fee

    if (type === "buy" && portfolio.currentBalance < totalCost) {
      return { success: false, newBalance: portfolio.currentBalance }
    }

    const trade: Trade = {
      id: `trade-${Date.now()}`,
      timestamp: Date.now(),
      type,
      pair,
      quantity: amount,
      price,
      fee,
      executedPrice,
      profitLoss: 0,
    }

    const newBalance =
      type === "buy" ? portfolio.currentBalance - totalCost : portfolio.currentBalance + amount * executedPrice - fee

    return {
      success: true,
      trade,
      newBalance,
    }
  }

  calculatePortfolioStats(portfolio: Portfolio) {
    const totalProfit = portfolio.realizedProfits
    const totalReturn = (totalProfit / portfolio.initialCapital) * 100
    const winRate =
      portfolio.trades.length > 0
        ? (portfolio.trades.filter((t) => t.profitLoss > 0).length / portfolio.trades.length) * 100
        : 0

    return {
      totalProfit,
      totalReturn,
      winRate,
      tradesExecuted: portfolio.trades.length,
      currentBalance: portfolio.currentBalance,
    }
  }
}

export const arbitrageEngine = new ArbitrageEngine()

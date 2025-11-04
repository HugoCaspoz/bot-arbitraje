import type { Price } from "./types"

export interface PriceHistoryEntry {
  timestamp: number
  bid: number
  ask: number
  mid: number
  volume?: number
  change24h?: number
}

export interface PriceStats {
  high: number
  low: number
  open: number
  close: number
  average: number
  volatility: number
  change: number
  changePercent: number
  volume: number
}

export class PriceHistoryTracker {
  private history = new Map<string, PriceHistoryEntry[]>()
  private maxHistorySize = 1000 // Keep last 1000 price points

  /**
   * Record a price update
   */
  recordPrice(price: Price): void {
    if (!this.history.has(price.symbol)) {
      this.history.set(price.symbol, [])
    }

    const entry: PriceHistoryEntry = {
      timestamp: price.timestamp,
      bid: price.bid,
      ask: price.ask,
      mid: (price.bid + price.ask) / 2,
    }

    const history = this.history.get(price.symbol)!
    history.push(entry)

    // Keep history size under control
    if (history.length > this.maxHistorySize) {
      history.shift()
    }
  }

  /**
   * Get price history for a symbol
   */
  getHistory(symbol: string, limit?: number): PriceHistoryEntry[] {
    const history = this.history.get(symbol) || []
    if (limit) {
      return history.slice(-limit)
    }
    return history
  }

  /**
   * Calculate price statistics
   */
  calculateStats(symbol: string, period = 20): PriceStats {
    const history = this.getHistory(symbol, period)

    if (history.length === 0) {
      return {
        high: 0,
        low: 0,
        open: 0,
        close: 0,
        average: 0,
        volatility: 0,
        change: 0,
        changePercent: 0,
        volume: 0,
      }
    }

    const prices = history.map((h) => h.mid)
    const high = Math.max(...prices)
    const low = Math.min(...prices)
    const open = prices[0]
    const close = prices[prices.length - 1]
    const average = prices.reduce((a, b) => a + b) / prices.length

    // Calculate volatility (standard deviation)
    const variance = prices.reduce((sum, p) => sum + Math.pow(p - average, 2), 0) / prices.length
    const volatility = Math.sqrt(variance)

    const change = close - open
    const changePercent = (change / open) * 100

    return {
      high,
      low,
      open,
      close,
      average,
      volatility: (volatility / average) * 100, // Normalized volatility
      change,
      changePercent,
      volume: 0, // Would be populated from real data
    }
  }

  /**
   * Detect support and resistance levels
   */
  detectLevels(symbol: string, lookback = 50) {
    const history = this.getHistory(symbol, lookback)
    if (history.length === 0) return { support: 0, resistance: 0 }

    const prices = history.map((h) => h.mid)
    const support = Math.min(...prices)
    const resistance = Math.max(...prices)

    return { support, resistance }
  }

  /**
   * Calculate Moving Average
   */
  getMovingAverage(symbol: string, period = 20): number {
    const history = this.getHistory(symbol, period)
    if (history.length === 0) return 0

    const prices = history.map((h) => h.mid)
    return prices.reduce((a, b) => a + b) / prices.length
  }

  /**
   * Clear all history
   */
  clear(): void {
    this.history.clear()
  }
}

export const priceHistoryTracker = new PriceHistoryTracker()

// lib/price-simulator.ts

// --- MODIFICADO ---
// Importamos la nueva función real en lugar de la antigua
import { fetchRealPrices } from "./exchange-api"

export interface PriceData {
  symbol: string
  bid: number
  ask: number
  timestamp: number
  exchange?: string
}

const BASE_PRICES: Record<string, number> = {
  "BTC/USDT": 60000,
  "ETH/USDT": 4000,
  "ETH/BTC": 0.066,
}

const priceState: Record<string, { price: number; trend: number }> = {}
// --- MODIFICADO ---
// Cambiamos el toggle por defecto para que use datos reales
let useRealData = true // Toggle between simulated and real data

// Initialize prices
Object.entries(BASE_PRICES).forEach(([symbol, price]) => {
  priceState[symbol] = {
    price,
    trend: (Math.random() - 0.5) * 2,
  }
})

export function setUseRealData(enabled: boolean) {
  useRealData = enabled
}

export async function updatePrices(): Promise<Map<string, PriceData>> {
  const prices = new Map<string, PriceData>()

  // Try to fetch real data if enabled
  if (useRealData) {
    try {
      // --- MODIFICADO ---
      // Llamamos a la nueva función
      const realPrices = await fetchRealPrices(Object.keys(BASE_PRICES))

      if (realPrices.size > 0) {
        realPrices.forEach((price, symbol) => {
          prices.set(symbol, price)
          // Update simulated state with real data for fallback
          if (priceState[symbol]) {
            priceState[symbol].price = (price.bid + price.ask) / 2
          }
        })
        return prices
      }
    } catch (error) {
      console.error("[Price Simulator] Error fetching real data, usando simulación:", error)
      // Si falla, pasamos al modo simulación
    }
  }

  // Fallback to simulation
  console.warn("[Price Simulator] Usando datos SIMULADOS.")
  Object.entries(priceState).forEach(([symbol, state]) => {
    const changePercent = (Math.random() - 0.5) * 0.003
    const newPrice = state.price * (1 + changePercent)

    priceState[symbol].price = newPrice

    const spread = newPrice * 0.0001

    prices.set(symbol, {
      symbol,
      bid: newPrice - spread / 2,
      ask: newPrice + spread / 2,
      timestamp: Date.now(),
      exchange: "simulated", // Añadimos esto para saber que es simulado
    })
  })

  return prices
}

export function getPriceHistory(symbol: string, points = 20): number[] {
  // ... (el resto de esta función sigue igual) ...
  const history: number[] = []
  const current = priceState[symbol]?.price || BASE_PRICES[symbol] || 0

  for (let i = points - 1; i >= 0; i--) {
    const variance = (Math.random() - 0.5) * current * 0.01
    history.push(current + variance)
  }

  return history
}
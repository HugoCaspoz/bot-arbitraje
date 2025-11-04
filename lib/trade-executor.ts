// lib/trade-executor.ts

import type { Trade, Portfolio, Price } from "./types"
// --- NUEVO ---
// Importamos la función de ejecución real
import { executeRealOrder } from "./exchange-api"

export interface ExecutionSettings {
  maxRiskPerTrade: number
  slippageLimit: number
  minProfitTarget: number
  enableSimulation: boolean // ¡Este es nuestro interruptor!
}

export interface ExecutionResult {
  success: boolean
  trade?: Trade
  reason?: string
  estimatedProfit?: number
  newBalance: number
  riskMetrics?: {
    riskAmount: number
    rewardRatio: number
    maxLoss: number
  }
}

export class TradeExecutor {
  private defaultSettings: ExecutionSettings = {
    maxRiskPerTrade: 0.05,
    slippageLimit: 0.005,
    minProfitTarget: 0.002,
    enableSimulation: true, // Por defecto, la simulación está activada
  }

  /**
   * Execute a trade with risk management
   */
  // --- MODIFICADO ---
  // Convertimos la función a async para poder usar 'await'
  async executeTrade(
    portfolio: Portfolio,
    amount: number,
    pair: string,
    currentPrice: number,
    type: "buy" | "sell",
    settings: Partial<ExecutionSettings> = {},
  ): Promise<ExecutionResult> { // Devuelve una Promesa
    const config = { ...this.defaultSettings, ...settings }

    // (Validaciones de riesgo y cantidad - sin cambios)
    if (amount <= 0) {
      return {
        success: false,
        reason: "Invalid trade amount",
        newBalance: portfolio.currentBalance,
      }
    }
    const riskAmount = amount * (type === "buy" ? currentPrice : 1)
    const riskPercent = (riskAmount / portfolio.currentBalance) * 100
    if (riskPercent > config.maxRiskPerTrade * 100) {
      return {
        /* ... (sin cambios) ... */
        success: false,
        reason: `Risk exceeds limit: ${riskPercent.toFixed(2)}% > ${(config.maxRiskPerTrade * 100).toFixed(2)}%`,
        newBalance: portfolio.currentBalance,
        riskMetrics: {
          riskAmount,
          rewardRatio: 0,
          maxLoss: riskAmount,
        },
      }
    }

    // --- NUEVO: Bifurcación de lógica Real vs. Simulación ---
    if (config.enableSimulation) {
      // --- LÓGICA DE SIMULACIÓN (Tu código original) ---
      console.log(`[Trade Executor] Modo SIMULACIÓN: ${type} ${amount} ${pair}`)
      
      const SLIPPAGE_PERCENT = 0.0002
      const slippageAmount = currentPrice * SLIPPAGE_PERCENT
      const executedPrice = type === "buy" ? currentPrice + slippageAmount : currentPrice - slippageAmount
      const TRADING_FEE = 0.001
      const fee = amount * (type === "buy" ? executedPrice : 1) * TRADING_FEE
      let newBalance = portfolio.currentBalance
      let profitLoss = 0

      if (type === "buy") {
        const totalCost = amount * executedPrice + fee
        if (newBalance < totalCost) {
          return {
            success: false,
            reason: "Insufficient balance (simulated)",
            newBalance: portfolio.currentBalance,
          }
        }
        newBalance -= totalCost
      } else {
        const proceeds = amount * executedPrice - fee
        newBalance += proceeds
        profitLoss = proceeds - amount * currentPrice
      }

      const trade: Trade = {
        id: `trade-sim-${Date.now()}`,
        timestamp: Date.now(),
        type,
        pair,
        quantity: amount,
        price: currentPrice,
        fee,
        executedPrice,
        profitLoss,
        opportunityType: "spatial",
      }

      return {
        success: true,
        trade,
        newBalance,
        estimatedProfit: type === "sell" ? profitLoss : undefined,
        riskMetrics: {
          riskAmount,
          rewardRatio: 0, // Habría que calcular esto mejor
          maxLoss: fee,
        },
      }
    } else {
      // --- LÓGICA REAL (Usando CCXT) ---
      console.log(`[Trade Executor] Modo REAL (Testnet): ${type} ${amount} ${pair}`)
      try {
        // 1. Ejecutar la orden real
        const orderResult = await executeRealOrder(pair, type, amount)

        // 2. Crear el registro de 'Trade' a partir del resultado
        const trade: Trade = {
          id: orderResult.id,
          timestamp: orderResult.timestamp || Date.now(),
          type,
          pair,
          quantity: orderResult.filled || amount,
          price: orderResult.price || currentPrice, // Precio de mercado
          fee: orderResult.fee ? orderResult.fee.cost : 0, // Coste de la comisión
          executedPrice: orderResult.average || currentPrice, // Precio promedio de ejecución
          profitLoss: 0, // El P/L real se sabe al cerrar la posición
          opportunityType: "spatial",
        }

        // 3. Actualizar el balance (esto es más complejo en un bot real)
        // Por ahora, solo confirmamos el éxito. El balance real lo tiene el exchange.
        // Podríamos re-sincronizar el balance aquí.
        const newBalance = portfolio.currentBalance // ¡OJO! Esto ya no es preciso.
        
        return {
          success: true,
          trade,
          newBalance, // Deberíamos actualizar esto llamando a la API
          estimatedProfit: 0,
          riskMetrics: {
            riskAmount,
            rewardRatio: 0,
            maxLoss: orderResult.fee ? orderResult.fee.cost : 0,
          },
        }
      } catch (error: any) {
        return {
          success: false,
          reason: `Error de ejecución en Exchange: ${error.message}`,
          newBalance: portfolio.currentBalance,
        }
      }
    }
  }

  /**
   * Execute triangular arbitrage sequence
   */
  // --- MODIFICADO ---
  // Convertimos la función a async
  async executeTriangularArbitrage(
    portfolio: Portfolio,
    prices: Map<string, Price>,
    pairs: string[],
    amount: number,
    settings: Partial<ExecutionSettings> = {},
  ): Promise<ExecutionResult> { // Devuelve una Promesa
    const config = { ...this.defaultSettings, ...settings }

    let currentBalance = portfolio.currentBalance
    const trades: Trade[] = []

    for (let i = 0; i < pairs.length; i++) {
      const pair = pairs[i]
      const price = prices.get(pair)

      if (!price) {
        return {
          success: false,
          reason: `No price data for ${pair}`,
          newBalance: currentBalance,
        }
      }

      const tradeType = i === pairs.length - 1 ? "sell" : "buy"
      
      // --- MODIFICADO ---
      // Usamos 'await' porque executeTrade ahora es async
      const result = await this.executeTrade(
        { ...portfolio, currentBalance }, 
        amount, 
        pair, 
        price.bid, 
        tradeType, 
        config
      )

      if (!result.success) {
        return result
      }

      if (result.trade) {
        trades.push(result.trade)
      }
      currentBalance = result.newBalance
    }

    const totalProfitLoss = trades.reduce((sum, t) => sum + t.profitLoss, 0)

    return {
      success: true,
      newBalance: currentBalance,
      estimatedProfit: totalProfitLoss,
      // ... (riskMetrics sin cambios) ...
      riskMetrics: {
        riskAmount: amount * (prices.get(pairs[0])?.ask || 0),
        rewardRatio: totalProfitLoss / amount,
        maxLoss: trades.reduce((sum, t) => sum + t.fee, 0),
      },
    }
  }

  /**
   * Calculate potential profit for a trade
   */
  calculatePotentialProfit(
    // ... (sin cambios en esta función) ...
    currentPrice: number,
    exitPrice: number,
    amount: number,
  ): {
    profitLoss: number
    profitPercent: number
    roi: number
  } {
    const TRADING_FEE = 0.001
    const enterCost = amount * currentPrice * (1 + TRADING_FEE)
    const exitValue = amount * exitPrice * (1 - TRADING_FEE)
    const profitLoss = exitValue - enterCost
    const profitPercent = (profitLoss / enterCost) * 100
    const roi = (profitLoss / (amount * currentPrice)) * 100

    return { profitLoss, profitPercent, roi }
  }
}

export const tradeExecutor = new TradeExecutor()
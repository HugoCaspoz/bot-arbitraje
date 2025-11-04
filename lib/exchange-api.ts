// lib/exchange-api.ts

import * as ccxt from "ccxt"
import type { PriceData } from "./price-simulator" // Re-usamos tu tipo

// --- ¡ADVERTENCIA DE SEGURIDAD! ---
// NUNCA pongas tus claves de API reales aquí.
// 1. Usa las claves de la TESTNET.
// 2. Cárgalas desde variables de entorno (.env) - NUNCA las escribas en el código.
const API_KEY = process.env.NEXT_PUBLIC_BINANCE_API_KEY || "TU_API_KEY_TESTNET"
const API_SECRET = process.env.NEXT_PUBLIC_BINANCE_API_SECRET || "TU_API_SECRET_TESTNET"

// Inicializamos la instancia de Binance
export const exchange = new ccxt.binance({
  apiKey: API_KEY,
  secret: API_SECRET,
})

// --- IMPORTANTE: Habilitar el modo Testnet ---
exchange.setSandboxMode(true)

/**
 * Función para unificar los tickers de los pares
 * CCXT usa 'BTC/USDT', 'ETH/USDT'. Tu app parece usar 'BTC/USD', 'ETH/USD'.
 * Ajusta esto según sea necesario. Usaremos USDT como ejemplo.
 */
function getExchangePair(appPair: string): string {
  return appPair
}

/**
 * Obtiene los precios de múltiples pares desde el exchange
 */
export async function fetchRealPrices(
  pairs: string[],
): Promise<Map<string, PriceData>> {
  const pricesMap = new Map<string, PriceData>()

  // Usamos Promise.all para hacer las peticiones en paralelo
  const fetchPromises = pairs.map(async (appPair) => {
    const exchangePair = getExchangePair(appPair)

    try {
      // Usamos fetchTicker (singular) en lugar de fetchTickers (plural)
      const ticker = await exchange.fetchTicker(exchangePair)

      if (ticker && ticker.bid && ticker.ask) {
        // Si tiene éxito, lo añadimos al mapa (de forma segura)
        pricesMap.set(appPair, {
          symbol: appPair,
          bid: ticker.bid,
          ask: ticker.ask,
          timestamp: ticker.timestamp || Date.now(),
          exchange: "binance_testnet",
        })
      } else {
        console.warn(
          `[exchange-api] No se recibieron datos bid/ask para ${appPair} (${exchangePair})`,
        )
      }
    } catch (error: any) {
      // Si este par específico falla (ej. BTC/ETH), solo advertimos
      // y continuamos con los demás.
      if (error.message.includes("BadSymbol")) {
        console.warn(
          `[exchange-api] ADVERTENCIA: El par ${appPair} (${exchangePair}) no existe en el exchange de Testnet.`,
        )
      } else {
        // Otro tipo de error (red, claves API, etc.)
        console.error(
          `[exchange-api] Error al obtener ${exchangePair}:`,
          error.message,
        )
      }
      // No lanzamos 'throw' para no detener la actualización de otros precios
    }
  })

  // Esperamos a que todas las peticiones (buenas y malas) terminen
  await Promise.all(fetchPromises)

  // Si después de todo, no tenemos ningún precio, lanzamos el error
  // para que el price-simulator sepa que debe usar datos falsos.
  if (pricesMap.size === 0) {
    throw new Error("No se pudo obtener ningún precio real del exchange.")
  }

  return pricesMap
}

/**
 * Ejecuta una orden real en el exchange
 */
export async function executeRealOrder(
  pair: string,
  type: "buy" | "sell",
  amount: number,
) {
  const exchangePair = getExchangePair(pair)
  const orderType = "market" // El arbitraje casi siempre requiere órdenes "market"

  console.log(
    `[exchange-api] EJECUTANDO ORDEN REAL (${
      type === "buy" ? "COMPRA" : "VENTA"
    }) de ${amount} ${exchangePair}...`,
  )

  try {
    const order = await exchange.createOrder(
      exchangePair,
      orderType,
      type,
      amount,
    )
    console.log("[exchange-api] Orden ejecutada exitosamente:", order)
    return order // Devuelve el objeto de la orden de CCXT
  } catch (error) {
    console.error("[exchange-api] Error al ejecutar la orden:", error)
    throw error // Lanzamos el error para que trade-executor lo maneje
  }
}
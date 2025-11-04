// app/api/run-bot-cycle/route.ts
// Este endpoint será llamado automáticamente cada 10 segundos por Vercel.

import { NextRequest, NextResponse } from "next/server"
import { updatePrices } from "@/lib/price-simulator"
import { arbitrageEngine } from "@/lib/arbitrage-engine"
import { tradeExecutor } from "@/lib/trade-executor"
import { getPortfolio, saveTradeToDatabase } from "@/lib/database" // (Necesitarás crear esto)

// ¡El corazón del bot!
export async function GET(request: NextRequest) {
  // TODO: Añadir un check de seguridad (p.ej. un 'secret' de cron)
  // para que no cualquiera pueda ejecutar el bot.

  // 1. Obtener precios REALES
  // (Asegúrate de que 'useRealData' esté en 'true' en el simulador)
  const prices = await updatePrices()

  // 2. Detectar Oportunidades
  const opportunities = arbitrageEngine.detectTriangularArbitrage(prices)

  // 3. ¡Ejecutar la primera oportunidad encontrada!
  const bestOpportunity = opportunities[0]
  
  // TODO: Añadir un check de estado global tipo "isBotEnabled"
  const isBotEnabled = true // Deberías leer esto de una base de datos

  if (isBotEnabled && bestOpportunity && bestOpportunity.profitPercent > 0.1) { // P.ej. solo ejecutar si > 0.1%
    
    // ¡AQUÍ ESTÁ LA MAGIA!
    // Obtenemos el portafolio de la BD
    const portfolio = await getPortfolio() 
    const amountToTrade = 100 // O un % del portafolio

    const result = await tradeExecutor.executeTriangularArbitrage(
      portfolio,
      prices,
      bestOpportunity.pairs,
      amountToTrade,
      { enableSimulation: false } // <-- ¡MODO REAL!
    )

    if (result.success && result.trade) {
      // 4. Guardar el trade en la BD para el frontend
      await saveTradeToDatabase(result.trade)
      
      return NextResponse.json({ status: "executed", trade: result.trade })
    }
  }

  return NextResponse.json({ status: "no_opportunity" })
}
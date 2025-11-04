export interface Price {
  symbol: string
  bid: number
  ask: number
  timestamp: number
}

export interface Portfolio {
  id: string
  initialCapital: number
  currentBalance: number
  totalInvested: number
  realizedProfits: number
  unrealizedProfits: number
  trades: Trade[]
  createdAt: number
}

export interface Trade {
  id: string
  timestamp: number
  type: "buy" | "sell" | "triangular"
  pair: string
  quantity: number
  price: number
  fee: number
  executedPrice: number
  profitLoss: number
  opportunityType: "spatial" | "triangular"
}

export interface ArbitrageOpportunity {
  id: string
  type: "triangular" | "spatial"
  pairs: string[]
  profit: number
  profitPercent: number
  timestamp: number
  executed: boolean
}

export interface SimulationState {
  portfolio: Portfolio
  opportunities: ArbitrageOpportunity[]
  prices: Map<string, Price>
  lastUpdate: number
}

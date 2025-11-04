import { initializePortfolio, getPortfolioUpdate } from "@/app/actions"

export async function GET() {
  const result = await getPortfolioUpdate()
  return Response.json(result)
}

export async function POST() {
  const portfolio = await initializePortfolio()
  return Response.json({ portfolio })
}

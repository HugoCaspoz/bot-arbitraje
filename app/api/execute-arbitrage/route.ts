import { autoExecuteArbitrage } from "@/app/actions"

export async function POST(request: Request) {
  const { opportunityId } = await request.json()
  const result = await autoExecuteArbitrage(opportunityId)
  return Response.json(result)
}

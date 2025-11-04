import { setUseRealData } from "@/lib/price-simulator"

export async function POST(request: Request) {
  try {
    const { useRealData } = await request.json()

    setUseRealData(useRealData)

    return Response.json({
      success: true,
      message: `Switched to ${useRealData ? "real" : "simulated"} data`,
      useRealData,
    })
  } catch (error) {
    return Response.json({ success: false, error: "Failed to update settings" }, { status: 400 })
  }
}

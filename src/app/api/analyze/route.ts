export const runtime = "nodejs";

export function POST() {
  return Response.json(
    {
      error: {
        code: "ANALYSIS_FAILED",
        message: "This endpoint is not available yet.",
      },
    },
    { status: 501 },
  );
}

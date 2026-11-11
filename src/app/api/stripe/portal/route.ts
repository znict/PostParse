export const runtime = "nodejs";

export function POST() {
  return Response.json(
    {
      error: {
        code: "STRIPE_ERROR",
        message: "This endpoint is not available yet.",
      },
    },
    { status: 501 },
  );
}

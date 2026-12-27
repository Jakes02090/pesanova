
export default async (req) => {
  if (req.method !== "POST") {
    return Response.json(
      { ResultCode: 1, ResultDesc: "Method not allowed" },
      { status: 405 }
    );
  }

  try {
    const callback = await req.json();

    console.log(
      "M-Pesa callback received:",
      JSON.stringify(callback)
    );

    // Do not credit wallets yet.
    // Payment verification and pending-deposit matching
    // must be implemented before wallet crediting.

    return Response.json({
      ResultCode: 0,
      ResultDesc: "Callback received"
    });
  } catch (error) {
    console.error("Callback processing error:", error);

    return Response.json({
      ResultCode: 1,
      ResultDesc: "Callback processing failed"
    }, { status: 400 });
  }
};


export default async (req) => {
  if (req.method !== "POST") {
    return Response.json(
      { error: "Method not allowed" },
      { status: 405 }
    );
  }

  try {
    const {
      MPESA_CONSUMER_KEY,
      MPESA_CONSUMER_SECRET,
      MPESA_PASSKEY,
      MPESA_SHORTCODE,
      MPESA_ENVIRONMENT
    } = process.env;

    if (
      !MPESA_CONSUMER_KEY ||
      !MPESA_CONSUMER_SECRET ||
      !MPESA_PASSKEY ||
      !MPESA_SHORTCODE ||
      MPESA_ENVIRONMENT !== "sandbox"
    ) {
      return Response.json(
        { error: "M-Pesa Sandbox configuration is incomplete." },
        { status: 500 }
      );
    }

    const body = await req.json();
    const amount = Math.floor(Number(body.amount));
    const phone = String(body.phone || "").replace(/\D/g, "");

    if (
      !Number.isInteger(amount) ||
      amount < 1 ||
      amount > 150000 ||
      !/^254[17]\d{8}$/.test(phone)
    ) {
      return Response.json(
        { error: "Enter a valid amount and Kenyan phone number (2547XXXXXXXX)." },
        { status: 400 }
      );
    }

    const baseUrl =
      "https://sandbox.safaricom.co.ke";

    const credentials = Buffer.from(
      `${MPESA_CONSUMER_KEY}:${MPESA_CONSUMER_SECRET}`
    ).toString("base64");

    const tokenResponse = await fetch(
      `${baseUrl}/oauth/v1/generate?grant_type=client_credentials`,
      {
        headers: {
          Authorization: `Basic ${credentials}`
        }
      }
    );

    const tokenData = await tokenResponse.json();

    if (!tokenResponse.ok || !tokenData.access_token) {
      throw new Error("Could not authenticate with Safaricom.");
    }

    const timestamp = new Date()
      .toISOString()
      .replace(/[-:TZ.]/g, "")
      .slice(0, 14);

    const password = Buffer.from(
      `${MPESA_SHORTCODE}${MPESA_PASSKEY}${timestamp}`
    ).toString("base64");

    const pushResponse = await fetch(
      `${baseUrl}/mpesa/stkpush/v1/processrequest`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${tokenData.access_token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          BusinessShortCode: MPESA_SHORTCODE,
          Password: password,
          Timestamp: timestamp,
          TransactionType: "CustomerPayBillOnline",
          Amount: amount,
          PartyA: phone,
          PartyB: MPESA_SHORTCODE,
          PhoneNumber: phone,
          CallBackURL:
            "https://pesanova.netlify.app/.netlify/functions/mpesa-callback",
          AccountReference: "PesaNova",
          TransactionDesc: "PesaNova demo deposit"
        })
      }
    );

    const result = await pushResponse.json();

    if (!pushResponse.ok || result.ResponseCode !== "0") {
      return Response.json(
        { error: result.errorMessage || "STK Push request failed." },
        { status: 400 }
      );
    }

    return Response.json({
      success: true,
      message: "STK Push request accepted. Check your phone.",
      checkoutRequestId: result.CheckoutRequestID,
      merchantRequestId: result.MerchantRequestID
    });

  } catch (error) {
    console.error("M-Pesa STK error:", error);

    return Response.json(
      { error: "Payment request could not be processed." },
      { status: 500 }
    );
  }
};

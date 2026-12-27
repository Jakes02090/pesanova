

import { createClient } from '@supabase/supabase-js';

function getTimestamp() {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Nairobi',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23'
  }).formatToParts(new Date());

  const values = Object.fromEntries(
    parts.map(part => [part.type, part.value])
  );

  return `${values.year}${values.month}${values.day}${values.hour}${values.minute}${values.second}`;
}

export default async (req) => {
  if (req.method !== 'POST') {
    return Response.json(
      { ResultCode: 1, ResultDesc: 'Method not allowed' },
      { status: 405 }
    );
  }

  try {
    const callback = await req.json();
    const stk = callback?.Body?.stkCallback;

    if (!stk?.CheckoutRequestID) {
      return Response.json(
        { ResultCode: 1, ResultDesc: 'Invalid callback' },
        { status: 400 }
      );
    }

    const url = Netlify.env.get('SUPABASE_URL');
    const serviceKey = Netlify.env.get('SUPABASE_SERVICE_ROLE_KEY');
    const consumerKey = Netlify.env.get('MPESA_CONSUMER_KEY');
    const consumerSecret = Netlify.env.get('MPESA_CONSUMER_SECRET');
    const passkey = Netlify.env.get('MPESA_PASSKEY');
    const shortcode = Netlify.env.get('MPESA_SHORTCODE');

    if (!url || !serviceKey || !consumerKey ||
        !consumerSecret || !passkey || !shortcode) {
      throw new Error('Server configuration incomplete.');
    }

    const supabase = createClient(url, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false }
    });

    const checkoutId = stk.CheckoutRequestID;

    const { data: deposit, error: lookupError } = await supabase
      .from('mpesa_deposits')
      .select('id, amount, phone, status, merchant_request_id')
      .eq('checkout_request_id', checkoutId)
      .maybeSingle();

    if (lookupError) throw lookupError;

    if (!deposit || deposit.status !== 'pending') {
      return Response.json({
        ResultCode: 0,
        ResultDesc: 'Callback acknowledged'
      });
    }

    if (
      deposit.merchant_request_id &&
      stk.MerchantRequestID !== deposit.merchant_request_id
    ) {
      throw new Error('Merchant request reference mismatch.');
    }

    // Authenticate with Safaricom.
    const credentials = Buffer.from(
      `${consumerKey}:${consumerSecret}`
    ).toString('base64');

    const tokenResponse = await fetch(
      'https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials',
      { headers: { Authorization: `Basic ${credentials}` } }
    );

    const tokenData = await tokenResponse.json();

    if (!tokenResponse.ok || !tokenData.access_token) {
      throw new Error('Safaricom authentication failed.');
    }

    // Independently query Safaricom for the transaction result.
    const timestamp = getTimestamp();
    const password = Buffer.from(
      `${shortcode}${passkey}${timestamp}`
    ).toString('base64');

    const queryResponse = await fetch(
      'https://sandbox.safaricom.co.ke/mpesa/stkpushquery/v1/query',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${tokenData.access_token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          BusinessShortCode: shortcode,
          Password: password,
          Timestamp: timestamp,
          CheckoutRequestID: checkoutId
        })
      }
    );

    const queryResult = await queryResponse.json();

    // Missing result or processing response: do not credit or fail.
    if (
      !queryResponse.ok ||
      queryResult.ResultCode === undefined ||
      String(queryResult.ResultCode) === '4999'
    ) {
      return Response.json({
        ResultCode: 0,
        ResultDesc: 'Callback acknowledged; payment still being checked.'
      });
    }

    // Safaricom has confirmed a final unsuccessful result.
    if (String(queryResult.ResultCode) !== '0') {
      const { error } = await supabase
        .from('mpesa_deposits')
        .update({
          status: 'failed',
          result_code: String(queryResult.ResultCode),
          callback_data: callback
        })
        .eq('id', deposit.id)
        .eq('status', 'pending');

      if (error) throw error;

      return Response.json({
        ResultCode: 0,
        ResultDesc: 'Callback acknowledged'
      });
    }

    // Only a successful callback plus successful Safaricom query
    // can proceed to wallet crediting.
    if (Number(stk.ResultCode) !== 0) {
      return Response.json({
        ResultCode: 0,
        ResultDesc: 'Callback acknowledged; results do not match.'
      });
    }

    const items = Object.fromEntries(
      (stk.CallbackMetadata?.Item || []).map(item => [
        item.Name,
        item.Value
      ])
    );

    const receipt = String(items.MpesaReceiptNumber || '');
    const paidAmount = Number(items.Amount);
    const paidPhone = String(items.PhoneNumber || '');

    if (
      !receipt ||
      paidAmount !== Number(deposit.amount) ||
      paidPhone !== deposit.phone
    ) {
      throw new Error('Payment details do not match the pending deposit.');
    }

    if (
      queryResult.CheckoutRequestID &&
      queryResult.CheckoutRequestID !== checkoutId
    ) {
      throw new Error('Safaricom checkout reference mismatch.');
    }

    if (
      queryResult.MerchantRequestID &&
      queryResult.MerchantRequestID !== deposit.merchant_request_id
    ) {
      throw new Error('Safaricom merchant reference mismatch.');
    }

    // Database function credits the wallet once, transactionally.
    const { data: completed, error: creditError } = await supabase.rpc(
      'complete_mpesa_deposit',
      {
        p_checkout_request_id: checkoutId,
        p_receipt_number: receipt,
        p_callback_data: callback
      }
    );

    if (creditError || completed !== true) {
      throw new Error('Wallet credit could not be confirmed.');
    }

    return Response.json({
      ResultCode: 0,
      ResultDesc: 'Payment verified and processed.'
    });

  } catch (error) {
    console.error('M-Pesa callback error:', error.message);

    return Response.json(
      { ResultCode: 1, ResultDesc: 'Callback processing failed.' },
      { status: 500 }
    );
  }
};

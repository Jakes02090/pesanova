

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

function normalizePhone(value) {
  let phone = String(value || '').replace(/\D/g, '');

  if (phone.startsWith('0')) phone = '254' + phone.slice(1);
  if (phone.length === 12 && phone.startsWith('254')) return phone;

  return phone;
}

export default async (req) => {
  if (req.method !== 'POST') {
    return Response.json({ error: 'Method not allowed' }, { status: 405 });
  }

  try {
    const url = Netlify.env.get('SUPABASE_URL');
    const serviceKey = Netlify.env.get('SUPABASE_SERVICE_ROLE_KEY');
    const consumerKey = Netlify.env.get('MPESA_CONSUMER_KEY');
    const consumerSecret = Netlify.env.get('MPESA_CONSUMER_SECRET');
    const passkey = Netlify.env.get('MPESA_PASSKEY');
    const shortcode = Netlify.env.get('MPESA_SHORTCODE');
    const environment = Netlify.env.get('MPESA_ENVIRONMENT');

    if (!url || !serviceKey || !consumerKey || !consumerSecret ||
        !passkey || !shortcode || environment !== 'sandbox') {
      return Response.json(
        { error: 'Server payment configuration is incomplete.' },
        { status: 500 }
      );
    }

    const authorization = req.headers.get('authorization') || '';
    const token = authorization.startsWith('Bearer ')
      ? authorization.slice(7)
      : '';

    if (!token) {
      return Response.json({ error: 'Please sign in first.' }, { status: 401 });
    }

    const supabase = createClient(url, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false }
    });

    const { data: authData, error: authError } =
      await supabase.auth.getUser(token);

    if (authError || !authData.user) {
      return Response.json({ error: 'Your session is invalid. Sign in again.' }, { status: 401 });
    }

    const body = await req.json();
    const amount = Number(body.amount);
    const phone = normalizePhone(body.phone);

    if (!Number.isInteger(amount) || amount < 1 || amount > 150000 ||
        !/^254[17]\d{8}$/.test(phone)) {
      return Response.json(
        { error: 'Enter a valid whole KES amount and Kenyan phone number.' },
        { status: 400 }
      );
    }

    const { data: deposit, error: insertError } = await supabase
      .from('mpesa_deposits')
      .insert({
        user_id: authData.user.id,
        phone,
        amount,
        status: 'pending'
      })
      .select('id')
      .single();

    if (insertError || !deposit) {
      throw new Error('Could not create pending deposit.');
    }

    const baseUrl = 'https://sandbox.safaricom.co.ke';
    const credentials = Buffer.from(
      `${consumerKey}:${consumerSecret}`
    ).toString('base64');

    const tokenResponse = await fetch(
      `${baseUrl}/oauth/v1/generate?grant_type=client_credentials`,
      { headers: { Authorization: `Basic ${credentials}` } }
    );

    const tokenData = await tokenResponse.json();

    if (!tokenResponse.ok || !tokenData.access_token) {
      throw new Error('Safaricom authentication failed.');
    }

    const timestamp = getTimestamp();
    const password = Buffer.from(
      `${shortcode}${passkey}${timestamp}`
    ).toString('base64');

    const pushResponse = await fetch(
      `${baseUrl}/mpesa/stkpush/v1/processrequest`,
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
          TransactionType: 'CustomerPayBillOnline',
          Amount: amount,
          PartyA: phone,
          PartyB: shortcode,
          PhoneNumber: phone,
          CallBackURL: 'https://pesanova.netlify.app/.netlify/functions/mpesa-callback',
          AccountReference: 'PesaNova',
          TransactionDesc: 'PesaNova Sandbox Deposit'
        })
      }
    );

    const result = await pushResponse.json();

    if (!pushResponse.ok || result.ResponseCode !== '0' ||
        !result.CheckoutRequestID) {
      await supabase.from('mpesa_deposits')
        .update({ status: 'failed' })
        .eq('id', deposit.id);

      return Response.json(
        { error: result.errorMessage || result.ResponseDescription || 'STK Push failed.' },
        { status: 400 }
      );
    }

    const { error: updateError } = await supabase
      .from('mpesa_deposits')
      .update({
        checkout_request_id: result.CheckoutRequestID,
        merchant_request_id: result.MerchantRequestID
      })
      .eq('id', deposit.id);

    if (updateError) {
      throw new Error('Could not save the payment reference.');
    }

    return Response.json({
      success: true,
      message: 'STK Push request accepted. Check your phone.',
      checkoutRequestId: result.CheckoutRequestID
    });

  } catch (error) {
    console.error('M-Pesa request error:', error.message);

    return Response.json(
      { error: 'Payment request could not be processed.' },
      { status: 500 }
    );
  }
};


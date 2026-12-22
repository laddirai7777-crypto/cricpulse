const crypto = require('crypto');

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json',
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers, body: '' };
  }

  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers, body: JSON.stringify({ error: 'Method Not Allowed' }) };
  }

  try {
    const body = JSON.parse(event.body || '{}');
    const name = String(body.name || 'Cricket Fan').trim().slice(0, 40) || 'Cricket Fan';
    const type = String(body.type || 'GAME').toUpperCase().slice(0, 12);
    const score = String(body.score || '0').trim().slice(0, 20);
    const month = new Date().toISOString().slice(0, 7);

    const secret = process.env.WINNER_SECRET || process.env.GEMINI_API_KEY || 'cricpulse-2026-verify-salt';
    const payload = `${name.toLowerCase()}|${type}|${score}|${month}`;
    const sig = crypto.createHmac('sha256', secret).update(payload).digest('hex').slice(0, 6).toUpperCase();
    const tag = type.slice(0, 2);
    const code = `CP-${tag}-${sig}`;

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ code, month, verified: true }),
    };
  } catch (err) {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({ error: 'Invalid request' }),
    };
  }
};

exports.handler = async function (event) {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'Method not allowed' }) };
  }
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'GEMINI_API_KEY is missing. Add it in Netlify > Project configuration > Environment variables.' })
    };
  }
  try {
    const { question } = JSON.parse(event.body || '{}');
    if (!question || !question.trim()) {
      return { statusCode: 400, body: JSON.stringify({ error: 'Please enter a question.' }) };
    }
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: `You are CricPulse AI, a helpful cricket and sports assistant. Answer concisely and clearly in the same language the user used (Punjabi, Hindi, or English). Question: ${question}`
          }]
        }]
      })
    });
    const data = await resp.json();
    const answer = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!answer) {
      return { statusCode: 500, body: JSON.stringify({ error: data?.error?.message || 'Could not get an answer from Gemini.' }) };
    }
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answer })
    };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: 'Server error calling Gemini API.' }) };
  }
};

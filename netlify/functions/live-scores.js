exports.handler = async function () {
  const apiKey = process.env.CRICAPI_KEY;
  if (!apiKey) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'CRICAPI_KEY is missing. Add it in Netlify > Project configuration > Environment variables.' })
    };
  }
  try {
    const url = `https://api.cricapi.com/v1/currentMatches?apikey=${apiKey}&offset=0`;
    const resp = await fetch(url);
    const data = await resp.json();
    if (data.status !== 'success') {
      return { statusCode: 500, body: JSON.stringify({ error: data.reason || 'Could not fetch live matches from CricAPI.' }) };
    }
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ matches: data.data || [] })
    };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: 'Server error fetching live scores.' }) };
  }
};

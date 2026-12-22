const FEEDS = {
  all: 'https://news.google.com/rss/search?q=cricket+OR+IPL+when:3d&hl=en-IN&gl=IN&ceid=IN:en',
  ipl: 'https://news.google.com/rss/search?q=IPL+cricket+OR+RCB+OR+CSK+OR+MI+when:7d&hl=en-IN&gl=IN&ceid=IN:en',
  viral: 'https://news.google.com/rss/search?q=cricket+viral+OR+%22Virat+Kohli%22+OR+%22Rohit+Sharma%22+OR+%22MS+Dhoni%22+when:3d&hl=en-IN&gl=IN&ceid=IN:en',
  intl: 'https://news.google.com/rss/search?q=ICC+cricket+OR+Test+OR+ODI+OR+T20+World+Cup+when:3d&hl=en-IN&gl=IN&ceid=IN:en',
};

function decodeXml(str) {
  return String(str || '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .trim();
}

function parseRss(xml) {
  const items = [];
  const itemRe = /<item>([\s\S]*?)<\/item>/gi;
  let m;
  while ((m = itemRe.exec(xml)) !== null && items.length < 15) {
    const block = m[1];
    const getTag = (tag) => {
      const r = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i').exec(block);
      return r ? decodeXml(r[1]) : '';
    };
    let title = getTag('title');
    const link = getTag('link');
    const pubDate = getTag('pubDate');
    let source = getTag('source');

    if (!source && title.includes(' - ')) {
      const idx = title.lastIndexOf(' - ');
      source = title.slice(idx + 3).trim();
      title = title.slice(0, idx).trim();
    } else if (source && title.endsWith(' - ' + source)) {
      title = title.slice(0, title.length - source.length - 3).trim();
    }

    if (title && link) {
      items.push({ title, link, pubDate, source: source || 'Cricket News' });
    }
  }
  return items;
}

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Content-Type': 'application/json',
    'Cache-Control': 'public, max-age=900',
  };

  try {
    const cat = (event.queryStringParameters && event.queryStringParameters.cat) || 'all';
    const feedUrl = FEEDS[cat] || FEEDS.all;
    const res = await fetch(feedUrl, {
      headers: { 'User-Agent': 'CricPulseBot/1.0 (+https://cricpuls.netlify.app)' },
    });
    if (!res.ok) {
      return { statusCode: 502, headers, body: JSON.stringify({ error: 'Unable to fetch news feed' }) };
    }
    const xml = await res.text();
    const articles = parseRss(xml);
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ cat, count: articles.length, articles }),
    };
  } catch (err) {
    return { statusCode: 500, headers, body: JSON.stringify({ error: err.message }) };
  }
};

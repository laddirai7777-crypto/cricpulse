exports.handler = async () => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Content-Type': 'application/json',
    'Cache-Control': 'public, max-age=1800',
  };

  const subs = [
    'https://www.reddit.com/r/CricketShitpost/hot.json?limit=15&raw_json=1',
    'https://www.reddit.com/r/CricketMemes/hot.json?limit=12&raw_json=1',
  ];

  const memes = [];
  for (const url of subs) {
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': 'web:cricpulse:v1.0 (cricket fan hub)' },
      });
      if (!res.ok) continue;
      const json = await res.json();
      const posts = (json && json.data && json.data.children) || [];
      for (const c of posts) {
        const p = c.data || {};
        if (p.over_18 || p.stickied) continue;
        const img = p.url_overridden_by_dest || '';
        const isImg = /\.(jpg|jpeg|png|webp)$/i.test(img);
        if (isImg && p.title) {
          memes.push({
            title: p.title,
            image: img,
            sub: p.subreddit_name_prefixed || 'r/CricketShitpost',
            ups: p.ups || 0,
            permalink: 'https://www.reddit.com' + (p.permalink || ''),
          });
        }
        if (memes.length >= 9) break;
      }
      if (memes.length >= 6) break;
    } catch (e) {}
  }

  return {
    statusCode: 200,
    headers,
    body: JSON.stringify({ count: memes.length, memes }),
  };
};

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const apiKey = process.env.CLAUDE_API_KEY;
  if (!apiKey) return res.status(500).json({ error: 'API key not set. Add CLAUDE_API_KEY in Vercel environment variables.' });

  const { summary } = req.body || {};
  if (!summary) return res.status(400).json({ error: 'Missing summary data' });

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 1000,
        messages: [{
          role: 'user',
          content: `You are a warm, friendly personal finance advisor for Indian users. Analyze this data and give exactly 5 specific, actionable insights. Use a bullet (•) for each. Each should be 2-3 sentences. Use one relevant emoji per point. Currency is Indian Rupees (₹). Data: ${JSON.stringify(summary)}`
        }]
      })
    });

    const data = await response.json();
    const insights = data?.content?.[0]?.text;
    if (!insights) throw new Error('Empty response from Claude');
    return res.status(200).json({ insights });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to get insights: ' + err.message });
  }
};

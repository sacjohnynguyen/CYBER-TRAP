const http = require('http');
const { spawn } = require('child_process');
const fs = require('fs');

function getNgrokUrl() {
    return new Promise((resolve) => {
        http.get('http://127.0.0.1:4040/api/tunnels', (res) => {
            let body = '';
            res.on('data', c => body += c);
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
    console.log("🔍 KIỂM TRA TRẠNG THÁI TỰ ĐỘNG NGROK INTERNET TUNNEL...\n");
    let url = await getNgrokUrl();

    if (!url) {
        console.log("🚀 Ngrok cũ bị ngắt, đang tự động khởi chạy ngrok http 3000...");
        const ngrokExe = 'C:\\Users\\Windows\\Downloads\\ngrok-v3-stable-windows-amd64\\ngrok.exe';
        const child = spawn(ngrokExe, ['http', '3000'], { detached: true, stdio: 'ignore' });
        child.unref();

        await new Promise(r => setTimeout(r, 3500));
        url = await getNgrokUrl();
    }

    if (url) {
        console.log("=======================================================");
        console.log("🎉 CỔNG NGROK INTERNET ĐANG ONLINE VÀ HOẠT ĐỘNG THẦN TỐC!");
        console.log("🌐 URL HTTPS HIỆN TẠI:", url);
        console.log("=======================================================");
        fs.writeFileSync('ngrok_active_url.txt', url, 'utf8');
    } else {
        console.log("❌ Lỗi: Không thể khởi chạy ngrok!");
    }
    process.exit(0);
}

main();

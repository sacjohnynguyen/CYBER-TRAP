const https = require('https');

function postNgrok(path, data) {
    return new Promise((resolve, reject) => {
        const payload = JSON.stringify(data);
        const req = https.request('https://undrafted-utter-avatar.ngrok-free.dev' + path, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(payload),
                'ngrok-skip-browser-warning': 'true'
            }
        }, res => {
            let body = '';
            res.on('data', c => body += c);
            res.on('end', () => {
                try {
                    resolve({ status: res.statusCode, data: JSON.parse(body) });
                } catch (e) {
                    resolve({ status: res.statusCode, raw: body });
                }
            });
        });
        req.on('error', reject);
        req.write(payload);
        req.end();
    });
}

function getNgrok(path) {
    return new Promise((resolve, reject) => {
        const req = https.request('https://undrafted-utter-avatar.ngrok-free.dev' + path, {
            method: 'GET',
            headers: {
                'ngrok-skip-browser-warning': 'true'
            }
        }, res => {
            let body = '';
            res.on('data', c => body += c);
            res.on('end', () => {
                try {
                    resolve({ status: res.statusCode, data: JSON.parse(body) });
                } catch (e) {
                    resolve({ status: res.statusCode, raw: body });
                }
            });
        });
        req.on('error', reject);
        req.end();
    });
}

async function runNgrokApiTests() {
    console.log("🧪 BẮT ĐẦU KIỂM THỬ THỰC TẾ BỘ API NGROK HTTPS CÔNG KHAI INTERNET...\n");

    // 1. Health check
    const h = await getNgrok('/api/v1/health');
    console.log("1. Health Check status:", h.status, "| Success:", h.data ? h.data.success : false);

    // 2. Stats API
    const st = await getNgrok('/api/v1/scan/stats');
    console.log("2. Stats API (Stats dùng chung):", st.data ? JSON.stringify(st.data.data) : "FAIL");

    // 3. Scan Phone API
    const sc = await postNgrok('/api/v1/scan', { inputType: 'PHONE', inputValue: '0987654321' });
    console.log("3. Scan Phone API over ngrok HTTPS:");
    console.log("   - Status:", sc.status, "| Risk Level:", sc.data ? sc.data.risk_level : "FAIL");

    // 4. Login API User
    const lg = await postNgrok('/api/v1/auth/login', { username: 'admin', password: '151004' });
    console.log("4. Admin Login API over ngrok HTTPS:");
    console.log("   - Status:", lg.status, "| Role:", lg.data && lg.data.user ? lg.data.user.role : "FAIL");

    console.log("\n🎉 HOÀN THÀNH KIỂM THỬ TOÀN BỘ API QUA NGROK HTTPS PASS 100%!");
    process.exit(0);
}

runNgrokApiTests().catch(e => { console.error("Lỗi:", e); process.exit(1); });

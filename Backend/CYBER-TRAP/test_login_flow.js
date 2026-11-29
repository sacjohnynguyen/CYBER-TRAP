const http = require('http');

function testLogin(username, password) {
    return new Promise((resolve) => {
        const payload = JSON.stringify({ username, password });
        const req = http.request('http://localhost:3000/api/v1/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(payload)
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
        req.on('error', e => resolve({ status: 500, error: e.message }));
        req.write(payload);
        req.end();
    });
}

async function runLoginTests() {
    console.log("🧪 THỬ NGHIỆM ĐĂNG NHẬP CÁC CẶP TÀI KHOẢN VÀ MẬT KHẨU CÓ SẴN TRONG CSDL:\n");

    const pairs = [
        { u: 'admin', p: '151004' },
        { u: 'sac', p: 'sac123' },
        { u: 'sac123', p: '123456' },
        { u: 'sac1', p: 'sac123' },
        { u: 'sac2', p: '123456' },
        // Lỗi thử sai:
        { u: 'sac', p: '123' },
        { u: 'sac', p: '123456' }
    ];

    for (const pair of pairs) {
        const res = await testLogin(pair.u, pair.p);
        console.log(`- Username: '${pair.u}' | Password: '${pair.p}'`);
        console.log(`  -> HTTP Status: ${res.status}`);
        console.log(`  -> Response Success: ${res.data ? res.data.success : false} | Message: ${res.data ? res.data.message : res.raw}\n`);
    }

    process.exit(0);
}

runLoginTests().catch(e => { console.error("Lỗi:", e); process.exit(1); });

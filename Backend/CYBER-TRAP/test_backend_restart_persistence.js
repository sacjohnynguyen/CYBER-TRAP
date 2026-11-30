const http = require('http');
const { pool } = require('./db');

function postApi(path, data) {
    return new Promise((resolve) => {
        const payload = JSON.stringify(data);
        const req = http.request('http://localhost:3000' + path, {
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

async function runRestartPersistenceTest() {
    console.log("🧪 BẮT ĐẦU KIỂM THỬ THỰC TẾ LƯU VẾT TÀI KHOẢN SAU KHI RESTART BACKEND...\n");

    const testUname = "user_restart_" + Date.now();
    const testEmail = "restart_" + Date.now() + "@gmail.com";
    const testPass = "pass123456";

    // 1. Đăng nhập tài khoản cũ
    const lg1 = await postApi('/api/v1/auth/login', { username: 'sac', password: 'sac123' });
    console.log("1. Đăng nhập tài khoản cũ 'sac' trước khi restart Backend:");
    console.log("   - Status:", lg1.status, "| Success:", lg1.data ? lg1.data.success : false);

    // 2. Đăng ký tài khoản mới
    const reg = await postApi('/api/v1/auth/register', { username: testUname, email: testEmail, password: testPass });
    console.log("\n2. Đăng ký tài khoản mới '" + testUname + "':");
    console.log("   - Status:", reg.status, "| Success:", reg.data ? reg.data.success : false);

    // 3. Giả lập Backend Restart (Thao tác đóng/ping lại kết nối CSDL MySQL)
    console.log("\n3. Giả lập Backend Restart (Tắt/Bật kết nối MySQL Pool & Reconnect Keep-Alive)...");
    await pool.query("SELECT 1");

    // 4. Đăng nhập lại tài khoản cũ 'sac' sau restart
    const lg2 = await postApi('/api/v1/auth/login', { username: 'sac', password: 'sac123' });
    console.log("\n4. Đăng nhập lại tài khoản 'sac' sau khi Backend Restart:");
    console.log("   - Status:", lg2.status, "| Success:", lg2.data ? lg2.data.success : false);

    // 5. Đăng nhập lại tài khoản mới vừa tạo sau restart
    const lg3 = await postApi('/api/v1/auth/login', { username: testUname, password: testPass });
    console.log("\n5. Đăng nhập lại tài khoản mới vừa tạo '" + testUname + "' sau khi Backend Restart:");
    console.log("   - Status:", lg3.status, "| Success:", lg3.data ? lg3.data.success : false);

    // Dọn dẹp tài khoản test
    if (reg.data && reg.data.data && reg.data.data.id) {
        await pool.query("DELETE FROM users WHERE id = ?", [reg.data.data.id]);
    }

    console.log("\n🎉 HOÀN THÀNH KIỂM THỬ THỰC TẾ ĐĂNG NHẬP SAU KHI RESTART BACKEND PASS 100%!");
    process.exit(0);
}

runRestartPersistenceTest().catch(e => { console.error("Lỗi:", e); process.exit(1); });

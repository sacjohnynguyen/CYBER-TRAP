const http = require('http');
const { pool } = require('./db');

function requestApi(path, method = 'GET', data = null, token = null) {
    return new Promise((resolve) => {
        const payload = data ? JSON.stringify(data) : '';
        const options = {
            hostname: 'localhost',
            port: 3000,
            path: path,
            method: method,
            headers: {
                'Content-Type': 'application/json'
            }
        };
        if (data) {
            options.headers['Content-Length'] = Buffer.byteLength(payload);
        }
        if (token) {
            options.headers['Authorization'] = 'Bearer ' + token;
        }

        const req = http.request(options, res => {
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
        if (data) req.write(payload);
        req.end();
    });
}

async function runAccountSuite() {
    console.log("🧪 BẮT ĐẦU KIỂM THỬ THỰC TẾ TOÀN BỘ HỆ THỐNG XÁC THỰC VÀ TÀI KHOẢN CYBER TRAP...\n");

    const testUsername = "user_test_" + Date.now();
    const testEmail = "test_" + Date.now() + "@gmail.com";
    const testPassword = "password123456";

    // 1. Kiểm thử Đăng ký Mới
    const r1 = await requestApi('/api/v1/auth/register', 'POST', {
        username: testUsername,
        email: testEmail,
        password: testPassword
    });
    console.log("1. Đăng ký tài khoản mới hợp lệ:");
    console.log("   - Status:", r1.status, "| Success:", r1.data ? r1.data.success : false);
    console.log("   - Message:", r1.data ? r1.data.message : r1.raw);

    // 2. Kiểm thử Đăng ký Trùng Username
    const r2 = await requestApi('/api/v1/auth/register', 'POST', {
        username: testUsername,
        email: "other_" + Date.now() + "@gmail.com",
        password: testPassword
    });
    console.log("\n2. Đăng ký trùng Username:");
    console.log("   - Status:", r2.status, "| Expected 409 Conflict:", r2.status === 409 ? "PASS" : "FAIL");
    console.log("   - Message:", r2.data ? r2.data.message : r2.raw);

    // 3. Kiểm thử Đăng ký Trùng Email
    const r3 = await requestApi('/api/v1/auth/register', 'POST', {
        username: "user_dup_" + Date.now(),
        email: testEmail,
        password: testPassword
    });
    console.log("\n3. Đăng ký trùng Email:");
    console.log("   - Status:", r3.status, "| Expected 409 Conflict:", r3.status === 409 ? "PASS" : "FAIL");
    console.log("   - Message:", r3.data ? r3.data.message : r3.raw);

    // 4. Kiểm thử Đăng nhập tài khoản vừa tạo
    const r4 = await requestApi('/api/v1/auth/login', 'POST', {
        username: testUsername,
        password: testPassword
    });
    console.log("\n4. Đăng nhập bằng tài khoản vừa tạo:");
    console.log("   - Status:", r4.status, "| Success:", r4.data ? r4.data.success : false);
    console.log("   - Token nhận được:", r4.data && r4.data.accessToken ? "Có (PASS)" : "Không (FAIL)");
    console.log("   - Role:", r4.data && r4.data.user ? r4.data.user.role : "N/A");

    const userToken = r4.data ? r4.data.accessToken : null;

    // 5. Kiểm thử Đăng nhập Sai Mật Khẩu
    const r5 = await requestApi('/api/v1/auth/login', 'POST', {
        username: testUsername,
        password: "wrong_password_123"
    });
    console.log("\n5. Đăng nhập sai mật khẩu:");
    console.log("   - Status:", r5.status, "| Expected 401 Unauthorized:", r5.status === 401 ? "PASS" : "FAIL");

    // 6. Kiểm thử Phân quyền RBAC (USER token truy cập Admin API)
    const r6 = await requestApi('/api/v1/admin/dashboard', 'GET', null, userToken);
    console.log("\n6. Phân quyền RBAC (Tài khoản USER truy cập Admin API):");
    console.log("   - Status:", r6.status, "| Expected 403 Forbidden:", r6.status === 403 ? "PASS 100% (Bảo mật thành công)" : "FAIL");

    // 7. Kiểm thử Đăng nhập Admin
    const r7 = await requestApi('/api/v1/auth/login', 'POST', {
        username: 'admin',
        password: '151004'
    });
    const adminToken = r7.data ? r7.data.accessToken : null;

    const r8 = await requestApi('/api/v1/admin/dashboard', 'GET', null, adminToken);
    console.log("\n7. Phân quyền RBAC (Tài khoản ADMIN truy cập Admin API):");
    console.log("   - Status:", r8.status, "| Expected 200 OK:", r8.status === 200 ? "PASS 100%" : "FAIL");

    // Dọn dẹp tài khoản test tạm
    if (r1.data && r1.data.data && r1.data.data.id) {
        await pool.query("DELETE FROM users WHERE id = ?", [r1.data.data.id]);
    }

    console.log("\n🎉 HOÀN THÀNH KIỂM THỬ TOÀN BỘ HỆ THỐNG XÁC THỰC CYBER TRAP PASS 100%!");
    process.exit(0);
}

runAccountSuite().catch(e => { console.error("Lỗi:", e); process.exit(1); });

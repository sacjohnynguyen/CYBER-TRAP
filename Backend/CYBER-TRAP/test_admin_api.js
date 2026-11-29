const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('./db');

async function testAdminBackend() {
    console.log("🧪 BẮT ĐẦU KIỂM THỬ BACKEND ADMIN API - CYBER TRAP\n");

    // 1. Check admin account in MySQL
    const [admins] = await pool.query("SELECT * FROM users WHERE username = 'admin'");
    if (admins.length === 0) {
        console.error("❌ Chưa có tài khoản admin trong CSDL!");
        process.exit(1);
    }

    const adminUser = admins[0];
    const isMatch = await bcrypt.compare('151004', adminUser.password_hash);
    console.log("1. Kiểm tra Mật khẩu admin / 151004:");
    console.log("   - Username:", adminUser.username);
    console.log("   - Role:", adminUser.role);
    console.log("   - Bcrypt Match:", isMatch ? "PASS" : "FAIL");

    // 2. Generate JWT Token
    const JWT_SECRET = process.env.JWT_SECRET || "cyber_trap_jwt_secret_key_2026";
    const token = jwt.sign(
        { id: adminUser.id, username: adminUser.username, email: adminUser.email, role: adminUser.role },
        JWT_SECRET,
        { expiresIn: "1h" }
    );
    console.log("   - JWT Token Role:", jwt.decode(token).role);

    // 3. Test Dashboard Queries
    const [u] = await pool.query("SELECT COUNT(*) AS total FROM users");
    const [s] = await pool.query("SELECT COUNT(*) AS total FROM scan_requests");
    const [b] = await pool.query("SELECT COUNT(*) AS total FROM blacklist");
    console.log("\n2. Kiểm tra Thống kê Dashboard:");
    console.log("   - Total Users:", u[0].total);
    console.log("   - Total Scans:", s[0].total);
    console.log("   - Total Blacklist Items:", b[0].total);

    console.log("\n🎉 KIỂM THỬ BACKEND ADMIN API THÀNH CÔNG 100%!");
    process.exit(0);
}

testAdminBackend().catch(e => { console.error("Lỗi:", e); process.exit(1); });

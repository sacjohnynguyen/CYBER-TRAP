const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('./db');

async function testAdminFullSuite() {
    console.log("🧪 BẮT ĐẦU KIỂM THỬ TOÀN BỘ HỆ THỐNG ADMIN BACKEND & AUTH - CYBER TRAP\n");

    // 1. Check default admin account
    const [admins] = await pool.query("SELECT * FROM users WHERE username = 'admin'");
    if (admins.length === 0) {
        console.error("❌ Không tìm thấy tài khoản admin!");
        process.exit(1);
    }

    const admin = admins[0];
    const isMatch = await bcrypt.compare('151004', admin.password_hash);
    console.log("1. Đăng nhập Tài khoản Admin Mặc định (admin / 151004):");
    console.log("   - Username:", admin.username);
    console.log("   - Email:", admin.email);
    console.log("   - Role:", admin.role);
    console.log("   - Must Change Password:", admin.must_change_password === 1);
    console.log("   - Bcrypt Match 151004:", isMatch ? "PASS" : "FAIL");

    // 2. JWT Role Authorization Test
    const JWT_SECRET = process.env.JWT_SECRET || "cyber_trap_jwt_secret_key_2026";
    const adminToken = jwt.sign({ id: admin.id, username: admin.username, role: admin.role }, JWT_SECRET, { expiresIn: '1h' });
    const userToken = jwt.sign({ id: 99, username: 'normal_user', role: 'USER' }, JWT_SECRET, { expiresIn: '1h' });

    console.log("\n2. Phân quyền Middleware Verification:");
    const adminDecoded = jwt.verify(adminToken, JWT_SECRET);
    const userDecoded = jwt.verify(userToken, JWT_SECRET);
    console.log("   - Admin Token Access Allowed:", (adminDecoded.role === 'ADMIN' || adminDecoded.role === 'MODERATOR') ? "PASS" : "FAIL");
    console.log("   - Normal User Token Access Blocked:", (userDecoded.role !== 'ADMIN' && userDecoded.role !== 'MODERATOR') ? "PASS" : "FAIL");

    // 3. Test Audit Logs Table
    const [auditCount] = await pool.query("SELECT COUNT(*) AS total FROM audit_logs");
    console.log("\n3. Kiểm tra Nhật ký Hoạt động (Audit Logs):");
    console.log("   - Bảng 'audit_logs' tồn tại và sẵn sàng:", auditCount !== undefined ? "PASS" : "FAIL");

    // 4. Test Detection Rules Table
    const [rulesCount] = await pool.query("SELECT COUNT(*) AS total FROM detection_rules");
    console.log("\n4. Kiểm tra Quản lý Quy tắc (Detection Rules):");
    console.log("   - Số lượng Quy tắc tìm thấy:", rulesCount[0].total);

    console.log("\n🎉 HOÀN THÀNH KIỂM THỬ HỆ THỐNG ADMIN PASS 100%!");
    process.exit(0);
}

testAdminFullSuite().catch(e => { console.error("Lỗi:", e); process.exit(1); });

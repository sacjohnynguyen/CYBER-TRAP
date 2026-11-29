const bcrypt = require('bcryptjs');
const { pool } = require('./db');

async function fixAdminPass() {
    try {
        const hash = await bcrypt.hash('151004', 10);
        await pool.query(
            `UPDATE users SET password_hash = ?, role = 'ADMIN', is_active = 1, must_change_password = 0 WHERE username = 'admin'`,
            [hash]
        );
        console.log("✅ Đã đồng bộ mật khẩu tài khoản admin thành '151004' (Bcrypt Hash chuẩn).");
        process.exit(0);
    } catch (e) {
        console.error("Lỗi:", e.message);
        process.exit(1);
    }
}

fixAdminPass();

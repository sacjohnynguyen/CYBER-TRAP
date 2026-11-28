const bcrypt = require('bcryptjs');
const { pool } = require('./db');

async function setupAdminDb() {
    try {
        console.log("🛠️ BẮT ĐẦU CẤU HÌNH CSDL CHO HỆ THỐNG ADMIN CYBER TRAP...\n");

        // 1. Thêm các cột role, is_active, must_change_password vào bảng users (nếu chưa có)
        try {
            await pool.query("ALTER TABLE users ADD COLUMN role ENUM('ADMIN', 'MODERATOR', 'USER') NOT NULL DEFAULT 'USER'");
            console.log("✅ Đã thêm cột 'role' vào bảng users.");
        } catch (e) {
            console.log("ℹ️ Cột 'role' đã tồn tại trong bảng users.");
        }

        try {
            await pool.query("ALTER TABLE users ADD COLUMN is_active TINYINT(1) NOT NULL DEFAULT 1");
            console.log("✅ Đã thêm cột 'is_active' vào bảng users.");
        } catch (e) {
            console.log("ℹ️ Cột 'is_active' đã tồn tại trong bảng users.");
        }

        try {
            await pool.query("ALTER TABLE users ADD COLUMN must_change_password TINYINT(1) NOT NULL DEFAULT 0");
            console.log("✅ Đã thêm cột 'must_change_password' vào bảng users.");
        } catch (e) {
            console.log("ℹ️ Cột 'must_change_password' đã tồn tại trong bảng users.");
        }

        // 2. Tạo bảng audit_logs ghi nhật ký hoạt động của Admin
        await pool.query(`
            CREATE TABLE IF NOT EXISTS audit_logs (
                id INT AUTO_INCREMENT PRIMARY KEY,
                admin_id INT NOT NULL,
                action VARCHAR(255) NOT NULL,
                details TEXT,
                ip_address VARCHAR(50),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
        `);
        console.log("✅ Bảng 'audit_logs' đã được khởi tạo.");

        // 3. Tạo tài khoản admin mặc định: admin / 151004
        const [existing] = await pool.query("SELECT * FROM users WHERE username = 'admin'");
        if (existing.length === 0) {
            const hash = await bcrypt.hash('151004', 10);
            await pool.query(
                `INSERT INTO users (username, email, password_hash, role, must_change_password, is_active)
                 VALUES ('admin', 'admin@cybertrap.vn', ?, 'ADMIN', 1, 1)`,
                [hash]
            );
            console.log("🎉 ĐÃ TẠO THÀNH CÔNG TÀI KHOẢN ADMIN MẶC ĐỊNH (admin / 151004) - MẬT KHẨU ĐÃ ĐƯỢC HASH BCRYPT!");
        } else {
            // Update role to ADMIN for username='admin'
            const hash = await bcrypt.hash('151004', 10);
            await pool.query(
                `UPDATE users SET password_hash = ?, role = 'ADMIN', must_change_password = 1, is_active = 1 WHERE username = 'admin'`,
                [hash]
            );
            console.log("🔄 Đã cập nhật lại tài khoản admin (admin / 151004 - Role ADMIN).");
        }

        process.exit(0);
    } catch (err) {
        console.error("❌ Lỗi cấu hình CSDL Admin:", err.message);
        process.exit(1);
    }
}

setupAdminDb();

const bcrypt = require('bcryptjs');
const { pool } = require('./db');

async function auditRestartIssue() {
    console.log("🔍 ĐIỀU TRA HIỆN TƯỢNG ĐĂNG NHẬP SAU KHI RESTART BACKEND...\n");

    const [dbInfo] = await pool.query("SELECT DATABASE() AS dbName, @@hostname AS hostName, @@port AS portNum");
    console.log("1. CSDL MySQL đang kết nối:");
    console.log("   - Database Name:", dbInfo[0].dbName);
    console.log("   - Host Name:", dbInfo[0].hostName);
    console.log("   - Port Number:", dbInfo[0].portNum);

    console.log("\n2. Danh sách tất cả tài khoản trong CSDL:");
    const [users] = await pool.query("SELECT id, username, email, role, is_active, created_at FROM users");
    users.forEach(u => {
        console.log(`   • ID #${u.id} | Username: '${u.username}' | Email: '${u.email}' | Role: ${u.role} | Active: ${u.is_active}`);
    });

    console.log("\n3. Thử nghiệm bcrypt.compare ngầm cho tài khoản 'sac' và 'admin':");
    const [sacUser] = await pool.query("SELECT password_hash FROM users WHERE username = 'sac'");
    const [adminUser] = await pool.query("SELECT password_hash FROM users WHERE username = 'admin'");

    if (sacUser.length > 0) {
        const sacMatch = await bcrypt.compare('sac123', sacUser[0].password_hash);
        console.log("   - So khớp mật khẩu 'sac' + 'sac123':", sacMatch ? "PASS 100%" : "FAIL");
    }

    if (adminUser.length > 0) {
        const adminMatch = await bcrypt.compare('151004', adminUser[0].password_hash);
        console.log("   - So khớp mật khẩu 'admin' + '151004':", adminMatch ? "PASS 100%" : "FAIL");
    }

    process.exit(0);
}

auditRestartIssue().catch(e => { console.error("Lỗi:", e); process.exit(1); });

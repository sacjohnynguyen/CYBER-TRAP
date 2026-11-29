const bcrypt = require('bcryptjs');
const { pool } = require('./db');

async function checkUsers() {
    try {
        console.log("🔍 INSPECTING ALL USERS IN MYSQL DATABASE 'users' TABLE...\n");

        const [users] = await pool.query("SELECT id, username, email, password_hash, role, is_active FROM users");
        console.log(`Tong so tai khoan trong CSDL: ${users.length} user(s):\n`);

        for (const u of users) {
            console.log(`• ID #${u.id} | Username: '${u.username}' | Email: '${u.email}' | Role: ${u.role} | Active: ${u.is_active}`);
        }

        console.log("\n🔑 THỬ NGHIỆM SO KHỚP MẬT KHẨU PHỔ BIẾN:");
        const testPasswords = ["123", "123456", "151004", "admin", "password", "sac123", "sac"];

        for (const u of users) {
            for (const pass of testPasswords) {
                const match = await bcrypt.compare(pass, u.password_hash);
                if (match) {
                    console.log(`   ✅ BINGO! Tài khoản '${u.username}' (Email: '${u.email}') có mật khẩu đúng là: '${pass}'`);
                }
            }
        }

        process.exit(0);
    } catch (e) {
        console.error("Lỗi:", e.message);
        process.exit(1);
    }
}

checkUsers();

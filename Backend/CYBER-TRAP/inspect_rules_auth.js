const { pool } = require('./db');

async function inspectMore() {
    try {
        console.log("📌 Bảng 'detection_rules' Structure:");
        const [drCols] = await pool.query("DESCRIBE detection_rules");
        drCols.forEach(c => console.log(`   • ${c.Field} (${c.Type}) - Default: ${c.Default}`));

        console.log("\n🔑 Kiểm tra tài khoản 'admin' trong bảng users:");
        const [admins] = await pool.query("SELECT id, username, email FROM users WHERE username = 'admin'");
        console.log("   Admins found:", admins.length);

        process.exit(0);
    } catch (e) {
        console.error("Lỗi:", e.message);
        process.exit(1);
    }
}

inspectMore();

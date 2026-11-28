const { pool } = require('./db');

async function inspectSchema() {
    try {
        console.log("🔍 INSPECTING MYSQL DATABASE SCHEMA FOR CYBER TRAP...\n");

        const [tables] = await pool.query("SHOW TABLES");
        console.log("📋 Danh sách các bảng hiện có:");
        tables.forEach(t => console.log(" - " + Object.values(t)[0]));

        console.log("\n👤 Bảng 'users' Structure:");
        const [userCols] = await pool.query("DESCRIBE users");
        userCols.forEach(c => console.log(`   • ${c.Field} (${c.Type}) - Default: ${c.Default}`));

        console.log("\n🚩 Bảng 'blacklist' Structure:");
        const [blCols] = await pool.query("DESCRIBE blacklist");
        blCols.forEach(c => console.log(`   • ${c.Field} (${c.Type}) - Default: ${c.Default}`));

        console.log("\n📄 Bảng 'scam_reports' Structure:");
        const [srCols] = await pool.query("DESCRIBE scam_reports");
        srCols.forEach(c => console.log(`   • ${c.Field} (${c.Type}) - Default: ${c.Default}`));

        process.exit(0);
    } catch (e) {
        console.error("Lỗi:", e.message);
        process.exit(1);
    }
}

inspectSchema();

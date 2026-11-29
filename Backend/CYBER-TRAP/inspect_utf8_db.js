const { pool } = require('./db');

async function inspectUtf8() {
    try {
        console.log("🔍 KIỂM TRA CHARSET VÀ COLLATION MYSQL DATABASE...\n");

        const [dbCharset] = await pool.query("SELECT @@character_set_database, @@collation_database");
        console.log("1. Database Charset & Collation:");
        console.log(dbCharset[0]);

        console.log("\n2. Kiểm tra Collation các bảng chứa nội dung tiếng Việt:");
        const [tables] = await pool.query("SHOW TABLE STATUS");
        tables.forEach(t => {
            if (['scam_reports', 'forumposts', 'users', 'blacklist', 'scan_requests'].includes(t.Name)) {
                console.log(`   • Table '${t.Name}' -> Collation: ${t.Collation}`);
            }
        });

        console.log("\n3. Thử nghiệm Insert & Query tiếng Việt có dấu:");
        const testText = "Tài khoản của bạn đã bị khóa. Vui lòng nạp tiền để nhận thưởng.";
        const [insertRes] = await pool.execute(
            `INSERT INTO scan_requests (input_type, input_value, status) VALUES ('TEXT', ?, 'TEST_UTF8')`,
            [testText]
        );
        const testId = insertRes.insertId;

        const [rows] = await pool.execute(`SELECT input_value FROM scan_requests WHERE id = ?`, [testId]);
        const fetchedText = rows[0].input_value;

        console.log("   - Văn bản gốc gửi vào:", testText);
        console.log("   - Văn bản lấy ra từ CSDL:", fetchedText);
        console.log("   - Khớp 100% tiếng Việt có dấu?:", testText === fetchedText ? "PASS" : "FAIL");

        // Clean up test row
        await pool.execute(`DELETE FROM scan_requests WHERE id = ?`, [testId]);

        process.exit(0);
    } catch (e) {
        console.error("Lỗi:", e.message);
        process.exit(1);
    }
}

inspectUtf8();

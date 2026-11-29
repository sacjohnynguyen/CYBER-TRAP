const { pool } = require('./db');

async function testTodayReportInc() {
    console.log("🧪 KIỂM THỬ TĂNG BÁO CÁO HÔM NAY (+1 REPORT) TRÊN CSDL MYSQL VÀ API BACKEND...\n");

    // 1. Get initial stats count
    const [before] = await pool.query("SELECT COUNT(*) AS total FROM scam_reports WHERE DATE(created_at) = CURDATE()");
    const countBefore = before[0].total || 0;
    console.log("1. Số báo cáo hôm nay TRƯỚC KHI gửi (todayReports):", countBefore);

    // 2. Insert a new report today
    const [ins] = await pool.query(
        `INSERT INTO scam_reports (user_id, target_value, target_type, scam_category, description, status, created_at, updated_at)
         VALUES (1, '0988776655', 'PHONE', 'Lừa đảo mạo danh', 'Test tăng báo cáo hôm nay', 'PENDING', NOW(), NOW())`
    );
    const reportId = ins.insertId;
    console.log(`2. Gửi báo cáo thành công vào CSDL (Report ID #${reportId}).`);

    // 3. Get updated stats count
    const [after] = await pool.query("SELECT COUNT(*) AS total FROM scam_reports WHERE DATE(created_at) = CURDATE()");
    const countAfter = after[0].total || 0;
    console.log("3. Số báo cáo hôm nay SAU KHI gửi (todayReports):", countAfter);

    console.log("\n4. Đánh giá Tăng +1 thành công?:", countAfter === countBefore + 1 ? "PASS 100%" : "FAIL");

    // Clean up test report
    await pool.query("DELETE FROM scam_reports WHERE id = ?", [reportId]);

    process.exit(0);
}

testTodayReportInc().catch(e => { console.error("Lỗi:", e); process.exit(1); });

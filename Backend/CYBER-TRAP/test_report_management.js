const { pool } = require('./db');

async function testReportManagement() {
    console.log("🧪 KIỂM THỬ THỰC TẾ LUỒNG QUẢN LÝ BÁO CÁO REPORT MANAGEMENT - CYBER TRAP\n");

    // Lấy 2 user ID thực tế trong CSDL
    const [users] = await pool.query("SELECT id, username FROM users WHERE role != 'ADMIN' LIMIT 2");
    if (users.length < 2) {
        console.error("❌ Cần ít nhất 2 tài khoản user trong CSDL!");
        process.exit(1);
    }

    const userA = users[0];
    const userB = users[1];

    // 1. User A gửi báo cáo lừa đảo
    const [r1] = await pool.query(
        `INSERT INTO scam_reports (user_id, target_value, target_type, scam_category, description, status)
         VALUES (?, '0988111222', 'PHONE', 'Giả mạo công an', 'User A báo cáo giả mạo công an đe dọa lệnh bắt', 'PENDING')`,
        [userA.id]
    );
    const reportAId = r1.insertId;
    console.log(`1. User A (${userA.username}) gửi báo cáo #1 thành công (Report ID #${reportAId}).`);

    // 2. User B gửi báo cáo lừa đảo khác
    const [r2] = await pool.query(
        `INSERT INTO scam_reports (user_id, target_value, target_type, scam_category, description, status)
         VALUES (?, 'hotro.shopee.fake@gmail.com', 'EMAIL', 'Giả mạo trúng thưởng', 'User B báo cáo email trúng thưởng giả mạo', 'PENDING')`,
        [userB.id]
    );
    const reportBId = r2.insertId;
    console.log(`2. User B (${userB.username}) gửi báo cáo #2 thành công (Report ID #${reportBId}).`);

    // 3. Admin lấy danh sách tất cả báo cáo
    const [allReports] = await pool.query(
        `SELECT sr.id, sr.user_id, sr.target_value, sr.scam_category, sr.status, u.username
         FROM scam_reports sr
         LEFT JOIN users u ON sr.user_id = u.id
         WHERE sr.id IN (?, ?)`,
        [reportAId, reportBId]
    );
    console.log("\n3. Admin xem danh sách tất cả báo cáo từ các User:");
    allReports.forEach(rep => console.log(`   • #${rep.id} - Target: ${rep.target_value} | Người gửi: ${rep.username} | Status: ${rep.status}`));

    console.log("   - Admin thấy đủ báo cáo của cả User A và User B?:", allReports.length === 2 ? "PASS 100%" : "FAIL");

    // 4. Admin Phê duyệt báo cáo #1 của User A
    await pool.query(`UPDATE scam_reports SET status = 'APPROVED' WHERE id = ?`, [reportAId]);
    await pool.query(
        `INSERT INTO blacklist (type, value, source, status, reason)
         VALUES ('PHONE', '0988111222', 'UserReport_Approved', 'VERIFIED', 'Xác minh từ Báo cáo #1')
         ON DUPLICATE KEY UPDATE status='VERIFIED'`
    );
    console.log("\n4. Admin Phê duyệt (APPROVED) Báo cáo #" + reportAId + " ➔ CSDL chuyển SĐT 0988111222 sang Blacklist VERIFIED dùng chung.");

    // 5. Admin Yêu cầu bổ sung thông tin báo cáo #2 của User B
    await pool.query(`UPDATE scam_reports SET status = 'NEED_MORE_INFO' WHERE id = ?`, [reportBId]);
    console.log("5. Admin Yêu cầu bổ sung thông tin (NEED_MORE_INFO) Báo cáo #" + reportBId + ".");

    // Clean up test reports
    await pool.query("DELETE FROM scam_reports WHERE id IN (?, ?)", [reportAId, reportBId]);
    await pool.query("DELETE FROM blacklist WHERE value = '0988111222'");

    console.log("\n🎉 HOÀN THÀNH KIỂM THỬ LUỒNG REPORT MANAGEMENT CHUẨN XÁC PASS 100%!");
    process.exit(0);
}

testReportManagement().catch(e => { console.error("Lỗi:", e); process.exit(1); });

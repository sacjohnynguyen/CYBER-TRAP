const { pool } = require('./db');

async function purgeNonDomains() {
    try {
        console.log("🧹 Xóa các tên miền rác/không thuộc danh sách cờ bạc...");
        await pool.query(`
            DELETE FROM blacklist
            WHERE type='URL'
            AND (value LIKE '%head.app%' OR value LIKE '%body.com%' OR value LIKE '%vcsortable%' OR value LIKE '%div.info%' OR value LIKE '%crm.biz%' OR value LIKE '%pagesettings%' OR value LIKE '%navigator.us%')
        `);
        await pool.query(`
            DELETE FROM scam_reports_centralized
            WHERE type='URL'
            AND (value LIKE '%head.app%' OR value LIKE '%body.com%' OR value LIKE '%vcsortable%' OR value LIKE '%div.info%' OR value LIKE '%crm.biz%' OR value LIKE '%pagesettings%' OR value LIKE '%navigator.us%')
        `);

        const [rows] = await pool.query("SELECT COUNT(*) AS total FROM blacklist WHERE type='URL' AND source='ChinhPhu.vn / BTTTT'");
        console.log(`✅ DANH SÁCH BẢNG BLACKLIST ĐÃ ĐƯỢC CHUẨN HOÁ CHÍNH XÁC NGUYÊN VẸN ${rows[0].total} WEBSITE CỜ BẠC / VI PHẠM PHÁP LUẬT!`);
        process.exit(0);
    } catch (e) {
        console.error("Lỗi:", e.message);
        process.exit(1);
    }
}

purgeNonDomains();

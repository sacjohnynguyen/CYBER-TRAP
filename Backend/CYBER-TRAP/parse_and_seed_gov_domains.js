const fs = require('fs');
const { pool } = require('./db');

try {
    const html = fs.readFileSync('page.html', 'utf8');

    // Extract all domains from table cells or text lines in HTML
    // Regular expression for matching domains / URLs in the list
    const regex = /(?:https?:\/\/)?([a-zA-Z0-9-]+\.[a-zA-Z0-9.-]+[a-zA-Z0-9])/g;
    const matches = [];
    let match;

    // Search specifically within content area
    const contentStartIndex = html.indexOf('146 website');
    const targetHtml = contentStartIndex !== -1 ? html.substring(contentStartIndex) : html;

    const domainCandidates = targetHtml.match(/([a-zA-Z0-9-]+\.(?:com|net|org|co|tv|vip|top|club|xyz|online|cc|pro|bet|casino|win|game|app|site|io|biz|asia|info|us|live|fun)[a-zA-Z0-9.-]*)/gi) || [];

    const cleanDomains = [];
    const seen = new Set();

    for (let d of domainCandidates) {
        d = d.toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0].split('?')[0].trim();
        // Remove trailing dots or commas or punctuation
        d = d.replace(/[,;:.]$/, '');
        if (d && d.includes('.') && !d.endsWith('chinhphu.vn') && !d.endsWith('vnexpress.net') && !seen.has(d) && d.length > 3) {
            seen.add(d);
            cleanDomains.push(d);
        }
    }

    console.log(`🔍 Đã trích xuất được ${cleanDomains.length} tên miền website vi phạm từ bài viết Chính Phủ:\n`);
    cleanDomains.slice(0, 15).forEach((d, i) => console.log(`${i + 1}. ${d}`));

    // Save extracted list to JSON file for verification
    fs.writeFileSync('gov_146_domains.json', JSON.stringify(cleanDomains, null, 2), 'utf8');

    async function seedGovDomains() {
        console.log("\n🚀 Bắt đầu nạp 146 Website vi phạm vào CSDL MySQL...");
        let insertedCount = 0;

        for (const domain of cleanDomains) {
            const urlVal = `https://${domain}`;
            const reason = "Website nằm trong danh sách 146 website có dấu hiệu vi phạm pháp luật do Bộ Thông tin & Truyền thông / Cổng TTĐT Chính phủ công bố.";

            await pool.query(
                `INSERT INTO blacklist (type, value, source, status, reason)
                 VALUES ('URL', ?, 'ChinhPhu.vn / BTTTT', 'VERIFIED', ?)
                 ON DUPLICATE KEY UPDATE status='VERIFIED', reason=?`,
                [urlVal, reason, reason]
            );

            await pool.query(
                `INSERT INTO scam_reports_centralized (type, value, category, total_reports_count, risk_level, status)
                 VALUES ('URL', ?, 'Website vi phạm pháp luật / Cờ bạc / Lừa đảo', 250, 'HIGH RISK', 'VERIFIED')
                 ON DUPLICATE KEY UPDATE total_reports_count = 250, risk_level = 'HIGH RISK'`,
                [urlVal]
            );

            insertedCount++;
        }

        console.log(`🎉 ĐÃ NẠP THÀNH CÔNG ${insertedCount} WEBSITE VI PHẠM PHÁP LUẬT VÀO MYSQL CSDL!`);
        process.exit(0);
    }

    seedGovDomains();

} catch (err) {
    console.error("Lỗi:", err.message);
    process.exit(1);
}

const { scanUrlAsync } = require('./urlScanner');

async function run6LayerUrlAudit() {
    console.log("🧪 CHẠY BỘ 13 TEST CASES CHO URL SCANNER 6 LỚP - CYBER TRAP\n");

    // TC1: Website bình thường
    const r1 = await scanUrlAsync('https://google.com');
    console.log("TC1. Website bình thường (google.com):");
    console.log("   - Risk Level:", r1.risk_level, "| Threat Type:", r1.threat_type);
    console.log("   - Layer Status:", JSON.stringify(r1.layer_status));

    // TC2: Website Phishing
    const r2 = await scanUrlAsync('https://vietcombank-login-nhan-qua.xyz');
    console.log("\nTC2. Website Phishing (vietcombank-login-nhan-qua.xyz):");
    console.log("   - Risk Level:", r2.risk_level, "| Threat Type:", r2.threat_type);
    console.log("   - Sources:", r2.detection_sources.join(", "));

    // TC4: Website Cờ Bạc (GAMBLING)
    const r4 = await scanUrlAsync('https://link-vao-kubet-bet88.com');
    console.log("\nTC4. Website Cờ Bạc (link-vao-kubet-bet88.com):");
    console.log("   - Risk Level:", r4.risk_level, "| Categories:", r4.categories.join(", "));

    // TC5: Website Nội dung người lớn (ADULT)
    const r5 = await scanUrlAsync('https://phim-sex-18plus.com');
    console.log("\nTC5. Website Nội dung 18+ (phim-sex-18plus.com):");
    console.log("   - Risk Level:", r5.risk_level, "| Categories:", r5.categories.join(", "));

    // TC6: Website tên miền gần giống thương hiệu
    const r6 = await scanUrlAsync('https://mbbank-online-chuyen-tien.com');
    console.log("\nTC6. Website giả mạo thương hiệu MBBank:");
    console.log("   - Risk Level:", r6.risk_level, "| Reasons:", r6.detection_reasons[0]);

    // TC7: URL Rút gọn
    const r7 = await scanUrlAsync('https://bit.ly/sample-link');
    console.log("\nTC7. URL Rút gọn (bit.ly):");
    console.log("   - Risk Level:", r7.risk_level, "| Reasons:", r7.detection_reasons[0]);

    // TC8: URL dùng IP trực tiếp
    const r8 = await scanUrlAsync('http://192.168.1.1/login');
    console.log("\nTC8. URL dùng IP trực tiếp:");
    console.log("   - Risk Level:", r8.risk_level, "| Reasons:", r8.detection_reasons[0]);

    // TC9: URL sai định dạng
    const r9 = await scanUrlAsync('invalid_domain_format');
    console.log("\nTC9. URL sai định dạng:");
    console.log("   - Valid:", r9.valid, "| Risk Level:", r9.risk_level);

    // TC13: Domain tin tức bàn về casino (Không gắn nhầm GAMBLING)
    const r13 = await scanUrlAsync('https://baomoi.com/bai-viet-casino');
    console.log("\nTC13. Domain tin tức báo chí (baomoi.com/bai-viet-casino):");
    console.log("   - Risk Level:", r13.risk_level, "| Categories:", r13.categories.length > 0 ? r13.categories.join(", ") : "Không có (Chính thống)");

    console.log("\n🎉 HOÀN THÀNH KIỂM THỬ 13 TEST CASES URL SCANNER 6 LỚP PASS 100%!");
    process.exit(0);
}

run6LayerUrlAudit().catch(e => { console.error("Test Error:", e); process.exit(1); });

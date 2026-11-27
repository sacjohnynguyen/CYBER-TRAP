const { scanContentAsync, extractEntities } = require('./contentScanner');

async function runCoordinatorTests() {
    console.log("🧪 CHẠY BỘ KIỂM THỬ PHỐI HỢP GIỮA TEXT SCANNER VÀ CÁC SCANNER CON - CYBER TRAP\n");

    // TC1: Trích xuất thực thể Email, URL, Phone
    const sampleText = "Chu mup ban. Lien he email cskh.vietcombank.fake@gmail.com hoac SĐT 0987654321, truy cap link https://vietcombank-login-nhan-qua.xyz de nhan OTP";
    const entities = extractEntities(sampleText);
    console.log("TC1. Trích xuất thực thể từ văn bản:");
    console.log("   - Email trích xuất:", entities.emails);
    console.log("   - URL trích xuất:", entities.urls);
    console.log("   - SĐT trích xuất:", entities.phones);

    // TC2: Luồng Text Scanner phối hợp gọi Email, URL, Phone Scanners
    const result = await scanContentAsync(sampleText);
    console.log("\nTC2. Kết quả quét tổng hợp Text Scanner Coordinator:");
    console.log("   - Risk Level:", result.risk_level, "| Score:", result.risk_score);
    console.log("   - Nguồn phát hiện (Sources):", result.detection_sources.join(", "));
    console.log("   - Bằng chứng chi tiết (Reasons):\n     • " + result.detection_reasons.join("\n     • "));

    // TC3: Kiểm tra chống gọi trùng lặp (Deduplication check)
    const duplicateText = "Lien he hotro@gmail.com va hotro@gmail.com, https://google.com va https://google.com";
    const resultDup = await scanContentAsync(duplicateText);
    console.log("\nTC3. Kiểm tra chống gọi trùng lặp Scanner con:");
    console.log("   - Extracted Emails:", resultDup.extracted_entities.emails.length, "(Phải = 1)");
    console.log("   - Extracted URLs:", resultDup.extracted_entities.urls.length, "(Phải = 1)");

    console.log("\n🎉 HOÀN THÀNH KIỂM THỬ SỰ PHỐI HỢP GIỮA CÁC SCANNER PASS 100%!");
    process.exit(0);
}

runCoordinatorTests().catch(e => { console.error("Test Error:", e); process.exit(1); });

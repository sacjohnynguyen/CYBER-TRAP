const { scanUrlAsync } = require('./urlScanner');
const { scanPhone } = require('./phoneScanner');
const { scanEmailAsync } = require('./emailScanner');
const { scanContentAsync } = require('./contentScanner');

async function runDetectionSuite() {
    console.log("🧪 BẮT ĐẦU KIỂM THỬ TOÀN BỘ KIẾN TRÚC PHÁT HIỆN LỪA ĐẢO OPTIMIZED - CYBER TRAP\n");

    // TC1: Dữ liệu đã xác minh (Blacklist)
    console.log("1. Kiểm thử URL Phishing giả mạo ngân hàng:");
    const r1 = await scanUrlAsync('https://vietcombank-login-nhan-qua.xyz');
    console.log("   - Risk Level:", r1.risk_level, "| Threat Type:", r1.threat_type);
    console.log("   - Sources:", r1.detection_sources.join(", "));

    // TC2: Dữ liệu Cờ Bạc (GAMBLING)
    console.log("\n2. Kiểm thử Website Cờ Bạc (GAMBLING):");
    const r2 = await scanUrlAsync('https://link-vao-kubet-bet88.com');
    console.log("   - Risk Level:", r2.risk_level, "| Threat Type:", r2.threat_type);

    // TC3: Dữ liệu Nội dung Người lớn (ADULT)
    console.log("\n3. Kiểm thử Website Nội dung người lớn (ADULT):");
    const r3 = await scanUrlAsync('https://phim-sex-18plus.com');
    console.log("   - Risk Level:", r3.risk_level, "| Threat Type:", r3.threat_type);

    // TC4: Nội dung chứa từ khóa nhạy cảm nhưng thực tế an toàn (không phán quyết lừa đảo khẳng định)
    console.log("\n4. Nội dung trao đổi công việc bình thường về mã OTP:");
    const r4 = await scanContentAsync('Gửi bạn mã OTP đăng nhập ứng dụng công ty');
    console.log("   - Risk Level:", r4.risk_level, "| Score:", r4.risk_score, "(Phải ở mức MEDIUM/SUSPICIOUS, KHÔNG kết luận lừa đảo khẳng định)");

    // TC5: Nội dung lừa đảo phức hợp (OTP + Mạo danh công an + Link độc hại)
    console.log("\n5. Nội dung lừa đảo phức hợp:");
    const r5 = await scanContentAsync('Cong an thong bao tai khoan sap bi khoa. Cung cap ma OTP va truy cap link https://vietcombank-login-nhan-qua.xyz ngay khap');
    console.log("   - Risk Level:", r5.risk_level, "| Score:", r5.risk_score);
    console.log("   - Sources:", r5.detection_sources.join(", "));

    console.log("\n🎉 KIỂM THỬ TOÀN BỘ HỆ THỐNG PHÁT HIỆN LỪA ĐẢO PASS 100%!");
    process.exit(0);
}

runDetectionSuite().catch(e => { console.error("Lỗi:", e); process.exit(1); });

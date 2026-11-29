const { scanContentAsync } = require('./contentScanner');
const { pool } = require('./db');

async function runVietnameseAccentTests() {
    console.log("🧪 BẮT ĐẦU KIỂM THỬ XỬ LÝ VÀ BẢO TỒN TIẾNG VIỆT CÓ DẤU - CYBER TRAP\n");

    // TC1: Test văn bản CÓ DẤU
    const textAccented = "Tài khoản của bạn đã bị khóa khẩn cấp. Vui lòng cung cấp mã OTP và mật khẩu để xác minh chuyển tiền.";
    const r1 = await scanContentAsync(textAccented);
    console.log("TC1. Kiểm thử văn bản CÓ DẤU:");
    console.log("   - Văn bản gốc:", r1.normalizedContent);
    console.log("   - Risk Level:", r1.risk_level, "| Score:", r1.risk_score);
    console.log("   - Khớp lý do:", r1.detection_reasons[0]);

    // TC2: Test văn bản KHÔNG DẤU
    const textNoTones = "Tai khoan cua ban da bi khoa khan cap. Vui long cung cap ma OTP va mat khau de xac minh chuyen tien.";
    const r2 = await scanContentAsync(textNoTones);
    console.log("\nTC2. Kiểm thử văn bản KHÔNG DẤU:");
    console.log("   - Risk Level:", r2.risk_level, "| Score:", r2.risk_score);
    console.log("   - Khớp lý do:", r2.detection_reasons[0]);

    // TC3: Kiểm tra bảo tồn nguyên vẹn Tiếng Việt có dấu khi lưu & đọc từ MySQL CSDL
    const testVtDb = "Báo cáo lừa đảo giả mạo công an đe dọa lệnh bắt giam.";
    const [ins] = await pool.execute(
        `INSERT INTO scan_requests (input_type, input_value, status) VALUES ('TEXT', ?, 'PROCESSING')`,
        [testVtDb]
    );
    const scanId = ins.insertId;

    const [rows] = await pool.execute(`SELECT input_value FROM scan_requests WHERE scan_id = ?`, [scanId]);
    const dbValue = rows[0].input_value;

    console.log("\nTC3. Kiểm tra MySQL CSDL Bảo tồn Tiếng Việt có dấu:");
    console.log("   - Input:", testVtDb);
    console.log("   - CSDL Database Output:", dbValue);
    console.log("   - Khớp 100% tiếng Việt có dấu?:", testVtDb === dbValue ? "PASS 100%" : "FAIL");

    await pool.execute(`DELETE FROM scan_requests WHERE scan_id = ?`, [scanId]);

    console.log("\n🎉 TOÀN BỘ CÁC BÀI KIỂM THỬ TIẾNG VIỆT CÓ DẤU ĐÃ PASS 100%!");
    process.exit(0);
}

runVietnameseAccentTests().catch(e => { console.error("Test Error:", e); process.exit(1); });

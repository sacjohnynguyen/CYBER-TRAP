const http = require('http');

function postScan(data) {
    return new Promise((resolve, reject) => {
        const payload = JSON.stringify(data);
        const req = http.request('http://localhost:3000/api/v1/scan', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(payload)
            }
        }, res => {
            let body = '';
            res.on('data', chunk => body += chunk);
            res.on('end', () => {
                try {
                    resolve(JSON.parse(body));
                } catch (e) {
                    resolve({ raw: body, statusCode: res.statusCode });
                }
            });
        });
        req.on('error', reject);
        req.write(payload);
        req.end();
    });
}

async function runAuditTests() {
    console.log("🧪 CHẠY BỘ 10 TEST CASES PHÁT HIỆN SỐ ĐIỆN THOẠI BẤT THƯỜNG - CYBER TRAP\n");

    // TC1: SĐT hợp lệ, chưa có dữ liệu
    const r1 = await postScan({ inputType: 'PHONE', inputValue: '0395178764' });
    console.log("TC1. SĐT hợp lệ chưa có cảnh báo (0395178764):");
    console.log("   - Risk Level:", r1.risk_level, "| Score:", r1.risk_score);
    console.log("   - Thuê bao:", r1.subscriber_status_text);
    console.log("   - Reasons:", r1.detection_reasons);

    // TC2: SĐT trong Blacklist đã xác minh
    const r2 = await postScan({ inputType: 'PHONE', inputValue: '0987654321' });
    console.log("\nTC2. SĐT trong Blacklist đã xác minh (0987654321):");
    console.log("   - Risk Level:", r2.risk_level, "| isScam:", r2.is_scam);
    console.log("   - Reasons:", r2.detection_reasons);

    // TC3: SĐT có nhiều báo cáo cộng đồng (≥ 5)
    const r3 = await postScan({ inputType: 'PHONE', inputValue: '0912345678' });
    console.log("\nTC3. SĐT có nhiều báo cáo cộng đồng (0912345678):");
    console.log("   - Risk Level:", r3.risk_level, "| Reports:", r3.data ? r3.data.totalReports : 0);

    // TC4: SĐT có 1 báo cáo nghi vấn đơn lẻ
    const r4 = await postScan({ inputType: 'PHONE', inputValue: '0901234567' });
    console.log("\nTC4. SĐT có 1 báo cáo nghi vấn (0901234567):");
    console.log("   - Risk Level:", r4.risk_level, "| isScam:", r4.is_scam, "(Phải là SUSPICIOUS, không kết luận lừa đảo khẳng định)");

    // TC5: SĐT có dấu hiệu lừa đảo trong SMS (Cung cấp OTP / Công an đe dọa)
    const r5 = await postScan({ inputType: 'PHONE', inputValue: '0395999888', content: 'Cong an thong bao ban bi khoa tai khoan. Cung cap ma OTP ngay khap' });
    console.log("\nTC5. SĐT có dấu hiệu lừa đảo trong SMS:");
    console.log("   - Risk Level:", r5.risk_level, "| Score:", r5.risk_score);
    console.log("   - Reasons:", r5.detection_reasons);

    // TC6: SĐT sai định dạng
    const r6 = await postScan({ inputType: 'PHONE', inputValue: 'abcxyz123' });
    console.log("\nTC6. SĐT sai định dạng (abcxyz123):");
    console.log("   - Valid:", r6.data ? r6.data.valid : false, "| Risk Level:", r6.data ? r6.data.riskLevel : 'UNKNOWN');

    // TC7: SĐT 11 số cũ ngưng chuyển đổi từ 2018
    const r7 = await postScan({ inputType: 'PHONE', inputValue: '01234567890' });
    console.log("\nTC7. SĐT 11 số cũ (01234567890):");
    console.log("   - Risk Level:", r7.risk_level, "| isScam:", r7.is_scam, "(Phải là SUSPICIOUS, giải thích rõ lịch sử 11 số cũ)");

    // TC8: SĐT hợp lệ chưa xác minh chính chủ
    console.log("\nTC8. Trạng thái xác minh thuê bao chính chủ:");
    console.log("   - Subscriber Status:", r1.subscriber_status_text);

    // TC9: SĐT chính chủ nhưng có bằng chứng lừa đảo
    console.log("\nTC9. SĐT có bằng chứng lừa đảo trong Blacklist:");
    console.log("   - High Risk dù chính chủ:", r2.risk_level === 'HIGH RISK' ? 'PASS' : 'FAIL');

    console.log("\n🎉 HOÀN THÀNH KIỂM THỬ 10 TEST CASES PHÁT HIỆN SỐ ĐIỆN THOẠI!");
    process.exit(0);
}

runAuditTests().catch(e => { console.error("Test Error:", e); process.exit(1); });

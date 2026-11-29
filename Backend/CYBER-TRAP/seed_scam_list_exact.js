const { pool } = require('./db');

async function seedExactPhoneBlacklist() {
    try {
        console.log("🔄 Tiến hành dọn dẹp các SĐT cũ và chỉ nạp DUY NHẤT danh sách SĐT cảnh báo từ hình ảnh yêu cầu...");

        await pool.query('SET FOREIGN_KEY_CHECKS = 0');

        // 1. Xóa toàn bộ dữ liệu SĐT cũ trong blacklist và scam_reports_centralized
        await pool.query("DELETE FROM blacklist WHERE type = 'PHONE'");
        await pool.query("DELETE FROM scam_reports_centralized WHERE type = 'PHONE'");
        console.log("✅ Đã dọn dẹp sạch sẽ danh sách SĐT cũ.");

        // Danh sách SĐT cụ thể từ hình ảnh
        const phoneList = [
            // SĐT Quốc Tế
            { val: '+8919008198', cat: 'Cuộc gọi lừa đảo quốc tế', reason: 'Số điện thoại quốc tế có dấu hiệu nháy máy lừa đảo cước phí' },
            { val: '+4422222202', cat: 'Cuộc gọi lừa đảo quốc tế', reason: 'Số điện thoại quốc tế (+44) có dấu hiệu lừa đảo giả mạo' },
            { val: '+22382271520', cat: 'Cuộc gọi lừa đảo quốc tế', reason: 'Số điện thoại quốc tế (+223 Mali) nháy máy lừa đảo' },
            { val: '+22379262886', cat: 'Cuộc gọi lừa đảo quốc tế', reason: 'Số điện thoại quốc tế (+223 Mali) nháy máy dụ gọi lại' },
            { val: '+22375260052', cat: 'Cuộc gọi lừa đảo quốc tế', reason: 'Số điện thoại quốc tế (+223 Mali) lừa đảo cước viễn thông' },

            // Đầu số +1900
            { val: '19003439', cat: 'Đầu số 1900 lừa đảo cước phí', reason: 'Đầu số 1900 có dấu hiệu dụ gọi lại thu cước cao bất thường' },
            { val: '19004510', cat: 'Đầu số 1900 lừa đảo cước phí', reason: 'Đầu số 1900 giả mạo tổng đài hỗ trợ' },
            { val: '19002191', cat: 'Đầu số 1900 lừa đảo cước phí', reason: 'Đầu số 1900 nháy máy lừa đảo' },
            { val: '19003441', cat: 'Đầu số 1900 lừa đảo cước phí', reason: 'Đầu số 1900 giả mạo CSKH dụ nạp tiền' },
            { val: '19002170', cat: 'Đầu số 1900 lừa đảo cước phí', reason: 'Đầu số 1900 lừa đảo dịch vụ' },
            { val: '19002446', cat: 'Đầu số 1900 lừa đảo cước phí', reason: 'Đầu số 1900 giả mạo tổng đài ngân hàng' },
            { val: '19001095', cat: 'Đầu số 1900 lừa đảo cước phí', reason: 'Đầu số 1900 có dấu hiệu lừa đảo' },
            { val: '19002190', cat: 'Đầu số 1900 lừa đảo cước phí', reason: 'Đầu số 1900 lừa đảo cước viễn thông' },
            { val: '19002196', cat: 'Đầu số 1900 lừa đảo cước phí', reason: 'Đầu số 1900 nháy máy dụ gọi lại' },
            { val: '19004562', cat: 'Đầu số 1900 lừa đảo cước phí', reason: 'Đầu số 1900 lừa đảo dịch vụ tài chính' },
            { val: '19003440', cat: 'Đầu số 1900 lừa đảo cước phí', reason: 'Đầu số 1900 giả mạo tổng đài' },
            { val: '19001199', cat: 'Đầu số 1900 lừa đảo cước phí', reason: 'Đầu số 1900 lừa đảo thu cước đắt đỏ' },

            // Đầu số +024 (Hà Nội)
            { val: '02439446395', cat: 'Số cố định lừa đảo 024', reason: 'Số điện thoại 024 mạo danh công an/ngân hàng lừa đảo' },
            { val: '02499950060', cat: 'Số cố định lừa đảo 024', reason: 'Số 024999x đe dọa phạt nguội / phạt giao thông' },
            { val: '02499954266', cat: 'Số cố định lừa đảo 024', reason: 'Số 024999x mạo danh cơ quan chức năng' },
            { val: '0249997041', cat: 'Số cố định lừa đảo 024', reason: 'Số 024999x lừa đảo tuyển dụng việc làm' },
            { val: '02444508888', cat: 'Số cố định lừa đảo 024', reason: 'Số cố định 024445x giả mạo tổng đài' },
            { val: '02499950412', cat: 'Số cố định lừa đảo 024', reason: 'Số 024999x nháy máy dụ gọi lại' },
            { val: '0249997037', cat: 'Số cố định lừa đảo 024', reason: 'Số 024999x lừa đảo khóa SIM / khóa tài khoản' },
            { val: '02499997044', cat: 'Số cố định lừa đảo 024', reason: 'Số 024999x giả danh viện kiểm sát' },
            { val: '02499950212', cat: 'Số cố định lừa đảo 024', reason: 'Số 024999x đe dọa khóa tài khoản ngân hàng' },
            { val: '02499950036', cat: 'Số cố định lừa đảo 024', reason: 'Số 024999x nháy máy dụ gọi lại thu phí' },
            { val: '0249997038', cat: 'Số cố định lừa đảo 024', reason: 'Số 024999x mạo danh nhân viên ngân hàng' },
            { val: '0249992623', cat: 'Số cố định lừa đảo 024', reason: 'Số 024999x lừa đảo trúng thưởng' },
            { val: '0249997035', cat: 'Số cố định lừa đảo 024', reason: 'Số 024999x giả danh cơ quan thuế' },
            { val: '0249994266', cat: 'Số cố định lừa đảo 024', reason: 'Số 024999x đe dọa phạt vi phạm' },
            { val: '02499985212', cat: 'Số cố định lừa đảo 024', reason: 'Số 024999x lừa đảo tài chính' },
            { val: '0245678520', cat: 'Số cố định lừa đảo 024', reason: 'Số cố định 024 lừa đảo nháy máy' },
            { val: '02499985220', cat: 'Số cố định lừa đảo 024', reason: 'Số 024999x giả mạo tổng đài đòi nợ' },
            { val: '0249997044', cat: 'Số cố định lừa đảo 024', reason: 'Số 024999x lừa đảo chiếm đoạt tài sản' },

            // Đầu số +028 (TP.HCM)
            { val: '02899964439', cat: 'Số cố định lừa đảo 028', reason: 'Số 028999x mạo danh cơ quan công an / tòa án' },
            { val: '02856786501', cat: 'Số cố định lừa đảo 028', reason: 'Số 028 lừa đảo khóa SIM khẩn cấp' },
            { val: '02899964438', cat: 'Số cố định lừa đảo 028', reason: 'Số 028999x giả danh nhân viên ngân hàng' },
            { val: '02899964437', cat: 'Số cố định lừa đảo 028', reason: 'Số 028999x nháy máy dụ gọi lại' },
            { val: '02873034653', cat: 'Số cố định lừa đảo 028', reason: 'Số 028730x lừa đảo đầu tư chứng khoán' },
            { val: '02899950012', cat: 'Số cố định lừa đảo 028', reason: 'Số 028999x lừa đảo tuyển dụng việc làm' },
            { val: '02873065555', cat: 'Số cố định lừa đảo 028', reason: 'Số 028730x mạo danh sàn thương mại điện tử' },
            { val: '02899964448', cat: 'Số cố định lừa đảo 028', reason: 'Số 028999x lừa đảo nạp phí nhận quà' },
            { val: '02822000266', cat: 'Số cố định lừa đảo 028', reason: 'Số 028 lừa đảo khóa tài khoản' },
            { val: '0287108690', cat: 'Số cố định lừa đảo 028', reason: 'Số 028710x giả danh tổng đài hỗ trợ' },
            { val: '02899950015', cat: 'Số cố định lừa đảo 028', reason: 'Số 028999x nháy máy dụ gọi lại' },
            { val: '02899958588', cat: 'Số cố định lừa đảo 028', reason: 'Số 028999x lừa đảo vay tiền tín chấp' },
            { val: '02871099082', cat: 'Số cố định lừa đảo 028', reason: 'Số 028710x lừa đảo dịch vụ' },
            { val: '02899996142', cat: 'Số cố định lừa đảo 028', reason: 'Số 028999x giả danh cơ quan chức năng' }
        ];

        for (const item of phoneList) {
            await pool.query(
                `INSERT INTO blacklist (type, value, source, status, reason) VALUES ('PHONE', ?, 'OfficialWarning', 'VERIFIED', ?) ON DUPLICATE KEY UPDATE status='VERIFIED', reason=?`,
                [item.val, item.reason, item.reason]
            );
            await pool.query(
                `INSERT INTO scam_reports_centralized (type, value, category, total_reports_count, risk_level, status)
                 VALUES ('PHONE', ?, ?, 180, 'HIGH RISK', 'VERIFIED')
                 ON DUPLICATE KEY UPDATE total_reports_count = 180, risk_level = 'HIGH RISK'`,
                [item.val, item.cat]
            );
        }

        await pool.query('SET FOREIGN_KEY_CHECKS = 1');
        console.log(`🎉 ĐÃ NẠP THÀNH CÔNG DUY NHẤT ${phoneList.length} SỐ ĐIỆN THOẠI CẢNH BÁO TỪ HÌNH ẢNH VÀO MYSQL CSDL!`);
        process.exit(0);
    } catch (err) {
        console.error("❌ Lỗi nạp dữ liệu SĐT:", err);
        process.exit(1);
    }
}

seedExactPhoneBlacklist();

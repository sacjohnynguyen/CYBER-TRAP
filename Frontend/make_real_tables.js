const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

try {
    const userHome = process.env.USERPROFILE || 'C:\\Users\\Windows';
    const downloadsPath = path.join(userHome, 'Downloads');
    const backupPath = path.join(downloadsPath, 'Nhom3_backup.docx');
    const outputPath = path.join(downloadsPath, 'Bao_Cao_Kiem_Thu_CyberTrap_SlideChuyenSieu.docx');

    if (!fs.existsSync(backupPath)) {
        console.error("Không tìm thấy file template backup!");
        process.exit(1);
    }

    const tempZip = path.join(__dirname, 'temp_tbl2_doc.zip');
    const tempDir = path.join(__dirname, 'temp_tbl2_doc_dir');

    if (fs.existsSync(tempZip)) fs.unlinkSync(tempZip);
    if (fs.existsSync(tempDir)) fs.rmSync(tempDir, { recursive: true, force: true });

    fs.copyFileSync(backupPath, tempZip);
    fs.mkdirSync(tempDir);

    execSync(`powershell -Command "Expand-Archive -Path '${tempZip}' -DestinationPath '${tempDir}' -Force"`);

    const xmlPath = path.join(tempDir, 'word', 'document.xml');

    // Helper for generating 100% compliant OpenXML Word Tables
    function buildXmlTable(colWidths, headers, rows) {
        let xml = `<w:tbl>
<w:tblPr>
    <w:tblW w:w="0" w:type="auto"/>
    <w:tblBorders>
        <w:top w:val="single" w:sz="8" w:space="0" w:color="1B365D"/>
        <w:left w:val="single" w:sz="8" w:space="0" w:color="1B365D"/>
        <w:bottom w:val="single" w:sz="8" w:space="0" w:color="1B365D"/>
        <w:right w:val="single" w:sz="8" w:space="0" w:color="1B365D"/>
        <w:insideH w:val="single" w:sz="6" w:space="0" w:color="D0D5DD"/>
        <w:insideV w:val="single" w:sz="6" w:space="0" w:color="D0D5DD"/>
    </w:tblBorders>
</w:tblPr>
<w:tblGrid>`;
        colWidths.forEach(w => {
            xml += `<w:gridCol w:w="${w}"/>`;
        });
        xml += `</w:tblGrid>`;

        // Header
        xml += `<w:tr><w:trPr><w:tblHeader/></w:trPr>`;
        headers.forEach((h, idx) => {
            xml += `<w:tc>
<w:tcPr><w:tcW w:w="${colWidths[idx]}" w:type="dxa"/><w:shd w:fill="1B365D"/><w:tcMar><w:top w:w="120" w:type="dxa"/><w:bottom w:w="120" w:type="dxa"/><w:left w:w="160" w:type="dxa"/><w:right w:w="160" w:type="dxa"/></w:tcMar></w:tcPr>
<w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:rPr><w:b/><w:color w:val="FFFFFF"/><w:sz w:val="22"/></w:rPr><w:t xml:space="preserve">${h}</w:t></w:r></w:p>
</w:tc>`;
        });
        xml += `</w:tr>`;

        // Rows
        rows.forEach((r, rIdx) => {
            const bg = rIdx % 2 === 1 ? 'F8FAFC' : 'FFFFFF';
            xml += `<w:tr>`;
            r.forEach((cellText, cIdx) => {
                xml += `<w:tc>
<w:tcPr><w:tcW w:w="${colWidths[cIdx]}" w:type="dxa"/><w:shd w:fill="${bg}"/><w:tcMar><w:top w:w="100" w:type="dxa"/><w:bottom w:w="100" w:type="dxa"/><w:left w:w="140" w:type="dxa"/><w:right w:w="140" w:type="dxa"/></w:tcMar></w:tcPr>
<w:p><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t xml:space="preserve">${cellText}</w:t></w:r></w:p>
</w:tc>`;
            });
            xml += `</w:tr>`;
        });

        xml += `</w:tbl>`;
        return xml;
    }

    // 1. BVA Table
    const bvaTbl = buildXmlTable(
        [2000, 2200, 3200, 2200],
        ["Biến kiểm thử", "Miền hợp lệ", "Giá trị biên kiểm thử (Boundary Values)", "Kết quả kỳ vọng"],
        [
            ["Username", "3 - 30 ký tự", "2 (Min-), 3 (Min), 4 (Min+), 29 (Max-), 30 (Max), 31 (Max+)", "2, 31: Báo lỗi | 3, 4, 29, 30: Pass"],
            ["Password", "6 - 50 ký tự", "5 (Min-), 6 (Min), 7 (Min+), 49 (Max-), 50 (Max), 51 (Max+)", "5, 51: Báo lỗi | 6, 7, 49, 50: Pass"],
            ["SĐT Việt Nam", "10 chữ số di động", "9 chữ số (Ngắn), 10 chữ số (Mới), 11 chữ số (SĐT cũ)", "9: Báo lỗi | 10: Sạch | 11: Cảnh báo CRITICAL"],
            ["Tuổi / Điểm", "16 <= Age <= 100", "15 (Warning), 16 (Valid), 99 (Valid), 100 (Warning)", "15, 100: Báo lỗi | 16-99: Pass"]
        ]
    );

    // 2. EP Table
    const epTbl = buildXmlTable(
        [1000, 2000, 2800, 2800, 1000],
        ["ID", "Điều kiện đầu vào", "Lớp tương đương Hợp lệ (Valid Class)", "Lớp tương đương Không hợp lệ (Invalid Class)", "Kết quả API"],
        [
            ["EP_01", "Username Đăng ký", "Class 1: 3 <= length <= 30 ('sacnguyen')", "Class 2: length < 3 ('ab') hoặc > 30", "201 / 400"],
            ["EP_02", "Email Đăng ký", "Class 3: Định dạng chuẩn ('user@gmail.com')", "Class 4: Trống @ hoặc domain ('user.com')", "201 / 400"],
            ["EP_03", "Mật khẩu Password", "Class 5: length >= 6 ('123456')", "Class 6: length < 6 ('12345')", "201 / 400"],
            ["EP_04", "Trùng lặp Tài khoản", "Class 7: Username & Email chưa tồn tại", "Class 8: Username hoặc Email đã tồn tại", "201 / 409"],
            ["EP_05", "Tra cứu SĐT", "Class 9: SĐT 10 số hợp pháp ('0395178764')", "Class 10: SĐT trong Blacklist ('0987654321')", "An toàn / Rủi ro"]
        ]
    );

    // 3. Decision Table
    const dtTbl = buildXmlTable(
        [1200, 2000, 2000, 2000, 1200, 1200],
        ["Quy tắc", "Yêu cầu mã OTP / Mật khẩu", "Mạo danh Công an / Tòa án", "Chứa Link độc hại", "Risk Score", "Kết quả"],
        [
            ["Rule 1", "TRUE", "FALSE", "FALSE", "Score >= 40", "HIGH"],
            ["Rule 2", "FALSE", "TRUE", "FALSE", "Score >= 70", "CRITICAL"],
            ["Rule 3", "FALSE", "FALSE", "TRUE", "Score >= 75", "CRITICAL"],
            ["Rule 4", "TRUE", "TRUE", "TRUE", "Score = 100", "CRITICAL"],
            ["Rule 5", "FALSE", "FALSE", "FALSE", "Score = 0", "LOW"]
        ]
    );

    // 4. Basis Path Table
    const wbTbl = buildXmlTable(
        [1200, 3200, 2800, 2400],
        ["Basis Path", "Chuỗi nút điều khiển (Node Sequence)", "Dữ liệu kiểm thử (Test Input)", "Kết quả mong đợi"],
        [
            ["Path 1", "Vb -> D1(True) -> Ve", "Trống username / email", "400 Bad Request ('Trống dữ liệu')"],
            ["Path 2", "Vb -> D1(False) -> D2(True) -> Ve", "username = 'ab'", "400 Bad Request ('Username ngắn')"],
            ["Path 3", "Vb -> D1(F) -> D2(F) -> D3(True) -> Ve", "email = 'user.com'", "400 Bad Request ('Email sai')"],
            ["Path 4", "Vb -> D1(F) -> D2(F) -> D3(F) -> D4(True) -> Ve", "password = '123'", "400 Bad Request ('Password ngắn')"],
            ["Path 5", "Vb -> D1(F) -> D2(F) -> D3(F) -> D4(F) -> D5(True) -> Ve", "username = 'sacnguyen' (Đã có)", "409 Conflict ('Trùng tài khoản')"],
            ["Path 6", "Vb -> D1(F) -> D2(F) -> D3(F) -> D4(F) -> D5(False) -> Ve", "Tất cả dữ liệu hợp lệ mới", "201 Created ('Thành công')"]
        ]
    );

    // 5. Full 15 Test Cases Table (CT-280)
    const tcTbl = buildXmlTable(
        [1800, 4200, 1200, 1400, 1000],
        ["Mã Test Case", "Kịch bản kiểm thử (Test Scenario)", "Độ ưu tiên", "Kỹ thuật áp dụng", "Trạng thái"],
        [
            ["TC_FORUM_001", "Đăng bài viết văn bản thuần thành công", "High", "EP", "PASS"],
            ["TC_FORUM_002", "Đăng bài viết đính kèm 1 hình ảnh hợp lệ (.png/.jpg)", "High", "Valid Class", "PASS"],
            ["TC_FORUM_003", "Đăng bài viết đính kèm Album nhiều hình ảnh (Grid layout)", "Medium", "BVA", "PASS"],
            ["TC_FORUM_004", "Kiểm tra từ chối tệp không hợp lệ (.exe, .pdf)", "High", "Error Guessing", "PASS"],
            ["TC_FORUM_005", "Kiểm tra đăng bài viết rỗng (Không văn bản và không ảnh)", "Medium", "Invalid Class", "PASS"],
            ["TC_FORUM_006", "Thích (Like) bài viết 1 lần thành công", "High", "State Transition", "PASS"],
            ["TC_FORUM_007", "Bỏ thích (Unlike) bài viết thành công", "Medium", "State Transition", "PASS"],
            ["TC_FORUM_008", "Spam click nút Like liên tục nhiều lần (Throttle Test)", "High", "Error Guessing", "PASS"],
            ["TC_FORUM_009", "Bình luận bằng tiếng Việt có dấu đầy đủ và Unicode Emoji", "High", "EP", "PASS"],
            ["TC_FORUM_010", "Bình luận chứa ký tự đặc biệt (!@#$%) và Script (XSS test)", "High", "Security Test", "PASS"],
            ["TC_FORUM_011", "Gửi bình luận chỉ chứa khoảng trắng (Trim space validation)", "Low", "BVA", "PASS"],
            ["TC_FORUM_012", "Bình luận vượt quá độ dài ký tự tối đa cho phép (Boundary test)", "Medium", "BVA", "PASS"],
            ["TC_FORUM_013", "Tác giả xóa bài viết của chính mình thành công (Có popup)", "High", "Decision Test", "PASS"],
            ["TC_FORUM_014", "Hủy thao tác xóa bài viết khi hiển thị Dialog xác nhận", "Low", "Branch Coverage", "PASS"],
            ["TC_FORUM_015", "Kiểm tra phân quyền: Thành viên khác không thấy nút xóa bài", "High", "Authorization", "PASS"]
        ]
    );

    const docBodyXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
<w:body>

<w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="36"/><w:color w:val="D32F2F"/></w:rPr><w:t>ĐẠI HỌC DUY TÂN - TRƯỜNG KHOA HỌC MÁY TÍNH</w:t></w:r></w:p>
<w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="28"/><w:color w:val="1B365D"/></w:rPr><w:t>BÁO CÁO BÀI TẬP KIỂM THỬ PHẦN MỀM CƠ BẢN &amp; NÂNG CAO</w:t></w:r></w:p>
<w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:rPr><w:i/><w:sz w:val="24"/></w:rPr><w:t>Áp dụng Kỹ thuật Black-Box Testing &amp; White-Box Testing theo 2 Slide Bài Giảng Môn Học</w:t></w:r></w:p>
<w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="28"/><w:color w:val="D32F2F"/></w:rPr><w:t>DỰ ÁN: CYBER TRAP (CHỐNG LỪA ĐẢO MẠNG)</w:t></w:r></w:p>

<w:p><w:r><w:t></w:t></w:r></w:p>
<w:p><w:r><w:rPr><w:b/><w:sz w:val="26"/><w:color w:val="1B365D"/></w:rPr><w:t>THÔNG TIN NHÓM THỰC HIỆN (NHÓM 3 - CR 424 Q):</w:t></w:r></w:p>
<w:p><w:r><w:t>1. Nguyễn Quang Sắc - Leader / Scrum Master (MSSV: 30219027977)</w:t></w:r></w:p>
<w:p><w:r><w:t>2. Hồ Nguyên Toàn - Thiết kế UX/UI (MSSV: 30219051219)</w:t></w:r></w:p>
<w:p><w:r><w:t>3. Nguyễn Ngọc Sang - Thiết kế Giao diện Android App (MSSV: 30204238373)</w:t></w:r></w:p>
<w:p><w:r><w:t>4. Hoàng Minh Đức - Thiết kế Cơ sở Dữ liệu DB (MSSV: 30211443690)</w:t></w:r></w:p>
<w:p><w:r><w:t>5. Nguyễn Đức Hoàng Phú - Backend REST API &amp; AI Engine (MSSV: 3021151132)</w:t></w:r></w:p>

<w:p><w:r><w:t></w:t></w:r></w:p>
<w:p><w:r><w:rPr><w:b/><w:sz w:val="30"/><w:color w:val="1B365D"/></w:rPr><w:t>CHƯƠNG 1: TỔNG QUAN VỀ KỸ THUẬT KIỂM THỬ TRONG DỰ ÁN CYBER TRAP</w:t></w:r></w:p>
<w:p><w:r><w:t>Báo cáo này tổng hợp chi tiết việc ứng dụng toàn bộ các kỹ thuật kiểm thử phần mềm được giảng dạy trong 2 bài giảng: "3. Black-box Testing Techniques" và "4. White-box Testing Techniques" vào hệ thống thực tế Cyber Trap.</w:t></w:r></w:p>

<w:p><w:r><w:t></w:t></w:r></w:p>
<w:p><w:r><w:rPr><w:b/><w:sz w:val="30"/><w:color w:val="1B365D"/></w:rPr><w:t>CHƯƠNG 2: KIỂM THỬ HỘP ĐEN (BLACK-BOX TESTING TECHNIQUES)</w:t></w:r></w:p>

<w:p><w:r><w:rPr><w:b/><w:sz w:val="26"/><w:color w:val="D32F2F"/></w:rPr><w:t>2.1 Bảng Phân tích Giá trị biên (Boundary Value Analysis - BVA Table)</w:t></w:r></w:p>
${bvaTbl}

<w:p><w:r><w:t></w:t></w:r></w:p>
<w:p><w:r><w:rPr><w:b/><w:sz w:val="26"/><w:color w:val="D32F2F"/></w:rPr><w:t>2.2 Bảng Phân vùng Tương đương (Equivalence Partitioning - EP Table)</w:t></w:r></w:p>
${epTbl}

<w:p><w:r><w:t></w:t></w:r></w:p>
<w:p><w:r><w:rPr><w:b/><w:sz w:val="26"/><w:color w:val="D32F2F"/></w:rPr><w:t>2.3 Bảng Quyết định Phân loại Rủi ro (Extended-Entry Decision Table)</w:t></w:r></w:p>
${dtTbl}

<w:p><w:r><w:t></w:t></w:r></w:p>
<w:p><w:r><w:rPr><w:b/><w:sz w:val="26"/><w:color w:val="D32F2F"/></w:rPr><w:t>2.4 Đoán Lỗi (Error Guessing Techniques)</w:t></w:r></w:p>
<w:p><w:r><w:t>- Kiểm thử bấm nút Like liên tục nhiều lần trong thời gian ngắn (Rapid Multi-click / Throttle Test) ➔ Đạt chuẩn chống spam click.</w:t></w:r></w:p>
<w:p><w:r><w:t>- Kiểm thử chèn chuỗi ký tự đặc biệt, Script XSS và SQL Injection vào ô tìm kiếm ➔ Đã được lọc an toàn.</w:t></w:r></w:p>

<w:p><w:r><w:t></w:t></w:r></w:p>
<w:p><w:r><w:rPr><w:b/><w:sz w:val="30"/><w:color w:val="1B365D"/></w:rPr><w:t>CHƯƠNG 3: KIỂM THỬ HỘP TRẮNG (WHITE-BOX TESTING TECHNIQUES)</w:t></w:r></w:p>

<w:p><w:r><w:rPr><w:b/><w:sz w:val="26"/><w:color w:val="D32F2F"/></w:rPr><w:t>3.1 Bảng Phân tích Đường cơ sở (Basis Path Testing Table &amp; Cyclomatic Complexity)</w:t></w:r></w:p>
<w:p><w:r><w:t>Độ phức tạp Cyclomatic V(G) = P + 1 = 5 + 1 = 6 (Có đúng 6 đường đi độc lập):</w:t></w:r></w:p>
${wbTbl}

<w:p><w:r><w:t></w:t></w:r></w:p>
<w:p><w:r><w:rPr><w:b/><w:sz w:val="26"/><w:color w:val="D32F2F"/></w:rPr><w:t>3.2 Tiêu chuẩn Bao phủ Luồng điều khiển (Control-Flow Coverage Criteria)</w:t></w:r></w:p>
<w:p><w:r><w:t>- Statement Coverage: Phủ 100% các dòng lệnh thực thi trong phoneScanner.js và urlScanner.js.</w:t></w:r></w:p>
<w:p><w:r><w:t>- Decision / Branch Coverage: Tất cả các nhánh True và False của các biểu thức điều kiện đều được kích hoạt ít nhất 1 lần.</w:t></w:r></w:p>
<w:p><w:r><w:t>- Simple Loop Testing: Kiểm thử vòng lặp scamRules trong contentScanner.js tại 0 pass, 1 pass, 2 passes và m passes.</w:t></w:r></w:p>

<w:p><w:r><w:t></w:t></w:r></w:p>
<w:p><w:r><w:rPr><w:b/><w:sz w:val="30"/><w:color w:val="1B365D"/></w:rPr><w:t>CHƯƠNG 4: BẢNG TỔNG HỢP 15 KỊCH BẢN KIỂM THỬ THỰC TẾ (JIRA TASK CT-280 / CT-297)</w:t></w:r></w:p>
${tcTbl}

<w:p><w:r><w:t></w:t></w:r></w:p>
<w:p><w:r><w:rPr><w:b/><w:sz w:val="30"/><w:color w:val="1B365D"/></w:rPr><w:t>CHƯƠNG 5: KẾT LUẬN HIỆU NĂNG VÀ CHẤT LƯỢNG MÃ NGUỒN</w:t></w:r></w:p>
<w:p><w:r><w:t>Hệ thống Cyber Trap đạt mức độ tin cậy và chất lượng mã nguồn cao, đáp ứng đầy đủ các tiêu chuẩn kiểm thử Hộp đen và Hộp trắng theo chương trình đào tạo CMU. Chỉ số hiệu năng NFR01 đạt tốc độ phản hồi SQL cực nhanh: 4.29 ms - 14.42 ms nhờ Stored Procedure sp_get_newsfeed_posts và Composite Index.</w:t></w:r></w:p>

</w:body>
</w:document>`;

    fs.writeFileSync(xmlPath, docBodyXml, 'utf8');

    // Compress zip
    const psCompress = `powershell -Command "Set-Location '${tempDir}'; Compress-Archive -Path '*' -DestinationPath '${tempZip}' -Force"`;
    execSync(psCompress);

    fs.copyFileSync(tempZip, outputPath);
    console.log("🎉 ĐÃ TẠO THÀNH CÔNG BẢNG WORD 100% NATIVE TẠI DOWNLOADS:");
    console.log(outputPath);

    if (fs.existsSync(tempZip)) fs.unlinkSync(tempZip);
    if (fs.existsSync(tempDir)) fs.rmSync(tempDir, { recursive: true, force: true });

} catch (err) {
    console.error("Lỗi:", err.message);
}

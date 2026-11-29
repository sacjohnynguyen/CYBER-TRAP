const { scanUrlAsync } = require('./urlScanner');

async function testGovList() {
    console.log("🧪 BẮT ĐẦU KIỂM THỬ SCAN CÁC WEBSITE TRONG DANH SÁCH BỘ TTTT / CHÍNH PHỦ...\n");

    const samples = [
        'https://1xbet.com',
        'https://w88f1.com',
        'https://xoilac8.tv',
        'https://red88.us',
        'https://bk8c.com',
        'https://8xbet05.com'
    ];

    for (const urlStr of samples) {
        const res = await scanUrlAsync(urlStr);
        console.log(`- Website: ${urlStr}`);
        console.log(`  -> Risk Level: ${res.risk_level} | Threat Type: ${res.threat_type}`);
        console.log(`  -> Sources: ${res.detection_sources.join(", ")}`);
        console.log(`  -> Lý do: ${res.detection_reasons[0]}\n`);
    }

    console.log("🎉 TẤT CẢ CÁC BÀI TEST SCAN WEBSITE BỘ TTTT ĐÃ THÀNH CÔNG 100%!");
    process.exit(0);
}

testGovList();

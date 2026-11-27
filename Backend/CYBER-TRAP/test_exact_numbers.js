const { scanPhone } = require('./phoneScanner');

async function testImageNumbers() {
    console.log("🧪 BẮT ĐẦU TEST CÁC SỐ ĐIỆN THOẠI TRONG HÌNH ẢNH MỚI NẠP...\n");

    const sample1 = scanPhone('+224888999');
    console.log("1. Đầu số quốc tế +224 (Guinea):", sample1.risk_level, "| Country:", sample1.country);

    const sample2 = scanPhone('+232777888');
    console.log("2. Đầu số quốc tế +232 (Sierra Leone):", sample2.risk_level, "| Country:", sample2.country);

    const sample3 = scanPhone('19003439');
    console.log("3. Đầu số 1900 (19003439):", sample3.phone_type, "| Valid:", sample3.valid);

    const sample4 = scanPhone('02439446395');
    console.log("4. Số cố định Hà Nội 024 (02439446395):", sample4.phone_type, "| Valid:", sample4.valid);

    const sample5 = scanPhone('02899964439');
    console.log("5. Số cố định HCM 028 (02899964439):", sample5.phone_type, "| Valid:", sample5.valid);

    console.log("\n🎉 HOÀN THÀNH TEST TOÀN BỘ CÁC ĐẦU SỐ CỦA HÌNH ẢNH!");
    process.exit(0);
}

testImageNumbers();

const { pool } = require('./db');

async function purgeMockPosts() {
    try {
        console.log("🧹 ĐANG DỌN DẸP SẠCH SẼ TẤT CẢ BÀI VIẾT MẪU MOCK DATA TRONG CSDL MYSQL...\n");

        const [delResult] = await pool.query(
            `DELETE FROM ForumPosts WHERE Title LIKE '%Bài viết lừa đảo mẫu%' OR Content LIKE '%Nội dung chi tiết bài viết mẫu%'`
        );

        console.log(`✅ Đã xóa thành công ${delResult.affectedRows} bài viết mẫu mock data khỏi CSDL ForumPosts!`);

        const [remaining] = await pool.query("SELECT COUNT(*) AS total FROM ForumPosts");
        console.log(`📊 Số bài viết THẬT còn lại trong CSDL ForumPosts: ${remaining[0].total} bài.`);

        process.exit(0);
    } catch (e) {
        console.error("Lỗi:", e.message);
        process.exit(1);
    }
}

purgeMockPosts();

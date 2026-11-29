const { pool } = require('./db');

async function checkForumPosts() {
    try {
        console.log("🔍 INSPECTING ALL FORUM POSTS IN MYSQL DATABASE...\n");

        const [posts] = await pool.query(
            `SELECT p.PostId, p.UserId, p.Title, p.Content, p.CreatedAt, u.username
             FROM ForumPosts p
             LEFT JOIN users u ON p.UserId = u.id
             ORDER BY p.PostId DESC`
        );

        console.log(`Tong so bai viet trong CSDL MySQL ForumPosts: ${posts.length} bai:`);
        posts.forEach((p, i) => {
            console.log(`\n${i + 1}. [PostId #${p.PostId}] Tác giả: ${p.username} (UserId #${p.UserId})`);
            console.log(`   - Tiêu đề: ${p.Title}`);
            console.log(`   - Nội dung: ${p.Content}`);
            console.log(`   - Ngày đăng: ${p.CreatedAt}`);
        });

        process.exit(0);
    } catch (e) {
        console.error("Lỗi:", e.message);
        process.exit(1);
    }
}

checkForumPosts();

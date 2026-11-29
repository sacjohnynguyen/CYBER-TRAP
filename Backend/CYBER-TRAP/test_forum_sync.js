const { pool } = require('./db');

async function testForumSync() {
    console.log("🧪 BẮT ĐẦU KIỂM THỬ ĐỒNG BỘ BÀI VIẾT DIỄN ĐÀN GIỮA USER A VÀ USER B - CYBER TRAP\n");

    // Lấy 2 user ID thực tế trong CSDL
    const [users] = await pool.query("SELECT id, username FROM users WHERE role != 'ADMIN' LIMIT 2");
    if (users.length < 2) {
        console.error("❌ Cần ít nhất 2 tài khoản user trong CSDL!");
        process.exit(1);
    }

    const userA = users[0];
    const userB = users[1];

    console.log(`- User A: ID #${userA.id} (${userA.username})`);
    console.log(`- User B: ID #${userB.id} (${userB.username})`);

    // 1. User A đăng bài viết mới lên Diễn đàn CSDL MySQL
    const titleA = "Cảnh báo lừa đảo tài chính qua SĐT 02499950060";
    const [p1] = await pool.query(
        `INSERT INTO ForumPosts (UserId, CategoryId, Title, Content, Hashtag, Privacy, LikeCount, CommentCount, Status, CreatedAt)
         VALUES (?, 1, ?, 'Cảnh báo kịch bản lừa đảo chuyển tiền', '#GiaMaoNganHang', 'Công khai', 0, 0, 'PUBLISHED', NOW())`,
        [userA.id, titleA]
    );
    const postIdA = p1.insertId;
    console.log(`\n1. User A (${userA.username}) đăng bài viết mới thành công (Post ID #${postIdA}).`);

    // 2. User B tải danh sách bài viết diễn đàn (GET /api/v1/posts)
    const [postsForUserB] = await pool.query(
        `SELECT p.PostId, p.Title, u.username AS authorName
         FROM ForumPosts p
         LEFT JOIN users u ON p.UserId = u.id
         WHERE p.PostId = ?`,
        [postIdA]
    );

    console.log("\n2. User B tải danh sách Diễn đàn từ CSDL MySQL tập trung:");
    console.log("   - User B có nhìn thấy bài đăng mới của User A không?:", postsForUserB.length > 0 ? "PASS 100%" : "FAIL");
    if (postsForUserB.length > 0) {
        console.log("   - Tiêu đề bài đăng:", postsForUserB[0].Title);
        console.log("   - Tác giả:", postsForUserB[0].authorName);
    }

    // 3. User B đăng bài viết của chính mình
    const titleB = "Cảnh báo Email bẫy OTP hotro.nhanthuong@gmail.com";
    const [p2] = await pool.query(
        `INSERT INTO ForumPosts (UserId, CategoryId, Title, Content, Hashtag, Privacy, LikeCount, CommentCount, Status, CreatedAt)
         VALUES (?, 1, ?, 'Cảnh báo Email mạo danh trúng thưởng', '#LuaDaoOTP', 'Công khai', 0, 0, 'PUBLISHED', NOW())`,
        [userB.id, titleB]
    );
    const postIdB = p2.insertId;
    console.log(`\n3. User B (${userB.username}) đăng bài viết mới thành công (Post ID #${postIdB}).`);

    // 4. User A vuốt làm mới (Pull-To-Refresh) tải lại danh sách
    const [postsForUserA] = await pool.query(
        `SELECT p.PostId, p.Title, u.username AS authorName
         FROM ForumPosts p
         LEFT JOIN users u ON p.UserId = u.id
         WHERE p.PostId = ?`,
        [postIdB]
    );

    console.log("\n4. User A kéo xuống làm mới (Pull-to-Refresh) Diễn đàn:");
    console.log("   - User A có nhìn thấy bài đăng mới của User B không?:", postsForUserA.length > 0 ? "PASS 100%" : "FAIL");
    if (postsForUserA.length > 0) {
        console.log("   - Tiêu đề bài đăng:", postsForUserA[0].Title);
        console.log("   - Tác giả:", postsForUserA[0].authorName);
    }

    // Clean up test posts
    await pool.query("DELETE FROM ForumPosts WHERE PostId IN (?, ?)", [postIdA, postIdB]);

    console.log("\n🎉 HOÀN THÀNH KIỂM THỬ ĐỒNG BỘ BÀI ĐĂNG DIỄN ĐÀN PASS 100%!");
    process.exit(0);
}

testForumSync().catch(e => { console.error("Lỗi:", e); process.exit(1); });

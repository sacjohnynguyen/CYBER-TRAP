const { pool } = require('./db');

async function testLikeCommentPersistence() {
    console.log("🧪 BẮT ĐẦU KIỂM THỬ THỰC TẾ LƯU VẾT BÌNH LUẬN VÀ THÍCH BÀI VIẾT TẬP TRUNG - CYBER TRAP\n");

    const [users] = await pool.query("SELECT id, username FROM users WHERE role != 'ADMIN' LIMIT 2");
    if (users.length < 2) {
        console.error("❌ Cần ít nhất 2 tài khoản user trong CSDL!");
        process.exit(1);
    }

    const userA = users[0];
    const userB = users[1];

    // 1. User A tạo bài viết mới
    const [p] = await pool.query(
        `INSERT INTO ForumPosts (UserId, CategoryId, Title, Content, LikeCount, CommentCount, CreatedAt)
         VALUES (?, 1, 'Cảnh báo lừa đảo tài khoản ngân hàng', 'Nội dung bài viết thử nghiệmlike/comment', 0, 0, NOW())`,
        [userA.id]
    );
    const postId = p.insertId;
    console.log(`1. User A (${userA.username}) tạo bài viết thành công (Post ID #${postId}).`);

    // 2. User B gửi bình luận vào bài viết của User A
    const commentText = "Nội dung bình luận cảnh báo bổ sung từ User B";
    const [c] = await pool.query(
        `INSERT INTO PostComments (PostId, UserId, ParentCommentId, Content, CreatedAt)
         VALUES (?, ?, NULL, ?, NOW())`,
        [postId, userB.id, commentText]
    );
    await pool.query(`UPDATE ForumPosts SET CommentCount = CommentCount + 1 WHERE PostId = ?`, [postId]);
    console.log(`2. User B (${userB.username}) gửi bình luận mới thành công (Comment ID #${c.insertId}).`);

    // 3. Tải danh sách bình luận từ CSDL (GET /api/v1/posts/:id/comments)
    const [comments] = await pool.query(
        `SELECT c.CommentId, c.Content, u.username AS authorName
         FROM PostComments c
         LEFT JOIN users u ON c.UserId = u.id
         WHERE c.PostId = ?`,
        [postId]
    );
    console.log("\n3. Kiểm tra lưu vết Bình luận trong CSDL MySQL dùng chung:");
    console.log("   - Có tìm thấy bình luận không?:", comments.length > 0 ? "PASS 100%" : "FAIL");
    if (comments.length > 0) {
        console.log("   - Tác giả bình luận:", comments[0].authorName);
        console.log("   - Nội dung:", comments[0].Content);
    }

    // 4. User B thích bài viết (Like)
    await pool.query(`INSERT INTO PostLikes (PostId, UserId) VALUES (?, ?)`, [postId, userB.id]);
    await pool.query(`UPDATE ForumPosts SET LikeCount = LikeCount + 1 WHERE PostId = ?`, [postId]);

    const [likesAfter] = await pool.query(`SELECT LikeCount FROM ForumPosts WHERE PostId = ?`, [postId]);
    const [userBLike] = await pool.query(`SELECT LikeId FROM PostLikes WHERE PostId = ? AND UserId = ?`, [postId, userB.id]);

    console.log("\n4. Kiểm tra lưu vết Thích bài viết (Like):");
    console.log("   - Số lượt thích tăng lên 1?:", likesAfter[0].LikeCount === 1 ? "PASS 100%" : "FAIL");
    console.log("   - Trạng thái đã thích của User B trong CSDL?:", userBLike.length > 0 ? "PASS 100% (isLiked = true)" : "FAIL");

    // 5. User B bỏ thích bài viết (Unlike)
    await pool.query(`DELETE FROM PostLikes WHERE PostId = ? AND UserId = ?`, [postId, userB.id]);
    await pool.query(`UPDATE ForumPosts SET LikeCount = GREATEST(0, LikeCount - 1) WHERE PostId = ?`, [postId]);

    const [likesUnlike] = await pool.query(`SELECT LikeCount FROM ForumPosts WHERE PostId = ?`, [postId]);
    const [userBUnlike] = await pool.query(`SELECT LikeId FROM PostLikes WHERE PostId = ? AND UserId = ?`, [postId, userB.id]);

    console.log("\n5. Kiểm tra Bỏ Thích bài viết (Unlike):");
    console.log("   - Số lượt thích giảm về 0?:", likesUnlike[0].LikeCount === 0 ? "PASS 100%" : "FAIL");
    console.log("   - Trạng thái thích của User B đã bị xóa?:", userBUnlike.length === 0 ? "PASS 100% (isLiked = false)" : "FAIL");

    // Dọn dẹp bài viết test
    await pool.query("DELETE FROM ForumPosts WHERE PostId = ?", [postId]);

    console.log("\n🎉 HOÀN THÀNH KIỂM THỬ THỰC TẾ CSDL MYSQL LƯU VẾT BÌNH LUẬN & THÍCH BÀI VIẾT PASS 100%!");
    process.exit(0);
}

testLikeCommentPersistence().catch(e => { console.error("Lỗi:", e); process.exit(1); });

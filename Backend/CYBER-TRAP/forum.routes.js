const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const { pool } = require("./db");

const JWT_SECRET = process.env.JWT_SECRET || "cyber_trap_jwt_secret_key_2026";

// Soft Auth Middleware giải mã Token người dùng
function softAuth(req, res, next) {
    try {
        const authHeader = req.headers.authorization || "";
        const token = authHeader.startsWith("Bearer ") ? authHeader.substring(7) : authHeader;
        if (token) {
            const decoded = jwt.verify(token, JWT_SECRET);
            req.user = decoded;
        }
    } catch (e) {}
    next();
}

// =========================================================================
// 1. LẤY TOÀN BỘ BÀI VIẾT DIỄN ĐÀN (GET /api/v1/posts) - DÙNG CHUNG CHO ALL USER
// =========================================================================
router.get("/", async (req, res) => {
    try {
        const [posts] = await pool.query(
            `SELECT p.PostId AS postId, p.UserId AS userId, p.Title AS title, p.Content AS content,
                    p.Hashtag AS hashtag, p.Privacy AS privacy, p.LikeCount AS likeCount,
                    p.CommentCount AS commentCount, p.CreatedAt AS createdAt,
                    u.username AS authorName
             FROM ForumPosts p
             LEFT JOIN users u ON p.UserId = u.id
             ORDER BY p.PostId DESC`
        );

        // Lấy danh sách ảnh cho từng bài viết từ bảng PostMedia
        for (const p of posts) {
            const [media] = await pool.execute(
                `SELECT MediaUrl FROM PostMedia WHERE PostId = ?`,
                [p.postId]
            );
            p.imageUrls = media.map(m => m.MediaUrl);
        }

        return res.json({
            success: true,
            data: posts
        });
    } catch (err) {
        console.error("Lỗi lấy danh sách bài viết diễn đàn:", err);
        return res.status(500).json({ success: false, message: "Lỗi máy chủ: " + err.message });
    }
});

// =========================================================================
// 2. ĐĂNG BÀI VIẾT MỚI LÊN DIỄN ĐÀN (POST /api/v1/posts)
// =========================================================================
router.post("/", softAuth, async (req, res) => {
    try {
        const { title, content, hashtag, privacy, imageUrls, authorName } = req.body || {};

        const cleanTitle = String(title || "Bài viết cảnh báo").trim();
        const cleanContent = String(content || "").trim();
        const cleanHashtag = String(hashtag || "#CanhBaoLuaDao").trim();
        const cleanPrivacy = String(privacy || "Công khai").trim();

        let userId = req.user && req.user.id ? req.user.id : 1;

        // Nếu không có token, tìm ID người dùng từ username truyền lên
        if (authorName) {
            try {
                const [u] = await pool.execute(`SELECT id FROM users WHERE username = ? LIMIT 1`, [authorName]);
                if (u.length > 0) userId = u[0].id;
            } catch (e) {}
        }

        const [result] = await pool.execute(
            `INSERT INTO ForumPosts (UserId, CategoryId, Title, Content, Hashtag, Privacy, LikeCount, CommentCount, Status, CreatedAt)
             VALUES (?, 1, ?, ?, ?, ?, 0, 0, 'PUBLISHED', NOW())`,
            [userId, cleanTitle, cleanContent, cleanHashtag, cleanPrivacy]
        );

        const postId = result.insertId;

        // Lưu danh sách hình ảnh vào bảng PostMedia
        if (Array.isArray(imageUrls) && imageUrls.length > 0) {
            for (const urlStr of imageUrls) {
                if (urlStr) {
                    await pool.execute(
                        `INSERT INTO PostMedia (PostId, MediaUrl, MediaType) VALUES (?, ?, 'IMAGE')`,
                        [postId, String(urlStr)]
                    );
                }
            }
        }

        console.log(`✅ ĐÃ LƯU BÀI VIẾT DIỄN ĐÀN MỚI (PostId #${postId}) CỦA USER #${userId} VÀO CSDL MYSQL TẬP TRUNG!`);

        return res.status(201).json({
            success: true,
            message: "Đăng bài viết lên diễn đàn thành công!",
            data: {
                postId,
                title: cleanTitle,
                content: cleanContent,
                authorName: authorName || (req.user ? req.user.username : "Thành viên"),
                createdAt: new Date().toISOString()
            }
        });
    } catch (err) {
        console.error("Lỗi đăng bài viết diễn đàn:", err);
        return res.status(500).json({ success: false, message: "Lỗi máy chủ khi đăng bài: " + err.message });
    }
});

// =========================================================================
// 3. THÍCH / BỎ THÍCH BÀI VIẾT (POST /api/v1/posts/:id/like)
// =========================================================================
router.post("/:id/like", softAuth, async (req, res) => {
    try {
        const postId = req.params.id;
        const userId = req.user && req.user.id ? req.user.id : 1;

        const [existing] = await pool.execute(
            `SELECT * FROM PostLikes WHERE PostId = ? AND UserId = ?`,
            [postId, userId]
        );

        if (existing.length > 0) {
            // Bỏ thích
            await pool.execute(`DELETE FROM PostLikes WHERE PostId = ? AND UserId = ?`, [postId, userId]);
            await pool.execute(`UPDATE ForumPosts SET LikeCount = GREATEST(0, LikeCount - 1) WHERE PostId = ?`, [postId]);
            return res.json({ success: true, message: "Đã bỏ thích bài viết", isLiked: false });
        } else {
            // Thích
            await pool.execute(`INSERT INTO PostLikes (PostId, UserId) VALUES (?, ?)`, [postId, userId]);
            await pool.execute(`UPDATE ForumPosts SET LikeCount = LikeCount + 1 WHERE PostId = ?`, [postId]);
            return res.json({ success: true, message: "Đã thích bài viết", isLiked: true });
        }
    } catch (err) {
        return res.status(500).json({ success: false, message: "Lỗi thao tác like: " + err.message });
    }
});

// =========================================================================
// 4. XÓA BÀI VIẾT DIỄN ĐÀN (DELETE /api/v1/posts/:id)
// =========================================================================
router.delete("/:id", softAuth, async (req, res) => {
    try {
        const postId = req.params.id;
        await pool.execute(`DELETE FROM ForumPosts WHERE PostId = ?`, [postId]);
        return res.json({ success: true, message: "Đã xóa bài viết khỏi CSDL tập trung!" });
    } catch (err) {
        return res.status(500).json({ success: false, message: "Lỗi xóa bài viết: " + err.message });
    }
});

module.exports = router;

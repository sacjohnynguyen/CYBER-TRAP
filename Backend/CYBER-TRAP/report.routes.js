const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const { pool } = require("./db");

const JWT_SECRET = process.env.JWT_SECRET || "cyber_trap_jwt_secret_key_2026";

// Middleware giải mã JWT token người dùng (Optional / Soft Auth)
function softUserAuth(req, res, next) {
    try {
        const authHeader = req.headers.authorization || "";
        const token = authHeader.startsWith("Bearer ") ? authHeader.substring(7) : authHeader;
        if (token) {
            const decoded = jwt.verify(token, JWT_SECRET);
            req.user = decoded;
        }
    } catch (ignored) {}
    next();
}

// =========================================================================
// 1. GỬI BÁO CÁO LỪA ĐẢO MỚI (POST /api/v1/reports)
// =========================================================================
router.post("/", softUserAuth, async (req, res) => {
    try {
        const { targetValue, targetType, scamCategory, description, lostAmount, target_value, target_type, scam_category, lost_amount } = req.body || {};

        const finalTargetValue = String(targetValue || target_value || "").trim();
        const finalTargetType = String(targetType || target_type || "PHONE").trim().toUpperCase();
        const finalCategory = String(scamCategory || scam_category || "Khác").trim();
        const finalDesc = String(description || "Báo cáo lừa đảo từ ứng dụng").trim();
        const finalLostAmount = Number(lostAmount || lost_amount || 0);

        if (!finalTargetValue) {
            return res.status(400).json({
                success: false,
                message: "Vui lòng nhập đối tượng báo cáo (SĐT, Email, Website)!"
            });
        }

        // Lấy userId nếu có token, mặc định lấy user ID #1 (Guest/System)
        let userId = req.user && req.user.id ? req.user.id : 1;

        // Đảm bảo userId hợp lệ trong bảng users
        try {
            const [u] = await pool.execute("SELECT id FROM users WHERE id = ?", [userId]);
            if (u.length === 0) {
                const [firstUser] = await pool.query("SELECT id FROM users ORDER BY id ASC LIMIT 1");
                userId = firstUser.length > 0 ? firstUser[0].id : 1;
            }
        } catch (e) {
            userId = 1;
        }

        const [result] = await pool.execute(
            `INSERT INTO scam_reports (user_id, target_value, target_type, scam_category, description, lost_amount, status, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, 'PENDING', NOW(), NOW())`,
            [userId, finalTargetValue, finalTargetType, finalCategory, finalDesc, finalLostAmount]
        );

        console.log(`✅ ĐÃ LƯU BÁO CÁO MỚI (ID #${result.insertId}) VÀO CSDL MYSQL CHO ĐỐI TƯỢNG: ${finalTargetValue}`);

        return res.status(201).json({
            success: true,
            message: "Gửi báo cáo lừa đảo thành công! Đã ghi nhận vào hệ thống CSDL tập trung.",
            data: {
                reportId: result.insertId,
                targetValue: finalTargetValue,
                targetType: finalTargetType,
                scamCategory: finalCategory,
                status: "PENDING",
                createdAt: new Date().toISOString()
            }
        });

    } catch (error) {
        console.error("❌ Lỗi khi gửi báo cáo:", error);
        return res.status(500).json({
            success: false,
            message: "Lỗi máy chủ trong quá trình lưu báo cáo: " + error.message
        });
    }
});

// =========================================================================
// 2. LẤY LỊCH SỬ BÁO CÁO NGUỜI DÙNG (GET /api/v1/reports/user/:id)
// =========================================================================
router.get("/user/:id", async (req, res) => {
    try {
        const userId = req.params.id;
        const [reports] = await pool.execute(
            `SELECT id, target_value AS targetValue, target_type AS targetType, scam_category AS scamCategory, description, status, created_at AS createdAt
             FROM scam_reports
             WHERE user_id = ?
             ORDER BY id DESC`,
            [userId]
        );

        return res.json({
            success: true,
            data: reports
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Lỗi khi lấy lịch sử báo cáo: " + error.message
        });
    }
});

module.exports = router;

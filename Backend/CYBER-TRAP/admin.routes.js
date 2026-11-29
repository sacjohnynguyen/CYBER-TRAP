const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const { pool } = require("./db");

const JWT_SECRET = process.env.JWT_SECRET || "cyber_trap_jwt_secret_key_2026";

// Middleware xác thực JWT Token và Phân quyền ADMIN / MODERATOR
function verifyAdmin(req, res, next) {
    try {
        const authHeader = req.headers.authorization || "";
        const token = authHeader.startsWith("Bearer ") ? authHeader.substring(7) : authHeader;

        if (!token) {
            return res.status(401).json({ success: false, message: "Yêu cầu mã xác thực Token Admin!" });
        }

        const decoded = jwt.verify(token, JWT_SECRET);
        if (!decoded || (decoded.role !== "ADMIN" && decoded.role !== "MODERATOR")) {
            return res.status(403).json({ success: false, message: "Quyền truy cập bị từ chối! Chỉ Admin/Moderator mới có quyền." });
        }

        req.adminUser = decoded;
        next();
    } catch (err) {
        return res.status(401).json({ success: false, message: "Mã Token không hợp lệ hoặc đã hết hạn!" });
    }
}

// Helper ghi nhật ký hoạt động Audit Log
async function logAdminAction(adminId, action, details, ipAddress = "127.0.0.1") {
    try {
        await pool.execute(
            `INSERT INTO audit_logs (admin_id, action, details, ip_address) VALUES (?, ?, ?, ?)`,
            [adminId || 1, action, details, ipAddress]
        );
    } catch (e) {
        console.warn("⚠️ Không thể ghi audit log:", e.message);
    }
}

// =========================================================================
// 1. ADMIN DASHBOARD ANALYTICS (GET /api/v1/admin/dashboard)
// =========================================================================
router.get("/dashboard", verifyAdmin, async (req, res) => {
    try {
        const [u] = await pool.query("SELECT COUNT(*) AS total FROM users");
        const [s] = await pool.query("SELECT COUNT(*) AS total FROM scan_requests");
        const [pr] = await pool.query("SELECT COUNT(*) AS total FROM scam_reports WHERE status = 'PENDING'");
        const [ar] = await pool.query("SELECT COUNT(*) AS total FROM scam_reports WHERE status = 'APPROVED'");
        const [rr] = await pool.query("SELECT COUNT(*) AS total FROM scam_reports WHERE status = 'REJECTED'");
        const [b] = await pool.query("SELECT COUNT(*) AS total FROM blacklist");

        const [recentReports] = await pool.query(
            `SELECT id, target_value, target_type, scam_category, status, created_at FROM scam_reports ORDER BY id DESC LIMIT 5`
        );

        return res.json({
            success: true,
            data: {
                totalUsers: u[0].total || 0,
                totalScans: s[0].total || 0,
                pendingReports: pr[0].total || 0,
                approvedReports: ar[0].total || 0,
                rejectedReports: rr[0].total || 0,
                totalBlacklist: b[0].total || 0,
                recentReports
            }
        });
    } catch (err) {
        return res.status(500).json({ success: false, message: "Lỗi Server Dashboard: " + err.message });
    }
});

// =========================================================================
// 2. QUẢN LÝ BÁO CÁO LỪA ĐẢO (GET & PUT /api/v1/admin/reports)
// =========================================================================
router.get("/reports", verifyAdmin, async (req, res) => {
    try {
        const [reports] = await pool.query(
            `SELECT sr.id, sr.user_id, sr.target_value, sr.target_type, sr.scam_category, sr.description, sr.status, sr.created_at, u.username
             FROM scam_reports sr
             LEFT JOIN users u ON sr.user_id = u.id
             ORDER BY sr.id DESC`
        );
        return res.json({ success: true, data: reports });
    } catch (err) {
        return res.status(500).json({ success: false, message: "Lỗi lấy danh sách báo cáo: " + err.message });
    }
});

router.put("/reports/:id/status", verifyAdmin, async (req, res) => {
    try {
        const reportId = req.params.id;
        const { status, rejectionReason } = req.body || {};

        if (!status || (status !== "APPROVED" && status !== "REJECTED")) {
            return res.status(400).json({ success: false, message: "Trạng thái phê duyệt phải là APPROVED hoặc REJECTED!" });
        }

        const [reports] = await pool.execute(`SELECT * FROM scam_reports WHERE id = ?`, [reportId]);
        if (reports.length === 0) {
            return res.status(404).json({ success: false, message: "Không tìm thấy báo cáo!" });
        }

        const report = reports[0];
        await pool.execute(`UPDATE scam_reports SET status = ?, updated_at = NOW() WHERE id = ?`, [status, reportId]);

        // Nếu Phê duyệt (APPROVED) ➔ Tự động cập nhật Blacklist & Scam Centralized
        if (status === "APPROVED") {
            const blType = report.target_type ? report.target_type.toUpperCase() : "PHONE";
            const blReason = `Xác minh từ Báo cáo người dùng ID #${reportId}: ${report.description || report.scam_category}`;

            await pool.execute(
                `INSERT INTO blacklist (type, value, source, status, reason) VALUES (?, ?, 'UserReport_Approved', 'VERIFIED', ?)
                 ON DUPLICATE KEY UPDATE status = 'VERIFIED', reason = ?`,
                [blType, report.target_value, blReason, blReason]
            );

            await pool.execute(
                `INSERT INTO scam_reports_centralized (type, value, category, total_reports_count, risk_level, status)
                 VALUES (?, ?, ?, 1, 'HIGH RISK', 'VERIFIED')
                 ON DUPLICATE KEY UPDATE total_reports_count = total_reports_count + 1, risk_level = 'HIGH RISK'`,
                [blType, report.target_value, report.scam_category || "Cảnh báo vi phạm"]
            );
        }

        await logAdminAction(req.adminUser.id, `Duyệt báo cáo ID #${reportId}`, `Trạng thái: ${status}. Lý do: ${rejectionReason || "Phê duyệt"}`);

        return res.json({
            success: true,
            message: status === "APPROVED" ? "Phê duyệt báo cáo thành công và đã tự động cập nhật Blacklist!" : "Đã từ chối báo cáo!"
        });
    } catch (err) {
        return res.status(500).json({ success: false, message: "Lỗi cập nhật báo cáo: " + err.message });
    }
});

// =========================================================================
// 3. QUẢN LÝ BLACKLIST (GET, POST, DELETE /api/v1/admin/blacklist)
// =========================================================================
router.get("/blacklist", verifyAdmin, async (req, res) => {
    try {
        const [items] = await pool.query(`SELECT * FROM blacklist ORDER BY id_blacklist DESC`);
        return res.json({ success: true, data: items });
    } catch (err) {
        return res.status(500).json({ success: false, message: "Lỗi lấy Blacklist: " + err.message });
    }
});

router.post("/blacklist", verifyAdmin, async (req, res) => {
    try {
        const { type, value, reason, source } = req.body || {};

        if (!type || !value) {
            return res.status(400).json({ success: false, message: "Vui lòng nhập loại dữ liệu và giá trị!" });
        }

        const [existing] = await pool.execute(`SELECT * FROM blacklist WHERE type = ? AND value = ?`, [type, value]);
        if (existing.length > 0) {
            return res.status(409).json({ success: false, message: "Dữ liệu này đã tồn tại trong Blacklist!" });
        }

        await pool.execute(
            `INSERT INTO blacklist (type, value, source, status, reason) VALUES (?, ?, ?, 'VERIFIED', ?)`,
            [type, value, source || "AdminManualInput", reason || "Quản trị viên thêm thủ công"]
        );

        await logAdminAction(req.adminUser.id, "Thêm Blacklist thủ công", `Thêm ${type}: ${value}`);

        return res.status(201).json({ success: true, message: "Thêm dữ liệu vào Blacklist thành công!" });
    } catch (err) {
        return res.status(500).json({ success: false, message: "Lỗi thêm Blacklist: " + err.message });
    }
});

router.delete("/blacklist/:id", verifyAdmin, async (req, res) => {
    try {
        const id = req.params.id;
        await pool.execute(`DELETE FROM blacklist WHERE id_blacklist = ?`, [id]);
        await logAdminAction(req.adminUser.id, "Xóa Blacklist", `Xóa ID #${id}`);
        return res.json({ success: true, message: "Đã xóa dữ liệu khỏi Blacklist!" });
    } catch (err) {
        return res.status(500).json({ success: false, message: "Lỗi xóa Blacklist: " + err.message });
    }
});

// =========================================================================
// 4. QUẢN LÝ NGƯỜI DÙNG & PHÂN QUYỀN (GET, PUT /api/v1/admin/users)
// =========================================================================
router.get("/users", verifyAdmin, async (req, res) => {
    try {
        const [users] = await pool.query(`SELECT id, username, email, role, is_active, created_at FROM users ORDER BY id DESC`);
        return res.json({ success: true, data: users });
    } catch (err) {
        return res.status(500).json({ success: false, message: "Lỗi lấy danh sách người dùng: " + err.message });
    }
});

router.put("/users/:id/role", verifyAdmin, async (req, res) => {
    try {
        const userId = req.params.id;
        const { role, isActive } = req.body || {};

        if (req.adminUser.role !== "ADMIN") {
            return res.status(403).json({ success: false, message: "Chỉ Admin tối cao mới có quyền phân quyền người dùng!" });
        }

        await pool.execute(
            `UPDATE users SET role = ?, is_active = ? WHERE id = ?`,
            [role || "USER", isActive !== undefined ? isActive : 1, userId]
        );

        await logAdminAction(req.adminUser.id, "Cập nhật quyền người dùng", `User ID #${userId}: Role = ${role}, Active = ${isActive}`);

        return res.json({ success: true, message: "Cập nhật phân quyền người dùng thành công!" });
    } catch (err) {
        return res.status(500).json({ success: false, message: "Lỗi cập nhật người dùng: " + err.message });
    }
});

// =========================================================================
// 5. NHẬT KÝ HOẠT ĐỘNG AUDIT LOGS (GET /api/v1/admin/audit-logs)
// =========================================================================
router.get("/audit-logs", verifyAdmin, async (req, res) => {
    try {
        const [logs] = await pool.query(
            `SELECT al.id, al.admin_id, al.action, al.details, al.ip_address, al.created_at, u.username
             FROM audit_logs al
             LEFT JOIN users u ON al.admin_id = u.id
             ORDER BY al.id DESC LIMIT 100`
        );
        return res.json({ success: true, data: logs });
    } catch (err) {
        return res.status(500).json({ success: false, message: "Lỗi lấy Audit Logs: " + err.message });
    }
});

// =========================================================================
// 6. QUẢN LÝ QUY TẮC DETECTION RULES (GET, PUT /api/v1/admin/rules)
// =========================================================================
router.get("/rules", verifyAdmin, async (req, res) => {
    try {
        const [rules] = await pool.query(`SELECT * FROM detection_rules ORDER BY rule_id ASC`);
        return res.json({ success: true, data: rules });
    } catch (err) {
        return res.status(500).json({ success: false, message: "Lỗi lấy quy tắc: " + err.message });
    }
});

router.put("/rules/:id", verifyAdmin, async (req, res) => {
    try {
        const ruleId = req.params.id;
        const { isActive } = req.body || {};

        await pool.execute(`UPDATE detection_rules SET is_active = ? WHERE rule_id = ?`, [isActive ? 1 : 0, ruleId]);
        await logAdminAction(req.adminUser.id, "Cập nhật Quy Tắc Detection Rule", `Rule ID #${ruleId}: Active = ${isActive}`);

        return res.json({ success: true, message: "Cập nhật trạng thái quy tắc thành công!" });
    } catch (err) {
        return res.status(500).json({ success: false, message: "Lỗi cập nhật quy tắc: " + err.message });
    }
});

module.exports = router;

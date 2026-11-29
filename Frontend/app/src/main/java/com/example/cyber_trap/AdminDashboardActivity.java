package com.example.cyber_trap;

import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.os.Bundle;
import android.view.View;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AlertDialog;
import androidx.appcompat.app.AppCompatActivity;

import com.google.android.material.button.MaterialButton;
import com.google.android.material.card.MaterialCardView;

import com.google.gson.Gson;
import com.google.gson.reflect.TypeToken;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class AdminDashboardActivity extends AppCompatActivity {

    private TextView tvAdminInfo, tvStatUsers, tvStatScans, tvStatPending, tvStatBlacklist, tvAdminSectionTitle;
    private MaterialButton btnAdminLogout, btnTabReports, btnTabBlacklist, btnTabUsers;
    private ProgressBar pbAdminLoading;
    private LinearLayout layoutAdminContentContainer;

    private String adminToken = "";
    private String currentTab = "REPORTS"; // REPORTS, BLACKLIST, USERS

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        // 1. Kiểm tra quyền truy cập bảo mật tại Android (Role ADMIN hoặc MODERATOR)
        if (!UserUtils.isAdmin(this)) {
            Toast.makeText(this, "Quyền truy cập bị từ chối! Chỉ Admin/Moderator mới có quyền mở màn hình này.", Toast.LENGTH_LONG).show();
            Intent intent = new Intent(this, TrangChuActivity.class);
            startActivity(intent);
            finish();
            return;
        }

        setContentView(R.layout.activity_admin_dashboard);

        tvAdminInfo = findViewById(R.id.tvAdminInfo);
        tvStatUsers = findViewById(R.id.tvStatUsers);
        tvStatScans = findViewById(R.id.tvStatScans);
        tvStatPending = findViewById(R.id.tvStatPending);
        tvStatBlacklist = findViewById(R.id.tvStatBlacklist);
        tvAdminSectionTitle = findViewById(R.id.tvAdminSectionTitle);

        btnAdminLogout = findViewById(R.id.btnAdminLogout);
        btnTabReports = findViewById(R.id.btnTabReports);
        btnTabBlacklist = findViewById(R.id.btnTabBlacklist);
        btnTabUsers = findViewById(R.id.btnTabUsers);

        pbAdminLoading = findViewById(R.id.pbAdminLoading);
        layoutAdminContentContainer = findViewById(R.id.layoutAdminContentContainer);

        String username = UserUtils.getLoggedUsername(this);
        String role = UserUtils.getUserRole(this);
        tvAdminInfo.setText("Admin: " + username + " (Role: " + role + ")");

        adminToken = "Bearer " + UserUtils.getAuthToken(this);

        btnAdminLogout.setOnClickListener(v -> {
            UserUtils.saveUserRole(this, "USER");
            Intent intent = new Intent(this, LoginActivity.class);
            startActivity(intent);
            finish();
        });

        btnTabReports.setOnClickListener(v -> switchTab("REPORTS"));
        btnTabBlacklist.setOnClickListener(v -> switchTab("BLACKLIST"));
        btnTabUsers.setOnClickListener(v -> switchTab("USERS"));

        // 2. Yêu cầu đổi mật khẩu ở lần đăng nhập đầu tiên nếu được cờ must_change_password
        if (UserUtils.getMustChangePassword(this)) {
            promptChangePasswordOnFirstLogin(username);
        }

        // 3. Nạp dữ liệu Dashboard
        loadDashboardStats();
        switchTab("REPORTS");
    }

    private void promptChangePasswordOnFirstLogin(String username) {
        AlertDialog.Builder builder = new AlertDialog.Builder(this);
        builder.setTitle("🔐 Yêu cầu đổi mật khẩu lần đầu");
        builder.setMessage("Tài khoản Admin của bạn cần đổi mật khẩu mới để đảm bảo an toàn bảo mật hệ thống.");

        LinearLayout layout = new LinearLayout(this);
        layout.setOrientation(LinearLayout.VERTICAL);
        layout.setPadding(40, 20, 40, 20);

        final EditText etNewPassword = new EditText(this);
        etNewPassword.setHint("Nhập mật khẩu mới");
        layout.addView(etNewPassword);

        builder.setView(layout);
        builder.setCancelable(false);
        builder.setPositiveButton("Đổi mật khẩu", (dialog, which) -> {
            String newPass = etNewPassword.getText().toString().trim();
            if (newPass.length() < 6) {
                Toast.makeText(this, "Mật khẩu phải từ 6 ký tự trở lên!", Toast.LENGTH_SHORT).show();
                promptChangePasswordOnFirstLogin(username);
                return;
            }

            Map<String, Object> body = new HashMap<>();
            body.put("username", username);
            body.put("currentPassword", "151004");
            body.put("newPassword", newPass);

            RetrofitClient.getApiService().changePassword(body).enqueue(new Callback<Map<String, Object>>() {
                @Override
                public void onResponse(Call<Map<String, Object>> call, Response<Map<String, Object>> response) {
                    if (response.isSuccessful()) {
                        UserUtils.saveMustChangePassword(AdminDashboardActivity.this, false);
                        Toast.makeText(AdminDashboardActivity.this, "Đổi mật khẩu Admin thành công!", Toast.LENGTH_LONG).show();
                    } else {
                        Toast.makeText(AdminDashboardActivity.this, "Đổi mật khẩu thất bại!", Toast.LENGTH_SHORT).show();
                    }
                }

                @Override
                public void onFailure(Call<Map<String, Object>> call, Throwable t) {
                    Toast.makeText(AdminDashboardActivity.this, "Lỗi kết nối đổi mật khẩu", Toast.LENGTH_SHORT).show();
                }
            });
        });

        builder.show();
    }

    private void loadDashboardStats() {
        RetrofitClient.getApiService().getAdminDashboard(adminToken).enqueue(new Callback<Map<String, Object>>() {
            @Override
            public void onResponse(Call<Map<String, Object>> call, Response<Map<String, Object>> response) {
                if (response.isSuccessful() && response.body() != null && response.body().get("data") != null) {
                    try {
                        Map<String, Object> data = (Map<String, Object>) response.body().get("data");
                        double u = ((Number) data.get("totalUsers")).doubleValue();
                        double s = ((Number) data.get("totalScans")).doubleValue();
                        double p = ((Number) data.get("pendingReports")).doubleValue();
                        double b = ((Number) data.get("totalBlacklist")).doubleValue();

                        tvStatUsers.setText(String.valueOf((int) u));
                        tvStatScans.setText(String.valueOf((int) s));
                        tvStatPending.setText(String.valueOf((int) p));
                        tvStatBlacklist.setText(String.valueOf((int) b));
                    } catch (Exception ignored) {}
                }
            }

            @Override
            public void onFailure(Call<Map<String, Object>> call, Throwable t) {}
        });
    }

    private void switchTab(String tab) {
        currentTab = tab;
        if ("REPORTS".equals(tab)) {
            tvAdminSectionTitle.setText("📋 Danh sách Báo cáo lừa đảo chờ duyệt");
            loadAdminReports();
        } else if ("BLACKLIST".equals(tab)) {
            tvAdminSectionTitle.setText("🚫 Danh sách Blacklist CSDL");
            loadAdminBlacklist();
        } else if ("USERS".equals(tab)) {
            tvAdminSectionTitle.setText("👤 Danh sách Tài khoản & Phân quyền User");
            loadAdminUsers();
        }
    }

    private void loadAdminReports() {
        pbAdminLoading.setVisibility(View.VISIBLE);
        layoutAdminContentContainer.removeAllViews();

        RetrofitClient.getApiService().getAdminReports(adminToken).enqueue(new Callback<Map<String, Object>>() {
            @Override
            public void onResponse(Call<Map<String, Object>> call, Response<Map<String, Object>> response) {
                pbAdminLoading.setVisibility(View.GONE);
                if (response.isSuccessful() && response.body() != null && response.body().get("data") != null) {
                    List<Map<String, Object>> list = (List<Map<String, Object>>) response.body().get("data");
                    renderReportsList(list);
                } else {
                    Toast.makeText(AdminDashboardActivity.this, "Không thể tải danh sách báo cáo!", Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(Call<Map<String, Object>> call, Throwable t) {
                pbAdminLoading.setVisibility(View.GONE);
                Toast.makeText(AdminDashboardActivity.this, "Lỗi kết nối máy chủ!", Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void renderReportsList(List<Map<String, Object>> reports) {
        layoutAdminContentContainer.removeAllViews();
        if (reports == null || reports.isEmpty()) {
            TextView tvEmpty = new TextView(this);
            tvEmpty.setText("Chưa có báo cáo lừa đảo nào.");
            tvEmpty.setTextColor(Color.GRAY);
            layoutAdminContentContainer.addView(tvEmpty);
            return;
        }

        for (Map<String, Object> r : reports) {
            double id = ((Number) r.get("id")).doubleValue();
            int reportId = (int) id;
            String target = String.valueOf(r.get("target_value"));
            String category = String.valueOf(r.get("scam_category"));
            String desc = String.valueOf(r.get("description"));
            String status = String.valueOf(r.get("status"));

            MaterialCardView card = new MaterialCardView(this);
            card.setRadius(20);
            card.setStrokeColor(Color.parseColor("#E2E8F0"));
            card.setStrokeWidth(2);
            card.setCardElevation(3);

            LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(
                    LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT);
            params.setMargins(0, 0, 0, 24);
            card.setLayoutParams(params);

            LinearLayout layout = new LinearLayout(this);
            layout.setOrientation(LinearLayout.VERTICAL);
            layout.setPadding(32, 32, 32, 32);

            TextView tvTitle = new TextView(this);
            tvTitle.setText("📌 #" + reportId + " - " + target + " (" + category + ")");
            tvTitle.setTextSize(15);
            tvTitle.setTextColor(Color.parseColor("#1B365D"));
            tvTitle.setTypeface(null, android.graphics.Typeface.BOLD);
            layout.addView(tvTitle);

            String sender = r.get("username") != null ? String.valueOf(r.get("username")) : "Người dùng";
            String createdAt = r.get("created_at") != null ? String.valueOf(r.get("created_at")) : "";

            TextView tvDesc = new TextView(this);
            tvDesc.setText("Người gửi: " + sender + " | Ngày gửi: " + createdAt + "\nMô tả: " + desc + "\nTrạng thái: " + status);
            tvDesc.setTextSize(13);
            tvDesc.setTextColor(Color.parseColor("#475467"));
            tvDesc.setPadding(0, 8, 0, 16);
            layout.addView(tvDesc);

            if ("PENDING".equalsIgnoreCase(status) || "NEED_MORE_INFO".equalsIgnoreCase(status)) {
                LinearLayout btnLayout = new LinearLayout(this);
                btnLayout.setOrientation(LinearLayout.HORIZONTAL);

                MaterialButton btnApprove = new MaterialButton(this);
                btnApprove.setText("Duyệt");
                btnApprove.setBackgroundColor(Color.parseColor("#027A48"));
                btnApprove.setOnClickListener(v -> updateReportStatus(reportId, "APPROVED", null));

                MaterialButton btnReject = new MaterialButton(this);
                btnReject.setText("Từ chối");
                btnReject.setBackgroundColor(Color.parseColor("#D32F2F"));
                btnReject.setOnClickListener(v -> promptRejectionReason(reportId, "REJECTED"));

                MaterialButton btnNeedInfo = new MaterialButton(this);
                btnNeedInfo.setText("Yêu cầu BS");
                btnNeedInfo.setBackgroundColor(Color.parseColor("#D97706"));
                btnNeedInfo.setOnClickListener(v -> promptRejectionReason(reportId, "NEED_MORE_INFO"));

                btnLayout.addView(btnApprove);
                btnLayout.addView(btnReject);
                btnLayout.addView(btnNeedInfo);
                layout.addView(btnLayout);
            }

            card.addView(layout);
            layoutAdminContentContainer.addView(card);
        }
    }

    private void promptRejectionReason(int reportId, String status) {
        AlertDialog.Builder builder = new AlertDialog.Builder(this);
        builder.setTitle(status.equals("REJECTED") ? "❌ Lý do từ chối báo cáo" : "⚠️ Yêu cầu bổ sung thông tin");

        final EditText etReason = new EditText(this);
        etReason.setHint("Nhập lý do cụ thể...");
        LinearLayout layout = new LinearLayout(this);
        layout.setOrientation(LinearLayout.VERTICAL);
        layout.setPadding(40, 20, 40, 20);
        layout.addView(etReason);
        builder.setView(layout);

        builder.setPositiveButton("Xác nhận", (dialog, which) -> {
            String reason = etReason.getText().toString().trim();
            updateReportStatus(reportId, status, reason);
        });
        builder.setNegativeButton("Hủy", (dialog, which) -> dialog.dismiss());
        builder.show();
    }

    private void updateReportStatus(int reportId, String status, String rejectionReason) {
        Map<String, Object> body = new HashMap<>();
        body.put("status", status);
        if (rejectionReason != null) {
            body.put("rejectionReason", rejectionReason);
        }

        RetrofitClient.getApiService().updateReportStatus(adminToken, reportId, body).enqueue(new Callback<Map<String, Object>>() {
            @Override
            public void onResponse(Call<Map<String, Object>> call, Response<Map<String, Object>> response) {
                if (response.isSuccessful()) {
                    Toast.makeText(AdminDashboardActivity.this, "Đã cập nhật " + status + " cho báo cáo #" + reportId, Toast.LENGTH_SHORT).show();
                    loadAdminReports();
                    loadDashboardStats();
                } else {
                    Toast.makeText(AdminDashboardActivity.this, "Lỗi phê duyệt báo cáo!", Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(Call<Map<String, Object>> call, Throwable t) {
                Toast.makeText(AdminDashboardActivity.this, "Lỗi kết nối máy chủ!", Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void loadAdminBlacklist() {
        pbAdminLoading.setVisibility(View.VISIBLE);
        layoutAdminContentContainer.removeAllViews();

        RetrofitClient.getApiService().getAdminBlacklist(adminToken).enqueue(new Callback<Map<String, Object>>() {
            @Override
            public void onResponse(Call<Map<String, Object>> call, Response<Map<String, Object>> response) {
                pbAdminLoading.setVisibility(View.GONE);
                if (response.isSuccessful() && response.body() != null && response.body().get("data") != null) {
                    List<Map<String, Object>> list = (List<Map<String, Object>>) response.body().get("data");
                    renderBlacklist(list);
                }
            }

            @Override
            public void onFailure(Call<Map<String, Object>> call, Throwable t) {
                pbAdminLoading.setVisibility(View.GONE);
            }
        });
    }

    private void renderBlacklist(List<Map<String, Object>> list) {
        layoutAdminContentContainer.removeAllViews();
        if (list == null || list.isEmpty()) return;

        for (Map<String, Object> b : list) {
            double id = ((Number) b.get("id_blacklist")).doubleValue();
            int blId = (int) id;
            String type = String.valueOf(b.get("type"));
            String value = String.valueOf(b.get("value"));
            String reason = String.valueOf(b.get("reason"));

            TextView tv = new TextView(this);
            tv.setText("🚫 [" + type + "] " + value + " - " + reason);
            tv.setPadding(16, 16, 16, 16);
            tv.setTextColor(Color.parseColor("#D32F2F"));
            layoutAdminContentContainer.addView(tv);
        }
    }

    private void loadAdminUsers() {
        pbAdminLoading.setVisibility(View.VISIBLE);
        layoutAdminContentContainer.removeAllViews();

        RetrofitClient.getApiService().getAdminUsers(adminToken).enqueue(new Callback<Map<String, Object>>() {
            @Override
            public void onResponse(Call<Map<String, Object>> call, Response<Map<String, Object>> response) {
                pbAdminLoading.setVisibility(View.GONE);
                if (response.isSuccessful() && response.body() != null && response.body().get("data") != null) {
                    List<Map<String, Object>> list = (List<Map<String, Object>>) response.body().get("data");
                    renderUsers(list);
                }
            }

            @Override
            public void onFailure(Call<Map<String, Object>> call, Throwable t) {
                pbAdminLoading.setVisibility(View.GONE);
            }
        });
    }

    private void renderUsers(List<Map<String, Object>> list) {
        layoutAdminContentContainer.removeAllViews();
        if (list == null || list.isEmpty()) return;

        for (Map<String, Object> u : list) {
            String uname = String.valueOf(u.get("username"));
            String email = String.valueOf(u.get("email"));
            String role = String.valueOf(u.get("role"));

            TextView tv = new TextView(this);
            tv.setText("👤 " + uname + " (" + email + ") - Role: " + role);
            tv.setPadding(16, 16, 16, 16);
            tv.setTextColor(Color.parseColor("#1B365D"));
            layoutAdminContentContainer.addView(tv);
        }
    }
}

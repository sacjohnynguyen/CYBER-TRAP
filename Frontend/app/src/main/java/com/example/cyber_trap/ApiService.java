package com.example.cyber_trap;

import retrofit2.Call;
import retrofit2.http.Body;
import retrofit2.http.GET;
import retrofit2.http.Header;
import retrofit2.http.POST;
import retrofit2.http.Path;

public interface ApiService {

    @POST("api/v1/auth/login")
    Call<LoginResponse> login(@Body LoginRequest loginRequest);

    @POST("api/v1/auth/register")
    Call<RegisterResponse> register(@Body RegisterRequest registerRequest);

    // Quét & Tra cứu lừa đảo (SĐT, Email, Link, Nội dung)
    @POST("api/v1/scan")
    Call<ScanResponseWrapper> scanScam(@Body ScanRequest scanRequest);

    // Lấy số liệu thống kê dùng chung thực tế từ CSDL MySQL Backend
    @GET("api/v1/scan/stats")
    Call<java.util.Map<String, Object>> getSystemStats();

    // Gửi báo cáo lừa đảo
    @POST("api/v1/reports")
    Call<ReportPostResponse> createReport(
            @Header("Authorization") String authHeader,
            @Body ReportRequest reportRequest
    );

    // Lấy danh sách lịch sử báo cáo của người dùng theo ID
    @GET("api/v1/reports/user/{id}")
    Call<ReportListResponse> getUserReports(
            @Header("Authorization") String authHeader,
            @Path("id") int userId
    );

    // =========================================================================
    // FORUM POSTS APIS (DÙNG CHUNG CSDL MYSQL TẬP TRUNG)
    // =========================================================================
    @GET("api/v1/posts")
    Call<java.util.Map<String, Object>> getForumPosts();

    @POST("api/v1/posts")
    Call<java.util.Map<String, Object>> createForumPost(
            @Header("Authorization") String token,
            @Body java.util.Map<String, Object> body
    );

    @POST("api/v1/posts/{id}/like")
    Call<java.util.Map<String, Object>> togglePostLike(
            @Header("Authorization") String token,
            @Path("id") int postId
    );

    @retrofit2.http.DELETE("api/v1/posts/{id}")
    Call<java.util.Map<String, Object>> deleteForumPost(
            @Header("Authorization") String token,
            @Path("id") int postId
    );

    @GET("api/v1/posts/{id}/comments")
    Call<java.util.Map<String, Object>> getPostComments(@Path("id") int postId);

    @POST("api/v1/posts/{id}/comments")
    Call<java.util.Map<String, Object>> createPostComment(
            @Header("Authorization") String token,
            @Path("id") int postId,
            @Body java.util.Map<String, Object> body
    );

    // =========================================================================
    // ADMIN BACKEND APIS
    // =========================================================================
    @GET("api/v1/admin/dashboard")
    Call<java.util.Map<String, Object>> getAdminDashboard(@Header("Authorization") String token);

    @GET("api/v1/admin/reports")
    Call<java.util.Map<String, Object>> getAdminReports(@Header("Authorization") String token);

    @retrofit2.http.PUT("api/v1/admin/reports/{id}/status")
    Call<java.util.Map<String, Object>> updateReportStatus(
            @Header("Authorization") String token,
            @Path("id") int reportId,
            @Body java.util.Map<String, Object> body
    );

    @GET("api/v1/admin/blacklist")
    Call<java.util.Map<String, Object>> getAdminBlacklist(@Header("Authorization") String token);

    @POST("api/v1/admin/blacklist")
    Call<java.util.Map<String, Object>> addBlacklistEntry(
            @Header("Authorization") String token,
            @Body java.util.Map<String, Object> body
    );

    @retrofit2.http.DELETE("api/v1/admin/blacklist/{id}")
    Call<java.util.Map<String, Object>> deleteBlacklistEntry(
            @Header("Authorization") String token,
            @Path("id") int id
    );

    @GET("api/v1/admin/users")
    Call<java.util.Map<String, Object>> getAdminUsers(@Header("Authorization") String token);

    @retrofit2.http.PUT("api/v1/admin/users/{id}/role")
    Call<java.util.Map<String, Object>> updateUserRole(
            @Header("Authorization") String token,
            @Path("id") int userId,
            @Body java.util.Map<String, Object> body
    );

    @POST("api/v1/auth/change-password")
    Call<java.util.Map<String, Object>> changePassword(@Body java.util.Map<String, Object> body);
}

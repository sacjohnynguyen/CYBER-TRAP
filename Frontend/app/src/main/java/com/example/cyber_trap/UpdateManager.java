package com.example.cyber_trap;

import android.app.AlertDialog;
import android.app.ProgressDialog;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.os.Handler;
import android.os.Looper;
import android.provider.Settings;
import android.widget.Toast;

import androidx.core.content.FileProvider;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;

public class UpdateManager {

    private static final String GITHUB_RELEASE_API = "https://api.github.com/repos/sacjohnynguyen/CYBER-TRAP/releases/latest";

    /**
     * Tự động kiểm tra phiên bản mới từ GitHub Releases
     */
    public static void checkUpdate(final Context context, final boolean showToastIfLatest) {
        if (context == null) return;

        new Thread(() -> {
            try {
                URL url = new URL(GITHUB_RELEASE_API);
                HttpURLConnection conn = (HttpURLConnection) url.openConnection();
                conn.setRequestMethod("GET");
                conn.setRequestProperty("User-Agent", "CyberTrap-Android-App");
                conn.setRequestProperty("Accept", "application/vnd.github.v3+json");
                conn.setConnectTimeout(5000);
                conn.setReadTimeout(5000);

                if (conn.getResponseCode() == 200) {
                    InputStream is = conn.getInputStream();
                    java.util.Scanner scanner = new java.util.Scanner(is).useDelimiter("\\A");
                    String jsonStr = scanner.hasNext() ? scanner.next() : "";
                    is.close();

                    JSONObject json = new JSONObject(jsonStr);
                    String tagName = json.optString("tag_name", "");
                    String releaseNotes = json.optString("body", "Có phiên bản cập nhật mới với nhiều cải tiến bảo mật.");

                    JSONArray assets = json.optJSONArray("assets");
                    String downloadUrl = null;

                    if (assets != null) {
                        for (int i = 0; i < assets.length(); i++) {
                            JSONObject asset = assets.getJSONObject(i);
                            String assetName = asset.optString("name", "");
                            if (assetName.endsWith(".apk")) {
                                downloadUrl = asset.optString("browser_download_url", null);
                                break;
                            }
                        }
                    }

                    // Lấy phiên bản hiện tại của app
                    PackageInfo pInfo = context.getPackageManager().getPackageInfo(context.getPackageName(), 0);
                    String currentVersion = pInfo.versionName;

                    final String finalDownloadUrl = downloadUrl;
                    final String finalTagName = tagName;
                    final String finalNotes = releaseNotes;

                    boolean isNewer = isVersionNewer(currentVersion, tagName);

                    new Handler(Looper.getMainLooper()).post(() -> {
                        if (isNewer && finalDownloadUrl != null) {
                            showUpdateDialog(context, finalTagName, finalNotes, finalDownloadUrl);
                        } else if (showToastIfLatest) {
                            Toast.makeText(context, "Bạn đang sử dụng phiên bản mới nhất! (v" + currentVersion + ")", Toast.LENGTH_SHORT).show();
                        }
                    });
                } else if (showToastIfLatest) {
                    new Handler(Looper.getMainLooper()).post(() ->
                            Toast.makeText(context, "Không thể kiểm tra phiên bản lúc này.", Toast.LENGTH_SHORT).show()
                    );
                }
            } catch (Exception e) {
                if (showToastIfLatest) {
                    new Handler(Looper.getMainLooper()).post(() ->
                            Toast.makeText(context, "Lỗi kết nối kiểm tra bản cập nhật.", Toast.LENGTH_SHORT).show()
                    );
                }
            }
        }).start();
    }

    /**
     * So sánh xem phiên bản trên GitHub có mới hơn phiên bản hiện tại hay không
     */
    private static boolean isVersionNewer(String currentVersion, String latestTag) {
        if (latestTag == null || latestTag.trim().isEmpty()) return false;
        String cleanCurrent = currentVersion.replaceAll("[^0-9.]", "");
        String cleanLatest = latestTag.replaceAll("[^0-9.]", "");

        String[] currParts = cleanCurrent.split("\\.");
        String[] latestParts = cleanLatest.split("\\.");

        int length = Math.max(currParts.length, latestParts.length);
        for (int i = 0; i < length; i++) {
            int currVal = i < currParts.length && !currParts[i].isEmpty() ? Integer.parseInt(currParts[i]) : 0;
            int latestVal = i < latestParts.length && !latestParts[i].isEmpty() ? Integer.parseInt(latestParts[i]) : 0;
            if (latestVal > currVal) return true;
            if (latestVal < currVal) return false;
        }
        return false;
    }

    /**
     * Hiển thị hộp thoại thông báo cập nhật
     */
    private static void showUpdateDialog(final Context context, String version, String notes, final String apkUrl) {
        new AlertDialog.Builder(context)
                .setTitle("🚀 Có phiên bản cập nhật mới! (" + version + ")")
                .setMessage(notes + "\n\nBạn có muốn tải và cài đặt cập nhật ngay bây giờ?")
                .setPositiveButton("Cập nhật ngay", (dialog, which) -> {
                    checkPermissionAndDownload(context, apkUrl);
                })
                .setNegativeButton("Để sau", null)
                .setCancelable(true)
                .show();
    }

    private static void checkPermissionAndDownload(final Context context, final String apkUrl) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            if (!context.getPackageManager().canRequestPackageInstalls()) {
                Toast.makeText(context, "Vui lòng cấp quyền cài đặt ứng dụng từ nguồn này để tiếp tục cập nhật!", Toast.LENGTH_LONG).show();
                Intent intent = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES);
                intent.setData(Uri.parse("package:" + context.getPackageName()));
                context.startActivity(intent);
                return;
            }
        }
        downloadAndInstallApk(context, apkUrl);
    }

    /**
     * Tải file APK mới từ GitHub Releases và gọi trình cài đặt Android
     */
    private static void downloadAndInstallApk(final Context context, final String apkUrl) {
        final ProgressDialog progressDialog = new ProgressDialog(context);
        progressDialog.setTitle("📥 Đang tải bản cập nhật Cyber Trap...");
        progressDialog.setMessage("Vui lòng chờ trong giây lát...");
        progressDialog.setProgressStyle(ProgressDialog.STYLE_HORIZONTAL);
        progressDialog.setCancelable(false);
        progressDialog.setMax(100);
        progressDialog.show();

        new Thread(() -> {
            try {
                URL url = new URL(apkUrl);
                HttpURLConnection conn = (HttpURLConnection) url.openConnection();
                conn.setRequestProperty("User-Agent", "CyberTrap-Android-App");
                conn.setConnectTimeout(10000);
                conn.setReadTimeout(15000);
                conn.connect();

                int fileLength = conn.getContentLength();
                File downloadDir = context.getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS);
                if (downloadDir != null && !downloadDir.exists()) {
                    downloadDir.mkdirs();
                }

                File apkFile = new File(downloadDir, "CyberTrap-Update.apk");
                if (apkFile.exists()) {
                    apkFile.delete();
                }

                InputStream is = conn.getInputStream();
                FileOutputStream fos = new FileOutputStream(apkFile);

                byte[] buffer = new byte[4096];
                long total = 0;
                int count;

                while ((count = is.read(buffer)) != -1) {
                    total += count;
                    if (fileLength > 0) {
                        final int progress = (int) (total * 100 / fileLength);
                        new Handler(Looper.getMainLooper()).post(() -> progressDialog.setProgress(progress));
                    }
                    fos.write(buffer, 0, count);
                }

                fos.flush();
                fos.close();
                is.close();

                new Handler(Looper.getMainLooper()).post(() -> {
                    progressDialog.dismiss();
                    installApk(context, apkFile);
                });

            } catch (Exception e) {
                new Handler(Looper.getMainLooper()).post(() -> {
                    progressDialog.dismiss();
                    Toast.makeText(context, "Lỗi tải bản cập nhật: " + e.getMessage(), Toast.LENGTH_LONG).show();
                });
            }
        }).start();
    }

    /**
     * Chuyển sang trình cài đặt ứng dụng Android
     */
    public static void installApk(Context context, File apkFile) {
        if (!apkFile.exists()) {
            Toast.makeText(context, "File APK không tồn tại!", Toast.LENGTH_SHORT).show();
            return;
        }

        try {
            Intent intent = new Intent(Intent.ACTION_VIEW);
            Uri apkUri;

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
                apkUri = FileProvider.getUriForFile(context, context.getPackageName() + ".provider", apkFile);
                intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            } else {
                apkUri = Uri.fromFile(apkFile);
            }

            intent.setDataAndType(apkUri, "application/vnd.android.package-archive");
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            context.startActivity(intent);
        } catch (Exception e) {
            Toast.makeText(context, "Không thể mở trình cài đặt APK: " + e.getMessage(), Toast.LENGTH_LONG).show();
        }
    }
}

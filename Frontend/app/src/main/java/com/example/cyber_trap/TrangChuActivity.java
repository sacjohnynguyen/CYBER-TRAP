package com.example.cyber_trap;

import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.widget.LinearLayout;
import android.widget.ScrollView;

import androidx.appcompat.app.AppCompatActivity;
import androidx.constraintlayout.widget.ConstraintLayout;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;

public class TrangChuActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_trangchu);

        // Tự động kiểm tra bản cập nhật mới từ GitHub Releases
        UpdateManager.checkUpdate(this, false);

        View mainView = findViewById(R.id.main);
        if (mainView != null) {
            ViewCompat.setOnApplyWindowInsetsListener(mainView, (v, insets) -> {
                Insets systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars());
                v.setPadding(systemBars.left, systemBars.top, systemBars.right, systemBars.bottom);
                return insets;
            });
        }

        ScrollView scrollView = findViewById(R.id.scrollView);

        ConstraintLayout card1 = findViewById(R.id.card1);
        ConstraintLayout card2 = findViewById(R.id.card2);
        ConstraintLayout card3 = findViewById(R.id.card3);
        ConstraintLayout cardGoiKhanCap = findViewById(R.id.cardGoiKhanCap);

        LinearLayout navHome = findViewById(R.id.navHome);
        LinearLayout navSearch = findViewById(R.id.navSearch);
        LinearLayout navBaoCao = findViewById(R.id.navBaoCao);
        LinearLayout navDienDan = findViewById(R.id.navDienDan);

        if (navHome != null && scrollView != null) {
            navHome.setOnClickListener(v -> scrollView.smoothScrollTo(0, 0));
        }

        if (card1 != null) {
            card1.setOnClickListener(v -> openMainActivityWithTab(1));
        }

        if (navSearch != null) {
            navSearch.setOnClickListener(v -> openMainActivityWithTab(1));
        }

        View.OnClickListener openDienDanListener = v -> {
            Intent intent = new Intent(TrangChuActivity.this, NewsFeedActivity.class);
            startActivity(intent);
        };

        if (card2 != null) {
            card2.setOnClickListener(openDienDanListener);
        }

        if (navDienDan != null) {
            navDienDan.setOnClickListener(openDienDanListener);
        }

        View.OnClickListener openBaoCaoListener = v -> {
            Intent intent = new Intent(TrangChuActivity.this, BaoCaoActivity.class);
            startActivity(intent);
        };

        if (card3 != null) {
            card3.setOnClickListener(openBaoCaoListener);
        }

        if (navBaoCao != null) {
            navBaoCao.setOnClickListener(openBaoCaoListener);
        }

        View.OnClickListener callListener = v -> {
            Intent callIntent = new Intent(Intent.ACTION_DIAL);
            callIntent.setData(Uri.parse("tel:0692345860"));
            startActivity(callIntent);
        };

        if (cardGoiKhanCap != null) {
            cardGoiKhanCap.setOnClickListener(callListener);
        }
        View navProfile = findViewById(R.id.navProfile);
        if (navProfile != null) {
            navProfile.setOnClickListener(v -> {
                Intent intent = new Intent(this, ProfileActivity.class);
                startActivity(intent);
            });
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        loadDynamicStats();
    }

    private void loadDynamicStats() {
        android.widget.TextView tvStat1Val = findViewById(R.id.tvStat1Val);
        android.widget.TextView tvStat2Val = findViewById(R.id.tvStat2Val);
        android.widget.TextView tvStat3Val = findViewById(R.id.tvStat3Val);

        RetrofitClient.getApiService().getSystemStats().enqueue(new retrofit2.Callback<java.util.Map<String, Object>>() {
            @Override
            public void onResponse(retrofit2.Call<java.util.Map<String, Object>> call, retrofit2.Response<java.util.Map<String, Object>> response) {
                if (response.isSuccessful() && response.body() != null && response.body().get("data") != null) {
                    try {
                        java.util.Map<String, Object> data = (java.util.Map<String, Object>) response.body().get("data");
                        double reportsToday = ((Number) data.get("todayReports")).doubleValue();
                        double blockedNumbers = ((Number) data.get("blockedNumbers")).doubleValue();
                        double totalUsers = ((Number) data.get("totalUsers")).doubleValue();

                        if (tvStat1Val != null) tvStat1Val.setText(String.valueOf((int) reportsToday));
                        if (tvStat2Val != null) tvStat2Val.setText(String.valueOf((int) blockedNumbers));
                        if (tvStat3Val != null) tvStat3Val.setText(String.valueOf((int) totalUsers));
                    } catch (Exception ignored) {}
                }
            }

            @Override
            public void onFailure(retrofit2.Call<java.util.Map<String, Object>> call, Throwable t) {}
        });
    }

    private void openMainActivityWithTab(int tabIndex) {
        Intent intent = new Intent(TrangChuActivity.this, GiaoDienTraCuu.class);
        intent.putExtra("TAB_INDEX", tabIndex);
        startActivity(intent);
    }
}
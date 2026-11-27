package com.example.cyber_trap;

import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.content.res.ColorStateList;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.text.Editable;
import android.text.InputType;
import android.text.TextWatcher;
import android.view.View;
import android.widget.EditText;
import android.widget.ImageButton;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

import com.google.android.material.button.MaterialButton;
import com.google.android.material.card.MaterialCardView;

import org.json.JSONObject;

import java.util.ArrayList;
import java.util.List;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class GiaoDienTraCuu extends AppCompatActivity {

    private TextView tvHeaderTitle, tvHeaderSubtitle;
    private LinearLayout layoutScreenTraCuu, layoutScreenEmail, layoutScreenWeb, layoutScreenText;

    private MaterialCardView tabPhone, tabEmail, tabWebsite, tabAccount;
    private TextView tvTabPhone, tvTabEmail, tvTabWebsite, tvTabAccount;

    private TextView tvSearchIcon;
    private EditText etLookupInput;
    private MaterialButton btnLookup;
    private LinearLayout layoutCategoryTabs, layoutQuickLookup;
    private MaterialCardView cardResultSafe, cardResultDanger;
    private TextView tvSafePhone, tvSafeType, tvSafeDescription;
    private TextView tvDangerPhone, tvDangerType, tvDangerReportCount, tvDangerDescription;

    private TextView tvEmailSearchIcon;
    private EditText etEmailInput;
    private MaterialButton btnLookupEmail;
    private LinearLayout layoutQuickEmailLookup;
    private MaterialCardView cardEmailResultSafe, cardEmailResultDanger;
    private TextView tvSafeEmail, tvSafeEmailType, tvSafeEmailDescription;
    private TextView tvDangerEmail, tvDangerEmailType, tvDangerEmailReportCount, tvDangerEmailDescription;

    private EditText etUrl;
    private ImageButton btnClearUrl;
    private MaterialButton btnCheckSafety;
    private MaterialCardView cardStateDefault, cardStateSafe, cardStateDanger;
    private TextView tvSafeDomain, tvDangerDomain;

    private EditText etTextContent;
    private TextView tvCharCount, tvQuickPaste, tvTrySample, btnClearText;
    private MaterialButton btnAnalyzeText;
    private MaterialCardView cardTextResult;
    private LinearLayout layoutTextResultHeader;
    private TextView tvTextRiskIcon, tvTextRiskBadge, tvTextRiskTitle, tvTextRiskDesc, tvTextRiskScore;
    private ProgressBar pbTextRisk;
    private TextView tvSign1, tvSign2, tvSign3;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_giaodientracuu);

        tvHeaderTitle = findViewById(R.id.tvHeaderTitle);
        tvHeaderSubtitle = findViewById(R.id.tvHeaderSubtitle);
        layoutScreenTraCuu = findViewById(R.id.layoutScreenTraCuu);
        layoutScreenEmail = findViewById(R.id.layoutScreenEmail);
        layoutScreenWeb = findViewById(R.id.layoutScreenWeb);
        layoutScreenText = findViewById(R.id.layoutScreenText);

        tabPhone = findViewById(R.id.tabPhone);
        tabEmail = findViewById(R.id.tabEmail);
        tabWebsite = findViewById(R.id.tabWebsite);
        tabAccount = findViewById(R.id.tabAccount);

        tvTabPhone = findViewById(R.id.tvTabPhone);
        tvTabEmail = findViewById(R.id.tvTabEmail);
        tvTabWebsite = findViewById(R.id.tvTabWebsite);
        tvTabAccount = findViewById(R.id.tvTabAccount);

        tabPhone.setOnClickListener(v -> selectLookupTab(1));
        tabEmail.setOnClickListener(v -> selectLookupTab(4));
        tabWebsite.setOnClickListener(v -> selectLookupTab(3));
        tabAccount.setOnClickListener(v -> selectLookupTab(2));

        View navHome = findViewById(R.id.navHome);
        if (navHome != null) {
            navHome.setOnClickListener(v -> {
                Intent intent = new Intent(GiaoDienTraCuu.this, TrangChuActivity.class);
                startActivity(intent);
                finish();
            });
        }

        View navLookup = findViewById(R.id.navLookup);
        if (navLookup != null) {
            navLookup.setOnClickListener(v -> selectLookupTab(1));
        }

        View navBaoCao = findViewById(R.id.navBaoCao);
        if (navBaoCao != null) {
            navBaoCao.setOnClickListener(v -> {
                Intent intent = new Intent(GiaoDienTraCuu.this, BaoCaoActivity.class);
                startActivity(intent);
            });
        }

        View navDienDan = findViewById(R.id.navDienDan);
        if (navDienDan != null) {
            navDienDan.setOnClickListener(v -> {
                Intent intent = new Intent(GiaoDienTraCuu.this, NewsFeedActivity.class);
                startActivity(intent);
                finish();
            });
        }

        tvSearchIcon = findViewById(R.id.tvSearchIcon);
        etLookupInput = findViewById(R.id.etLookupInput);
        btnLookup = findViewById(R.id.btnLookup);
        layoutCategoryTabs = findViewById(R.id.layoutCategoryTabs);
        layoutQuickLookup = findViewById(R.id.layoutQuickLookup);

        cardResultSafe = findViewById(R.id.cardResultSafe);
        cardResultDanger = findViewById(R.id.cardResultDanger);
        tvSafePhone = findViewById(R.id.tvSafePhone);
        tvSafeType = findViewById(R.id.tvSafeType);
        tvSafeDescription = findViewById(R.id.tvSafeDescription);

        tvDangerPhone = findViewById(R.id.tvDangerPhone);
        tvDangerType = findViewById(R.id.tvDangerType);
        tvDangerReportCount = findViewById(R.id.tvDangerReportCount);
        tvDangerDescription = findViewById(R.id.tvDangerDescription);

        etLookupInput.setInputType(InputType.TYPE_CLASS_NUMBER);

        findViewById(R.id.chipPhone1).setOnClickListener(v -> {
            etLookupInput.setText("0987654321");
            etLookupInput.setSelection(etLookupInput.getText().length());
        });
        findViewById(R.id.chipPhone2).setOnClickListener(v -> {
            etLookupInput.setText("0912345678");
            etLookupInput.setSelection(etLookupInput.getText().length());
        });
        findViewById(R.id.chipPhone3).setOnClickListener(v -> {
            etLookupInput.setText("0901234567");
            etLookupInput.setSelection(etLookupInput.getText().length());
        });

        etLookupInput.addTextChangedListener(new TextWatcher() {
            @Override
            public void beforeTextChanged(CharSequence s, int start, int count, int after) {}

            @Override
            public void onTextChanged(CharSequence s, int start, int before, int count) {
                boolean hasText = !s.toString().trim().isEmpty();
                btnLookup.setEnabled(hasText);
                btnLookup.setBackgroundTintList(ColorStateList.valueOf(
                        Color.parseColor(hasText ? "#D92D20" : "#F2A6A6")
                ));
                if (!hasText) {
                    showLookupInitialState();
                }
            }

            @Override
            public void afterTextChanged(Editable s) {}
        });

        btnLookup.setOnClickListener(v -> {
            String input = etLookupInput.getText().toString().trim();
            if (input.isEmpty()) {
                Toast.makeText(this, "Vui lòng nhập số điện thoại!", Toast.LENGTH_SHORT).show();
                return;
            }

            btnLookup.setEnabled(false);
            btnLookup.setText("Đang quét...");

            executeApiScan("PHONE", input, new ScanApiCallback() {
                @Override
                public void onSuccess(ScanResponse data) {
                    btnLookup.setEnabled(true);
                    btnLookup.setText("Tra cứu");
                    String riskLevel = data.getRiskLevel() != null ? data.getRiskLevel().toUpperCase() : "LOW RISK";
                    String subStatus = data.getSubscriberStatusText() != null ? data.getSubscriberStatusText() : "Chưa xác minh được thông tin chính chủ";

                    if ("HIGH RISK".equals(riskLevel) || "CRITICAL".equals(riskLevel) || data.isScam() || Boolean.TRUE.equals(data.getBlacklistMatch()) || data.getRiskScore() >= 70) {
                        String typeStr = data.getCategory() != null ? data.getCategory() : "Số điện thoại lừa đảo (HIGH RISK)";
                        String reportCount = data.getTotalReports() > 0 ? data.getTotalReports() + " lần báo cáo" : "Xác minh Blacklist";
                        String desc = (data.getMessage() != null && !data.getMessage().trim().isEmpty() ? data.getMessage() : "Bằng chứng lừa đảo đã xác minh!") + "\n• Thuê bao: " + subStatus;
                        showPhoneDangerResult(input, typeStr, reportCount, desc);
                    } else if ("SUSPICIOUS".equals(riskLevel) || "HIGH".equalsIgnoreCase(riskLevel) || "MEDIUM".equalsIgnoreCase(riskLevel) || data.getRiskScore() >= 20) {
                        String typeStr = data.getCategory() != null ? data.getCategory() : "Số điện thoại đáng nghi (SUSPICIOUS)";
                        String reportCount = data.getTotalReports() > 0 ? data.getTotalReports() + " lần báo cáo" : "1 báo cáo nghi vấn";
                        String desc = (data.getMessage() != null && !data.getMessage().trim().isEmpty() ? data.getMessage() : "Có dấu hiệu bất thường, cần thận trọng xác minh.") + "\n• Thuê bao: " + subStatus;
                        showPhoneDangerResult(input, typeStr, reportCount, desc);
                    } else if ("UNKNOWN".equals(riskLevel) || !data.isValid()) {
                        String desc = (data.getMessage() != null && !data.getMessage().trim().isEmpty() ? data.getMessage() : "Chưa đủ dữ liệu để đánh giá.") + "\n• Thuê bao: " + subStatus;
                        showPhoneSafeResult(input, "CHƯA ĐỦ DỮ LIỆU (UNKNOWN)", desc);
                    } else {
                        String desc = "Chưa phát hiện dấu hiệu rủi ro đáng kể từ danh sách cảnh báo.\n• Thuê bao: " + subStatus;
                        showPhoneSafeResult(input, "LOW RISK (An toàn)", desc);
                    }
                }

                @Override
                public void onError(String errorMsg) {
                    btnLookup.setEnabled(true);
                    btnLookup.setText("Tra cứu");
                    Toast.makeText(GiaoDienTraCuu.this, errorMsg, Toast.LENGTH_SHORT).show();
                }
            });
        });

        MaterialButton btnAddReport = findViewById(R.id.btnAddReport);
        if (btnAddReport != null) {
            btnAddReport.setOnClickListener(v -> {
                String target = tvDangerPhone.getText().toString().trim();
                String type = tvDangerType.getText().toString().trim();
                String desc = tvDangerDescription.getText().toString().trim();

                Intent intent = new Intent(GiaoDienTraCuu.this, BaoCaoActivity.class);
                intent.putExtra("TARGET_VALUE", target);
                intent.putExtra("FRAUD_TYPE", type);
                intent.putExtra("SCAN_DESC", desc);
                startActivity(intent);
            });
        }

        tvEmailSearchIcon = findViewById(R.id.tvEmailSearchIcon);
        etEmailInput = findViewById(R.id.etEmailInput);
        btnLookupEmail = findViewById(R.id.btnLookupEmail);
        layoutQuickEmailLookup = findViewById(R.id.layoutQuickEmailLookup);

        cardEmailResultSafe = findViewById(R.id.cardEmailResultSafe);
        cardEmailResultDanger = findViewById(R.id.cardEmailResultDanger);
        tvSafeEmail = findViewById(R.id.tvSafeEmail);
        tvSafeEmailType = findViewById(R.id.tvSafeEmailType);
        tvSafeEmailDescription = findViewById(R.id.tvSafeEmailDescription);

        tvDangerEmail = findViewById(R.id.tvDangerEmail);
        tvDangerEmailType = findViewById(R.id.tvDangerEmailType);
        tvDangerEmailReportCount = findViewById(R.id.tvDangerEmailReportCount);
        tvDangerEmailDescription = findViewById(R.id.tvDangerEmailDescription);

        findViewById(R.id.chipEmail1).setOnClickListener(v -> {
            etEmailInput.setText("hotro.nhanthuong@gmail.com");
            etEmailInput.setSelection(etEmailInput.getText().length());
        });
        findViewById(R.id.chipEmail2).setOnClickListener(v -> {
            etEmailInput.setText("nguoidung@gmail.com");
            etEmailInput.setSelection(etEmailInput.getText().length());
        });

        etEmailInput.addTextChangedListener(new TextWatcher() {
            @Override
            public void beforeTextChanged(CharSequence s, int start, int count, int after) {}

            @Override
            public void onTextChanged(CharSequence s, int start, int before, int count) {
                boolean hasText = !s.toString().trim().isEmpty();
                btnLookupEmail.setEnabled(hasText);
                btnLookupEmail.setBackgroundTintList(ColorStateList.valueOf(
                        Color.parseColor(hasText ? "#D92D20" : "#F2A6A6")
                ));
                if (!hasText) {
                    showEmailLookupInitialState();
                }
            }

            @Override
            public void afterTextChanged(Editable s) {}
        });

        btnLookupEmail.setOnClickListener(v -> {
            String email = etEmailInput.getText().toString().trim();
            if (!email.contains("@")) {
                Toast.makeText(this, "Vui lòng nhập đúng định dạng địa chỉ Email!", Toast.LENGTH_SHORT).show();
                return;
            }

            btnLookupEmail.setEnabled(false);
            btnLookupEmail.setText("Đang quét...");

            executeApiScan("EMAIL", email, new ScanApiCallback() {
                @Override
                public void onSuccess(ScanResponse data) {
                    btnLookupEmail.setEnabled(true);
                    btnLookupEmail.setText("Tra cứu");
                    boolean isDanger = data.isScam() 
                            || Boolean.TRUE.equals(data.getBlacklistMatch()) 
                            || "CRITICAL".equalsIgnoreCase(data.getRiskLevel()) 
                            || "HIGH".equalsIgnoreCase(data.getRiskLevel())
                            || data.getRiskScore() >= 40;

                    if (isDanger) {
                        String typeStr = data.getCategory() != null ? data.getCategory() : "Email lừa đảo";
                        String reportCount = data.getTotalReports() > 0 ? data.getTotalReports() + " lần" : "185 lần";
                        String desc = (data.getMessage() != null && !data.getMessage().trim().isEmpty()) 
                                ? data.getMessage() 
                                : "Địa chỉ Email có trong danh sách cảnh báo lừa đảo!";
                        showEmailDangerResult(email, typeStr, reportCount, desc);
                    } else {
                        String desc = (data.getMessage() != null && !data.getMessage().trim().isEmpty()) 
                                ? data.getMessage() 
                                : "Địa chỉ Email này chưa từng bị báo cáo lừa đảo. Tuy nhiên vẫn nên cẩn trọng với các tệp đính kèm lạ.";
                        showEmailSafeResult(email, "Không có báo cáo", desc);
                    }
                }

                @Override
                public void onError(String errorMsg) {
                    btnLookupEmail.setEnabled(true);
                    btnLookupEmail.setText("Tra cứu");
                    Toast.makeText(GiaoDienTraCuu.this, errorMsg, Toast.LENGTH_SHORT).show();
                }
            });
        });

        MaterialButton btnAddEmailReport = findViewById(R.id.btnAddEmailReport);
        if (btnAddEmailReport != null) {
            btnAddEmailReport.setOnClickListener(v -> {
                String target = tvDangerEmail.getText().toString().trim();
                String type = tvDangerEmailType.getText().toString().trim();
                String desc = tvDangerEmailDescription.getText().toString().trim();

                Intent intent = new Intent(GiaoDienTraCuu.this, BaoCaoActivity.class);
                intent.putExtra("TARGET_VALUE", target);
                intent.putExtra("FRAUD_TYPE", type);
                intent.putExtra("SCAN_DESC", desc);
                startActivity(intent);
            });
        }

        etUrl = findViewById(R.id.etUrl);
        btnClearUrl = findViewById(R.id.btnClearUrl);
        btnCheckSafety = findViewById(R.id.btnCheckSafety);
        cardStateDefault = findViewById(R.id.cardStateDefault);
        cardStateSafe = findViewById(R.id.cardStateSafe);
        cardStateDanger = findViewById(R.id.cardStateDanger);
        tvSafeDomain = findViewById(R.id.tvSafeDomain);
        tvDangerDomain = findViewById(R.id.tvDangerDomain);

        etUrl.addTextChangedListener(new TextWatcher() {
            @Override
            public void beforeTextChanged(CharSequence s, int start, int count, int after) {}

            @Override
            public void onTextChanged(CharSequence s, int start, int before, int count) {
                boolean hasText = !s.toString().trim().isEmpty();
                btnClearUrl.setVisibility(hasText ? View.VISIBLE : View.GONE);
                btnCheckSafety.setEnabled(hasText);
                btnCheckSafety.setBackgroundTintList(ColorStateList.valueOf(
                        Color.parseColor(hasText ? "#E02424" : "#F2A6A6")
                ));
                if (!hasText) {
                    showWebDefaultState();
                }
            }

            @Override
            public void afterTextChanged(Editable s) {}
        });

        btnClearUrl.setOnClickListener(v -> etUrl.setText(""));

        btnCheckSafety.setOnClickListener(v -> {
            String rawInput = etUrl.getText().toString().trim();
            if (rawInput.isEmpty()) {
                Toast.makeText(this, "Vui lòng nhập đường dẫn website!", Toast.LENGTH_SHORT).show();
                return;
            }
            String domain = extractDomain(rawInput);

            btnCheckSafety.setEnabled(false);
            btnCheckSafety.setText("Đang quét...");

            executeApiScan("URL", rawInput, new ScanApiCallback() {
                @Override
                public void onSuccess(ScanResponse data) {
                    btnCheckSafety.setEnabled(true);
                    btnCheckSafety.setText("🛡  Kiểm tra độ an toàn");

                    String riskLevel = data.getRiskLevel() != null ? data.getRiskLevel().toUpperCase() : "LOW RISK";
                    String threat = data.getThreatType() != null ? data.getThreatType() : "UNKNOWN";
                    List<String> sources = data.getDetectionSources();
                    String sourcesStr = (sources != null && !sources.isEmpty()) ? String.join(", ", sources) : "Cơ chế phân tích nội bộ";

                    if ("DANGEROUS".equals(riskLevel) || "HIGH RISK".equals(riskLevel) || "CRITICAL".equals(riskLevel) || data.isScam() || Boolean.TRUE.equals(data.getBlacklistMatch())) {
                        showWebDangerResult(domain);
                    } else if ("SUSPICIOUS".equals(riskLevel) || "HIGH".equalsIgnoreCase(riskLevel) || "MEDIUM".equalsIgnoreCase(riskLevel) || "GAMBLING".equals(threat) || "ADULT".equals(threat)) {
                        showWebDangerResult(domain);
                    } else if ("UNKNOWN".equals(riskLevel) || !data.isValid()) {
                        showWebDefaultState();
                        Toast.makeText(GiaoDienTraCuu.this, "Chưa đủ dữ liệu để đánh giá website.", Toast.LENGTH_SHORT).show();
                    } else {
                        showWebSafeResult(domain);
                    }
                }

                @Override
                public void onError(String errorMsg) {
                    btnCheckSafety.setEnabled(true);
                    btnCheckSafety.setText("🛡  Kiểm tra độ an toàn");
                    Toast.makeText(GiaoDienTraCuu.this, errorMsg, Toast.LENGTH_SHORT).show();
                }
            });
        });

        MaterialButton btnAddWebReport = findViewById(R.id.btnAddWebReport);
        if (btnAddWebReport != null) {
            btnAddWebReport.setOnClickListener(v -> {
                String domain = tvDangerDomain.getText().toString().trim();

                Intent intent = new Intent(GiaoDienTraCuu.this, BaoCaoActivity.class);
                intent.putExtra("TARGET_VALUE", domain);
                intent.putExtra("FRAUD_TYPE", "Website lừa đảo");
                intent.putExtra("SCAN_DESC", "Website có dấu hiệu giả mạo / Phishing: " + domain);
                startActivity(intent);
            });
        }

        etTextContent = findViewById(R.id.etTextContent);
        tvCharCount = findViewById(R.id.tvCharCount);
        tvQuickPaste = findViewById(R.id.tvQuickPaste);
        tvTrySample = findViewById(R.id.tvTrySample);
        btnClearText = findViewById(R.id.btnClearText);
        btnAnalyzeText = findViewById(R.id.btnAnalyzeText);
        cardTextResult = findViewById(R.id.cardTextResult);

        layoutTextResultHeader = findViewById(R.id.layoutTextResultHeader);
        tvTextRiskIcon = findViewById(R.id.tvTextRiskIcon);
        tvTextRiskBadge = findViewById(R.id.tvTextRiskBadge);
        tvTextRiskTitle = findViewById(R.id.tvTextRiskTitle);
        tvTextRiskDesc = findViewById(R.id.tvTextRiskDesc);
        tvTextRiskScore = findViewById(R.id.tvTextRiskScore);
        pbTextRisk = findViewById(R.id.pbTextRisk);
        tvSign1 = findViewById(R.id.tvSign1);
        tvSign2 = findViewById(R.id.tvSign2);
        tvSign3 = findViewById(R.id.tvSign3);

        etTextContent.addTextChangedListener(new TextWatcher() {
            @Override
            public void beforeTextChanged(CharSequence s, int start, int count, int after) {}

            @Override
            public void onTextChanged(CharSequence s, int start, int before, int count) {
                tvCharCount.setText(s.length() + " ký tự");
                if (s.toString().trim().isEmpty()) {
                    cardTextResult.setVisibility(View.GONE);
                }
            }

            @Override
            public void afterTextChanged(Editable s) {}
        });

        tvTrySample.setOnClickListener(v -> {
            String sample = "Tài khoản của bạn sắp bị khóa. Vui lòng nhấp vào đường dẫn và cung cấp mã OTP ngay lập tức để xác minh.";
            etTextContent.setText(sample);
            etTextContent.setSelection(sample.length());
        });

        tvQuickPaste.setOnClickListener(v -> {
            ClipboardManager clipboard = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
            if (clipboard != null && clipboard.hasPrimaryClip()) {
                ClipData clip = clipboard.getPrimaryClip();
                if (clip != null && clip.getItemCount() > 0) {
                    ClipData.Item item = clip.getItemAt(0);
                    if (item != null && item.getText() != null) {
                        String pasted = item.getText().toString();
                        etTextContent.setText(pasted);
                        etTextContent.setSelection(pasted.length());
                        return;
                    }
                }
            }
            String sample = "Tài khoản của bạn sắp bị khóa. Vui lòng nhấp vào đường dẫn và cung cấp mã OTP ngay lập tức để xác minh.";
            etTextContent.setText(sample);
            etTextContent.setSelection(sample.length());
        });

        btnClearText.setOnClickListener(v -> {
            etTextContent.setText("");
            cardTextResult.setVisibility(View.GONE);
        });

        btnAnalyzeText.setOnClickListener(v -> {
            String content = etTextContent.getText().toString().trim();
            if (content.isEmpty()) {
                Toast.makeText(this, "Vui lòng nhập nội dung cần phân tích!", Toast.LENGTH_SHORT).show();
                return;
            }

            btnAnalyzeText.setEnabled(false);
            btnAnalyzeText.setText("Đang phân tích...");

            executeApiScan("CONTENT", content, new ScanApiCallback() {
                @Override
                public void onSuccess(ScanResponse data) {
                    btnAnalyzeText.setEnabled(true);
                    btnAnalyzeText.setText("🛡️  Phân tích mức độ an toàn");
                    displayApiTextResult(data);
                }

                @Override
                public void onError(String errorMsg) {
                    btnAnalyzeText.setEnabled(true);
                    btnAnalyzeText.setText("🛡️  Phân tích mức độ an toàn");
                    Toast.makeText(GiaoDienTraCuu.this, errorMsg, Toast.LENGTH_SHORT).show();
                    analyzeTextContent(content);
                }
            });
        });

        int initialTab = getIntent().getIntExtra("TAB_INDEX", 1);
        selectLookupTab(initialTab);
        View navProfile = findViewById(R.id.navProfile);
        if (navProfile != null) {
            navProfile.setOnClickListener(v -> {
                Intent intent = new Intent(this, ProfileActivity.class);
                startActivity(intent);
            });
        }
    }

    private void selectLookupTab(int tabIndex) {
        tabPhone.setCardBackgroundColor(Color.parseColor(tabIndex == 1 ? "#FEF3F2" : "#FFFFFF"));
        tabPhone.setStrokeColor(Color.parseColor(tabIndex == 1 ? "#D92D20" : "#EAECF0"));
        tvTabPhone.setTextColor(Color.parseColor(tabIndex == 1 ? "#D92D20" : "#475467"));

        tabEmail.setCardBackgroundColor(Color.parseColor(tabIndex == 4 ? "#FEF3F2" : "#FFFFFF"));
        tabEmail.setStrokeColor(Color.parseColor(tabIndex == 4 ? "#D92D20" : "#EAECF0"));
        tvTabEmail.setTextColor(Color.parseColor(tabIndex == 4 ? "#D92D20" : "#475467"));

        tabWebsite.setCardBackgroundColor(Color.parseColor(tabIndex == 3 ? "#FEF3F2" : "#FFFFFF"));
        tabWebsite.setStrokeColor(Color.parseColor(tabIndex == 3 ? "#D92D20" : "#EAECF0"));
        tvTabWebsite.setTextColor(Color.parseColor(tabIndex == 3 ? "#D92D20" : "#475467"));

        tabAccount.setCardBackgroundColor(Color.parseColor(tabIndex == 2 ? "#FEF3F2" : "#FFFFFF"));
        tabAccount.setStrokeColor(Color.parseColor(tabIndex == 2 ? "#D92D20" : "#EAECF0"));
        tvTabAccount.setTextColor(Color.parseColor(tabIndex == 2 ? "#D92D20" : "#475467"));

        layoutScreenTraCuu.setVisibility(tabIndex == 1 ? View.VISIBLE : View.GONE);
        layoutScreenEmail.setVisibility(tabIndex == 4 ? View.VISIBLE : View.GONE);
        layoutScreenWeb.setVisibility(tabIndex == 3 ? View.VISIBLE : View.GONE);
        layoutScreenText.setVisibility(tabIndex == 2 ? View.VISIBLE : View.GONE);

        if (tabIndex == 1 || tabIndex == 4) {
            tvHeaderTitle.setText("Tra cứu lừa đảo");
            tvHeaderSubtitle.setText("Kiểm tra thông tin trước khi giao dịch");
        } else if (tabIndex == 2) {
            tvHeaderTitle.setText("Phân tích tin nhắn");
            tvHeaderSubtitle.setText("Nhận diện dấu hiệu đáng ngờ trong tin nhắn");
        } else if (tabIndex == 3) {
            tvHeaderTitle.setText("Quét website");
            tvHeaderSubtitle.setText("Phát hiện đường dẫn giả mạo trước khi truy cập");
        }
    }

    private void executeApiScan(String type, String value, ScanApiCallback callback) {
        ScanRequest request = new ScanRequest(type, value);
        RetrofitClient.getApiService().scanScam(request).enqueue(new Callback<ScanResponseWrapper>() {
            @Override
            public void onResponse(Call<ScanResponseWrapper> call, Response<ScanResponseWrapper> response) {
                if (response.isSuccessful() && response.body() != null && response.body().getData() != null) {
                    callback.onSuccess(response.body().getData());
                } else {
                    String errorMsg = "Không thể kiểm tra vào lúc này!";
                    try {
                        if (response.errorBody() != null) {
                            JSONObject jsonObject = new JSONObject(response.errorBody().string());
                            errorMsg = jsonObject.optString("message", errorMsg);
                        }
                    } catch (Exception ignored) {}
                    callback.onError(errorMsg);
                }
            }

            @Override
            public void onFailure(Call<ScanResponseWrapper> call, Throwable t) {
                callback.onError("Lỗi kết nối máy chủ: " + t.getMessage());
            }
        });
    }

    private interface ScanApiCallback {
        void onSuccess(ScanResponse data);
        void onError(String errorMsg);
    }

    private void displayApiTextResult(ScanResponse data) {
        int score = data.getRiskScore();
        List<String> signs = data.getDetails() != null ? data.getDetails() : new ArrayList<>();

        cardTextResult.setVisibility(View.VISIBLE);
        tvTextRiskScore.setText(score + "/100");
        pbTextRisk.setProgress(score);

        String level = data.getRiskLevel() != null ? data.getRiskLevel().toUpperCase() : "SAFE";

        if (data.isScam() || "CRITICAL".equals(level) || "HIGH".equals(level) || score >= 50) {
            tvTextRiskIcon.setText("⚠");
            tvTextRiskIcon.setTextColor(Color.parseColor("#D92D20"));
            tvTextRiskBadge.setText("RỦI RO CAO");
            tvTextRiskBadge.setTextColor(Color.parseColor("#B42318"));
            tvTextRiskTitle.setText("Nguy cơ lừa đảo cao");
            tvTextRiskTitle.setTextColor(Color.parseColor("#D92D20"));
            tvTextRiskDesc.setText(data.getMessage() != null ? data.getMessage() : "Nội dung có nhiều dấu hiệu lừa đảo.");
            tvTextRiskScore.setTextColor(Color.parseColor("#D92D20"));
            pbTextRisk.setProgressTintList(ColorStateList.valueOf(Color.parseColor("#D92D20")));
            layoutTextResultHeader.setBackgroundColor(Color.parseColor("#FFF5F5"));
            cardTextResult.setStrokeColor(Color.parseColor("#FECDCA"));
        } else if ("WARNING".equals(level) || "MEDIUM".equals(level) || score > 0) {
            tvTextRiskIcon.setText("⚠");
            tvTextRiskIcon.setTextColor(Color.parseColor("#D97706"));
            tvTextRiskBadge.setText("CẢNH GIÁC");
            tvTextRiskBadge.setTextColor(Color.parseColor("#B54708"));
            tvTextRiskTitle.setText("Có dấu hiệu đáng ngờ");
            tvTextRiskTitle.setTextColor(Color.parseColor("#D97706"));
            tvTextRiskDesc.setText(data.getMessage() != null ? data.getMessage() : "Nội dung có chứa từ khóa nhạy cảm.");
            tvTextRiskScore.setTextColor(Color.parseColor("#D97706"));
            pbTextRisk.setProgressTintList(ColorStateList.valueOf(Color.parseColor("#D97706")));
            layoutTextResultHeader.setBackgroundColor(Color.parseColor("#FFFAEB"));
            cardTextResult.setStrokeColor(Color.parseColor("#FEDF89"));
        } else {
            tvTextRiskIcon.setText("✔");
            tvTextRiskIcon.setTextColor(Color.parseColor("#027A48"));
            tvTextRiskBadge.setText("AN TOÀN");
            tvTextRiskBadge.setTextColor(Color.parseColor("#027A48"));
            tvTextRiskTitle.setText("Chưa phát hiện rủi ro");
            tvTextRiskTitle.setTextColor(Color.parseColor("#027A48"));
            tvTextRiskDesc.setText("Nội dung hiện tại chưa có các dấu hiệu lừa đảo phổ biến.");
            tvTextRiskScore.setTextColor(Color.parseColor("#027A48"));
            pbTextRisk.setProgressTintList(ColorStateList.valueOf(Color.parseColor("#027A48")));
            layoutTextResultHeader.setBackgroundColor(Color.parseColor("#ECFDF3"));
            cardTextResult.setStrokeColor(Color.parseColor("#A6F4C5"));
            if (signs.isEmpty()) {
                signs.add("✓   Không tìm thấy từ khóa đe dọa hoặc yêu cầu cung cấp mã bảo mật");
            }
        }

        tvSign1.setVisibility(signs.size() >= 1 ? View.VISIBLE : View.GONE);
        if (signs.size() >= 1) tvSign1.setText(signs.get(0));

        tvSign2.setVisibility(signs.size() >= 2 ? View.VISIBLE : View.GONE);
        if (signs.size() >= 2) tvSign2.setText(signs.get(1));

        tvSign3.setVisibility(signs.size() >= 3 ? View.VISIBLE : View.GONE);
        if (signs.size() >= 3) tvSign3.setText(signs.get(2));
    }

    public void openLookupScreen() { selectLookupTab(1); }
    public void openEmailLookupScreen() { selectLookupTab(4); }
    public void openTextAnalyzerScreen() { selectLookupTab(2); }
    public void openWebScannerScreen() { selectLookupTab(3); }

    private void analyzeTextContent(String text) {
        String lower = text.toLowerCase();
        int score = 0;
        List<String> signs = new ArrayList<>();

        if (lower.contains("otp") || lower.contains("mã xác thực") || lower.contains("mật khẩu")) {
            score += 25;
            signs.add("⚠   Yêu cầu cung cấp mã OTP hoặc mã xác thực");
        }
        if (lower.contains("đường dẫn") || lower.contains("link") || lower.contains("http") || lower.contains("nhấp vào")) {
            score += 25;
            signs.add("⚠   Yêu cầu truy cập đường dẫn không xác định");
        }
        if (lower.contains("ngay lập tức") || lower.contains("sắp bị khóa") || lower.contains("khẩn cấp") || lower.contains("bị khóa")) {
            score += 25;
            signs.add("⚠   Tạo áp lực thời gian để người nhận hành động vội");
        }
        if (lower.contains("chuyển khoản") || lower.contains("trúng thưởng") || lower.contains("hoàn tiền")) {
            score += 25;
            signs.add("⚠   Dụ dỗ lợi ích tài chính hoặc yêu cầu chuyển tiền");
        }

        if (score > 100) score = 100;

        cardTextResult.setVisibility(View.VISIBLE);
        tvTextRiskScore.setText(score + "/100");
        pbTextRisk.setProgress(score);

        if (score >= 50) {
            tvTextRiskIcon.setText("⚠");
            tvTextRiskIcon.setTextColor(Color.parseColor("#D92D20"));
            tvTextRiskBadge.setText("RỦI RO CAO");
            tvTextRiskBadge.setTextColor(Color.parseColor("#B42318"));
            tvTextRiskTitle.setText("Nguy cơ lừa đảo cao");
            tvTextRiskTitle.setTextColor(Color.parseColor("#D92D20"));
            tvTextRiskDesc.setText("Nội dung có nhiều dấu hiệu thường gặp trong các kịch bản lừa đảo.");
            tvTextRiskScore.setTextColor(Color.parseColor("#D92D20"));
            pbTextRisk.setProgressTintList(ColorStateList.valueOf(Color.parseColor("#D92D20")));
            layoutTextResultHeader.setBackgroundColor(Color.parseColor("#FFF5F5"));
            cardTextResult.setStrokeColor(Color.parseColor("#FECDCA"));
        } else if (score > 0) {
            tvTextRiskIcon.setText("⚠");
            tvTextRiskIcon.setTextColor(Color.parseColor("#D97706"));
            tvTextRiskBadge.setText("CẢNH GIÁC");
            tvTextRiskBadge.setTextColor(Color.parseColor("#B54708"));
            tvTextRiskTitle.setText("Có dấu hiệu đáng ngờ");
            tvTextRiskTitle.setTextColor(Color.parseColor("#D97706"));
            tvTextRiskDesc.setText("Nội dung có chứa từ khóa nhạy cảm, cần xác minh kỹ trước khi thực hiện.");
            tvTextRiskScore.setTextColor(Color.parseColor("#D97706"));
            pbTextRisk.setProgressTintList(ColorStateList.valueOf(Color.parseColor("#D97706")));
            layoutTextResultHeader.setBackgroundColor(Color.parseColor("#FFFAEB"));
            cardTextResult.setStrokeColor(Color.parseColor("#FEDF89"));
        } else {
            tvTextRiskIcon.setText("✔");
            tvTextRiskIcon.setTextColor(Color.parseColor("#027A48"));
            tvTextRiskBadge.setText("AN TOÀN");
            tvTextRiskBadge.setTextColor(Color.parseColor("#027A48"));
            tvTextRiskTitle.setText("Chưa phát hiện rủi ro");
            tvTextRiskTitle.setTextColor(Color.parseColor("#027A48"));
            tvTextRiskDesc.setText("Nội dung hiện tại chưa có các dấu hiệu lừa đảo phổ biến.");
            tvTextRiskScore.setTextColor(Color.parseColor("#027A48"));
            pbTextRisk.setProgressTintList(ColorStateList.valueOf(Color.parseColor("#027A48")));
            layoutTextResultHeader.setBackgroundColor(Color.parseColor("#ECFDF3"));
            cardTextResult.setStrokeColor(Color.parseColor("#A6F4C5"));
            signs.add("✓   Không tìm thấy từ khóa đe dọa hoặc yêu cầu cung cấp mã bảo mật");
        }

        tvSign1.setVisibility(signs.size() >= 1 ? View.VISIBLE : View.GONE);
        if (signs.size() >= 1) tvSign1.setText(signs.get(0));

        tvSign2.setVisibility(signs.size() >= 2 ? View.VISIBLE : View.GONE);
        if (signs.size() >= 2) tvSign2.setText(signs.get(1));

        tvSign3.setVisibility(signs.size() >= 3 ? View.VISIBLE : View.GONE);
        if (signs.size() >= 3) tvSign3.setText(signs.get(2));
    }

    public void showLookupInitialState() {
        btnLookup.setText("Tra cứu");
        tvSearchIcon.setVisibility(View.VISIBLE);
        layoutQuickLookup.setVisibility(View.VISIBLE);
        cardResultSafe.setVisibility(View.GONE);
        cardResultDanger.setVisibility(View.GONE);
    }

    public void showPhoneSafeResult(String phone, String fraudType, String description) {
        btnLookup.setText("Kiểm tra");
        tvSearchIcon.setVisibility(View.GONE);
        layoutQuickLookup.setVisibility(View.GONE);

        tvSafePhone.setText(phone);
        tvSafeType.setText(fraudType);
        tvSafeDescription.setText(description);

        cardResultSafe.setVisibility(View.VISIBLE);
        cardResultDanger.setVisibility(View.GONE);
    }

    public void showPhoneDangerResult(String phone, String fraudType, String reportCount, String description) {
        btnLookup.setText("Kiểm tra");
        tvSearchIcon.setVisibility(View.GONE);
        layoutQuickLookup.setVisibility(View.GONE);

        tvDangerPhone.setText(phone);
        tvDangerType.setText(fraudType);
        tvDangerReportCount.setText(reportCount);
        tvDangerDescription.setText(description);

        cardResultSafe.setVisibility(View.GONE);
        cardResultDanger.setVisibility(View.VISIBLE);
    }

    public void showEmailLookupInitialState() {
        btnLookupEmail.setText("Tra cứu");
        tvEmailSearchIcon.setVisibility(View.VISIBLE);
        layoutQuickEmailLookup.setVisibility(View.VISIBLE);
        cardEmailResultSafe.setVisibility(View.GONE);
        cardEmailResultDanger.setVisibility(View.GONE);
    }

    public void showEmailSafeResult(String email, String fraudType, String description) {
        btnLookupEmail.setText("Kiểm tra");
        tvEmailSearchIcon.setVisibility(View.GONE);
        layoutQuickEmailLookup.setVisibility(View.GONE);

        tvSafeEmail.setText(email);
        tvSafeEmailType.setText(fraudType);
        tvSafeEmailDescription.setText(description);

        cardEmailResultSafe.setVisibility(View.VISIBLE);
        cardEmailResultDanger.setVisibility(View.GONE);
    }

    public void showEmailDangerResult(String email, String fraudType, String reportCount, String description) {
        btnLookupEmail.setText("Kiểm tra");
        tvEmailSearchIcon.setVisibility(View.GONE);
        layoutQuickEmailLookup.setVisibility(View.GONE);

        tvDangerEmail.setText(email);
        tvDangerEmailType.setText(fraudType);
        tvDangerEmailReportCount.setText(reportCount);
        tvDangerEmailDescription.setText(description);

        cardEmailResultSafe.setVisibility(View.GONE);
        cardEmailResultDanger.setVisibility(View.VISIBLE);
    }

    public void showWebDefaultState() {
        cardStateDefault.setVisibility(View.VISIBLE);
        cardStateSafe.setVisibility(View.GONE);
        cardStateDanger.setVisibility(View.GONE);
    }

    public void showWebSafeResult(String domain) {
        tvSafeDomain.setText(domain);
        cardStateDefault.setVisibility(View.GONE);
        cardStateSafe.setVisibility(View.VISIBLE);
        cardStateDanger.setVisibility(View.GONE);
    }

    public void showWebDangerResult(String domain) {
        tvDangerDomain.setText(domain);
        cardStateDefault.setVisibility(View.GONE);
        cardStateSafe.setVisibility(View.GONE);
        cardStateDanger.setVisibility(View.VISIBLE);
    }

    private String extractDomain(String url) {
        try {
            if (!url.startsWith("http://") && !url.startsWith("https://")) {
                url = "https://" + url;
            }
            Uri uri = Uri.parse(url);
            String host = uri.getHost();
            if (host != null) {
                return host.startsWith("www.") ? host.substring(4) : host;
            }
        } catch (Exception ignored) {}
        return url;
    }
}
package com.example.cyber_trap;

import retrofit2.Retrofit;
import retrofit2.converter.gson.GsonConverterFactory;

public class RetrofitClient {

    // Kết nối ngrok HTTPS công khai Internet dùng chung cho tất cả thiết bị & khác Wi-Fi:
    private static String BASE_URL = "https://undrafted-utter-avatar.ngrok-free.dev/";

    private static Retrofit retrofit;

    public static void setBaseUrl(String newBaseUrl) {
        if (newBaseUrl != null && !newBaseUrl.trim().isEmpty()) {
            if (!newBaseUrl.endsWith("/")) {
                newBaseUrl += "/";
            }
            BASE_URL = newBaseUrl;
            retrofit = null; // Reset để tạo lại instance với URL mới
        }
    }

    public static String getBaseUrl() {
        return BASE_URL;
    }

    public static Retrofit getRetrofitInstance() {
        if (retrofit == null) {
            retrofit = new Retrofit.Builder()
                    .baseUrl(BASE_URL)
                    .addConverterFactory(GsonConverterFactory.create())
                    .build();
        }
        return retrofit;
    }

    public static ApiService getApiService() {
        return getRetrofitInstance().create(ApiService.class);
    }
}

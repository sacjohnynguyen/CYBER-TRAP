package com.example.cyber_trap;

import okhttp3.OkHttpClient;
import okhttp3.Request;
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
            OkHttpClient okHttpClient = new OkHttpClient.Builder()
                    .addInterceptor(chain -> {
                        Request original = chain.request();
                        Request request = original.newBuilder()
                                .header("ngrok-skip-browser-warning", "true")
                                .header("User-Agent", "CyberTrap-Android-App")
                                .method(original.method(), original.body())
                                .build();
                        return chain.proceed(request);
                    })
                    .build();

            retrofit = new Retrofit.Builder()
                    .baseUrl(BASE_URL)
                    .client(okHttpClient)
                    .addConverterFactory(GsonConverterFactory.create())
                    .build();
        }
        return retrofit;
    }

    public static ApiService getApiService() {
        return getRetrofitInstance().create(ApiService.class);
    }
}

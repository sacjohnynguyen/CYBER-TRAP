package com.example.cyber_trap;

import android.content.Context;
import android.content.SharedPreferences;

public class UserUtils {

    public static String getLoggedUsername(Context context) {
        SharedPreferences prefs = context.getSharedPreferences("UserProfile", Context.MODE_PRIVATE);
        String name = prefs.getString("user_name", null);
        if (name == null || name.isEmpty()) {
            SharedPreferences mainPrefs = context.getSharedPreferences("CyberTrapPrefs", Context.MODE_PRIVATE);
            name = mainPrefs.getString("LOGGED_USER", "Bảo Nam");
        }
        return name;
    }

    public static String getLoggedUserEmail(Context context) {
        SharedPreferences prefs = context.getSharedPreferences("UserProfile", Context.MODE_PRIVATE);
        String email = prefs.getString("user_email", null);
        if (email == null || email.isEmpty()) {
            String name = getLoggedUsername(context);
            email = name.contains("@") ? name : name.toLowerCase().replaceAll("\\s+", "") + "@gmail.com";
        }
        return email;
    }

    public static String getInitials(String name) {
        if (name == null || name.trim().isEmpty()) return "CT";
        String cleanName = name.trim().replaceAll("\\s+", " ");
        String[] parts = cleanName.split(" ");
        if (parts.length >= 2) {
            String first = parts[0].substring(0, 1).toUpperCase();
            String last = parts[parts.length - 1].substring(0, 1).toUpperCase();
            return first + last;
        } else {
            if (cleanName.length() >= 2) {
                return cleanName.substring(0, 2).toUpperCase();
            } else {
                return cleanName.toUpperCase();
            }
        }
    }

    public static void saveUserRole(Context context, String role) {
        SharedPreferences prefs = context.getSharedPreferences("CyberTrapPrefs", Context.MODE_PRIVATE);
        prefs.edit().putString("USER_ROLE", role != null ? role.toUpperCase() : "USER").apply();
    }

    public static String getUserRole(Context context) {
        SharedPreferences prefs = context.getSharedPreferences("CyberTrapPrefs", Context.MODE_PRIVATE);
        return prefs.getString("USER_ROLE", "USER");
    }

    public static boolean isAdmin(Context context) {
        String role = getUserRole(context);
        return "ADMIN".equalsIgnoreCase(role) || "MODERATOR".equalsIgnoreCase(role);
    }

    public static void saveAuthToken(Context context, String token) {
        SharedPreferences prefs = context.getSharedPreferences("CyberTrapPrefs", Context.MODE_PRIVATE);
        prefs.edit().putString("AUTH_TOKEN", token).apply();
    }

    public static String getAuthToken(Context context) {
        SharedPreferences prefs = context.getSharedPreferences("CyberTrapPrefs", Context.MODE_PRIVATE);
        return prefs.getString("AUTH_TOKEN", "");
    }

    public static void saveMustChangePassword(Context context, boolean mustChange) {
        SharedPreferences prefs = context.getSharedPreferences("CyberTrapPrefs", Context.MODE_PRIVATE);
        prefs.edit().putBoolean("MUST_CHANGE_PASSWORD", mustChange).apply();
    }

    public static boolean getMustChangePassword(Context context) {
        SharedPreferences prefs = context.getSharedPreferences("CyberTrapPrefs", Context.MODE_PRIVATE);
        return prefs.getBoolean("MUST_CHANGE_PASSWORD", false);
    }
}

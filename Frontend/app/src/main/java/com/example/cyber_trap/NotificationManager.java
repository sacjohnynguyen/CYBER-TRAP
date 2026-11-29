package com.example.cyber_trap;

import android.content.Context;
import android.content.SharedPreferences;

import com.google.gson.Gson;
import com.google.gson.reflect.TypeToken;

import java.lang.reflect.Type;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

public class NotificationManager {
    private static final String PREF_NAME = "CyberTrapNotifs";

    private static String getPrefKeyForUser(Context context, String username) {
        if (username == null || username.trim().isEmpty()) {
            username = UserUtils.getLoggedUsername(context);
        }
        return "NOTIF_LIST_" + (username != null ? username.trim().toLowerCase() : "guest");
    }

    public static List<NotificationItem> getNotifications(Context context) {
        String loggedUser = UserUtils.getLoggedUsername(context);
        return getNotificationsForUser(context, loggedUser);
    }

    public static List<NotificationItem> getNotificationsForUser(Context context, String username) {
        if (context == null) return new ArrayList<>();
        try {
            SharedPreferences prefs = context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE);
            String key = getPrefKeyForUser(context, username);
            String json = prefs.getString(key, null);
            if (json == null || json.isEmpty()) {
                List<NotificationItem> initialList = new ArrayList<>();
                initialList.add(new NotificationItem(
                        UUID.randomUUID().toString(),
                        "Cyber Trap",
                        "CT",
                        "SYSTEM",
                        "Chào mừng " + (username != null ? username : "") + " gia nhập cộng đồng chống lừa đảo!",
                        -1,
                        "Vừa xong",
                        false
                ));
                saveNotificationsForUser(context, username, initialList);
                return initialList;
            }
            Gson gson = new Gson();
            Type listType = new TypeToken<ArrayList<NotificationItem>>() {}.getType();
            ArrayList<NotificationItem> list = gson.fromJson(json, listType);
            return list != null ? list : new ArrayList<>();
        } catch (Exception e) {
            e.printStackTrace();
            return new ArrayList<>();
        }
    }

    public static void saveNotifications(Context context, List<NotificationItem> list) {
        String loggedUser = UserUtils.getLoggedUsername(context);
        saveNotificationsForUser(context, loggedUser, list);
    }

    public static void saveNotificationsForUser(Context context, String username, List<NotificationItem> list) {
        if (context == null || list == null) return;
        try {
            SharedPreferences prefs = context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE);
            String key = getPrefKeyForUser(context, username);
            Gson gson = new Gson();
            prefs.edit().putString(key, gson.toJson(list)).apply();
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    public static void addNotification(Context context, NotificationItem item) {
        String loggedUser = UserUtils.getLoggedUsername(context);
        addNotificationForUser(context, loggedUser, item);
    }

    public static void addNotificationForUser(Context context, String username, NotificationItem item) {
        if (context == null || item == null) return;
        List<NotificationItem> list = getNotificationsForUser(context, username);
        list.add(0, item);
        saveNotificationsForUser(context, username, list);
    }

    public static int getUnreadCount(Context context) {
        List<NotificationItem> list = getNotifications(context);
        int unread = 0;
        for (NotificationItem item : list) {
            if (item != null && !item.isRead) {
                unread++;
            }
        }
        return unread;
    }

    public static void markAllAsRead(Context context) {
        List<NotificationItem> list = getNotifications(context);
        for (NotificationItem item : list) {
            if (item != null) {
                item.isRead = true;
            }
        }
        saveNotifications(context, list);
    }

    public static void markAsRead(Context context, String notifId) {
        if (notifId == null) return;
        List<NotificationItem> list = getNotifications(context);
        for (NotificationItem item : list) {
            if (item != null && notifId.equals(item.id)) {
                item.isRead = true;
                break;
            }
        }
        saveNotifications(context, list);
    }
}

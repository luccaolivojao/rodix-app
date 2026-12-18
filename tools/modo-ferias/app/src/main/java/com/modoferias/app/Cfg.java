package com.modoferias.app;

import android.content.Context;
import android.content.SharedPreferences;

final class Cfg {
    /** 23/12/2026 00:00 em Brasília (03:00 UTC). */
    static final long UNLOCK_MS = 1797994800000L;
    static final String[] APPS = { "com.discord", "com.google.android.apps.playconsole" };
    static final String[] BROWSERS = { "com.android.chrome", "com.chrome.beta", "com.sec.android.app.sbrowser", "org.mozilla.firefox", "com.brave.browser", "com.microsoft.emmx", "com.opera.browser", "com.duckduckgo.mobile.android", "com.google.android.googlequicksearchbox" };
    static final String[] HOSTS = { "discord.com", "discord.gg", "discordapp.com", "discord.new" };
    static final String[] GUARD_PKGS = { "com.android.settings", "com.samsung.android.settings", "com.android.packageinstaller", "com.google.android.packageinstaller", "com.samsung.android.packageinstaller", "com.google.android.permissioncontroller", "com.android.vending" };

    static boolean active(Context c) {
        long now = System.currentTimeMillis();
        SharedPreferences p = c.getSharedPreferences("mf", Context.MODE_PRIVATE);
        long seen = p.getLong("seen", 0);
        if (now < seen) now = seen; // relógio voltou: usa o maior horário já visto
        else p.edit().putLong("seen", now).apply();
        return now < UNLOCK_MS;
    }

    static boolean isBlockedApp(String pkg) { for (String a : APPS) if (a.equals(pkg)) return true; return false; }
    static boolean isBrowser(String pkg) { for (String a : BROWSERS) if (a.equals(pkg)) return true; return false; }
    static boolean isGuard(String pkg) { for (String a : GUARD_PKGS) if (a.equals(pkg)) return true; return false; }
}

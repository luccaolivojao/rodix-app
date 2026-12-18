package com.modoferias.app;

import android.accessibilityservice.AccessibilityService;
import android.content.Intent;
import android.view.accessibility.AccessibilityEvent;
import android.view.accessibility.AccessibilityNodeInfo;

public class BlockService extends AccessibilityService {
    private long last = 0;
    private static final String LABEL = "Modo Férias Rodix";

    @Override public void onAccessibilityEvent(AccessibilityEvent e) {
        if (e == null || e.getPackageName() == null) return;
        if (!Cfg.active(this)) return;
        String pkg = e.getPackageName().toString();
        if (pkg.equals(getPackageName())) return;
        try {
            if (Cfg.isBlockedApp(pkg)) { kick(); return; }
            AccessibilityNodeInfo root = getRootInActiveWindow();
            if (root == null) return;
            boolean browser = Cfg.isBrowser(pkg), guard = Cfg.isGuard(pkg);
            if (!browser && !guard) return;
            int[] budget = { 400 };
            if (scan(root, browser, guard, budget)) kick();
        } catch (Throwable ignored) { }
    }

    private boolean scan(AccessibilityNodeInfo n, boolean browser, boolean guard, int[] budget) {
        if (n == null || budget[0]-- <= 0) return false;
        CharSequence cs = n.getText();
        if (cs != null && cs.length() < 300) {
            String s = cs.toString().toLowerCase();
            if (guard && s.contains(LABEL.toLowerCase())) return true;
            if (browser) {
                for (String h : Cfg.HOSTS) if (s.equals(h) || s.startsWith(h + "/") || s.contains("//" + h) || s.contains("." + h) || s.startsWith("www." + h)) return true;
                if (s.startsWith("discord |") || s.contains("| discord") || s.equals("discord") || ) return true;
                if (s.contains("play.google.com/console") || s.equals("google play console") || s.contains("| play console") || s.equals("play console")) return true;
            }
        }
        for (int i = 0; i < n.getChildCount(); i++) {
            AccessibilityNodeInfo c = n.getChild(i);
            if (c != null && scan(c, browser, guard, budget)) return true;
        }
        return false;
    }

    private void kick() {
        long now = System.currentTimeMillis();
        performGlobalAction(GLOBAL_ACTION_HOME);
        if (now - last < 1500) return;
        last = now;
        Intent i = new Intent(this, BlockActivity.class);
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        startActivity(i);
    }

    @Override public void onInterrupt() { }
}

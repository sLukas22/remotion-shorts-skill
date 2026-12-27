package id.navijam.app;

import android.app.Notification;
import android.content.ComponentName;
import android.content.Context;
import android.graphics.drawable.Drawable;
import android.graphics.drawable.Icon;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.provider.Settings;
import android.service.notification.NotificationListenerService;
import android.service.notification.StatusBarNotification;
import android.view.View;
import android.view.ViewGroup;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.RemoteViews;
import android.widget.TextView;
import java.util.ArrayList;
import java.util.List;

/** Membaca notifikasi navigasi Google Maps. Notifikasi aplikasi lain diabaikan. */
public final class MapsListener extends NotificationListenerService {
    static final String MAPS = "com.google.android.apps.maps";
    private static final String MAPS_GO = "com.google.android.apps.navlite";
    /** Maps kadang menghapus lalu memasang lagi notifikasinya saat menghitung ulang rute. */
    private static final long END_DELAY_MS = 15000;

    static volatile boolean connected;

    private final Handler handler = new Handler(Looper.getMainLooper());
    private final Runnable end = new Runnable() {
        @Override public void run() {
            Relay.finish(MapsListener.this);
        }
    };

    static boolean allowed(Context c) {
        String on = Settings.Secure.getString(c.getContentResolver(), "enabled_notification_listeners");
        return on != null && on.contains(new ComponentName(c, MapsListener.class).flattenToString());
    }

    @Override public void onListenerConnected() {
        connected = true;
        StatusBarNotification[] active = getActiveNotifications();
        if (active != null) for (StatusBarNotification s : active) onNotificationPosted(s);
    }

    @Override public void onListenerDisconnected() {
        connected = false;
    }

    @Override public void onNotificationPosted(StatusBarNotification s) {
        if (!isMapsNavigation(s)) return;
        handler.removeCallbacks(end);
        Notification n = s.getNotification();
        Bundle x = n.extras;
        List<String> lines = new ArrayList<>();
        String[] keys = {Notification.EXTRA_TITLE, Notification.EXTRA_TEXT, Notification.EXTRA_BIG_TEXT,
                Notification.EXTRA_SUB_TEXT, "android.shortCriticalText"};
        StringBuilder raw = new StringBuilder("category=" + n.category + " sdk=" + android.os.Build.VERSION.SDK_INT);
        for (String k : keys) {
            CharSequence v = x.getCharSequence(k);
            if (v == null) continue;
            lines.add(v.toString());
            raw.append('\n').append(k).append('=').append(v);
        }

        Drawable arrow = null;
        Icon large = n.getLargeIcon();
        if (large != null) arrow = large.loadDrawable(this);
        raw.append("\nlargeIcon=").append(arrow != null);

        if (!NavParser.parse(lines).isUseful()) {
            // Maps versi lama menaruh petunjuknya di tampilan khusus, bukan di teks notifikasi.
            List<String> drawn = new ArrayList<>();
            ImageView image = readViews(n.bigContentView != null ? n.bigContentView : n.contentView, drawn);
            raw.append("\nviews=").append(drawn);
            if (!drawn.isEmpty()) lines = drawn;
            if (arrow == null && image != null) arrow = image.getDrawable();
        }
        Relay.lastRaw = raw.toString();
        Relay.handle(this, lines, arrow, Notification.CATEGORY_NAVIGATION.equals(n.category));
    }

    @Override public void onNotificationRemoved(StatusBarNotification s) {
        if (!isMapsNavigation(s)) return;
        handler.removeCallbacks(end);
        handler.postDelayed(end, END_DELAY_MS);
    }

    private static boolean isMapsNavigation(StatusBarNotification s) {
        String p = s.getPackageName();
        return (MAPS.equals(p) || MAPS_GO.equals(p)) && s.isOngoing();
    }

    private ImageView readViews(RemoteViews views, List<String> texts) {
        if (views == null) return null;
        try {
            return walk(views.apply(this, new FrameLayout(this)), texts);
        } catch (RuntimeException e) {
            // Tampilan milik aplikasi lain bisa gagal dimuat; teks biasa tetap dipakai.
            return null;
        }
    }

    private static ImageView walk(View v, List<String> texts) {
        if (v.getVisibility() != View.VISIBLE) return null;
        if (v instanceof TextView) {
            String t = ((TextView) v).getText().toString();
            if (!t.trim().isEmpty()) texts.add(t);
        } else if (v instanceof ImageView) {
            return (ImageView) v;
        } else if (v instanceof ViewGroup) {
            ImageView first = null;
            ViewGroup g = (ViewGroup) v;
            for (int i = 0; i < g.getChildCount(); i++) {
                ImageView found = walk(g.getChildAt(i), texts);
                if (first == null) first = found;
            }
            return first;
        }
        return null;
    }
}

package id.navijam.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.drawable.Drawable;
import android.os.SystemClock;
import java.util.List;

/** Mengubah petunjuk Maps menjadi notifikasi biasa, yang diteruskan Mi Fitness ke jam. */
final class Relay {
    private static final String CHANNEL = "belokan";
    private static final String ENABLED = "enabled";
    private static final int ICON = 48;

    private static final SendPolicy policy = new SendPolicy();
    private static int id = 1;

    static volatile String lastSent = "";
    static volatile String lastRaw = "";

    private Relay() {}

    static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences("navijam", Context.MODE_PRIVATE);
    }

    static boolean enabled(Context c) {
        return prefs(c).getBoolean(ENABLED, true);
    }

    static void setEnabled(Context c, boolean on) {
        prefs(c).edit().putBoolean(ENABLED, on).apply();
        if (!on) finish(c);
    }

    static void handle(Context c, List<String> lines, Drawable icon, boolean navigation) {
        NavInfo info = NavParser.parse(lines);
        if (info.direction.isEmpty() && icon != null) {
            info.direction = guess(icon);
            info.guessed = !info.direction.isEmpty();
        }
        if (!info.isUseful() && !(navigation && !info.instruction.isEmpty())) return;
        if (!enabled(c) || !policy.shouldSend(info, SystemClock.elapsedRealtime())) return;
        post(c, info.title(), info.body());
    }

    static void finish(Context c) {
        policy.reset();
        manager(c).cancelAll();
    }

    private static void post(Context c, String title, String body) {
        NotificationManager nm = manager(c);
        NotificationChannel ch = new NotificationChannel(
                CHANNEL, c.getString(R.string.channel), NotificationManager.IMPORTANCE_DEFAULT);
        // Ponsel diam saja, jam yang bergetar.
        ch.setSound(null, null);
        ch.enableVibration(false);
        nm.createNotificationChannel(ch);

        PendingIntent open = PendingIntent.getActivity(c, 0,
                new Intent(c, MainActivity.class), PendingIntent.FLAG_IMMUTABLE);
        Notification n = new Notification.Builder(c, CHANNEL)
                .setSmallIcon(R.drawable.ic_notification)
                .setContentTitle(title)
                .setContentText(body)
                .setStyle(new Notification.BigTextStyle().bigText(body))
                .setCategory(Notification.CATEGORY_MESSAGE)
                .setContentIntent(open)
                .setAutoCancel(true)
                .build();
        // Id baru tiap kali: notifikasi yang hanya diperbarui sering tidak diteruskan ke jam.
        nm.cancel(id);
        id = id % 1000 + 1;
        nm.notify(id, n);
        lastSent = title + "\n" + body;
    }

    private static NotificationManager manager(Context c) {
        return (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
    }

    private static String guess(Drawable d) {
        Bitmap b = Bitmap.createBitmap(ICON, ICON, Bitmap.Config.ARGB_8888);
        d.setBounds(0, 0, ICON, ICON);
        d.draw(new Canvas(b));
        int[] p = new int[ICON * ICON];
        b.getPixels(p, 0, ICON, 0, 0, ICON, ICON);
        b.recycle();
        return ArrowGuess.guess(p, ICON, ICON);
    }
}

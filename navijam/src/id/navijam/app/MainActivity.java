package id.navijam.app;

import android.Manifest;
import android.app.Activity;
import android.app.NotificationManager;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.provider.Settings;
import android.service.notification.NotificationListenerService;
import android.view.View;
import android.widget.Button;
import android.widget.CompoundButton;
import android.widget.EditText;
import android.widget.RadioGroup;
import android.widget.Switch;
import android.widget.TextView;
import android.widget.Toast;
import java.util.Arrays;

public final class MainActivity extends Activity implements View.OnClickListener {
    private static final String[] MI_FITNESS = {"com.xiaomi.wearable", "com.mi.health"};
    private static final long TEST_DELAY_MS = 10000;
    private static final long TEST_STEP_MS = 5000;
    private static final String[][] TEST = {
            {"500 m", "Belok kiri ke Jl. Sudirman", "12 mnt · 5,4 km"},
            {"200 m", "Belok kiri ke Jl. Sudirman", "11 mnt · 5,1 km"},
            {"50 m", "Belok kiri ke Jl. Sudirman", "11 mnt · 5,0 km"},
            {"400 m", "Belok kanan ke Jl. Thamrin", "10 mnt · 4,9 km"},
            {"Anda telah tiba di tujuan"},
    };

    private final Handler handler = new Handler(Looper.getMainLooper());
    private final Runnable refresh = new Runnable() {
        @Override public void run() {
            showStatus();
            handler.postDelayed(this, 1000);
        }
    };

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        setContentView(R.layout.main);
        int[] buttons = {R.id.access_button, R.id.access_blocked, R.id.post_button, R.id.fitness_button,
                R.id.test_button, R.id.go_button, R.id.copy_button};
        for (int b : buttons) findViewById(b).setOnClickListener(this);
        Switch on = (Switch) findViewById(R.id.enabled);
        on.setChecked(Relay.enabled(this));
        on.setOnCheckedChangeListener(new CompoundButton.OnCheckedChangeListener() {
            @Override public void onCheckedChanged(CompoundButton b, boolean checked) {
                Relay.setEnabled(MainActivity.this, checked);
            }
        });
    }

    @Override protected void onResume() {
        super.onResume();
        // HyperOS bisa memutus pembaca notifikasi di latar belakang; minta disambung lagi.
        if (MapsListener.allowed(this) && !MapsListener.connected) {
            NotificationListenerService.requestRebind(new ComponentName(this, MapsListener.class));
        }
        handler.post(refresh);
    }

    @Override protected void onPause() {
        handler.removeCallbacks(refresh);
        super.onPause();
    }

    private boolean canPost() {
        return ((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).areNotificationsEnabled();
    }

    private void showStatus() {
        boolean access = MapsListener.allowed(this);
        text(R.id.access_status, !access ? R.string.access_off
                : MapsListener.connected ? R.string.access_on : R.string.access_waiting);
        show(R.id.access_button, !access);
        show(R.id.access_blocked, !access && Build.VERSION.SDK_INT >= 33);
        text(R.id.post_status, canPost() ? R.string.post_on : R.string.post_off);
        show(R.id.post_button, !canPost());
        TextView last = (TextView) findViewById(R.id.last);
        last.setText(Relay.lastSent.isEmpty() ? getString(R.string.last_empty) : Relay.lastSent);
        show(R.id.copy_button, !Relay.lastRaw.isEmpty());
    }

    private void text(int view, int string) {
        ((TextView) findViewById(view)).setText(string);
    }

    private void show(int view, boolean visible) {
        findViewById(view).setVisibility(visible ? View.VISIBLE : View.GONE);
    }

    @Override public void onClick(View v) {
        int id = v.getId();
        if (id == R.id.access_button) {
            open(new Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS));
        } else if (id == R.id.access_blocked) {
            open(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName())));
        } else if (id == R.id.post_button) {
            askPost();
        } else if (id == R.id.fitness_button) {
            openFitness();
        } else if (id == R.id.test_button) {
            test((Button) v);
        } else if (id == R.id.go_button) {
            go();
        } else if (id == R.id.copy_button) {
            ((ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE))
                    .setPrimaryClip(ClipData.newPlainText("NaviJam", Relay.lastRaw));
            toast(R.string.copied);
        }
    }

    private void askPost() {
        if (Build.VERSION.SDK_INT >= 33 && !Relay.prefs(this).getBoolean("asked", false)) {
            Relay.prefs(this).edit().putBoolean("asked", true).apply();
            requestPermissions(new String[] {Manifest.permission.POST_NOTIFICATIONS}, 1);
        } else {
            open(new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS)
                    .putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName()));
        }
    }

    private void openFitness() {
        for (String p : MI_FITNESS) {
            Intent i = getPackageManager().getLaunchIntentForPackage(p);
            if (i != null) {
                open(i);
                return;
            }
        }
        toast(R.string.no_fitness);
    }

    private void go() {
        EditText field = (EditText) findViewById(R.id.destination);
        String where = field.getText().toString().trim();
        if (where.isEmpty()) {
            field.setError(getString(R.string.destination_needed));
            return;
        }
        int mode = ((RadioGroup) findViewById(R.id.mode)).getCheckedRadioButtonId();
        String m = mode == R.id.mode_car ? "d" : mode == R.id.mode_walk ? "w" : "l";
        open(new Intent(Intent.ACTION_VIEW, Uri.parse("google.navigation:q=" + Uri.encode(where) + "&mode=" + m))
                .setPackage(MapsListener.MAPS));
    }

    private void test(final Button b) {
        if (!canPost()) {
            toast(R.string.post_off);
            return;
        }
        if (!Relay.enabled(this)) {
            toast(R.string.enable_first);
            return;
        }
        b.setEnabled(false);
        toast(R.string.test_started);
        final Context app = getApplicationContext();
        Relay.finish(app);
        for (int i = 0; i < TEST.length; i++) {
            final String[] step = TEST[i];
            final boolean last = i == TEST.length - 1;
            handler.postDelayed(new Runnable() {
                @Override public void run() {
                    Relay.handle(app, Arrays.asList(step), null, true);
                    if (last) b.setEnabled(true);
                }
            }, TEST_DELAY_MS + i * TEST_STEP_MS);
        }
    }

    private void open(Intent i) {
        try {
            startActivity(i);
        } catch (ActivityNotFoundException e) {
            toast(R.string.cannot_open);
        }
    }

    private void toast(int s) {
        Toast.makeText(this, s, Toast.LENGTH_LONG).show();
    }
}

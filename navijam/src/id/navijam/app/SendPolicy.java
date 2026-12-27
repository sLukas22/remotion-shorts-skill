package id.navijam.app;

/**
 * Maps memperbarui notifikasinya tiap detik. Jam cukup bergetar saat petunjuk berganti
 * dan saat belokan mendekat.
 */
final class SendPolicy {
    private static final int[] BANDS = {1000, 500, 200, 50};
    private static final long MIN_GAP_MS = 3000;
    private static final int JUMP_METERS = 150;

    private String key;
    private int level;
    private int lastMeters = -1;
    private long lastSent;

    synchronized boolean shouldSend(NavInfo info, long now) {
        int newLevel = level(info.meters);
        boolean jumped = info.meters >= 0 && lastMeters >= 0 && info.meters > lastMeters + JUMP_METERS;
        if (info.meters >= 0) lastMeters = info.meters;
        if (!info.key().equals(key) || jumped) {
            key = info.key();
            level = newLevel;
            lastMeters = info.meters;
            lastSent = now;
            return true;
        }
        if (newLevel <= level || now - lastSent < MIN_GAP_MS) return false;
        level = newLevel;
        lastSent = now;
        return true;
    }

    synchronized void reset() {
        key = null;
        level = 0;
        lastMeters = -1;
        lastSent = 0;
    }

    private static int level(int meters) {
        if (meters < 0) return 0;
        int n = 0;
        for (int band : BANDS) if (meters <= band) n++;
        return n;
    }
}

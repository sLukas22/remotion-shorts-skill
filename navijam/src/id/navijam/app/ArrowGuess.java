package id.navijam.app;

/**
 * Menebak arah dari gambar panah, untuk versi Maps yang hanya menulis nama jalan.
 * Bentuk yang tidak jelas (bundaran, putar balik, percabangan) sengaja tidak ditebak.
 */
final class ArrowGuess {
    private ArrowGuess() {}

    static String guess(int[] argb, int w, int h) {
        boolean[] on = mask(argb, w, h);
        int x0 = w, x1 = -1, y0 = h, y1 = -1;
        for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) if (on[y * w + x]) {
            x0 = Math.min(x0, x); x1 = Math.max(x1, x);
            y0 = Math.min(y0, y); y1 = Math.max(y1, y);
        }
        int bw = x1 - x0 + 1, bh = y1 - y0 + 1;
        if (x1 < 0 || bh < h / 3) return "";

        // Batang panah: satu garis sempit di dasar gambar.
        int stemTop = y1 - Math.max(1, bh / 8);
        double stem = 0;
        int n = 0;
        for (int y = stemTop; y <= y1; y++) {
            int[] r = runs(on, w, y);
            if (r[0] != 1 || r[1] > Math.max(bw, bh) * 0.35) return "";
            stem += r[2];
            n++;
        }
        stem /= n;
        // Dua garis berdampingan di bagian bawah berarti putar balik atau percabangan.
        for (int y = y0 + (int) (bh * 0.65); y < stemTop; y++) if (runs(on, w, y)[0] > 1) return "";

        double top = 0;
        int count = 0;
        for (int y = y0; y < y0 + bh * 0.55; y++) for (int x = x0; x <= x1; x++) if (on[y * w + x]) {
            top += x;
            count++;
        }
        double shift = (top / count - stem) / bh;
        if (shift < -0.15) return "KIRI";
        if (shift > 0.15) return "KANAN";
        return Math.abs(shift) < 0.05 && bw < bh * 0.75 ? "LURUS" : "";
    }

    /** Jumlah garis di satu baris, lebar garis terakhir, dan titik tengahnya. */
    private static int[] runs(boolean[] on, int w, int y) {
        int n = 0, start = -1, width = 0, mid = 0;
        for (int x = 0; x <= w; x++) {
            boolean v = x < w && on[y * w + x];
            if (v && start < 0) start = x;
            if (!v && start >= 0) {
                n++;
                width = x - start;
                mid = (start + x - 1) / 2;
                start = -1;
            }
        }
        return new int[] {n, width, mid};
    }

    /** Panah bisa berlatar transparan atau berada di atas kotak berwarna. */
    private static boolean[] mask(int[] p, int w, int h) {
        int mid = p[(h / 2) * w], opaque = 0;
        int[] edge = {p[w / 2], p[(h - 1) * w + w / 2], mid, p[(h / 2) * w + w - 1]};
        for (int c : edge) if ((c >>> 24) > 180) opaque++;
        boolean[] on = new boolean[w * h];
        for (int i = 0; i < on.length; i++) {
            boolean solid = (p[i] >>> 24) > 180;
            on[i] = opaque >= 3 ? solid && Math.abs(luma(p[i]) - luma(mid)) > 80 : solid;
        }
        return on;
    }

    private static int luma(int c) {
        return (((c >> 16) & 255) * 299 + ((c >> 8) & 255) * 587 + (c & 255) * 114) / 1000;
    }
}

package id.navijam.app;

import static org.junit.Assert.*;

import java.awt.BasicStroke;
import java.awt.Color;
import java.awt.Graphics2D;
import java.awt.geom.Path2D;
import java.awt.image.BufferedImage;
import java.util.Arrays;
import org.junit.Test;

public class LogicTest {
    private static void check(String title, String body, int meters, String direction, String trip, String... lines) {
        NavInfo i = NavParser.parse(Arrays.asList(lines));
        assertEquals("meter: " + i.title(), meters, i.meters);
        assertEquals(direction, i.direction);
        assertEquals(title, i.title());
        assertEquals(body, i.instruction);
        assertEquals(trip, i.trip);
    }

    @Test public void separateFields() {
        check("KIRI 200 m", "Belok kiri ke Jl. Sudirman", 200, "KIRI", "12 mnt · 5,4 km · 10.32",
                "200 m", "Belok kiri ke Jl. Sudirman", "12 mnt · 5,4 km · 10.32");
    }

    @Test public void joinedTitle() {
        check("KANAN 1,2 km", "Belok kanan ke Jl. MH Thamrin", 1200, "KANAN", "Tiba pukul 10.32",
                "1,2 km · Belok kanan ke Jl. MH Thamrin", "Tiba pukul 10.32");
        check("KIRI 500 ft", "Turn left onto Main St", 152, "KIRI", "10:32 ETA",
                "500 ft · Turn left onto Main St", "10:32 ETA");
    }

    @Test public void sentence() {
        check("KIRI 300 m", "Belok kiri", 300, "KIRI", "", "Dalam 300 m, belok kiri");
        check("KANAN 0.5 mi", "Turn right", 805, "KANAN", "", "In 0.5 mi, turn right");
    }

    @Test public void streetOnlyHasNoDirection() {
        check("200 m", "Jl. Lurus Kanan", 200, "", "", "200 m", "Jl. Lurus Kanan");
        check("0.50 km", "Jl. Raya Bogor", 500, "", "", "0.50 km", "Jl. Raya Bogor");
    }

    @Test public void totalDistanceIsNotTurnDistance() {
        NavInfo i = NavParser.parse(Arrays.asList("Belok kiri ke Jl. Melati", "25 mnt · 8 km · 17:05"));
        assertEquals(-1, i.meters);
        assertEquals("KIRI", i.title());
    }

    @Test public void otherDirections() {
        assertEquals("PUTAR BALIK", NavParser.direction("Putar balik di Jl. Gatot Subroto"));
        assertEquals("PUTAR BALIK", NavParser.direction("Make a U-turn"));
        assertEquals("BUNDARAN", NavParser.direction("Di bundaran, ambil jalan keluar ke-2"));
        assertEquals("AGAK KIRI", NavParser.direction("Agak ke kiri"));
        assertEquals("AGAK KANAN", NavParser.direction("Keep right"));
        assertEquals("TIBA", NavParser.direction("Anda telah tiba di tujuan"));
        assertEquals("LURUS", NavParser.direction("Lurus terus"));
        assertEquals("", NavParser.direction("Berbagi lokasi aktif"));
    }

    @Test public void thousands() {
        assertEquals(1200, NavParser.toMeters("1.200", "m"));
        assertEquals(1200, NavParser.toMeters("1.200", "km"));
        assertEquals(12500, NavParser.toMeters("12,5", "km"));
    }

    @Test public void ridesSendOnlyWhatMatters() {
        SendPolicy p = new SendPolicy();
        int sent = 0;
        long t = 100000;
        for (int m = 900; m >= 10; m -= 10, t += 1000) {
            if (p.shouldSend(NavParser.parse(Arrays.asList(m + " m", "Belok kiri ke Jl. A")), t)) sent++;
        }
        assertEquals("awal, 500, 200, 50", 4, sent);
        assertTrue("petunjuk baru", p.shouldSend(NavParser.parse(Arrays.asList("400 m", "Belok kanan ke Jl. B")), t));
        assertFalse(p.shouldSend(NavParser.parse(Arrays.asList("395 m", "Belok kanan ke Jl. B")), t + 1000));
        assertTrue("belokan sama arah berikutnya",
                p.shouldSend(NavParser.parse(Arrays.asList("800 m", "Belok kanan ke Jl. B")), t + 2000));
    }

    @Test public void bandReachedTooSoonIsDelayedNotLost() {
        SendPolicy p = new SendPolicy();
        assertTrue(p.shouldSend(NavParser.parse(Arrays.asList("210 m", "Belok kiri")), 100000));
        assertFalse(p.shouldSend(NavParser.parse(Arrays.asList("190 m", "Belok kiri")), 101000));
        assertTrue(p.shouldSend(NavParser.parse(Arrays.asList("170 m", "Belok kiri")), 103500));
    }

    /** Menggambar panah: batang, lengan, lalu kepala di ujung. */
    private static String arrow(boolean box, double... xy) {
        BufferedImage b = new BufferedImage(48, 48, BufferedImage.TYPE_INT_ARGB);
        Graphics2D g = b.createGraphics();
        if (box) { g.setColor(new Color(20, 110, 60)); g.fillRect(0, 0, 48, 48); }
        g.setColor(Color.WHITE);
        g.setStroke(new BasicStroke(5));
        Path2D p = new Path2D.Double();
        p.moveTo(xy[0], xy[1]);
        for (int i = 2; i < xy.length; i += 2) p.lineTo(xy[i], xy[i + 1]);
        g.draw(p);
        int n = xy.length;
        double a = Math.atan2(xy[n - 1] - xy[n - 3], xy[n - 2] - xy[n - 4]);
        Path2D head = new Path2D.Double();
        for (int i = 0; i < 3; i++) {
            double r = i == 0 ? 9 : 10, q = a + (i == 0 ? 0 : i == 1 ? 2.1 : -2.1);
            double x = xy[n - 2] + r * Math.cos(q), y = xy[n - 1] + r * Math.sin(q);
            if (i == 0) head.moveTo(x, y); else head.lineTo(x, y);
        }
        head.closePath();
        g.fill(head);
        return ArrowGuess.guess(b.getRGB(0, 0, 48, 48, null, 0, 48), 48, 48);
    }

    @Test public void arrows() {
        for (boolean box : new boolean[] {false, true}) {
            assertEquals("KIRI", arrow(box, 32, 44, 32, 18, 14, 18));
            assertEquals("KANAN", arrow(box, 16, 44, 16, 18, 34, 18));
            assertEquals("LURUS", arrow(box, 24, 44, 24, 14));
            assertEquals("KIRI", arrow(box, 30, 44, 30, 28, 16, 14));
            assertEquals("putar balik tidak ditebak", "", arrow(box, 14, 44, 14, 10, 32, 10, 32, 30));
        }
        assertEquals("", ArrowGuess.guess(new int[48 * 48], 48, 48));
    }
}

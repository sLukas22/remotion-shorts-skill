package id.navijam.app;

import java.util.List;
import java.util.Locale;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Membaca teks notifikasi navigasi (Indonesia dan Inggris). Susunan teks Google Maps berubah
 * antar versi, jadi tiap potongan dikenali dari isinya, bukan dari letaknya.
 */
final class NavParser {
    private static final int I = Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE;

    private static final Pattern DISTANCE = Pattern.compile(
            "(?<![\\p{L}\\d.,])(\\d+(?:[.,]\\d+)?)\\s?(km|mi|ft|yd|m|meter|kilometer|miles?|feet)(?![\\p{L}\\d])", I);
    /** Durasi, jam tiba, atau kata ETA: tanda bahwa baris ini tentang seluruh perjalanan. */
    private static final Pattern TRIP = Pattern.compile(
            "\\d+\\s?(min|mins|mnt|menit|jam|hr|hrs|h)\\b"
                    + "|(?<![\\d.,])\\d{1,2}[:.]\\d{2}(?!\\s?(km|mi|m|ft)\\b|\\d)"
                    + "|\\beta\\b|\\bperkiraan tiba\\b", I);
    private static final Pattern SEPARATOR = Pattern.compile("\\s*[\\n·•]\\s*");
    /** Nama jalan dibuang sebelum mencari arah, supaya "Jl. Lurus" tidak dibaca sebagai arah. */
    private static final Pattern STREET = Pattern.compile(
            "\\b(onto|towards?|menuju|(ke|di|ke arah) (jl|jln|jalan|gg|gang)\\b|(jl|jln|jalan|gg|gang)\\b).*$", I);

    private static final String[][] DIRECTIONS = {
            {"TIBA", "\\b(tiba|tujuan|arrived?|destination)\\b"},
            {"PUTAR BALIK", "\\b(putar (balik|arah)|berbalik arah|u-?turn)\\b"},
            {"BUNDARAN", "\\b(bundaran|roundabout|rotary)\\b"},
            {"AGAK KIRI", "\\b((agak|serong|sedikit)( belok)?( ke)? kiri|slight left|tetap di( sebelah| jalur)? kiri|keep left)\\b"},
            {"AGAK KANAN", "\\b((agak|serong|sedikit)( belok)?( ke)? kanan|slight right|tetap di( sebelah| jalur)? kanan|keep right)\\b"},
            {"KIRI", "\\b(kiri|left)\\b"},
            {"KANAN", "\\b(kanan|right)\\b"},
            {"LURUS", "\\b(lurus|terus|straight|continue)\\b"},
    };

    private NavParser() {}

    static NavInfo parse(List<String> lines) {
        NavInfo info = new NavInfo();
        StringBuilder instruction = new StringBuilder();
        StringBuilder trip = new StringBuilder();
        for (String line : lines) {
            if (line == null || line.trim().isEmpty()) continue;
            String clean = line.replace('\u00a0', ' ').replace('\u202f', ' ').trim();
            String[] parts = SEPARATOR.split(clean);
            boolean lineHasTrip = TRIP.matcher(clean).find();
            for (String part : parts) {
                if (part.isEmpty()) continue;
                Matcher m = DISTANCE.matcher(part);
                boolean found = m.find();
                String rest = found ? tidy(part.substring(0, m.start()) + " " + part.substring(m.end())) : part;
                boolean isTrip = TRIP.matcher(part).find() || (lineHasTrip && found && rest.isEmpty());
                if (isTrip) {
                    append(trip, part, " · ");
                    continue;
                }
                if (found && info.meters < 0) {
                    info.meters = toMeters(m.group(1), m.group(2));
                    info.distance = m.group();
                }
                if (!rest.isEmpty()) append(instruction, rest, ", ");
            }
        }
        info.instruction = instruction.toString();
        info.trip = trip.toString();
        info.direction = direction(info.instruction);
        return info;
    }

    private static void append(StringBuilder to, String part, String separator) {
        if (to.indexOf(part) >= 0) return;
        if (to.length() > 0) to.append(separator);
        to.append(part);
    }

    /** Membersihkan sisa kata penghubung setelah jarak dibuang: "Dalam , belok kiri". */
    private static String tidy(String s) {
        s = s.replaceAll("\\s+", " ").trim();
        s = s.replaceAll("(?i)^(dalam|setelah|in|after)\\s*(?=,|$)", "");
        s = s.replaceAll("^[\\s,\\-–—:]+|[\\s,\\-–—:]+$", "");
        return s.isEmpty() ? s : s.substring(0, 1).toUpperCase(Locale.ROOT) + s.substring(1);
    }

    static int toMeters(String number, String unit) {
        String u = unit.toLowerCase(Locale.ROOT);
        boolean small = u.equals("m") || u.equals("meter") || u.equals("ft") || u.equals("feet") || u.equals("yd");
        // "1.200 m" adalah seribu dua ratus, sedangkan "1.200 km" tetap pecahan.
        String n = small && number.matches("\\d{1,3}[.,]\\d{3}")
                ? number.replaceAll("[.,]", "") : number.replace(',', '.');
        double v = Double.parseDouble(n);
        double factor = 1;
        if (u.startsWith("k")) factor = 1000;
        else if (u.startsWith("mi")) factor = 1609.344;
        else if (u.startsWith("f")) factor = 0.3048;
        else if (u.equals("yd")) factor = 0.9144;
        return (int) Math.round(v * factor);
    }

    static String direction(String instruction) {
        String s = STREET.matcher(instruction).replaceAll("");
        for (String[] d : DIRECTIONS) {
            if (Pattern.compile(d[1], I).matcher(s).find()) return d[0];
        }
        return "";
    }
}

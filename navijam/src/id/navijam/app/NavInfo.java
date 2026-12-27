package id.navijam.app;

/** Satu petunjuk navigasi yang sudah dibaca dari notifikasi Google Maps. */
final class NavInfo {
    /** Jarak ke belokan dalam meter, atau -1 kalau tidak diketahui. */
    int meters = -1;
    /** Jarak persis seperti yang ditulis Maps, misalnya "200 m". */
    String distance = "";
    /** Kalimat petunjuk tanpa jarak. */
    String instruction = "";
    /** Sisa perjalanan: waktu, jarak total, jam tiba. */
    String trip = "";
    /** Arah belokan, atau kosong kalau tidak diketahui. */
    String direction = "";
    /** Benar kalau arah ditebak dari gambar panah, bukan dari teks. */
    boolean guessed;

    boolean isUseful() {
        return meters >= 0 || !direction.isEmpty();
    }

    String key() {
        return (direction + "|" + instruction).toLowerCase(java.util.Locale.ROOT);
    }

    String title() {
        String d = direction.isEmpty() ? "" : direction + (guessed ? "?" : "");
        if (d.isEmpty()) return distance.isEmpty() ? instruction : distance;
        return distance.isEmpty() ? d : d + " " + distance;
    }

    String body() {
        if (trip.isEmpty()) return instruction;
        return instruction.isEmpty() ? trip : instruction + "\n" + trip;
    }
}

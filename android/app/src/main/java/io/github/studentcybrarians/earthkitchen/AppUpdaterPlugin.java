package io.github.studentcybrarians.earthkitchen;

import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.BufferedInputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

@CapacitorPlugin(name = "AppUpdater")
public class AppUpdaterPlugin extends Plugin {
    private final ExecutorService executor = Executors.newSingleThreadExecutor();

    @PluginMethod
    public void canInstallPackages(PluginCall call) {
        boolean allowed = true;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            allowed = getContext().getPackageManager().canRequestPackageInstalls();
        }
        JSObject ret = new JSObject();
        ret.put("allowed", allowed);
        call.resolve(ret);
    }

    @PluginMethod
    public void openInstallPermissionSettings(PluginCall call) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            Intent intent = new Intent(
                Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                Uri.parse("package:" + getContext().getPackageName())
            );
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(intent);
        }
        call.resolve();
    }

    @PluginMethod
    public void downloadAndInstallApk(PluginCall call) {
        String downloadUrl = call.getString("url", "");
        String rawName = call.getString("fileName", "EarthKitchen-update.apk");
        String expectedSha256 = call.getString("sha256", "");

        if (downloadUrl == null || !downloadUrl.startsWith("https://")) {
            call.reject("Only HTTPS update URLs are permitted.");
            return;
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
                && !getContext().getPackageManager().canRequestPackageInstalls()) {
            JSObject res = new JSObject();
            res.put("started", false);
            res.put("needsPermission", true);
            res.put("message", "Grant 'Install unknown apps' permission to apply direct updates.");
            call.resolve(res);
            return;
        }

        String safeFileName = rawName.replaceAll("[^a-zA-Z0-9._-]", "_");
        if (!safeFileName.endsWith(".apk")) {
            safeFileName = safeFileName + ".apk";
        }
        final String finalFileName = safeFileName;

        executor.execute(() -> {
            HttpURLConnection connection = null;
            try {
                emitProgress(2, "Connecting to GitHub Release...");
                URL url = new URL(downloadUrl);
                connection = (HttpURLConnection) url.openConnection();
                connection.setInstanceFollowRedirects(true);
                connection.setConnectTimeout(15000);
                connection.setReadTimeout(30000);
                connection.connect();

                int code = connection.getResponseCode();
                if (code >= 400) {
                    call.reject("Download failed with HTTP " + code);
                    return;
                }

                long totalBytes = connection.getContentLengthLong();
                File updateDir = new File(getContext().getCacheDir(), "updates");
                if (!updateDir.exists()) {
                    updateDir.mkdirs();
                }
                File outFile = new File(updateDir, finalFileName);

                MessageDigest digest = MessageDigest.getInstance("SHA-256");
                byte[] buffer = new byte[16384];
                long downloaded = 0;
                int lastPct = -1;

                try (
                    InputStream in = new BufferedInputStream(connection.getInputStream());
                    FileOutputStream fos = new FileOutputStream(outFile)
                ) {
                    int read;
                    while ((read = in.read(buffer)) != -1) {
                        fos.write(buffer, 0, read);
                        digest.update(buffer, 0, read);
                        downloaded += read;
                        if (totalBytes > 0) {
                            int pct = (int) ((downloaded * 95L) / totalBytes);
                            if (pct != lastPct) {
                                lastPct = pct;
                                emitProgress(pct, "Downloading verified APK...");
                            }
                        }
                    }
                    fos.flush();
                }

                if (expectedSha256 != null && !expectedSha256.isEmpty()) {
                    emitProgress(97, "Verifying SHA-256 integrity...");
                    byte[] hashBytes = digest.digest();
                    StringBuilder hex = new StringBuilder();
                    for (byte b : hashBytes) {
                        hex.append(String.format(Locale.US, "%02x", b));
                    }
                    if (!hex.toString().equalsIgnoreCase(expectedSha256.trim())) {
                        outFile.delete();
                        call.reject("SHA-256 checksum mismatch! Update aborted for safety.");
                        return;
                    }
                }

                emitProgress(100, "Launching Android package installer...");
                Uri apkUri = FileProvider.getUriForFile(
                    getContext(),
                    getContext().getPackageName() + ".fileprovider",
                    outFile
                );

                Intent installIntent = new Intent(Intent.ACTION_VIEW);
                installIntent.setDataAndType(apkUri, "application/vnd.android.package-archive");
                installIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                installIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                getContext().startActivity(installIntent);

                JSObject res = new JSObject();
                res.put("started", true);
                res.put("needsPermission", false);
                res.put("message", "Installer launched.");
                call.resolve(res);
            } catch (Exception e) {
                call.reject("Update install failed: " + e.getMessage());
            } finally {
                if (connection != null) {
                    connection.disconnect();
                }
            }
        });
    }

    private void emitProgress(int progress, String status) {
        JSObject data = new JSObject();
        data.put("progress", progress);
        data.put("status", status);
        notifyListeners("updateProgress", data);
    }
}

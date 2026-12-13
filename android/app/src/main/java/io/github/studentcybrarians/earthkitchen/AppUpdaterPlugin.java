package io.github.studentcybrarians.earthkitchen;

import android.app.Activity;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import android.webkit.WebView;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSArray;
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
import java.util.Arrays;
import java.util.HashSet;
import java.util.Locale;
import java.util.Set;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.JSONObject;

@CapacitorPlugin(name = "AppUpdater")
public class AppUpdaterPlugin extends Plugin {
    private static final String OTA_PREF_VERSION = "ek_active_ota_version";
    private static final Set<String> ALLOWED_UPDATE_HOSTS = new HashSet<>(
        Arrays.asList(
            "student-cybrarians.github.io",
            "github.com",
            "objects.githubusercontent.com",
            "release-assets.githubusercontent.com"
        )
    );

    private final ExecutorService executor = Executors.newSingleThreadExecutor();

    private boolean isAllowedHttpsUrl(String rawUrl) {
        if (rawUrl == null || !rawUrl.startsWith("https://")) return false;
        try {
            URL u = new URL(rawUrl);
            String host = u.getHost().toLowerCase(Locale.US);
            return ALLOWED_UPDATE_HOSTS.contains(host);
        } catch (Exception e) {
            return false;
        }
    }

    @PluginMethod
    public void getActiveOtaVersion(PluginCall call) {
        SharedPreferences prefs = getContext().getSharedPreferences(
            com.getcapacitor.plugin.WebView.WEBVIEW_PREFS_NAME,
            Activity.MODE_PRIVATE
        );
        String activePath = prefs.getString(com.getcapacitor.plugin.WebView.CAP_SERVER_PATH, null);
        String ver = prefs.getString(OTA_PREF_VERSION, null);
        JSObject ret = new JSObject();
        if (activePath != null && new File(activePath).exists() && ver != null) {
            ret.put("version", ver);
        } else {
            ret.put("version", JSONObject.NULL);
        }
        try {
            PackageInfo pInfo = getContext()
                .getPackageManager()
                .getPackageInfo(getContext().getPackageName(), 0);
            long vCode = Build.VERSION.SDK_INT >= Build.VERSION_CODES.P
                ? pInfo.getLongVersionCode()
                : pInfo.versionCode;
            ret.put("nativeVersionCode", vCode);
        } catch (Exception ignored) {
            // Optional fallback handled in JS
        }
        call.resolve(ret);
    }

    @PluginMethod
    public void applyOtaBundle(PluginCall call) {
        String version = call.getString("version", "");
        String baseUrl = call.getString("baseUrl", "");
        JSArray files = call.getArray("files");

        if (version == null || version.isEmpty() || !isAllowedHttpsUrl(baseUrl) || files == null || files.length() == 0) {
            call.reject("Invalid or untrusted OTA update manifest.");
            return;
        }

        String safeVer = version.replaceAll("[^a-zA-Z0-9._-]", "_");
        String normalizedBase = baseUrl.endsWith("/") ? baseUrl : baseUrl + "/";

        executor.execute(() -> {
            try {
                File otaRoot = new File(getContext().getFilesDir(), "ota-bundles");
                File targetDir = new File(otaRoot, safeVer);
                if (targetDir.exists()) {
                    deleteRecursive(targetDir);
                }
                if (!targetDir.mkdirs()) {
                    call.reject("Could not create OTA bundle directory.");
                    return;
                }
                String canonicalRoot = targetDir.getCanonicalPath();

                int total = files.length();
                for (int i = 0; i < total; i++) {
                    JSONObject item = files.getJSONObject(i);
                    String relPath = item.getString("path");
                    String expectedSha = item.getString("sha256");

                    if (relPath == null || relPath.contains("..") || relPath.startsWith("/")) {
                        deleteRecursive(targetDir);
                        call.reject("Blocked unsafe OTA file path: " + relPath);
                        return;
                    }

                    File destFile = new File(targetDir, relPath);
                    if (!destFile.getCanonicalPath().startsWith(canonicalRoot + File.separator)) {
                        deleteRecursive(targetDir);
                        call.reject("Blocked path traversal in OTA bundle.");
                        return;
                    }
                    File parent = destFile.getParentFile();
                    if (parent != null && !parent.exists()) {
                        parent.mkdirs();
                    }

                    String fileUrl = normalizedBase + relPath;
                    if (!isAllowedHttpsUrl(fileUrl)) {
                        deleteRecursive(targetDir);
                        call.reject("Untrusted OTA asset host.");
                        return;
                    }

                    String actualSha = downloadAndHash(fileUrl, destFile);
                    if (!actualSha.equalsIgnoreCase(expectedSha)) {
                        deleteRecursive(targetDir);
                        call.reject("OTA SHA-256 mismatch on " + relPath + ". Update aborted.");
                        return;
                    }

                    int pct = Math.min(98, ((i + 1) * 95) / total);
                    emitProgress(pct, "Syncing self-update (" + (i + 1) + "/" + total + ")...");
                }

                // Persist active OTA path for next app launch and hot-switch WebView immediately
                SharedPreferences prefs = getContext().getSharedPreferences(
                    com.getcapacitor.plugin.WebView.WEBVIEW_PREFS_NAME,
                    Activity.MODE_PRIVATE
                );
                prefs.edit()
                    .putString(com.getcapacitor.plugin.WebView.CAP_SERVER_PATH, targetDir.getAbsolutePath())
                    .putString(OTA_PREF_VERSION, safeVer)
                    .apply();

                // Clean older OTA directories
                File[] existing = otaRoot.listFiles();
                if (existing != null) {
                    for (File dir : existing) {
                        if (!dir.getName().equals(safeVer)) {
                            deleteRecursive(dir);
                        }
                    }
                }

                emitProgress(100, "Update applied! Reloading...");
                getActivity().runOnUiThread(() -> {
                    WebView wv = getBridge().getWebView();
                    if (wv != null) {
                        wv.clearCache(true);
                    }
                    getBridge().setServerBasePath(targetDir.getAbsolutePath());
                });

                JSObject res = new JSObject();
                res.put("applied", true);
                res.put("message", "Silent OTA update applied cleanly.");
                call.resolve(res);
            } catch (Exception e) {
                call.reject("OTA self-update failed: " + e.getMessage());
            }
        });
    }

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

        if (!isAllowedHttpsUrl(downloadUrl)) {
            call.reject("Untrusted or non-HTTPS APK update host.");
            return;
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
                && !getContext().getPackageManager().canRequestPackageInstalls()) {
            JSObject res = new JSObject();
            res.put("started", false);
            res.put("needsPermission", true);
            res.put("message", "Grant 'Install unknown apps' permission to apply direct APK updates.");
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

                // Verify final redirected URL host too
                URL finalUrl = connection.getURL();
                if (!isAllowedHttpsUrl(finalUrl.toString())) {
                    call.reject("Redirected to untrusted host: " + finalUrl.getHost());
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

    private String downloadAndHash(String fileUrl, File destFile) throws Exception {
        HttpURLConnection conn = null;
        try {
            URL url = new URL(fileUrl);
            conn = (HttpURLConnection) url.openConnection();
            conn.setInstanceFollowRedirects(true);
            conn.setConnectTimeout(15000);
            conn.setReadTimeout(30000);
            conn.connect();
            int code = conn.getResponseCode();
            if (code >= 400) {
                throw new RuntimeException("HTTP " + code + " fetching " + fileUrl);
            }
            if (!isAllowedHttpsUrl(conn.getURL().toString())) {
                throw new RuntimeException("Untrusted redirect host");
            }
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] buf = new byte[16384];
            try (
                InputStream in = new BufferedInputStream(conn.getInputStream());
                FileOutputStream fos = new FileOutputStream(destFile)
            ) {
                int n;
                while ((n = in.read(buf)) != -1) {
                    fos.write(buf, 0, n);
                    digest.update(buf, 0, n);
                }
                fos.flush();
            }
            byte[] hash = digest.digest();
            StringBuilder sb = new StringBuilder();
            for (byte b : hash) {
                sb.append(String.format(Locale.US, "%02x", b));
            }
            return sb.toString();
        } finally {
            if (conn != null) conn.disconnect();
        }
    }

    private void deleteRecursive(File f) {
        if (f.isDirectory()) {
            File[] kids = f.listFiles();
            if (kids != null) {
                for (File k : kids) deleteRecursive(k);
            }
        }
        f.delete();
    }

    private void emitProgress(int progress, String status) {
        JSObject data = new JSObject();
        data.put("progress", progress);
        data.put("status", status);
        notifyListeners("updateProgress", data);
    }
}

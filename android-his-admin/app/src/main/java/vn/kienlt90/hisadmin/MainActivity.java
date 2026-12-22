package vn.kienlt90.hisadmin;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.AlertDialog;
import android.app.Dialog;
import android.app.DownloadManager;
import android.content.BroadcastReceiver;
import android.content.ContentValues;
import android.content.Context;
import android.content.DialogInterface;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.Message;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import android.provider.MediaStore;
import android.text.InputType;
import android.util.Base64;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.webkit.CookieManager;
import android.webkit.DownloadListener;
import android.webkit.JavascriptInterface;
import android.webkit.URLUtil;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public class MainActivity extends Activity {

    private static final String DEFAULT_HIS_URL = "https://bvbinhduong.vncare.vn/vnpthis/";
    private static final String PREFS_NAME = "vnpt_his_prefs";
    private static final String KEY_CURRENT_URL = "current_his_url";
    private static final String KEY_SAVED_URLS = "saved_his_urls";
    private static final String RELEASE_API_URL = "https://api.github.com/repos/kienlt90/kienlt/releases/latest";

    private WebView webView;
    private String injectedJs = "";
    private long pendingApkDownloadId = -1L;
    private long pendingPdfDownloadId = -1L;
    private BroadcastReceiver downloadReceiver;
    private Dialog activePopupDialog;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        injectedJs = loadAssetText("mobile_admin.js");

        webView = new WebView(this);
        setContentView(webView);
        configureWebView(webView, true);

        registerApkDownloadReceiver();

        if (savedInstanceState != null) {
            webView.restoreState(savedInstanceState);
        } else {
            webView.loadUrl(getCurrentHisUrl());
        }

        // Auto-check for APK updates on startup
        checkForAppUpdate(false);
    }

    @SuppressLint("SetJavaScriptEnabled")
    private void configureWebView(final WebView wv, final boolean isMain) {
        CookieManager cookieManager = CookieManager.getInstance();
        cookieManager.setAcceptCookie(true);
        cookieManager.setAcceptThirdPartyCookies(wv, true);

        WebSettings settings = wv.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setUseWideViewPort(true);
        settings.setLoadWithOverviewMode(true);
        settings.setSupportZoom(true);
        settings.setBuiltInZoomControls(true);
        settings.setDisplayZoomControls(false);
        settings.setSupportMultipleWindows(true);
        settings.setJavaScriptCanOpenWindowsAutomatically(true);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE);

        wv.addJavascriptInterface(new JsBridge(wv), "HisNative");

        wv.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onCreateWindow(WebView view, boolean isDialog, boolean isUserGesture, Message resultMsg) {
                openPopupWindow(resultMsg);
                return true;
            }

            @Override
            public void onCloseWindow(WebView window) {
                if (!isMain && activePopupDialog != null && activePopupDialog.isShowing()) {
                    activePopupDialog.dismiss();
                }
            }
        });

        wv.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageFinished(WebView view, String url) {
                super.onPageFinished(view, url);
                CookieManager.getInstance().flush();
                if (!injectedJs.isEmpty()) {
                    view.evaluateJavascript(injectedJs, null);
                }
            }
        });

        wv.setDownloadListener(new DownloadListener() {
            @Override
            public void onDownloadStart(String url, String userAgent, String contentDisposition, String mimetype, long contentLength) {
                try {
                    if (url != null && (url.startsWith("blob:") || url.startsWith("data:"))) {
                        String safeUrl = url.replace("'", "\\'");
                        String js = "(function(){fetch('" + safeUrl + "').then(r=>r.blob()).then(b=>{var fr=new FileReader();fr.onloadend=function(){if(window.HisNative)window.HisNative.saveBase64Pdf(fr.result, 'VNPT_HIS_Phieu_' + Date.now() + '.pdf');};fr.readAsDataURL(b);});})();";
                        wv.evaluateJavascript(js, null);
                        return;
                    }
                    String fileName = URLUtil.guessFileName(url, contentDisposition, mimetype);
                    if ((mimetype != null && mimetype.toLowerCase().contains("pdf")) || fileName.toLowerCase().endsWith(".pdf")) {
                        downloadPdfWithCookies(url, fileName);
                        return;
                    }
                    DownloadManager.Request request = new DownloadManager.Request(Uri.parse(url));
                    request.setMimeType(mimetype);
                    String cookies = CookieManager.getInstance().getCookie(url);
                    if (cookies != null) {
                        request.addRequestHeader("cookie", cookies);
                    }
                    request.addRequestHeader("User-Agent", userAgent);
                    request.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
                    request.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, fileName);
                    DownloadManager dm = (DownloadManager) getSystemService(Context.DOWNLOAD_SERVICE);
                    if (dm != null) {
                        dm.enqueue(request);
                        Toast.makeText(MainActivity.this, "Đang tải: " + fileName, Toast.LENGTH_SHORT).show();
                    }
                } catch (Exception e) {
                    Toast.makeText(MainActivity.this, "Không thể tải file: " + e.getMessage(), Toast.LENGTH_SHORT).show();
                }
            }
        });
    }

    private void openPopupWindow(Message resultMsg) {
        try {
            if (activePopupDialog != null && activePopupDialog.isShowing()) {
                activePopupDialog.dismiss();
            }

            final Dialog dialog = new Dialog(this, android.R.style.Theme_Material_Light_NoActionBar);
            dialog.requestWindowFeature(Window.FEATURE_NO_TITLE);

            LinearLayout root = new LinearLayout(this);
            root.setOrientation(LinearLayout.VERTICAL);
            root.setBackgroundColor(Color.WHITE);

            LinearLayout topBar = new LinearLayout(this);
            topBar.setOrientation(LinearLayout.HORIZONTAL);
            topBar.setBackgroundColor(Color.parseColor("#0f172a"));
            topBar.setPadding(16, 12, 16, 12);
            topBar.setGravity(Gravity.CENTER_VERTICAL);

            Button btnClose = new Button(this);
            btnClose.setText("← Đóng");
            btnClose.setTextColor(Color.WHITE);
            btnClose.setBackgroundColor(Color.parseColor("#334155"));
            btnClose.setPadding(20, 8, 20, 8);

            TextView title = new TextView(this);
            title.setText("Cửa sổ HIS / In phiếu");
            title.setTextColor(Color.WHITE);
            title.setTextSize(14f);
            title.setPadding(20, 0, 12, 0);
            LinearLayout.LayoutParams titleLp = new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f);
            title.setLayoutParams(titleLp);

            Button btnExt = new Button(this);
            btnExt.setText("🌐 Ngoài");
            btnExt.setTextColor(Color.WHITE);
            btnExt.setBackgroundColor(Color.parseColor("#0f766e"));
            btnExt.setPadding(18, 8, 18, 8);

            Button btnPrint = new Button(this);
            btnPrint.setText("🖨️ In / PDF");
            btnPrint.setTextColor(Color.WHITE);
            btnPrint.setBackgroundColor(Color.parseColor("#1d4ed8"));
            btnPrint.setPadding(18, 8, 18, 8);

            topBar.addView(btnClose);
            topBar.addView(title);
            topBar.addView(btnExt);
            topBar.addView(btnPrint);

            final WebView popupWebView = new WebView(this);
            configureWebView(popupWebView, false);
            LinearLayout.LayoutParams wvLp = new LinearLayout.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f);
            popupWebView.setLayoutParams(wvLp);

            btnClose.setOnClickListener(new View.OnClickListener() {
                @Override
                public void onClick(View v) {
                    dialog.dismiss();
                }
            });

            btnExt.setOnClickListener(new View.OnClickListener() {
                @Override
                public void onClick(View v) {
                    String u = popupWebView.getUrl();
                    if (u != null && u.startsWith("http")) {
                        try {
                            startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(u)));
                        } catch (Exception ignored) {}
                    } else {
                        Toast.makeText(MainActivity.this, "Trang không có URL ngoài.", Toast.LENGTH_SHORT).show();
                    }
                }
            });

            btnPrint.setOnClickListener(new View.OnClickListener() {
                @Override
                public void onClick(View v) {
                    printWebView(popupWebView, "VNPT_HIS_Phieu");
                }
            });

            dialog.setOnDismissListener(new DialogInterface.OnDismissListener() {
                @Override
                public void onDismiss(DialogInterface d) {
                    try { popupWebView.destroy(); } catch (Exception ignored) {}
                    if (activePopupDialog == dialog) activePopupDialog = null;
                }
            });

            root.addView(topBar);
            root.addView(popupWebView);
            dialog.setContentView(root);
            dialog.show();
            activePopupDialog = dialog;

            WebView.WebViewTransport transport = (WebView.WebViewTransport) resultMsg.obj;
            transport.setWebView(popupWebView);
            resultMsg.sendToTarget();
        } catch (Exception e) {
            Toast.makeText(this, "Không mở được popup: " + e.getMessage(), Toast.LENGTH_SHORT).show();
        }
    }

    private void printWebView(WebView targetWv, String jobName) {
        try {
            PrintManager printManager = (PrintManager) getSystemService(Context.PRINT_SERVICE);
            if (printManager == null) return;
            PrintDocumentAdapter adapter = targetWv.createPrintDocumentAdapter(jobName);
            printManager.print(jobName, adapter, new PrintAttributes.Builder().build());
        } catch (Exception e) {
            Toast.makeText(this, "Lỗi in trang: " + e.getMessage(), Toast.LENGTH_SHORT).show();
        }
    }

    public class JsBridge {
        private final WebView targetWv;

        JsBridge(WebView wv) {
            this.targetWv = wv;
        }

        @JavascriptInterface
        public void checkUpdate() {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    Toast.makeText(MainActivity.this, "Đang kiểm tra bản cập nhật...", Toast.LENGTH_SHORT).show();
                }
            });
            checkForAppUpdate(true);
        }

        @JavascriptInterface
        public void printPage() {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    printWebView(targetWv, "VNPT_HIS_Print");
                }
            });
        }

        @JavascriptInterface
        public void saveBase64Pdf(final String dataUrl, final String fileName) {
            try {
                if (dataUrl == null || !dataUrl.contains(",")) return;
                String base64 = dataUrl.substring(dataUrl.indexOf(",") + 1);
                byte[] bytes = Base64.decode(base64, Base64.DEFAULT);
                savePdfBytesAndOpen(bytes, fileName);
            } catch (Exception e) {
                showToastOnUi("Không mở được PDF: " + e.getMessage());
            }
        }

        @JavascriptInterface
        public void downloadAndOpenPdf(final String pdfUrl) {
            downloadPdfWithCookies(pdfUrl, "VNPT_HIS_Phieu_" + System.currentTimeMillis() + ".pdf");
        }

        @JavascriptInterface
        public void openSiteSwitcher() {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    showSiteSwitcherDialog();
                }
            });
        }

        @JavascriptInterface
        public void saveLoginCred(String origin, String user, String pass) {
            try {
                if (origin == null || user == null || user.isEmpty()) return;
                SharedPreferences prefs = getSharedPreferences(PREFS_NAME, MODE_PRIVATE);
                JSONObject obj = new JSONObject();
                obj.put("u", user);
                obj.put("p", pass != null ? pass : "");
                prefs.edit().putString("cred_" + origin, obj.toString()).apply();
            } catch (Exception ignored) {}
        }

        @JavascriptInterface
        public String getLoginCred(String origin) {
            try {
                if (origin == null) return "";
                SharedPreferences prefs = getSharedPreferences(PREFS_NAME, MODE_PRIVATE);
                return prefs.getString("cred_" + origin, "");
            } catch (Exception e) {
                return "";
            }
        }
    }

    private String getCurrentHisUrl() {
        SharedPreferences prefs = getSharedPreferences(PREFS_NAME, MODE_PRIVATE);
        return prefs.getString(KEY_CURRENT_URL, DEFAULT_HIS_URL);
    }

    private JSONArray getSavedSites() {
        SharedPreferences prefs = getSharedPreferences(PREFS_NAME, MODE_PRIVATE);
        String raw = prefs.getString(KEY_SAVED_URLS, null);
        if (raw != null) {
            try { return new JSONArray(raw); } catch (Exception ignored) {}
        }
        JSONArray defaults = new JSONArray();
        try {
            JSONObject s1 = new JSONObject();
            s1.put("name", "BV Bình Dương");
            s1.put("url", "https://bvbinhduong.vncare.vn/vnpthis/");
            defaults.put(s1);

            JSONObject s2 = new JSONObject();
            s2.put("name", "ĐK Bưu Điện");
            s2.put("url", "https://dakhoabuudien.vncare.vn/vnpthis/login/login.jsp");
            defaults.put(s2);
        } catch (Exception ignored) {}
        prefs.edit().putString(KEY_SAVED_URLS, defaults.toString()).apply();
        return defaults;
    }

    private void showSiteSwitcherDialog() {
        try {
            final JSONArray sites = getSavedSites();
            final String current = getCurrentHisUrl();
            String[] labels = new String[sites.length()];
            for (int i = 0; i < sites.length(); i++) {
                JSONObject obj = sites.getJSONObject(i);
                String u = obj.optString("url", "");
                String n = obj.optString("name", u);
                labels[i] = (u.equals(current) ? "✅ " : "") + n + "\n" + u;
            }

            new AlertDialog.Builder(this)
                    .setTitle("Chọn / Đổi Server VNPT-HIS")
                    .setItems(labels, new DialogInterface.OnClickListener() {
                        @Override
                        public void onClick(DialogInterface dialog, int which) {
                            try {
                                String targetUrl = sites.getJSONObject(which).optString("url", DEFAULT_HIS_URL);
                                getSharedPreferences(PREFS_NAME, MODE_PRIVATE).edit().putString(KEY_CURRENT_URL, targetUrl).apply();
                                webView.loadUrl(targetUrl);
                                Toast.makeText(MainActivity.this, "Đang chuyển sang: " + targetUrl, Toast.LENGTH_SHORT).show();
                            } catch (Exception ignored) {}
                        }
                    })
                    .setPositiveButton("+ Thêm URL mới", new DialogInterface.OnClickListener() {
                        @Override
                        public void onClick(DialogInterface dialog, int which) {
                            showAddSiteDialog();
                        }
                    })
                    .setNegativeButton("Đóng", null)
                    .show();
        } catch (Exception e) {
            Toast.makeText(this, "Lỗi mở danh sách server: " + e.getMessage(), Toast.LENGTH_SHORT).show();
        }
    }

    private void showAddSiteDialog() {
        LinearLayout layout = new LinearLayout(this);
        layout.setOrientation(LinearLayout.VERTICAL);
        layout.setPadding(40, 24, 40, 12);

        final EditText etName = new EditText(this);
        etName.setHint("Tên bệnh viện (vd: ĐK Bưu Điện)");
        layout.addView(etName);

        final EditText etUrl = new EditText(this);
        etUrl.setHint("https://tenmien.vncare.vn/vnpthis/");
        etUrl.setInputType(InputType.TYPE_TEXT_VARIATION_URI);
        layout.addView(etUrl);

        new AlertDialog.Builder(this)
                .setTitle("Thêm đường dẫn VNPT-HIS mới")
                .setView(layout)
                .setPositiveButton("Lưu & Mở ngay", new DialogInterface.OnClickListener() {
                    @Override
                    public void onClick(DialogInterface dialog, int which) {
                        String u = etUrl.getText().toString().trim();
                        if (u.isEmpty()) return;
                        if (!u.startsWith("http://") && !u.startsWith("https://")) {
                            u = "https://" + u;
                        }
                        String n = etName.getText().toString().trim();
                        if (n.isEmpty()) {
                            try { n = Uri.parse(u).getHost(); } catch (Exception ignored) { n = u; }
                        }
                        try {
                            JSONArray sites = getSavedSites();
                            JSONObject item = new JSONObject();
                            item.put("name", n);
                            item.put("url", u);
                            sites.put(item);
                            getSharedPreferences(PREFS_NAME, MODE_PRIVATE).edit()
                                    .putString(KEY_SAVED_URLS, sites.toString())
                                    .putString(KEY_CURRENT_URL, u)
                                    .apply();
                            webView.loadUrl(u);
                        } catch (Exception ignored) {}
                    }
                })
                .setNegativeButton("Hủy", null)
                .show();
    }

    private void savePdfBytesAndOpen(byte[] bytes, String fileName) throws Exception {
        String safeName = (fileName != null && fileName.toLowerCase().endsWith(".pdf")) ? fileName : ((fileName != null ? fileName : "VNPT_HIS") + ".pdf");
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            ContentValues values = new ContentValues();
            values.put(MediaStore.Downloads.DISPLAY_NAME, safeName);
            values.put(MediaStore.Downloads.MIME_TYPE, "application/pdf");
            values.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
            final Uri uri = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
            if (uri == null) throw new Exception("MediaStore insert failed");
            try (OutputStream os = getContentResolver().openOutputStream(uri)) {
                if (os != null) os.write(bytes);
            }
            runOnUiThread(new Runnable() {
                @Override
                public void run() { openPdfUri(uri); }
            });
        } else {
            File dlDir = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS);
            if (!dlDir.exists()) dlDir.mkdirs();
            File outFile = new File(dlDir, safeName);
            try (FileOutputStream fos = new FileOutputStream(outFile)) {
                fos.write(bytes);
            }
            DownloadManager dm = (DownloadManager) getSystemService(Context.DOWNLOAD_SERVICE);
            if (dm != null) {
                final long id = dm.addCompletedDownload(safeName, "VNPT-HIS PDF", true, "application/pdf", outFile.getAbsolutePath(), bytes.length, true);
                runOnUiThread(new Runnable() {
                    @Override
                    public void run() { openDownloadedPdf(id); }
                });
            }
        }
    }

    private void openPdfUri(Uri pdfUri) {
        try {
            if (activePopupDialog != null && activePopupDialog.isShowing()) {
                activePopupDialog.dismiss();
            }
            Intent viewIntent = new Intent(Intent.ACTION_VIEW);
            viewIntent.setDataAndType(pdfUri, "application/pdf");
            viewIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            viewIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            startActivity(viewIntent);
        } catch (Exception e) {
            showToastOnUi("Đã lưu PDF vào Downloads (hãy mở bằng app đọc PDF).");
        }
    }

    private void downloadPdfWithCookies(final String pdfUrl, final String fileName) {
        showToastOnUi("Đang tải phiếu PDF...");
        new Thread(new Runnable() {
            @Override
            public void run() {
                HttpURLConnection conn = null;
                try {
                    URL u = new URL(pdfUrl);
                    conn = (HttpURLConnection) u.openConnection();
                    conn.setRequestMethod("GET");
                    String cookies = CookieManager.getInstance().getCookie(pdfUrl);
                    if (cookies != null) conn.setRequestProperty("Cookie", cookies);
                    conn.setInstanceFollowRedirects(true);
                    conn.setConnectTimeout(15000);
                    conn.setReadTimeout(20000);

                    int code = conn.getResponseCode();
                    if (code != 200) {
                        showToastOnUi("Lỗi tải PDF (HTTP " + code + ")");
                        return;
                    }
                    ByteArrayOutputStream baos = new ByteArrayOutputStream();
                    try (InputStream is = conn.getInputStream()) {
                        byte[] buf = new byte[8192];
                        int n;
                        while ((n = is.read(buf)) != -1) {
                            baos.write(buf, 0, n);
                        }
                    }
                    savePdfBytesAndOpen(baos.toByteArray(), fileName);
                } catch (Exception e) {
                    showToastOnUi("Lỗi mở PDF: " + e.getMessage());
                } finally {
                    if (conn != null) conn.disconnect();
                }
            }
        }).start();
    }

    private int getCurrentVersionCode() {
        try {
            PackageInfo pInfo = getPackageManager().getPackageInfo(getPackageName(), 0);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                return (int) pInfo.getLongVersionCode();
            }
            return pInfo.versionCode;
        } catch (Exception e) {
            return 1;
        }
    }

    private void checkForAppUpdate(final boolean manualTrigger) {
        new Thread(new Runnable() {
            @Override
            public void run() {
                HttpURLConnection conn = null;
                try {
                    URL url = new URL(RELEASE_API_URL);
                    conn = (HttpURLConnection) url.openConnection();
                    conn.setRequestMethod("GET");
                    conn.setRequestProperty("Accept", "application/vnd.github+json");
                    conn.setRequestProperty("User-Agent", "VNPT-HIS-Admin-Android");
                    conn.setConnectTimeout(8000);
                    conn.setReadTimeout(8000);

                    if (conn.getResponseCode() != 200) {
                        if (manualTrigger) showToastOnUi("Không kiểm tra được bản mới (HTTP " + conn.getResponseCode() + ")");
                        return;
                    }

                    BufferedReader br = new BufferedReader(new InputStreamReader(conn.getInputStream(), StandardCharsets.UTF_8));
                    StringBuilder sb = new StringBuilder();
                    String line;
                    while ((line = br.readLine()) != null) sb.append(line);
                    br.close();

                    JSONObject json = new JSONObject(sb.toString());
                    String tagName = json.optString("tag_name", "");
                    String body = json.optString("body", "");

                    int remoteCode = parseVersionCode(body, tagName);
                    int currentCode = getCurrentVersionCode();

                    String apkUrl = null;
                    JSONArray assets = json.optJSONArray("assets");
                    if (assets != null) {
                        for (int i = 0; i < assets.length(); i++) {
                            JSONObject asset = assets.getJSONObject(i);
                            String name = asset.optString("name", "");
                            if (name.endsWith(".apk")) {
                                apkUrl = asset.optString("browser_download_url", "");
                                break;
                            }
                        }
                    }

                    if (apkUrl != null && !apkUrl.isEmpty() && remoteCode > currentCode) {
                        final String finalApkUrl = apkUrl;
                        final String verLabel = tagName.isEmpty() ? ("#" + remoteCode) : tagName;
                        runOnUiThread(new Runnable() {
                            @Override
                            public void run() {
                                new AlertDialog.Builder(MainActivity.this)
                                        .setTitle("Có bản cập nhật mới (" + verLabel + ")")
                                        .setMessage("Phát hiện phiên bản mới của VNPT-HIS Admin. Bạn có muốn tự động tải và cài đặt ngay không?")
                                        .setPositiveButton("Tải & Cài đặt", new DialogInterface.OnClickListener() {
                                            @Override
                                            public void onClick(DialogInterface dialog, int which) {
                                                startApkDownload(finalApkUrl, verLabel);
                                            }
                                        })
                                        .setNegativeButton("Để sau", null)
                                        .show();
                            }
                        });
                    } else if (manualTrigger) {
                        showToastOnUi("Bạn đang dùng bản mới nhất (code " + currentCode + ").");
                    }
                } catch (Exception e) {
                    if (manualTrigger) showToastOnUi("Lỗi kiểm tra cập nhật: " + e.getMessage());
                } finally {
                    if (conn != null) conn.disconnect();
                }
            }
        }).start();
    }

    private int parseVersionCode(String body, String tagName) {
        Matcher mBody = Pattern.compile("VERSION_CODE=(\\d+)").matcher(body);
        if (mBody.find()) {
            try { return Integer.parseInt(mBody.group(1)); } catch (Exception ignored) {}
        }
        Matcher mTag = Pattern.compile("v\\d+\\.\\d+\\.(\\d+)").matcher(tagName);
        if (mTag.find()) {
            try { return 100 + Integer.parseInt(mTag.group(1)); } catch (Exception ignored) {}
        }
        return 0;
    }

    private void startApkDownload(String apkUrl, String verLabel) {
        try {
            DownloadManager dm = (DownloadManager) getSystemService(Context.DOWNLOAD_SERVICE);
            if (dm == null) return;
            DownloadManager.Request req = new DownloadManager.Request(Uri.parse(apkUrl));
            req.setTitle("Cập nhật VNPT-HIS Admin " + verLabel);
            req.setDescription("Đang tải gói cài đặt APK...");
            req.setMimeType("application/vnd.android.package-archive");
            req.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
            req.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, "VNPT-HIS-Admin-" + verLabel + ".apk");
            pendingApkDownloadId = dm.enqueue(req);
            Toast.makeText(this, "Đang tải bản cập nhật...", Toast.LENGTH_SHORT).show();
        } catch (Exception e) {
            Toast.makeText(this, "Lỗi tải APK: " + e.getMessage(), Toast.LENGTH_LONG).show();
        }
    }

    private void registerApkDownloadReceiver() {
        downloadReceiver = new BroadcastReceiver() {
            @Override
            public void onReceive(Context context, Intent intent) {
                long id = intent.getLongExtra(DownloadManager.EXTRA_DOWNLOAD_ID, -1L);
                if (id != -1L && id == pendingApkDownloadId) {
                    pendingApkDownloadId = -1L;
                    installDownloadedApk(id);
                } else if (id != -1L && id == pendingPdfDownloadId) {
                    pendingPdfDownloadId = -1L;
                    openDownloadedPdf(id);
                }
            }
        };
        IntentFilter filter = new IntentFilter(DownloadManager.ACTION_DOWNLOAD_COMPLETE);
        if (Build.VERSION.SDK_INT >= 33) {
            registerReceiver(downloadReceiver, filter, Context.RECEIVER_EXPORTED);
        } else {
            registerReceiver(downloadReceiver, filter);
        }
    }

    private void openDownloadedPdf(long downloadId) {
        try {
            DownloadManager dm = (DownloadManager) getSystemService(Context.DOWNLOAD_SERVICE);
            if (dm == null) return;
            Uri pdfUri = dm.getUriForDownloadedFile(downloadId);
            if (pdfUri == null) {
                showToastOnUi("Đã lưu PDF vào thư mục Tải xuống (Downloads).");
                return;
            }
            if (activePopupDialog != null && activePopupDialog.isShowing()) {
                activePopupDialog.dismiss();
            }
            Intent viewIntent = new Intent(Intent.ACTION_VIEW);
            viewIntent.setDataAndType(pdfUri, "application/pdf");
            viewIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            viewIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            startActivity(viewIntent);
        } catch (Exception e) {
            showToastOnUi("Đã tải PDF vào Downloads (hãy mở bằng app đọc PDF).");
        }
    }

    private void installDownloadedApk(long downloadId) {
        try {
            DownloadManager dm = (DownloadManager) getSystemService(Context.DOWNLOAD_SERVICE);
            if (dm == null) return;
            Uri apkUri = dm.getUriForDownloadedFile(downloadId);
            if (apkUri == null) {
                Toast.makeText(this, "Không tìm thấy file APK vừa tải.", Toast.LENGTH_LONG).show();
                return;
            }
            Intent installIntent = new Intent(Intent.ACTION_VIEW);
            installIntent.setDataAndType(apkUri, "application/vnd.android.package-archive");
            installIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            installIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            startActivity(installIntent);
        } catch (Exception e) {
            Toast.makeText(this, "Mở trình cài đặt thất bại: " + e.getMessage(), Toast.LENGTH_LONG).show();
        }
    }

    private void showToastOnUi(final String msg) {
        runOnUiThread(new Runnable() {
            @Override
            public void run() {
                Toast.makeText(MainActivity.this, msg, Toast.LENGTH_SHORT).show();
            }
        });
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        if (webView != null) {
            webView.saveState(outState);
        }
    }

    @Override
    public void onBackPressed() {
        if (activePopupDialog != null && activePopupDialog.isShowing()) {
            activePopupDialog.dismiss();
        } else if (webView != null && webView.canGoBack()) {
            webView.goBack();
        } else {
            super.onBackPressed();
        }
    }

    @Override
    protected void onDestroy() {
        if (downloadReceiver != null) {
            try { unregisterReceiver(downloadReceiver); } catch (Exception ignored) {}
        }
        super.onDestroy();
    }

    private String loadAssetText(String fileName) {
        try (InputStream is = getAssets().open(fileName);
             BufferedReader reader = new BufferedReader(new InputStreamReader(is, StandardCharsets.UTF_8))) {
            StringBuilder sb = new StringBuilder();
            String line;
            while ((line = reader.readLine()) != null) {
                sb.append(line).append('\n');
            }
            return sb.toString();
        } catch (Exception e) {
            return "";
        }
    }
}

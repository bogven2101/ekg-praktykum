package ua.bogven.fito;

import android.content.Context;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Android WebView has no print dialog of its own: window.print() does nothing.
 * This hands the document to the system PrintManager instead.
 */
@CapacitorPlugin(name = "Printer")
public class PrinterPlugin extends Plugin {

    /** Held while printing: PrintManager needs the WebView to stay alive. */
    private WebView printView;

    @PluginMethod
    public void printHtml(final PluginCall call) {
        final String html = call.getString("html", "");
        final String name = call.getString("name", "Документ");

        if (html.isEmpty()) {
            call.reject("empty html");
            return;
        }

        getActivity().runOnUiThread(new Runnable() {
            @Override
            public void run() {
                try {
                    final WebView wv = new WebView(getContext());
                    wv.getSettings().setJavaScriptEnabled(false);
                    wv.setWebViewClient(new WebViewClient() {
                        @Override
                        public void onPageFinished(WebView view, String url) {
                            try {
                                PrintManager pm = (PrintManager)
                                    getContext().getSystemService(Context.PRINT_SERVICE);
                                if (pm == null) {
                                    printView = null;
                                    call.reject("no print service");
                                    return;
                                }
                                PrintDocumentAdapter adapter =
                                    view.createPrintDocumentAdapter(name);
                                PrintAttributes attrs = new PrintAttributes.Builder()
                                    .setMediaSize(PrintAttributes.MediaSize.ISO_A4)
                                    .setMinMargins(PrintAttributes.Margins.NO_MARGINS)
                                    .build();
                                pm.print(name, adapter, attrs);
                                call.resolve();
                            } catch (Exception e) {
                                call.reject(e.getMessage());
                            } finally {
                                printView = null;
                            }
                        }
                    });
                    printView = wv;
                    wv.loadDataWithBaseURL(null, html, "text/HTML", "UTF-8", null);
                } catch (Exception e) {
                    printView = null;
                    call.reject(e.getMessage());
                }
            }
        });
    }
}

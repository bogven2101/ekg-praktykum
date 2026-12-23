package ua.bogven.ekgpraktykum;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(ShowModePlugin.class);
        super.onCreate(savedInstanceState);
    }
}

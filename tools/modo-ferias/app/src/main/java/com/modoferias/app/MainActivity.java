package com.modoferias.app;

import android.app.Activity;
import android.app.admin.DevicePolicyManager;
import android.content.ComponentName;
import android.content.Intent;
import android.graphics.Color;
import android.os.Bundle;
import android.provider.Settings;
import android.view.Gravity;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;

public class MainActivity extends Activity {
    private TextView status;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        ScrollView sv = new ScrollView(this);
        LinearLayout l = new LinearLayout(this);
        l.setOrientation(LinearLayout.VERTICAL);
        l.setBackgroundColor(Color.parseColor("#0F1117"));
        l.setPadding(40, 60, 40, 60);
        sv.addView(l);
        TextView h = tv("Modo Férias Rodix 🏖️", 26, Color.parseColor("#FFD23F"));
        status = tv("", 18, Color.WHITE);
        TextView how = tv("Como ativar (uma vez só):\n\n"
            + "1. Toque em \"Ativar bloqueio\" e ligue o Modo Férias Rodix em Acessibilidade.\n"
            + "   Se o Android disser \"Configuração restrita\": Ajustes > Apps > Modo Férias Rodix > ⋮ (três pontos) > Permitir configurações restritas, e volte ao passo 1.\n\n"
            + "2. Toque em \"Proteger contra desinstalação\" e ative o administrador do dispositivo.\n\n"
            + "O bloqueio fecha o Discord, o app do Play Console e esses sites no navegador até 23/12 à meia-noite. Depois disso, tudo volta ao normal e você pode desinstalar o app.", 16, Color.parseColor("#C9CEDD"));
        Button a = btn("Ativar bloqueio (acessibilidade)");
        a.setOnClickListener(v -> startActivity(new Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS)));
        Button d = btn("Proteger contra desinstalação");
        d.setOnClickListener(v -> {
            Intent i = new Intent(DevicePolicyManager.ACTION_ADD_DEVICE_ADMIN);
            i.putExtra(DevicePolicyManager.EXTRA_DEVICE_ADMIN, new ComponentName(this, AdminReceiver.class));
            i.putExtra(DevicePolicyManager.EXTRA_ADD_EXPLANATION, "Impede desinstalar o app antes de 23/12.");
            startActivity(i);
        });
        l.addView(h); l.addView(status); l.addView(a); l.addView(d); l.addView(how);
        setContentView(sv);
    }

    private TextView tv(String s, int sp, int color) {
        TextView t = new TextView(this);
        t.setText(s); t.setTextSize(sp); t.setTextColor(color);
        t.setPadding(0, 16, 0, 16);
        return t;
    }
    private Button btn(String s) { Button b = new Button(this); b.setText(s); return b; }

    @Override protected void onResume() {
        super.onResume();
        boolean acc = false;
        String en = Settings.Secure.getString(getContentResolver(), Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES);
        if (en != null && en.contains(getPackageName() + "/")) acc = true;
        DevicePolicyManager dpm = (DevicePolicyManager) getSystemService(DEVICE_POLICY_SERVICE);
        boolean adm = dpm.isAdminActive(new ComponentName(this, AdminReceiver.class));
        long left = Cfg.UNLOCK_MS - System.currentTimeMillis();
        String when = left <= 0 ? "Pausa encerrada. Pode desinstalar este app." : "Faltam " + (left / 3600000L / 24) + " dias e " + ((left / 3600000L) % 24) + " horas para liberar (23/12).";
        status.setText((acc ? "✅" : "❌") + " Bloqueio (acessibilidade)\n" + (adm ? "✅" : "❌") + " Proteção contra desinstalação\n\n" + when);
    }
}

package com.modoferias.app;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.os.Bundle;
import android.view.Gravity;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;

public class BlockActivity extends Activity {
    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        LinearLayout l = new LinearLayout(this);
        l.setOrientation(LinearLayout.VERTICAL);
        l.setGravity(Gravity.CENTER);
        l.setBackgroundColor(Color.parseColor("#7A2F6E"));
        l.setPadding(48, 48, 48, 48);
        TextView t = new TextView(this);
        t.setText("Modo férias 🏖️\n\nHoje não tem bug, loja nem Discord.\nO jogo está estável e a equipe cuida do resto.\n\nVolta dia 23.");
        t.setTextColor(Color.WHITE);
        t.setTextSize(22);
        t.setGravity(Gravity.CENTER);
        Button bt = new Button(this);
        bt.setText("Ir para a tela inicial");
        bt.setOnClickListener(v -> { home(); });
        l.addView(t);
        l.addView(bt);
        setContentView(l);
    }
    private void home() {
        Intent i = new Intent(Intent.ACTION_MAIN);
        i.addCategory(Intent.CATEGORY_HOME);
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        startActivity(i);
        finish();
    }
    @Override public void onBackPressed() { home(); }
}

package com.modoferias.app;

import android.app.admin.DeviceAdminReceiver;
import android.content.Context;
import android.content.Intent;

public class AdminReceiver extends DeviceAdminReceiver {
    @Override public CharSequence onDisableRequested(Context c, Intent i) {
        return "Desligar o Modo Férias antes de 23/12 quebra a sua pausa. Descanse. 🏖️";
    }
}

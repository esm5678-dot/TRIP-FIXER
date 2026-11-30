import { Capacitor, CapacitorHttp } from "@capacitor/core";
import { createRoot } from "react-dom/client";
import { RecoveryApp } from "../components/RecoveryApp";
import { setRecoveryTransport } from "../components/session";
import "../app/globals.css";

const recoveryUrl = "https://trip-fixer-rehearsal.vercel.app/api/recover";

if (Capacitor.isNativePlatform()) {
  document.documentElement.dataset.nativeApp = "true";
  setRecoveryTransport(async (data) => {
    let reply;
    try {
      reply = await CapacitorHttp.post({
        url: recoveryUrl,
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        data,
        responseType: "json",
        connectTimeout: 10000,
        readTimeout: 10000,
        disableRedirects: true,
      });
    } catch {
      throw new TypeError("Connection lost");
    }
    return new Response(JSON.stringify(reply.data), { status: reply.status });
  });
}

createRoot(document.getElementById("root")).render(<RecoveryApp />);

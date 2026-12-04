import { runSelfTest } from "./selftest";
import { getStore } from "./store";
import { VerificationService } from "./service";
import { staticBase } from "./base";

/** Appelé au démarrage du serveur (instrumentation.ts). VERIFICATION_STRICT=1 => échec bloquant. */
export async function runStartupSelfTest() {
  if (process.env.VERIFICATION_SELFTEST === "0") return;
  const t0 = Date.now();
  const report = await runSelfTest();
  let health = "ok";
  try {
    // The production verification service is initialized lazily by its API route,
    // using the Supabase-backed museum source. Do not seed production storage here
    // with the local demo dataset during the application's global startup hook.
    if (process.env.VERIFICATION_MODE !== "production") {
      await new VerificationService(getStore(), staticBase).init();
    }
  } catch (e) {
    health = `ÉCHEC store: ${e instanceof Error ? e.message : e}`;
  }
  const failed = report.checks.filter((c) => !c.ok);
  console.log(`[verification] auto-test: ${report.passed}/${report.total} OK en ${Date.now() - t0} ms · store: ${health}`);
  for (const c of failed) console.error(`[verification] ✗ ${c.group} › ${c.name}\n    ${c.error}`);
  if ((failed.length || health !== "ok") && process.env.VERIFICATION_STRICT === "1") {
    throw new Error("[verification] auto-test en échec : démarrage interrompu (VERIFICATION_STRICT=1)");
  }
}

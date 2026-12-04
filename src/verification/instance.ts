import { staticBase, supabaseBase } from "./base";
import { VerificationService } from "./service";
import { getStore } from "./store";
import type { Mode } from "./types";

const g = globalThis as unknown as { __verifService?: Promise<VerificationService> };

/** « demo » (défaut) : jeu de données avec anomalies volontaires. « production » : données du musée seules. */
export const verificationMode = (): Mode => (process.env.VERIFICATION_MODE === "production" ? "production" : "demo");

/** Service partagé par les routes API. Initialisé une seule fois ; un échec n'est pas mis en cache. */
export function getService(): Promise<VerificationService> {
  if (!g.__verifService) {
    const p = (async () => {
      const svc = new VerificationService(getStore(), process.env.VERIFICATION_MODE === "production" ? supabaseBase : staticBase, verificationMode());
      await svc.init();
      return svc;
    })();
    p.catch(() => {
      if (g.__verifService === p) g.__verifService = undefined;
    });
    g.__verifService = p;
  }
  return g.__verifService;
}

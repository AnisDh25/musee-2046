const state = {
  token: sessionStorage.getItem("trustCasinoToken") || window.TRUST_CASINO_AUTH_TOKEN || "",
  currentInvestigation: sessionStorage.getItem("trustCasinoInvestigation") || "",
  transactions: [],
  rouletteAngle: 0,
  rouletteBusy: false,
};

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const categoryLabels = {
  SELLER_TRUST: "Fiabilité du vendeur",
  PRICE_DETECTIVE: "Prix à examiner",
  DELIVERY_RISK: "Risque de livraison",
  PRODUCT_AUTHENTICITY: "Authenticité du produit",
  PAYMENT_SECURITY: "Sécurité du paiement",
  HIDDEN_THREAT: "Risque caché",
  JACKPOT_INVESTIGATION: "Enquête jackpot",
};
const cardLabels = { SELLER: "Vendeur", PRICE: "Prix", DELIVERY: "Livraison", SECURITY: "Sécurité" };
const modelLabels = {
  olist_delivery: "Retard de livraison Olist",
  olist_price_anomaly: "Anomalie de prix Olist",
  ieee_cis_fraud: "Score de recherche IEEE-CIS",
};
const statusLabels = {
  OPEN: "En cours", IN_PROGRESS: "En cours", COMPLETED: "Terminée", CANCELLED: "Annulée",
  UNKNOWN: "À DÉTERMINER", LOW: "FAIBLE", MEDIUM: "MODÉRÉ", HIGH: "ÉLEVÉ", CRITICAL: "CRITIQUE",
  MODEL_READY: "Modèle prêt", MODEL_NOT_TRAINED: "Modèle non entraîné",
  MODEL_UNAVAILABLE: "Modèle indisponible", INVALID_INPUT: "Données invalides",
  FEATURE_MAPPING_UNAVAILABLE: "Champs de données incompatibles",
  PREDICTION_FAILED: "Calcul impossible",
};
const scoreTypeLabels = {
  uncalibrated_late_delivery_score: "score de retard non calibré",
  isolation_forest_anomaly_score_not_probability: "score d’anomalie, pas une probabilité",
  uncalibrated_research_score: "score de recherche non calibré",
};
const achievementEventLabels = {
  INVESTIGATION_COMPLETED: "Enquête terminée",
  RISK_CARDS_REVIEWED: "Quatre cartes examinées",
  MISSING_EVIDENCE_IDENTIFIED: "Source manquante repérée",
};
const rewardReasonLabels = {
  INVESTIGATION_COMPLETED: "Enquête terminée",
  FOUR_RISK_CARDS_REVIEWED: "Quatre cartes examinées",
  MISSING_EVIDENCE_CORRECTLY_IDENTIFIED: "Preuve manquante correctement signalée",
};
const sectionLabels = {
  lobby: "SALON", investigation: "ENQUÊTE", roulette: "ROULETTE DES RISQUES",
  dealer: "CROUPIER IA", chips: "MES JETONS", achievements: "SUCCÈS",
};

function statusLabel(value) { return statusLabels[value] || value || "—"; }
function scoreTypeLabel(value) { return scoreTypeLabels[value] || value || "score"; }
function translateMessage(message) {
  const translations = {
    "Your session is missing or expired. Connect your authenticated session to continue.": "Votre session a expiré. Reconnectez-vous pour continuer.",
    "Connect a session to load your player dashboard. The app does not accept a client-supplied user identity.": "Connectez-vous pour afficher votre tableau de bord.",
    "The local development sign-in is disabled. Connect this page through the host application's authenticated session.": "La connexion locale est désactivée. Utilisez la session de votre application.",
    "No compatible, dataset-tagged research feature record was available. No score was created.": "Aucune donnée de recherche compatible n’est disponible. Aucun score n’a été calculé.",
    "Research scores were added to compatible cards; risk levels remain unchanged.": "Les scores de recherche ont été ajoutés aux cartes compatibles. Les niveaux de risque restent inchangés.",
    "The local model bundle or runtime is unavailable.": "Le modèle local est indisponible.",
    "No investigation yet. Choose an available transaction to begin.": "Aucune enquête pour le moment. Choisissez une transaction pour commencer.",
    "No transactions are currently available to this account.": "Aucune transaction n’est disponible pour ce compte.",
    "The read-only host transaction adapter is not connected. No sample or synthetic transactions are shown.": "Aucune source de transactions n’est connectée. Aucune transaction fictive n’est affichée.",
    "No verified source evidence is connected.": "Aucune preuve de source vérifiée n’est reliée.",
    "Source evidence is available for review; no validated model score is connected.": "Des éléments sources sont disponibles. Aucun score de modèle validé n’est relié.",
    "This evidence is unavailable until the host application supplies it.": "Ces preuves seront disponibles lorsque l’application les fournira.",
    "Card review recorded.": "Carte marquée comme examinée.",
    "Card was already reviewed.": "Cette carte avait déjà été examinée.",
    "This missing source was already recorded.": "Cette source manquante a déjà été signalée.",
    "Missing source recorded; +10 virtual Trust Chips.": "Source manquante signalée : +10 jetons Confiance.",
    "Olist public research dataset; historical sample, not a live transaction": "Jeu de données public Olist ; exemple historique, pas une transaction en direct",
    "IEEE-CIS official test features; ground-truth label unavailable": "Variables du jeu de test officiel IEEE-CIS ; étiquette réelle inconnue",
  };
  if (translations[message]) return translations[message];
  if (message?.startsWith("This research model requires an explicitly tagged")) return "Ce modèle exige des données de recherche identifiées comme provenant du jeu de données correspondant.";
  if (message?.startsWith("No structured")) return "Les variables structurées requises par ce modèle sont absentes.";
  if (message?.startsWith("Missing required feature")) return "Des variables requises par le modèle sont manquantes.";
  if (message?.startsWith("Choose a missing source")) return "Choisissez la source manquante correspondant à cette carte.";
  if (message?.startsWith("Review all four")) return "Examinez les quatre cartes avant de terminer l’enquête.";
  if (message?.startsWith("The host transaction service")) return "La source de transactions est momentanément indisponible.";
  if (message?.startsWith("No evidence-grounded Dealer")) return "Le croupier IA n’est pas encore configuré. Consultez les cartes de preuves.";
  if (message?.startsWith("Research-only model score from the tagged dataset.")) return "Score issu du jeu de données de recherche identifié. Il n’est pas calibré pour les transactions en direct et ne détermine ni le niveau de risque ni la décision.";
  if (/^Olist\b/i.test(message || "") && /research|historical|brazil/i.test(message)) return "Exemple de recherche Olist : données historiques du marché brésilien.";
  if (/^IEEE-CIS\b/i.test(message || "") && /test|label|ground.truth/i.test(message)) return "Exemple de recherche IEEE-CIS : données de test sans étiquette connue.";
  return message || "Une erreur est survenue. Réessayez.";
}

function setNotice(message, kind = "info") {
  const node = $("#global-message");
  node.textContent = message;
  node.classList.toggle("error", kind === "error");
  node.classList.remove("hidden");
}
function clearNotice() { $("#global-message").classList.add("hidden"); }
function toast(message, kind = "success") {
  const item = document.createElement("div");
  item.className = `toast ${kind === "error" ? "error" : ""}`;
  item.textContent = message;
  $("#toast-region").append(item);
  window.setTimeout(() => item.remove(), 3800);
}
function setText(selector, value) { const n = $(selector); if (n) n.textContent = value; }
function safeDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString("fr-FR");
}
function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}
async function api(path, options = {}) {
  const headers = new Headers(options.headers || {});
  if (state.token) headers.set("Authorization", `Bearer ${state.token}`);
  if (options.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  const response = await fetch(path, { ...options, headers });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = payload.detail;
    const message = translateMessage(typeof detail === "string" ? detail : detail?.message || "La requête n’a pas abouti.");
    const error = new Error(message);
    error.status = response.status;
    error.code = detail?.status;
    throw error;
  }
  return payload;
}
function showError(error) {
  if (error.status === 401) setNotice("Votre session a expiré ou n’est pas connectée. Reconnectez-vous pour continuer.", "error");
  else if (error.code === "FEATURE_MAPPING_UNAVAILABLE") setNotice(error.message, "error");
  else setNotice(translateMessage(error.message), "error");
}
function navigate(page) {
  $$(".page").forEach((element) => element.classList.toggle("active", element.id === `page-${page}`));
  $$(".nav-item").forEach((element) => element.classList.toggle("active", element.dataset.pageLink === page));
  setText("#current-section", sectionLabels[page] || page.toUpperCase());
  window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  if (page === "chips") loadLedger();
  if (page === "achievements") loadAchievements();
  if (page === "dealer") loadDealer();
  if (page === "investigation") loadCurrentInvestigation();
  if (page === "roulette") updateRouletteState();
}
$$("[data-page-link]").forEach((button) => button.addEventListener("click", (event) => {
  event.preventDefault();
  const page = button.dataset.pageLink;
  navigate(page);
  if (history.replaceState) history.replaceState(null, "", `#${page}`);
}));
window.addEventListener("hashchange", () => {
  const page = location.hash.slice(1);
  if ($(`#page-${page}`)) navigate(page);
});

async function connectSession() {
  const button = $("#identity-button");
  button.disabled = true;
  try {
    const result = await api("/api/auth/dev-token", { method: "POST" });
    state.token = result.access_token;
    sessionStorage.setItem("trustCasinoToken", state.token);
    setText("#identity-label", "Joueur local");
    toast("Session locale connectée.");
    await refreshAll();
  } catch (error) {
    showError(error);
    if (error.status === 404) setNotice("La connexion locale est désactivée. Utilisez la session authentifiée de votre application.", "error");
  } finally { button.disabled = false; }
}
$("#identity-button").addEventListener("click", connectSession);

function setIdentity() {
  if (state.token) {
    setText("#identity-label", "Joueur connecté");
    $(".avatar").textContent = "✓";
  }
}

async function refreshAll() {
  clearNotice();
  if (!state.token) {
    await loadTransactions();
    setNotice("Connectez-vous pour afficher votre tableau de bord.");
    return;
  }
  try {
    const [dashboard, investigations] = await Promise.all([
      api("/api/player/dashboard"),
      api("/api/investigations?limit=8"),
    ]);
    setText("#stat-chips", dashboard.trust_chips);
    setText("#sidebar-balance", dashboard.trust_chips);
    setText("#ledger-balance", dashboard.trust_chips);
    setText("#stat-active", dashboard.active_investigations);
    setText("#stat-completed", dashboard.completed_investigations);
    setText("#stat-achievements", dashboard.achievements_unlocked);
    setText("#player-level", dashboard.level);
    renderInvestigations(investigations.items || []);
    await loadTransactions();
    if (state.currentInvestigation) await loadCurrentInvestigation();
  } catch (error) { showError(error); }
}
function renderInvestigations(items) {
  const host = $("#recent-investigations");
  if (!items.length) {
    host.innerHTML = '<div class="empty-inline">Aucune enquête pour le moment. Choisissez une transaction pour commencer.</div>';
    return;
  }
  host.replaceChildren(...items.map((item) => {
    const row = document.createElement("button");
    row.className = "history-item";
    row.type = "button";
    row.innerHTML = `<span><strong>Dossier ${escapeHtml(item.id.slice(0, 8))}</strong><small>Référence de transaction : ${escapeHtml(item.external_transaction_id)} · ${escapeHtml(safeDate(item.created_at))}</small></span><span class="status-badge">${escapeHtml(statusLabel(item.status))}</span>`;
    row.addEventListener("click", () => {
      state.currentInvestigation = item.id;
      sessionStorage.setItem("trustCasinoInvestigation", item.id);
      navigate("investigation");
    });
    return row;
  }));
}
async function loadTransactions() {
  const host = $("#transaction-list");
  if (!state.token) {
    host.innerHTML = '<div class="empty-inline">Connectez-vous pour consulter les transactions.</div>';
    setText("#transaction-status", "Connexion requise");
    return;
  }
  try {
    const result = await api("/api/transactions");
    state.transactions = result.items || [];
    setText("#transaction-status", result.status === "FEATURE_MAPPING_UNAVAILABLE" ? "Source non connectée" : `${state.transactions.length} disponible(s)`);
    if (!state.transactions.length) {
      host.innerHTML = result.status === "FEATURE_MAPPING_UNAVAILABLE"
        ? '<div class="empty-inline">Aucune source de transactions n’est connectée. Aucune transaction fictive n’est affichée.</div>'
        : '<div class="empty-inline">Aucune transaction n’est actuellement disponible pour ce compte.</div>';
      return;
    }
    host.replaceChildren(...state.transactions.map((transaction) => {
      const card = document.createElement("article");
      card.className = "transaction-card";
      card.innerHTML = `<div><strong>${escapeHtml(translateMessage(transaction.display_label))}</strong><small>Référence ${escapeHtml(transaction.transaction_id)} · Source : ${escapeHtml(translateMessage(transaction.provenance))}</small></div>`;
      const button = document.createElement("button");
      button.className = "button button-outline";
      button.type = "button";
      button.textContent = "Enquêter";
      button.addEventListener("click", () => beginInvestigation(transaction.transaction_id));
      card.append(button);
      return card;
    }));
  } catch (error) { showError(error); }
}
async function beginInvestigation(transactionId) {
  try {
    const result = await api("/api/investigations", { method: "POST", body: JSON.stringify({ transaction_id: transactionId }) });
    state.currentInvestigation = result.id;
    sessionStorage.setItem("trustCasinoInvestigation", result.id);
    await loadCurrentInvestigation();
    navigate("investigation");
  } catch (error) { showError(error); }
}

async function loadCurrentInvestigation() {
  const empty = $("#investigation-empty");
  const content = $("#investigation-content");
  if (!state.token || !state.currentInvestigation) {
    empty.classList.remove("hidden");
    content.classList.add("hidden");
    updateRouletteState();
    return;
  }
  try {
    const [investigation, cards] = await Promise.all([
      api(`/api/investigations/${encodeURIComponent(state.currentInvestigation)}`),
      api(`/api/investigations/${encodeURIComponent(state.currentInvestigation)}/cards`),
    ]);
    empty.classList.add("hidden");
    content.classList.remove("hidden");
    setText("#case-reference", `TX-${investigation.external_transaction_id}`);
    setText("#case-status", statusLabel(investigation.status));
    renderCards(cards);
    $("#analysis-button").disabled = false;
    updateRouletteState();
    updateDealerState();
  } catch (error) {
    state.currentInvestigation = "";
    sessionStorage.removeItem("trustCasinoInvestigation");
    empty.classList.remove("hidden");
    content.classList.add("hidden");
    showError(error);
  }
}
function renderCards(cards) {
  const host = $("#risk-cards");
  host.replaceChildren(...cards.map((card) => {
    const article = document.createElement("article");
    article.className = "risk-card";
    const evidence = Array.isArray(card.evidence) ? card.evidence
      : card.evidence && typeof card.evidence === "object"
        ? Object.entries(card.evidence).map(([source, value]) => ({ source, value })) : [];
    const list = evidence.length ? `<ul class="evidence-list">${evidence.map((item) => `<li>${escapeHtml(JSON.stringify(item))}</li>`).join("")}</ul>` : '<ul class="evidence-list"><li>Aucune preuve de source vérifiée n’est reliée.</li></ul>';
    const provenanceParts = [];
    if (card.provenance?.transaction_source) provenanceParts.push(`Source : ${translateMessage(card.provenance.transaction_source)}`);
    const research = card.provenance?.research_inference;
    if (research) provenanceParts.push(`Modèle de recherche : ${modelLabels[research.model] || research.model} (${research.model_version})`);
    const provenance = provenanceParts.length ? provenanceParts.join(" · ") : "Source non précisée";
    const score = card.score_value === null || card.score_value === undefined ? ""
      : `<p class="helper-text">Score de recherche : ${escapeHtml(Number(card.score_value).toPrecision(5))} · ${escapeHtml(scoreTypeLabel(card.score_type))} · ${escapeHtml(card.model_version || "version indisponible")}</p>`;
    article.innerHTML = `<div class="risk-card-top"><h3>Carte ${escapeHtml(cardLabels[card.card_type] || card.card_type)}</h3><span class="risk-level">${escapeHtml(statusLabel(card.risk_level))}</span></div><p>${escapeHtml(translateMessage(card.explanation))}</p>${score}${list}<small class="helper-text">Traçabilité : ${escapeHtml(provenance)}</small>`;
    const review = document.createElement("button");
    review.type = "button";
    review.className = "text-button";
    review.textContent = "Marquer comme examinée";
    review.addEventListener("click", async () => {
      try {
        const result = await api(`/api/investigations/${encodeURIComponent(state.currentInvestigation)}/cards/review`, { method: "POST", body: JSON.stringify({ card_id: card.id }) });
        toast(translateMessage(result.message));
        await refreshAll();
        await loadCurrentInvestigation();
      } catch (error) { showError(error); }
    });
    article.append(review);
    if (card.risk_level === "UNKNOWN" && evidence.length === 0) {
      const missing = document.createElement("button");
      missing.type = "button";
      missing.className = "text-button";
      missing.textContent = "Signaler une preuve manquante";
      missing.addEventListener("click", async () => {
        const missingSources = {
          SELLER: "seller_history", PRICE: "comparable_price_data",
          DELIVERY: "carrier_tracking", SECURITY: "payment_verification_data",
        };
        const source = missingSources[card.card_type];
        const sourceLabels = { seller_history: "l’historique du vendeur", comparable_price_data: "des prix comparables", carrier_tracking: "le suivi du transporteur", payment_verification_data: "la vérification du paiement" };
        if (!source || !window.confirm(`Signaler ${sourceLabels[source]} comme indisponible pour cette carte ?`)) return;
        try {
          const result = await api(`/api/investigations/${encodeURIComponent(state.currentInvestigation)}/missing-evidence`, {
            method: "POST", body: JSON.stringify({ card_id: card.id, missing_source: source }),
          });
          toast(translateMessage(result.message));
          await refreshAll();
          await loadAchievements();
        } catch (error) { showError(error); }
      });
      article.append(missing);
    }
    return article;
  }));
}
$("#analysis-button").addEventListener("click", async () => {
  if (!state.currentInvestigation) return;
  const button = $("#analysis-button");
  const host = $("#analysis-results");
  button.disabled = true;
  host.textContent = "Exécution des modèles de recherche compatibles…";
  try {
    const result = await api(`/api/investigations/${encodeURIComponent(state.currentInvestigation)}/analysis`, { method: "POST" });
    host.replaceChildren();
    const summary = document.createElement("div");
    summary.className = "notice";
    summary.textContent = translateMessage(result.message);
    host.append(summary);
    for (const item of result.results || []) {
      const line = document.createElement("div");
      line.className = "history-item";
      const detail = item.score === null || item.score === undefined
        ? translateMessage(item.message) || statusLabel(item.status)
        : `Score de recherche ${Number(item.score).toPrecision(5)} · ${scoreTypeLabel(item.evidence?.score_type)}`;
      line.textContent = `${modelLabels[item.model_name] || item.model_name} : ${statusLabel(item.status)} · ${detail}`;
      host.append(line);
    }
    await loadCurrentInvestigation();
  } catch (error) {
    host.textContent = translateMessage(error.message) || "Le calcul du modèle de recherche a échoué.";
    showError(error);
  } finally { button.disabled = false; }
});
$("#complete-button").addEventListener("click", async () => {
  if (!state.currentInvestigation) return;
  try {
    await api(`/api/investigations/${encodeURIComponent(state.currentInvestigation)}/complete`, { method: "POST" });
    toast("Enquête terminée. Les jetons ont été inscrits au registre.");
    await refreshAll();
    await loadCurrentInvestigation();
  } catch (error) { showError(error); }
});

function updateRouletteState() {
  const enabled = Boolean(state.token && state.currentInvestigation && !state.rouletteBusy);
  $("#spin-button").disabled = !enabled;
  $("#spin-shortcut").disabled = !enabled;
  setText("#roulette-help", state.currentInvestigation
    ? "Chaque lancer est enregistré par le serveur. La même clé de requête renvoie le résultat initial."
    : "Ouvrez d’abord une enquête. Chaque lancer est enregistré et protégé contre les doublons.");
}
async function spinRoulette() {
  if (!state.token || !state.currentInvestigation || state.rouletteBusy) return;
  state.rouletteBusy = true;
  updateRouletteState();
  $("#roulette-result").classList.add("hidden");
  const wheel = $("#roulette-wheel");
  wheel.classList.remove("spinning");
  const idempotencyKey = crypto.randomUUID();
  try {
    const outcome = await api(`/api/investigations/${encodeURIComponent(state.currentInvestigation)}/roulette/spin`, {
      method: "POST", body: JSON.stringify({ idempotency_key: idempotencyKey }),
    });
    const categories = Object.keys(categoryLabels);
    const target = categories.indexOf(outcome.outcome_category);
    const segment = 360 / categories.length;
    const desiredAngle = (360 - target * segment - segment / 2 + 360) % 360;
    const currentAngle = ((state.rouletteAngle % 360) + 360) % 360;
    state.rouletteAngle += 5 * 360 + ((desiredAngle - currentAngle + 360) % 360);
    wheel.style.transform = `rotate(${state.rouletteAngle}deg)`;
    const result = $("#roulette-result");
    result.textContent = `Thème choisi : ${categoryLabels[outcome.outcome_category] || outcome.outcome_category}. Il guide l’enquête, mais ne constitue pas un résultat de risque.`;
    result.classList.remove("hidden");
    toast("Résultat de la roulette enregistré par le serveur.");
  } catch (error) { showError(error); }
  finally {
    window.setTimeout(() => { state.rouletteBusy = false; updateRouletteState(); }, 4900);
  }
}
$("#spin-button").addEventListener("click", spinRoulette);
$("#spin-shortcut").addEventListener("click", () => { navigate("roulette"); spinRoulette(); });

async function loadLedger() {
  if (!state.token) return;
  try {
    const [entries, balance] = await Promise.all([api("/api/rewards/ledger"), api("/api/rewards/balance")]);
    setText("#ledger-balance", balance.trust_chips);
    setText("#sidebar-balance", balance.trust_chips);
    const host = $("#ledger-rows");
    if (!entries.length) {
      host.innerHTML = '<tr><td colspan="4" class="empty-cell">Aucune récompense pour le moment.</td></tr>';
      return;
    }
    host.replaceChildren(...entries.map((entry) => {
      const row = document.createElement("tr");
      const eventLabel = achievementEventLabels[entry.event_type] || entry.event_type;
      const reasonLabel = rewardReasonLabels[entry.reason_code] || entry.reason_code;
      row.innerHTML = `<td>${escapeHtml(eventLabel)}</td><td>${escapeHtml(reasonLabel)}</td><td class="positive">+${escapeHtml(entry.chip_delta)}</td><td>${escapeHtml(safeDate(entry.created_at))}</td>`;
      return row;
    }));
  } catch (error) { showError(error); }
}
async function loadAchievements() {
  if (!state.token) return;
  try {
    const items = await api("/api/achievements");
    const host = $("#achievement-grid");
    host.replaceChildren(...items.map((item) => {
      const article = document.createElement("article");
      article.className = `achievement-card ${item.unlocked ? "unlocked" : ""}`;
      article.innerHTML = `<div class="achievement-icon" aria-hidden="true">${item.unlocked ? "✦" : "◇"}</div><small>${item.unlocked ? "DÉBLOQUÉ" : "EN COURS"}</small><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.description)}</p><small>${item.unlocked ? `Débloqué le ${escapeHtml(safeDate(item.unlocked_at))}` : `Progression : ${escapeHtml(item.progress)}`}</small>`;
      return article;
    }));
  } catch (error) { showError(error); }
}
function updateDealerState() {
  const enabled = Boolean(state.token && state.currentInvestigation);
  $("#dealer-input").disabled = !enabled;
  $("#dealer-form button").disabled = !enabled;
  setText("#dealer-status", enabled ? "Le fournisseur du croupier IA n’est pas configuré ; les réponses sont momentanément indisponibles." : "Une enquête et un fournisseur de croupier IA fondé sur les preuves sont requis.");
}
async function loadDealer() {
  updateDealerState();
  if (!state.token || !state.currentInvestigation) return;
  try {
    const messages = await api(`/api/investigations/${encodeURIComponent(state.currentInvestigation)}/dealer`);
    const host = $("#dealer-chat");
    if (messages.length) host.replaceChildren(...messages.map((item) => {
      const node = document.createElement("div");
      node.className = `dealer-message ${item.sender_type === "USER" ? "user" : ""}`;
      node.innerHTML = `<strong>${item.sender_type === "USER" ? "Vous" : "Croupier"}</strong><p>${escapeHtml(translateMessage(item.message))}</p>`;
      return node;
    }));
  } catch (error) {
    if (error.status !== 404) showError(error);
  }
}
$("#dealer-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const input = $("#dealer-input");
  const message = input.value.trim();
  if (!message || !state.currentInvestigation) return;
  try {
    const result = await api(`/api/investigations/${encodeURIComponent(state.currentInvestigation)}/dealer`, {
      method: "POST", body: JSON.stringify({ message }),
    });
    const userLine = document.createElement("div");
    userLine.className = "dealer-message user";
    userLine.innerHTML = `<strong>Vous</strong><p>${escapeHtml(message)}</p>`;
    const node = document.createElement("div");
    node.className = "dealer-message";
    node.innerHTML = `<strong>Croupier</strong><p>${escapeHtml(translateMessage(result.message))}</p>`;
    $("#dealer-chat").append(userLine, node);
    input.value = "";
  } catch (error) {
    const line = document.createElement("div");
    line.className = "dealer-message";
    line.innerHTML = `<strong>État du croupier</strong><p>${escapeHtml(translateMessage(error.message))}</p>`;
    $("#dealer-chat").append(line);
    showError(error);
  }
});
$("#refresh-button").addEventListener("click", refreshAll);

async function loadModelStatus() {
  if (!state.token) return;
  try {
    const result = await api("/api/ml/availability");
    const blocked = Object.values(result.models || {}).some((model) => model.status !== "MODEL_READY");
    setText("#transaction-status", blocked ? "Modèles de recherche · champs en attente de correspondance" : "Modèles disponibles");
  } catch {}
}
setIdentity();
updateRouletteState();
updateDealerState();
if (location.hash && $(`#page-${location.hash.slice(1)}`)) navigate(location.hash.slice(1));
refreshAll();


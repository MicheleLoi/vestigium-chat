// Prova della pagina claude/vestigium.html (sito multi-progetto, formato vestigium-chat/2)
// in un browser vero (Chromium, Playwright), con un registro simulato al posto del database di Claude.
// È una prova su stato costruito: dice «se la pagina riceve questi dati, fa questo».
// Uso: node prove/prova-pagina.mjs   (richiede playwright installato)
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { createHash } from "node:crypto";
import { verifica } from "../strumenti/verifica.mjs";

const { chromium } = createRequire(import.meta.url)("playwright");
const qui = dirname(fileURLToPath(import.meta.url));
const pagina = readFileSync(join(qui, "..", "claude", "vestigium.html"), "utf8");

// Registro simulato: le stesse chiamate che la pagina usa sul database di Claude.
// Il contenuto sopravvive ai ricaricamenti (sessionStorage), come il database vero.
const registroSimulato = () => {
  const salvato = sessionStorage.getItem("__store");
  const store = new Map(salvato ? JSON.parse(salvato) : []);
  const ascoltatori = new Set();
  const leases = new Map();
  const clona = (x) => JSON.parse(JSON.stringify(x));
  const persisti = () => sessionStorage.setItem("__store", JSON.stringify([...store]));
  const snapDoc = (path) => {
    const d = store.get(path);
    return { id: path.split("/").pop(), exists: !!d, data: () => (d ? clona(d) : undefined), metadata: { fromCache: false, hasPendingWrites: false } };
  };
  const notifica = () => { persisti(); for (const f of ascoltatori) setTimeout(f, 0); };
  const query = (coll, filtri = [], ordine = null, lim = null) => ({
    where: (f, op, v) => query(coll, [...filtri, [f, op, v]], ordine, lim),
    orderBy: (f, dir = "asc") => query(coll, filtri, [f, dir], lim),
    limit: (n) => query(coll, filtri, ordine, n),
    async get() {
      const seg = coll.split("/").length + 1;
      let docs = [...store.keys()].filter((p) => p.startsWith(coll + "/") && p.split("/").length === seg).sort().map(snapDoc);
      for (const [f, op, v] of filtri) docs = docs.filter((d) => (op === "==" ? d.data()[f] === v : true));
      if (ordine) docs.sort((a, b) => ((a.data()[ordine[0]] > b.data()[ordine[0]]) ? 1 : -1) * (ordine[1] === "desc" ? -1 : 1));
      if (lim) docs = docs.slice(0, lim);
      return { docs, size: docs.length, empty: docs.length === 0, metadata: { fromCache: false, hasPendingWrites: false }, docChanges: () => [] };
    },
    onSnapshot(next) { const f = () => this.get().then(next); ascoltatori.add(f); f(); window.__ascolti = (window.__ascolti || 0) + 1; return () => { ascoltatori.delete(f); window.__ascolti--; }; },
  });
  const db = {
    doc: (path) => ({
      id: path.split("/").pop(), path,
      async get() { return snapDoc(path); },
      async set(d) { store.set(path, clona(d)); notifica(); },
      async update(d) { if (!store.has(path)) throw { code: "invalid_argument" }; store.set(path, { ...store.get(path), ...clona(d) }); notifica(); },
      async delete() { store.delete(path); notifica(); },
      async acquire({ holder, ttlMs }) {
        const l = leases.get(path);
        if (l && l.scade > Date.now() && l.holder !== holder) return { acquired: false };
        leases.set(path, { holder, scade: Date.now() + (ttlMs || 30000) }); return { acquired: true, version: 1 };
      },
      onSnapshot(next) { const f = () => next(snapDoc(path)); ascoltatori.add(f); f(); return () => ascoltatori.delete(f); },
    }),
    collection: (coll) => Object.assign(query(coll), { path: coll, doc: (id) => db.doc(coll + "/" + id) }),
  };
  window.__store = store;
  window.__notifica = notifica;
  window.__scaricati = [];
  const caps = {
    db,
    user: { id: async () => "u_prova", isOwner: async () => true },
    downloads: { save: async ({ filename, data }) => { window.__scaricati.push({ filename, data }); return {}; } },
  };
  window.claude = { use: (n) => new Promise((r) => setTimeout(() => r(caps[n] ?? null), 20)) };
};

let fallite = 0;
const controlla = (cond, cosa) => { console.log((cond ? "  ok  " : "  NO  ") + cosa); if (!cond) fallite++; };
const testo = async (page, sel) => (await page.textContent(sel)) || "";

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1100, height: 1300 } });
const page = await ctx.newPage();
const erroriConsole = [];
page.on("pageerror", (e) => erroriConsole.push(String(e)));
await ctx.addInitScript(registroSimulato);
await ctx.route("https://vestigium.prova/", (r) => r.fulfill({ contentType: "text/html; charset=utf-8",
  body: "<!doctype html><html><head><meta charset=utf-8><meta name=viewport content=\"width=device-width,initial-scale=1\"></head><body>" + pagina + "</body></html>" }));
await page.goto("https://vestigium.prova/");

console.log("Sito vuoto:");
await page.waitForSelector("text=Registro collegato.");
controlla(await page.isVisible("text=Non ci sono ancora progetti."), "senza progetti la pagina dice come crearne uno");

console.log("L'assistente crea due progetti e deposita proposte:");
await page.evaluate(() => {
  const s = window.__store;
  s.set("progetti/alfa", { nome: "Alfa", notaio: "vestigium-chat:alfa", creato: "2026-12-03T10:00:00Z", ancoraggio: "a-richiesta" });
  s.set("progetti/beta", { nome: "Beta", notaio: "vestigium-chat:beta", creato: "2026-12-03T10:01:00Z", ancoraggio: "a-richiesta" });
  const P = (titolo, testo, creata, timbro) => ({ titolo, testo, proponente: "assistente-claude", creata, stato: "aperta", timbro });
  s.set("progetti/alfa/proposte/p1", P("Prima scelta", "Testo della prima voce.\nCon un a capo, una è accentata e \"virgolette\".", "2026-12-03T10:02:00Z", "vgtsbgxqhm"));
  s.set("progetti/alfa/proposte/p2", P("Da rifiutare", "Questa la rifiuto.", "2026-12-03T10:03:00Z", "vgtsbgxqhm"));
  s.set("progetti/alfa/proposte/p3", P("Seconda scelta", "Testo della seconda voce, da un'altra chat.", "2026-12-03T10:04:00Z", ""));
  s.set("progetti/beta/proposte/q1", P("Scelta di Beta", "Nata nella stessa chat, ma per Beta.", "2026-12-03T10:05:00Z", "vgtsbgxqhm"));
  window.__notifica();
});
await page.waitForSelector("#nome-progetto:has-text('Alfa')");
controlla(true, "si apre il primo progetto creato, Alfa");
const voceElenco = (nome) => page.locator("#elenco-progetti button", { hasText: nome });
await page.waitForFunction(() => document.querySelector("#elenco-progetti").textContent.includes("1 da decidere"));
controlla((await voceElenco("Alfa").textContent()).includes("3 da decidere"), "nell'elenco: Alfa, 3 da decidere");
controlla((await voceElenco("Beta").textContent()).includes("1 da decidere"), "nell'elenco: Beta, 1 da decidere (contatore di un progetto non aperto)");
controlla((await testo(page, "#catena-notaio")) === "vestigium-chat:alfa", "la pagina mostra la catena presso il notaio di Alfa");
controlla(await page.locator("#proposte article").count() === 3, "tre proposte da decidere in Alfa, nessuna di Beta");
controlla(await page.locator("#proposte .timbro", { hasText: "vgtsbgxqhm" }).count() === 2, "le proposte mostrano il timbro della chat");

console.log("Metti agli atti (con seconda conferma):");
await page.locator("article", { hasText: "Prima scelta" }).getByRole("button", { name: "Metti agli atti" }).click();
controlla(await page.getByRole("button", { name: "Conferma: metti agli atti" }).count() === 1, "il primo clic chiede la conferma, non scrive");
controlla(await page.evaluate(() => [...window.__store.keys()].some((k) => k.includes("/giornale/"))) === false, "prima della conferma il Giornale è vuoto");
await page.getByRole("button", { name: "Conferma: metti agli atti" }).click();
await page.waitForSelector("text=Voce N. 1 messa agli atti.");
const v1 = await page.evaluate(() => window.__store.get("progetti/alfa/giornale/voce-000001"));
controlla(v1 && v1.n === 1 && v1.prec === "0".repeat(64) && v1.proposta === "p1" && v1.progetto === "alfa", "nasce la voce 1 di Alfa, con «prec» di 64 zeri e il progetto");
controlla(v1 && v1.timbro === "vgtsbgxqhm" && v1.formato === "vestigium-chat/2", "la voce porta il timbro della chat, formato 2");
controlla(v1 && v1.testo.includes("è accentata") && v1.confermata_da === "u_prova", "il testo entra senza modifiche; la voce registra chi ha confermato");
controlla((await page.evaluate(() => window.__store.get("progetti/alfa/proposte/p1").stato)) === "agli-atti", "la proposta risulta agli atti");

console.log("Rifiuta con motivo:");
await page.locator("article", { hasText: "Da rifiutare" }).getByRole("button", { name: "Rifiuta" }).click();
controlla(await page.isVisible("text=Il rifiuto resta scritto"), "il rifiuto spiega che resta scritto");
await page.locator("article", { hasText: "Da rifiutare" }).locator("textarea").fill("Fuori tema.");
await page.getByRole("button", { name: "Rifiuta la proposta" }).click();
await page.waitForFunction(() => window.__store.get("progetti/alfa/proposte/p2").stato === "rifiutata");
controlla((await page.evaluate(() => window.__store.get("progetti/alfa/proposte/p2").motivo)) === "Fuori tema.", "il motivo è salvato con la proposta");
await page.locator("#proposte article", { hasText: "Da rifiutare" }).waitFor({ state: "detached", timeout: 3000 }).catch(() => {});
controlla(await page.locator("#proposte article", { hasText: "Da rifiutare" }).count() === 0, "la proposta esce dall'elenco da decidere");
await page.locator("#sum-rifiutate").click();
controlla((await testo(page, "#rifiutate")).includes("Motivo: Fuori tema."), "e compare tra le rifiutate, con il motivo");

console.log("Seconda voce e stato del notaio:");
await page.locator("article", { hasText: "Seconda scelta" }).getByRole("button", { name: "Metti agli atti" }).click();
await page.getByRole("button", { name: "Conferma: metti agli atti" }).click();
await page.waitForSelector("text=Voce N. 2 messa agli atti.");
const v2 = await page.evaluate(() => window.__store.get("progetti/alfa/giornale/voce-000002"));
controlla(v2 && v2.prec === v1.impronta && v2.timbro === "", "la voce 2 è legata alla 1; senza timbro il campo è vuoto");
await page.waitForSelector("text=Catena integra: 2 voci verificate nel browser.");
controlla((await testo(page, "#testa")) === v2.impronta, "l'impronta in evidenza è quella dell'ultima voce");
controlla(await page.locator("#fascia-notaio.warn").count() === 1 && (await testo(page, "#fascia-titolo")) === "2 voci da testimoniare.", "fascia ambra: 2 voci da testimoniare");
controlla((await testo(page, "#fascia-testo")).includes("scrivi a Claude «timbra»"), "a richiesta: la fascia dice di scrivere «timbra»");
controlla((await voceElenco("Alfa").textContent()).includes("2 voci da testimoniare"), "anche l'elenco dei progetti lo dice");
controlla(await page.locator("button", { hasText: "Copia per cercare la chat" }).count() === 1, "la voce con timbro offre «Copia per cercare la chat»");

console.log("Testimonianza automatica:");
await page.locator("#auto-ancora").check();
await page.waitForFunction(() => window.__store.get("progetti/alfa").ancoraggio === "automatico");
await page.waitForSelector("text=Verrà testimoniata alla prossima risposta di Claude");
controlla(true, "la scelta si salva nel progetto e la fascia lo dice");
controlla((await testo(page, "#modo-notaio")) === "In questo progetto è accesa.", "il riquadro del notaio spiega il modo automatico e dice che è acceso");

console.log("Esportazione e verificatore indipendente:");
await page.getByRole("button", { name: "Scarica il Giornale (JSON)" }).click();
await page.waitForFunction(() => window.__scaricati.length === 1);
const esportato = JSON.parse(await page.evaluate(() => window.__scaricati[0].data));
const esito = verifica(esportato);
controlla(esito.integra && esito.voci === 2 && esito.formato === "vestigium-chat/2", "strumenti/verifica.mjs conferma il Giornale esportato (formato 2)");
controlla(esportato.progetto.id === "alfa" && esportato.progetto.notaio === "vestigium-chat:alfa", "l'esportazione dice progetto e catena presso il notaio");
controlla(await page.evaluate(() => window.__scaricati[0].filename.startsWith("giornale-alfa-")), "il file porta il nome del progetto");

console.log("Ricevute del notaio (salvate dall'assistente):");
const ricevuta = (v, prev = "") => ({ n: v.n, impronta: v.impronta, progetto_notaio: "vestigium-chat:alfa", sid: "VC-" + v.impronta.slice(0, 24),
  prev_session_hash: prev, chain_head: createHash("sha256").update(prev + v.impronta).digest("hex"), ended_ts: "2026-12-03T11:00:00Z",
  esito: "closed", via: "notaio_timbra_impronta", chiesta: "2026-12-03T11:00:00Z", chiesta_da: "assistente-claude" });
const r1 = ricevuta(v1);
await page.evaluate((r) => { window.__store.set("progetti/alfa/ancore/voce-000001", r); window.__notifica(); }, r1);
await page.waitForSelector("text=1 voce da testimoniare.");
controlla((await testo(page, "#fascia-testo")).includes("L'ultima voce testimoniata è la N. 1."), "ricevuta della voce 1: resta da testimoniare la 2");
const r2 = ricevuta(v2, r1.chain_head);
await page.evaluate((r) => { window.__store.set("progetti/alfa/ancore/voce-000002", r); window.__notifica(); }, r2);
await page.waitForSelector("text=Tutto testimoniato.");
controlla(await page.locator("#fascia-notaio.ok").count() === 1, "ricevuta della voce 2: fascia verde, tutto testimoniato");
controlla(await page.locator(".stato-voce.ok", { hasText: "Testimoniata dal notaio" }).count() === 2, "le due voci mostrano «Testimoniata dal notaio»");
await page.waitForFunction(() => document.querySelector("#elenco-progetti").textContent.includes("in pari"));
controlla(true, "Alfa risulta in pari nell'elenco");
await page.evaluate((r) => { window.__store.set("progetti/alfa/ancore/voce-000002", { ...r, chain_head: "f".repeat(64) }); window.__notifica(); }, r2);
await page.waitForSelector("text=Una ricevuta del notaio non torna.");
controlla(await page.locator("#fascia-notaio.ko").count() === 1, "una ricevuta alterata fa diventare rossa la fascia");
await page.evaluate((r) => { window.__store.set("progetti/alfa/ancore/voce-000002", r); window.__notifica(); }, r2);
await page.waitForSelector("text=Tutto testimoniato.");

console.log("Un altro progetto, un'altra catena:");
await voceElenco("Beta").click();
await page.waitForSelector("#nome-progetto:has-text('Beta')");
controlla(await page.locator("#proposte article").count() === 1 && await page.isVisible("text=Scelta di Beta"), "in Beta si vede solo la proposta di Beta");
controlla(await page.isVisible("#giornale-vuoto"), "il Giornale di Beta è vuoto: le voci di Alfa non compaiono");
await page.locator("article", { hasText: "Scelta di Beta" }).getByRole("button", { name: "Metti agli atti" }).click();
await page.getByRole("button", { name: "Conferma: metti agli atti" }).click();
await page.waitForSelector("text=Voce N. 1 messa agli atti.");
const b1 = await page.evaluate(() => window.__store.get("progetti/beta/giornale/voce-000001"));
controlla(b1 && b1.n === 1 && b1.prec === "0".repeat(64) && b1.progetto === "beta", "Beta comincia la sua catena dalla voce 1");
controlla(b1 && b1.timbro === v1.timbro, "lo stesso timbro della chat attraversa i due progetti");
controlla(await page.evaluate(() => window.__ascolti) <= 64, "ascolti aperti sotto il tetto di 64 (" + await page.evaluate(() => window.__ascolti) + ")");

console.log("Il progetto scelto resta ricordato:");
await page.reload();
await page.waitForSelector("#nome-progetto:has-text('Beta')");
controlla(true, "dopo un ricaricamento si riapre Beta");

console.log("Manomissione:");
await voceElenco("Alfa").click();
await page.waitForSelector("text=Catena integra: 2 voci verificate nel browser.");
await page.evaluate(() => { const v = window.__store.get("progetti/alfa/giornale/voce-000001"); v.testo = "Testo cambiato dopo."; window.__store.set("progetti/alfa/giornale/voce-000001", v); window.__notifica(); });
await page.waitForSelector("text=Attenzione: la catena non torna.");
controlla(await page.locator(".stato-voce.ko").count() >= 1, "la pagina segnala in rosso la voce alterata");
controlla((await testo(page, "#fascia-titolo")) === "La catena del Giornale non torna.", "e la fascia del notaio diventa rossa");
controlla((await voceElenco("Alfa").textContent()).includes("catena da controllare"), "e l'elenco dei progetti segnala Alfa");
await page.screenshot({ path: join(qui, "..", "..", "prova-pagina.png"), fullPage: true });

console.log("Telefono:");
await page.setViewportSize({ width: 390, height: 844 });
await page.waitForTimeout(200);
controlla(await page.isVisible("#sel-progetto") && !(await page.isVisible("aside")), "su telefono i progetti sono una tendina");
controlla(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), "nessuno scorrimento orizzontale");
await page.selectOption("#sel-progetto", "beta");
await page.waitForSelector("#nome-progetto:has-text('Beta')");
controlla(true, "la tendina cambia progetto");
await page.screenshot({ path: join(qui, "..", "..", "prova-pagina-telefono.png"), fullPage: true });

console.log("Avviso sperimentale:");
controlla((await testo(page, ".sperimentale")).includes("Servizio sperimentale, non garantito"), "l'avviso «sperimentale, non garantito» è visibile");
controlla((await testo(page, "#email")) === "m.loi@icloud.com", "l'indirizzo per l'interesse è m.loi@icloud.com");

controlla(erroriConsole.length === 0, "nessun errore di script" + (erroriConsole.length ? ": " + erroriConsole.join("; ") : ""));
await browser.close();
console.log(fallite ? `\n${fallite} controlli falliti.` : "\nTutti i controlli superati.");
process.exit(fallite ? 1 : 0);

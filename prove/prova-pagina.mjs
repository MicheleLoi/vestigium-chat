// Prova della pagina claude/vestigium.html in un browser vero (Chromium, Playwright),
// con un registro simulato al posto del database di Claude.
// È una prova su stato costruito: dice «se la pagina riceve questi dati, fa questo».
// Uso: node prove/prova-pagina.mjs   (richiede playwright installato)
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { verifica } from "../strumenti/verifica.mjs";

const { chromium } = createRequire(import.meta.url)("playwright");
const qui = dirname(fileURLToPath(import.meta.url));
const pagina = readFileSync(join(qui, "..", "claude", "vestigium.html"), "utf8");

// Registro simulato: stesse chiamate che la pagina usa sul database di Claude.
const registroSimulato = () => {
  const store = new Map(); // percorso -> dati
  const ascoltatori = new Set();
  const leases = new Map();
  const clona = (x) => JSON.parse(JSON.stringify(x));
  const snapDoc = (path) => {
    const d = store.get(path);
    return { id: path.split("/").pop(), exists: !!d, data: () => (d ? clona(d) : undefined), metadata: { fromCache: false, hasPendingWrites: false } };
  };
  const notifica = () => { for (const f of ascoltatori) setTimeout(f, 0); };
  const query = (coll, filtri = [], ordine = null, lim = null) => ({
    where: (f, op, v) => query(coll, [...filtri, [f, op, v]], ordine, lim),
    orderBy: (f, dir = "asc") => query(coll, filtri, [f, dir], lim),
    limit: (n) => query(coll, filtri, ordine, n),
    async get() {
      let docs = [...store.keys()].filter((p) => p.startsWith(coll + "/") && p.split("/").length === coll.split("/").length + 1).sort().map(snapDoc);
      for (const [f, op, v] of filtri) docs = docs.filter((d) => (op === "==" ? d.data()[f] === v : true));
      if (ordine) docs.sort((a, b) => ((a.data()[ordine[0]] > b.data()[ordine[0]]) ? 1 : -1) * (ordine[1] === "desc" ? -1 : 1));
      if (lim) docs = docs.slice(0, lim);
      return { docs, size: docs.length, empty: docs.length === 0, metadata: { fromCache: false, hasPendingWrites: false }, docChanges: () => [] };
    },
    onSnapshot(next) { const f = () => this.get().then(next); ascoltatori.add(f); f(); return () => ascoltatori.delete(f); },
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
  // Notaio simulato: lo stesso contratto del connettore MCP (listTools, callTool → payload).
  const modo = location.hash.slice(1) || "mcp-nuovo";
  const strumenti = modo === "mcp-vecchio" || modo === "mcp-bloccato"
    ? ["notaio_timbra_end", "notaio_ultima_impronta"]
    : ["notaio_timbra_impronta", "notaio_timbra_end", "notaio_ultima_impronta"];
  const presso = new Map(); // progetto -> ultima impronta testimoniata
  window.__chiamate = [];
  const mcp = {
    // Prima del primo uso Claude elenca gli strumenti dichiarati dalla pagina, con authStatus "unknown".
    listTools: async () => (modo === "mcp-bloccato"
      ? { servers: [{ server: "mhc-h", kind: "connector", authStatus: "unknown", tools: ["notaio_timbra_impronta", "notaio_timbra_end", "notaio_ultima_impronta"].map((name) => ({ name })) }] }
      : { servers: [{ server: "mhc-h", kind: "connector", authStatus: "connected", tools: strumenti.map((name) => ({ name })) }] }),
    callTool: async (server, tool, input) => {
      window.__chiamate.push({ server, tool, input: JSON.parse(JSON.stringify(input || {})) });
      if (!strumenti.includes(tool)) {
        if (modo === "mcp-bloccato") throw Object.assign(new Error("blocked"), { code: "blocked_by_policy" });
        return { content: [], payload: { error: "unknown_tool", tool } };
      }
      if (tool === "notaio_ultima_impronta") {
        const r = presso.get(input.project);
        return { content: [], payload: r ? { found: true, head_commit: r.impronta, ended_ts: r.ended_ts, chain_head: r.chain_head } : { found: false } };
      }
      const impronta = tool === "notaio_timbra_impronta" ? input.impronta : input.export_sha256;
      const sid = tool === "notaio_timbra_impronta" ? "VC-dal-server" : input.sid;
      const prima = presso.get(input.project);
      if (prima && prima.impronta === impronta) return { content: [], payload: { sid: prima.sid, chain_head: prima.chain_head, ended_ts: prima.ended_ts, replay: true, status: "already_stamped" } };
      const r = { impronta, sid, chain_head: "c".repeat(64), ended_ts: "2026-12-02T22:00:00Z" };
      presso.set(input.project, r);
      return { content: [], payload: { sid, status: "closed", chain_head: r.chain_head, ended_ts: r.ended_ts } };
    },
  };
  window.__store = store;
  window.__notifica = notifica;
  window.__scaricati = [];
  const caps = {
    db,
    user: { id: async () => "u_prova", isOwner: async () => true },
    downloads: { save: async ({ filename, data }) => { window.__scaricati.push({ filename, data }); return {}; } },
    mcp: modo === "senza-mcp" ? null : mcp,
  };
  window.claude = { use: (n) => new Promise((r) => setTimeout(() => r(caps[n] ?? null), 20)) };
};

let fallite = 0;
const controlla = (cond, cosa) => { console.log((cond ? "  ok  " : "  NO  ") + cosa); if (!cond) fallite++; };

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 900, height: 1200 } });
const erroriConsole = [];
page.on("pageerror", (e) => erroriConsole.push(String(e)));
await page.addInitScript(registroSimulato);
await page.route("https://vestigium.prova/", (r) => r.fulfill({ contentType: "text/html; charset=utf-8",
  body: "<!doctype html><html><head><meta charset=utf-8></head><body>" + pagina + "</body></html>" }));
await page.goto("https://vestigium.prova/");

// L'assistente deposita tre proposte e il nome del progetto.
await page.evaluate(() => {
  const s = window.__store;
  s.set("impostazioni/progetto", { nome: "Prova" });
  s.set("proposte/p1", { titolo: "Prima scelta", testo: "Testo della prima voce.\nCon un a capo, una è accentata e \"virgolette\".", proponente: "assistente-claude", progetto: "Prova", creata: "2026-12-02T20:00:00Z", stato: "aperta" });
  s.set("proposte/p2", { titolo: "Da rifiutare", testo: "Questa la rifiuto.", proponente: "assistente-claude", progetto: "Prova", creata: "2026-12-02T20:01:00Z", stato: "aperta" });
  s.set("proposte/p3", { titolo: "Seconda scelta", testo: "Testo della seconda voce.", proponente: "assistente-chatgpt", progetto: "Prova", creata: "2026-12-02T20:02:00Z", stato: "aperta" });
  window.__notifica();
});
await page.waitForSelector("text=Registro collegato.");
controlla(await page.textContent("#titolo") === "Vestigium · Prova", "il titolo mostra il progetto");
controlla(await page.textContent("#n-proposte") === "3", "tre proposte da decidere");

console.log("Metti agli atti (con seconda conferma):");
await page.locator("article", { hasText: "Prima scelta" }).getByRole("button", { name: "Metti agli atti" }).click();
controlla(await page.getByRole("button", { name: "Conferma: metti agli atti" }).count() === 1, "il primo clic chiede la conferma, non scrive");
controlla(await page.evaluate(() => [...window.__store.keys()].some((k) => k.startsWith("giornale/"))) === false, "prima della conferma il Giornale è vuoto");
await page.getByRole("button", { name: "Conferma: metti agli atti" }).click();
await page.waitForSelector("text=Voce N. 1 messa agli atti.");
const v1 = await page.evaluate(() => window.__store.get("giornale/voce-000001"));
controlla(v1 && v1.n === 1 && v1.prec === "0".repeat(64) && v1.proposta === "p1", "nasce la voce 1, con «prec» di 64 zeri");
controlla(v1 && v1.testo.includes("è accentata"), "il testo entra senza modifiche");
controlla(v1 && v1.confermata_da === "u_prova", "la voce registra chi ha confermato");
controlla((await page.evaluate(() => window.__store.get("proposte/p1").stato)) === "agli-atti", "la proposta risulta agli atti");

console.log("Rifiuta:");
await page.locator("article", { hasText: "Da rifiutare" }).getByRole("button", { name: "Rifiuta" }).click();
await page.waitForFunction(() => window.__store.get("proposte/p2").stato === "rifiutata");
controlla(true, "la proposta rifiutata è segnata come tale");
const sparita = await page.locator("article", { hasText: "Da rifiutare" }).waitFor({ state: "detached", timeout: 3000 }).then(() => true, () => false);
controlla(sparita, "e sparisce da «Da decidere»");

console.log("Seconda voce:");
await page.locator("article", { hasText: "Seconda scelta" }).getByRole("button", { name: "Metti agli atti" }).click();
await page.getByRole("button", { name: "Conferma: metti agli atti" }).click();
await page.waitForSelector("text=Voce N. 2 messa agli atti.");
const v2 = await page.evaluate(() => window.__store.get("giornale/voce-000002"));
controlla(v2 && v2.prec === v1.impronta, "la voce 2 è legata alla voce 1");
await page.waitForSelector("text=Catena integra: 2 voci verificate nel browser.");
controlla(true, "la pagina dichiara la catena integra");
controlla((await page.textContent("#testa")) === v2.impronta, "l'impronta da dare al notaio è quella dell'ultima voce");
controlla(await page.textContent("#n-proposte") === "", "non resta niente da decidere");

console.log("Esportazione e verificatore indipendente:");
await page.getByRole("button", { name: "Scarica il Giornale (JSON)" }).click();
await page.waitForFunction(() => window.__scaricati.length === 1);
const esportato = JSON.parse(await page.evaluate(() => window.__scaricati[0].data));
const esito = verifica(esportato);
controlla(esito.integra && esito.voci === 2, "strumenti/verifica.mjs conferma il Giornale esportato");


console.log("Avviso sperimentale e interesse:");
controlla((await page.textContent(".sperimentale")).includes("Servizio sperimentale, non garantito"), "l'avviso «sperimentale, non garantito» è visibile");
controlla((await page.textContent("#email")) === "m.loi@icloud.com", "l'indirizzo per l'interesse è m.loi@icloud.com");
controlla((await page.textContent(".sperimentale")).includes("euro al mese"), "l'invito chiede quanti euro al mese");

console.log("Notaio (ricevute salvate dall'assistente):");
await page.waitForSelector("text=Ancora Vestigium al notaio");
controlla((await page.textContent("#stato-notaio")).includes("vestigium-chat:prova"), "la pagina mostra la catena presso il notaio, vestigium-chat:prova");
controlla((await page.textContent("#ultima-ancora")) === "Nessuna voce ancora testimoniata dal notaio.", "prima della ricevuta: nessuna voce testimoniata");
// L'assistente ancora la voce 1 e salva la ricevuta, come da ISTRUZIONI-ASSISTENTE.
const { createHash } = await import("node:crypto");
const ricevuta = (v, prev = "") => ({ n: v.n, impronta: v.impronta, progetto_notaio: "vestigium-chat:prova", sid: "VC-" + v.impronta.slice(0, 24),
  prev_session_hash: prev, chain_head: createHash("sha256").update(prev + v.impronta).digest("hex"), ended_ts: "2026-12-02T22:00:00Z",
  esito: "closed", via: "notaio_timbra_end", chiesta: "2026-12-02T22:00:00Z", chiesta_da: "assistente-claude" });
const r1 = ricevuta(v1);
await page.evaluate((r) => { window.__store.set("ancore/voce-000001", r); window.__notifica(); }, r1);
await page.waitForSelector("text=Ultima voce testimoniata: N. 1. Le voci successive non sono ancora ancorate.");
controlla(true, "ricevuta della voce 1 con due voci nel Giornale: la 2 risulta non ancorata");
const r2 = ricevuta(v2, r1.chain_head);
await page.evaluate((r) => { window.__store.set("ancore/voce-000002", r); window.__notifica(); }, r2);
await page.waitForSelector("text=Ricevuta coerente con la catena del notaio.");
controlla((await page.textContent("#ultima-ancora")).startsWith("L'ultima voce (N. 2) è testimoniata dal notaio"), "ricevuta della voce 2: l'ultima voce è testimoniata, ricevuta coerente");
controlla(await page.locator("text=Testimoniata dal notaio il").count() === 2, "le due voci mostrano «Testimoniata dal notaio»");
await page.evaluate((r) => { window.__store.set("ancore/voce-000002", { ...r, chain_head: "f".repeat(64) }); window.__notifica(); }, r2);
await page.waitForSelector("text=Attenzione: la ricevuta non torna con la catena del notaio.");
controlla(true, "una ricevuta alterata è segnalata");
await page.evaluate((r) => { window.__store.set("ancore/voce-000002", r); window.__notifica(); }, r2);
await page.waitForSelector("text=Ricevuta coerente con la catena del notaio.");
controlla(await page.evaluate(() => window.__chiamate.length) === 0, "la pagina non chiama mai il connettore");

console.log("Manomissione:");
await page.evaluate(() => { const v = window.__store.get("giornale/voce-000001"); v.testo = "Testo cambiato dopo."; window.__store.set("giornale/voce-000001", v); window.__notifica(); });
await page.waitForSelector("text=Attenzione: la catena non torna.");
controlla(await page.locator(".stato-voce.ko").count() >= 1, "la pagina segnala in rosso la voce alterata");


await page.screenshot({ path: join(qui, "..", "..", "prova-pagina.png"), fullPage: true });

controlla(erroriConsole.length === 0, "nessun errore di script" + (erroriConsole.length ? ": " + erroriConsole.join("; ") : ""));
await browser.close();
console.log(fallite ? `\n${fallite} controlli falliti.` : "\nTutti i controlli superati.");
process.exit(fallite ? 1 : 0);

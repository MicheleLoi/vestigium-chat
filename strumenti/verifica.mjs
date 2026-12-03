#!/usr/bin/env node
// Verifica un Giornale esportato da Vestigium in chat, nei formati
// vestigium-chat/1 (pagina di un solo progetto) e vestigium-chat/2 (sito multi-progetto).
// Uso: node strumenti/verifica.mjs giornale.json
// Nessuna dipendenza. Esce con 0 se la catena è integra, 1 altrimenti.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const ZERO = "0".repeat(64);
const sha256 = (s) => createHash("sha256").update(s, "utf8").digest("hex");

const CANONICHE = {
  "vestigium-chat/1": (v) => ["vestigium-chat/1", v.n, v.quando, v.progetto, v.titolo, v.testo, v.proponente, v.proposta, v.prec],
  "vestigium-chat/2": (v) => ["vestigium-chat/2", v.progetto, v.n, v.quando, v.titolo, v.testo, v.proponente, v.proposta, v.timbro, v.prec],
};

export function impronta(v, formato = "vestigium-chat/2") {
  const c = CANONICHE[formato];
  if (!c) throw new Error(`formato sconosciuto: ${formato}`);
  return sha256(JSON.stringify(c(v)));
}

export function verifica(giornale) {
  const problemi = [];
  const formato = giornale.formato;
  if (!CANONICHE[formato]) return { integra: false, formato, voci: 0, ultima: ZERO, problemi: [`formato sconosciuto: ${formato}`], ricevute: [] };
  const idProgetto = formato === "vestigium-chat/2" ? giornale.progetto?.id : null;
  let prec = ZERO;
  let atteso = 1;
  for (const v of giornale.voci ?? []) {
    if (v.n !== atteso) problemi.push(`voce ${v.n}: numero atteso ${atteso}`);
    if (v.prec !== prec) problemi.push(`voce ${v.n}: «prec» non è l'impronta della voce precedente`);
    if (idProgetto != null && v.progetto !== idProgetto) problemi.push(`voce ${v.n}: appartiene al progetto «${v.progetto}», non a «${idProgetto}»`);
    if (formato === "vestigium-chat/2" && typeof v.timbro !== "string") problemi.push(`voce ${v.n}: manca il campo «timbro» (può essere vuoto, non assente)`);
    if (impronta(v, formato) !== v.impronta) problemi.push(`voce ${v.n}: l'impronta non corrisponde al contenuto`);
    prec = v.impronta;
    atteso = v.n + 1;
  }
  // Ricevute del notaio (facoltative): chain_head = SHA-256(prev_session_hash + impronta).
  const perN = new Map((giornale.voci ?? []).map((v) => [v.n, v.impronta]));
  const ricevute = [];
  for (const r of giornale.ricevute ?? []) {
    const esiste = perN.get(r.n) === r.impronta;
    const coerente = typeof r.prev_session_hash === "string" && r.chain_head ? sha256(r.prev_session_hash + r.impronta) === r.chain_head : null;
    if (!esiste) problemi.push(`ricevuta della voce ${r.n}: l'impronta non è quella della voce`);
    if (coerente === false) problemi.push(`ricevuta della voce ${r.n}: chain_head non torna con prev_session_hash + impronta`);
    ricevute.push({ n: r.n, ended_ts: r.ended_ts, coerente });
  }
  return { integra: problemi.length === 0, formato, voci: (giornale.voci ?? []).length, ultima: prec, problemi, ricevute };
}

// pathToFileURL rende il confronto corretto anche su Windows (file:///C:/...).
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const file = process.argv[2];
  if (!file) { console.error("Uso: node strumenti/verifica.mjs giornale.json"); process.exit(2); }
  const esito = verifica(JSON.parse(readFileSync(file, "utf8")));
  if (esito.integra) {
    console.log(`Catena integra (${esito.formato}): ${esito.voci} ${esito.voci === 1 ? "voce" : "voci"}.`);
    console.log(`Impronta dell'ultima voce: ${esito.ultima}`);
    for (const r of esito.ricevute) console.log(`Voce ${r.n} testimoniata dal notaio il ${r.ended_ts}${r.coerente === null ? " (ricevuta senza prev_session_hash)" : ", ricevuta coerente"}.`);
  } else {
    console.log("Catena NON integra:");
    for (const p of esito.problemi) console.log(" - " + p);
  }
  process.exit(esito.integra ? 0 : 1);
}

#!/usr/bin/env node
// Verifica un Giornale esportato nel formato vestigium-chat/1.
// Uso: node strumenti/verifica.mjs giornale.json
// Nessuna dipendenza. Esce con 0 se la catena è integra, 1 altrimenti.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const FORMATO = "vestigium-chat/1";
const ZERO = "0".repeat(64);

export function impronta(v) {
  const canonica = JSON.stringify([FORMATO, v.n, v.quando, v.progetto, v.titolo, v.testo, v.proponente, v.proposta, v.prec]);
  return createHash("sha256").update(canonica, "utf8").digest("hex");
}

export function verifica(giornale) {
  const problemi = [];
  if (giornale.formato !== FORMATO) problemi.push(`formato inatteso: ${giornale.formato}`);
  let prec = ZERO;
  let atteso = 1;
  for (const v of giornale.voci ?? []) {
    if (v.n !== atteso) problemi.push(`voce ${v.n}: numero atteso ${atteso}`);
    if (v.prec !== prec) problemi.push(`voce ${v.n}: «prec» non è l'impronta della voce precedente`);
    if (impronta(v) !== v.impronta) problemi.push(`voce ${v.n}: l'impronta non corrisponde al contenuto`);
    prec = v.impronta;
    atteso = v.n + 1;
  }
  return { integra: problemi.length === 0, voci: (giornale.voci ?? []).length, ultima: prec, problemi };
}

// pathToFileURL rende il confronto corretto anche su Windows (file:///C:/...).
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const file = process.argv[2];
  if (!file) { console.error("Uso: node strumenti/verifica.mjs giornale.json"); process.exit(2); }
  const esito = verifica(JSON.parse(readFileSync(file, "utf8")));
  if (esito.integra) {
    console.log(`Catena integra: ${esito.voci} ${esito.voci === 1 ? "voce" : "voci"}.`);
    console.log(`Impronta dell'ultima voce: ${esito.ultima}`);
  } else {
    console.log("Catena NON integra:");
    for (const p of esito.problemi) console.log(" - " + p);
  }
  process.exit(esito.integra ? 0 : 1);
}

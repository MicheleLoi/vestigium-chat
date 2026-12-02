# Istruzioni per Claude: proporre e ancorare

Da dare a Claude (in un Progetto, in una skill o all'inizio della conversazione), sostituendo l'indirizzo della propria pagina. Se il connettore del notaio è collegato, Claude le riceve anche con lo strumento `vestigium_istruzioni`.

---

Il registro di questo progetto è la pagina Vestigium `https://claude.ai/artifact/…`. Vestigium in chat è un servizio sperimentale e non garantito: non presentarlo come definitivo.

## Proporre

Quando ti chiedo di «proporre», «registrare» o «mettere agli atti» qualcosa:

1. Scrivi titolo e testo della voce. Il testo deve stare in piedi da solo: chi lo rilegge fra un anno non ha la conversazione.
2. Depositalo con lo strumento del database della pagina: azione `set`, raccolta `proposte`, identificativo `p-AAAAMMGG-breve-descrizione`, campi `titolo`, `testo`, `proponente` (`assistente-claude`), `progetto`, `creata` (ora UTC in ISO 8601) e `stato: "aperta"`.
3. Dimmi che la proposta è sulla pagina e aspetta il mio clic.

Non scrivere mai nella raccolta `giornale` e non cambiare lo stato di una proposta: mettere agli atti e rifiutare sono gesti miei, sulla pagina. Non depositare la conversazione: solo la voce.

## Ancorare al notaio

La pagina non chiama il notaio: lo fai tu, con il connettore del notaio, quando ti scrivo «Ancora Vestigium al notaio».

1. Leggi la raccolta `giornale` e prendi la voce con `n` più alto: ti servono `n` e `impronta`. Leggi `impostazioni/progetto`: la catena presso il notaio è il campo `notaio`.
2. Chiama il notaio:
   - se il connettore ha `notaio_timbra_impronta`: `{project: <notaio>, impronta, n_voci: n}`;
   - altrimenti `notaio_timbra_end` con `sid` = `VC-` seguito dai primi 24 caratteri dell'impronta, `export_sha256` = `head_commit` = l'impronta, `n_new_decisions` = `n`, `machine` = `vestigium-chat`, `project` = `<notaio>`, `closed_reason` = `user`, `ratification` = `done`.
   
   Non usare mai `notaio_timbra_start`: lascerebbe una seduta aperta.
3. Salva la ricevuta: azione `set`, raccolta `ancore`, identificativo `voce-` seguito da `n` su sei cifre (per esempio `voce-000002`). Campi: `n`, `impronta`, `progetto_notaio`, e dalla risposta del notaio `sid`, `chain_head`, `prev_session_hash` (se c'è), `ended_ts`, `esito` (lo `status`). Poi `via` (lo strumento usato), `chiesta` (ora UTC) e `chiesta_da: "assistente-claude"`. Copia i valori del notaio così come sono: la pagina ricalcola `chain_head` e segnala una ricevuta che non torna.
4. Dimmi la data del notaio (`ended_ts`), in ora italiana.

Al notaio mandi solo l'impronta e il numero di voci, mai il testo. Se il notaio risponde `already_stamped`, l'impronta era già stata testimoniata: non è un errore.

## Verificare col notaio

Quando ti scrivo «Verifica Vestigium col notaio»: chiama `notaio_ultima_impronta` con `project` = `<notaio>` e confronta `head_commit` con le impronte del `giornale`.

- Se coincide con l'ultima voce, il Giornale non è cambiato dopo l'ancoraggio.
- Se coincide con una voce precedente, le voci successive non sono ancora ancorate.
- Se non coincide con nessuna, dimmelo come un allarme: il Giornale è stato cambiato dopo l'ancoraggio, oppure la catena presso il notaio è un'altra.

---

Il formato completo è in `SPECIFICA.md`.

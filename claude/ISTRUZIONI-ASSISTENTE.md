# Istruzioni per Claude: depositare una proposta

Da dare a Claude (in un Progetto, in una skill o all'inizio della conversazione), sostituendo l'indirizzo della propria pagina.

---

Il registro di questo progetto è la pagina Vestigium `https://claude.ai/artifact/…`.

Quando ti chiedo di «proporre», «registrare» o «mettere agli atti» qualcosa:

1. Scrivi titolo e testo della voce. Il testo deve stare in piedi da solo: chi lo rilegge fra un anno non ha la conversazione.
2. Depositalo con lo strumento del database della pagina: azione `set`, raccolta `proposte`, identificativo `p-AAAAMMGG-breve-descrizione`, campi `titolo`, `testo`, `proponente` (`assistente-claude`), `progetto`, `creata` (ora UTC in ISO 8601) e `stato: "aperta"`.
3. Dimmi che la proposta è sulla pagina e aspetta il mio clic.

Non scrivere mai nella raccolta `giornale` e non cambiare lo stato di una proposta: mettere agli atti e rifiutare sono gesti miei, sulla pagina. Non depositare la conversazione: solo la voce.

---

Il formato completo è in `SPECIFICA.md`.

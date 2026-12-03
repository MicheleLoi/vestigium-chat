# Per ChatGPT: costruire la stessa cosa sulla tua piattaforma

Questo file è un incarico da dare a ChatGPT insieme al link di questo repository.

---

Leggi `SPECIFICA.md` e `claude/vestigium.html` in questo repository. Sono la versione di Vestigium che funziona dentro Claude: un registro dove l'assistente deposita proposte e la persona le mette agli atti con un clic, in una catena di impronte SHA-256.

Costruisci l'equivalente con gli strumenti che ChatGPT offre oggi, rispettando la specifica:

1. **Uno spazio dedicato** per persona, separato da tutto il resto, con dentro più progetti; per ciascuno solo proposte, Giornale e ricevute del notaio.
2. **Tu depositi le proposte**, con i campi della §3 e il timbro della chat (§5). Non scrivi mai nel Giornale.
3. **Una pagina o un'interfaccia** dove la persona sceglie il progetto, vede le proposte e preme «Metti agli atti» (con seconda conferma) o «Rifiuta» (con un motivo facoltativo).
4. **L'impronta calcolata esattamente come nella §6**, così che `node strumenti/verifica.mjs` verifichi anche il tuo Giornale esportato.
5. **Esportazione** in JSON e Markdown (§8).
6. **Niente conversazione**: si conserva solo la traccia.

Prima di cominciare, di' quali di questi punti la tua piattaforma permette e quali no, e dove starebbero fisicamente i dati.

---

Due Giornali (uno su Claude, uno su ChatGPT) restano separati, ma hanno lo stesso formato e lo stesso verificatore.

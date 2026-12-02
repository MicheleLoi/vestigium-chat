# Vestigium in chat

Vestigium («traccia», in latino) tiene la traccia del lavoro fatto con un assistente AI: **l'assistente propone, la persona mette agli atti con un clic, il notaio testimonia la data.** Questa è la versione che vive dentro l'interfaccia dell'AI, senza niente da installare.

> **Servizio sperimentale, non garantito.** Interesse per un servizio di notaio stabile, e quanti euro al mese si pagherebbero: **m.loi@icloud.com**. Per provarlo: [`INSTALLAZIONE.md`](INSTALLAZIONE.md).

- Niente conversazione: si conserva solo la traccia.
- Uno spazio dedicato per il testo, separato da tutto il resto.
- Ogni voce del Giornale è legata alla precedente da un'impronta SHA-256. Mandando al notaio l'impronta dell'ultima voce si fissa la data di tutta la catena.

## Che cosa c'è qui

| File | A che cosa serve |
|---|---|
| [`INSTALLAZIONE.md`](INSTALLAZIONE.md) | Per chi vuole provarlo: collegare il notaio, creare la pagina, lavorare |
| [`SPECIFICA.md`](SPECIFICA.md) | Il formato `vestigium-chat/1`, indipendente dalla piattaforma: proposte, Giornale, impronta, esportazione |
| [`claude/vestigium.html`](claude/vestigium.html) | La pagina per Claude: proposte, «Metti agli atti», Giornale, verifica della catena, esportazione, ricevute del notaio |
| [`claude/ISTRUZIONI-ASSISTENTE.md`](claude/ISTRUZIONI-ASSISTENTE.md) | Che cosa dire a Claude perché depositi le proposte nella pagina e ancori al notaio |
| [`chatgpt/PER-CHATGPT.md`](chatgpt/PER-CHATGPT.md) | L'incarico da dare a ChatGPT per costruire l'equivalente sulla sua piattaforma |
| [`strumenti/verifica.mjs`](strumenti/verifica.mjs) | Verifica un Giornale esportato, da qualunque piattaforma: `node strumenti/verifica.mjs giornale.json` |
| [`esempi/giornale-esempio.json`](esempi/giornale-esempio.json) | Un Giornale di due voci, con impronte corrette |

## Usarlo su Claude

1. Chiedi a Claude di pubblicare `claude/vestigium.html` come pagina (Artifact) con le funzioni `db`, `user` e `downloads`, e con la regola di accesso «legge chi può modificare, scrive solo il proprietario». Una pagina per progetto. Con il connettore del notaio collegato basta dire «Installa Vestigium per il progetto X» (vedi `INSTALLAZIONE.md`).
2. Chiedi a Claude di scrivere il nome del progetto nel documento `impostazioni/progetto` (campo `nome`) e la catena presso il notaio (campo `notaio`, per esempio `vestigium-chat:nome-progetto`).
3. Da' a Claude le istruzioni di `claude/ISTRUZIONI-ASSISTENTE.md` con l'indirizzo della tua pagina.
4. Quando una proposta compare sulla pagina: «Metti agli atti», poi «Conferma». Oppure «Rifiuta».
5. Quando vuoi fissare la data, scrivi a Claude: «Ancora Vestigium al notaio». Ogni tanto: «Scarica il Giornale (JSON)».

La pagina resta privata finché non la condividi.

## Su ChatGPT

ChatGPT costruisce la sua versione sulla sua piattaforma, seguendo `chatgpt/PER-CHATGPT.md`. Se rispetta `SPECIFICA.md`, il suo Giornale esportato si verifica con lo stesso strumento.

## Stato

Prototipo del 2 dicembre 2026. Provato su situazioni costruite:

- `prove/prova-pagina.mjs` apre la pagina in Chromium con un registro simulato e controlla 18 punti: seconda conferma prima di scrivere, voce 1 con «prec» di zeri, voce 2 legata alla 1, rifiuto, esportazione confermata dal verificatore indipendente, manomissione segnalata in rosso, nessun errore di script. Uso: `node prove/prova-pagina.mjs` (richiede Playwright).
- La pagina pubblicata su Claude con una proposta depositata; le regole di accesso controllate (chi non è il proprietario non legge niente).
- Il verificatore sull'esempio intatto e su una copia alterata.

- Sulla pagina vera, su claude.ai: una proposta di prova messa agli atti con un clic dal proprietario; voce 1 letta dal database con l'impronta giusta; Giornale scaricato su Windows (751 byte) con la stessa impronta, verificato con `verifica()`. Questa prova ha trovato un difetto del verificatore su Windows (da riga di comando non stampava niente e usciva con 0), corretto.

- Le ricevute del notaio sulla pagina, con un registro simulato: voce non ancorata, ultima voce testimoniata, ricevuta coerente con la catena del notaio, ricevuta alterata segnalata.
- **Sulla pagina vera, con il notaio vero (2 dicembre 2026):** voce 2 messa agli atti con un clic, catena integra al verificatore indipendente, impronta ancorata dall'assistente con `notaio_timbra_end` (nessuna seduta rimasta aperta), ricevuta salvata sulla pagina. La chiamata fatta dalla pagina stessa è stata rifiutata da Claude (`blocked_by_policy`): per questo l'ancoraggio passa dalla chat.
- Lato notaio, `notaio_timbra_impronta`, `vestigium_installa`, `vestigium_istruzioni` e l'accesso con il link via email sono nel ramo `claude/vestigium-chat-notaio` di MHC-H, provati con le sue prove automatiche ma non ancora pubblicati sul server.

Non ancora provato: che una chat normale di claude.ai (non Claude Code) possa creare la pagina, scriverci e ancorare; l'uso vero su un progetto reale; due clic contemporanei da due schede.

È una versione leggera di Vestigium, l'applicazione per computer che segue una cartella di lavoro con Git. Questa non segue file: tiene solo proposte e Giornale.

# Vestigium in chat

Vestigium («traccia», in latino) tiene la traccia del lavoro fatto con un assistente AI: **l'assistente propone, la persona mette agli atti con un clic, il notaio testimonia la data.** Questa è la versione che vive dentro l'interfaccia dell'AI, senza niente da installare.

> **Servizio sperimentale, non garantito.** Interesse per un servizio di notaio stabile, e quanti euro al mese si pagherebbero: **m.loi@icloud.com**. Per provarlo: [`INSTALLAZIONE.md`](INSTALLAZIONE.md).

- **Un sito per persona, con più progetti.** Ogni progetto ha le sue proposte, il suo Giornale e la sua catena presso il notaio.
- **Niente conversazione:** si conserva solo la traccia, con un timbro per ritrovare la chat da cui è nata ogni voce.
- Ogni voce del Giornale è legata alla precedente da un'impronta SHA-256. Mandando al notaio l'impronta dell'ultima voce si fissa la data di tutto il progetto.

## Che cosa c'è qui

| File | A che cosa serve |
|---|---|
| [`INSTALLAZIONE.md`](INSTALLAZIONE.md) | Per chi vuole provarlo: collegare il notaio, creare il sito e i progetti, lavorare |
| [`teoria/LEGGIMI.md`](teoria/LEGGIMI.md) | Che cos'è, com'è fatto e, per ogni parte, con che prova sta in piedi |
| [`SPECIFICA.md`](SPECIFICA.md) | Il formato `vestigium-chat/2`, indipendente dalla piattaforma |
| [`claude/vestigium.html`](claude/vestigium.html) | La pagina per Claude: progetti, proposte, Giornale, stato del notaio, esportazione |
| [`claude/ISTRUZIONI-ASSISTENTE.md`](claude/ISTRUZIONI-ASSISTENTE.md) | Che cosa dire a Claude: progetto predefinito, timbro, proposte, «timbra» |
| [`chatgpt/PER-CHATGPT.md`](chatgpt/PER-CHATGPT.md) | L'incarico da dare a ChatGPT per costruire l'equivalente sulla sua piattaforma |
| [`strumenti/verifica.mjs`](strumenti/verifica.mjs) | Verifica un Giornale esportato (formati 1 e 2) e le ricevute del notaio: `node strumenti/verifica.mjs giornale.json` |
| [`prove/prova-pagina.mjs`](prove/prova-pagina.mjs) | Prova automatica della pagina in Chromium, con un database simulato |
| [`esempi/`](esempi/) | Un Giornale di esempio in formato 2 e uno in formato 1 |
| [`archivio/prova-chat-formato-1.json`](archivio/prova-chat-formato-1.json) | Il primo Giornale vero (formato 1, 3 voci testimoniate dal notaio) |

## Usarlo su Claude

1. Chiedi a Claude di pubblicare `claude/vestigium.html` come pagina (Artifact) con le funzioni `db`, `user` e `downloads` e con la regola di accesso «legge chi può modificare, scrive solo il proprietario» (`{"path": "", "read": "admin", "write": "owner"}`). Una pagina sola: il tuo sito. Con il connettore del notaio collegato basta «Installa il mio sito Vestigium».
2. «Crea in Vestigium il progetto *Nome*.»
3. Da' a Claude le istruzioni di `claude/ISTRUZIONI-ASSISTENTE.md` con l'indirizzo del sito e il progetto predefinito della chat.
4. Sulla pagina: «Metti agli atti», poi «Conferma». Oppure «Rifiuta», con un motivo se vuoi.
5. Per la data del notaio: «timbra», o la testimonianza automatica accesa sulla pagina.

## Su ChatGPT

ChatGPT costruisce la sua versione seguendo `chatgpt/PER-CHATGPT.md`. Se rispetta `SPECIFICA.md`, il suo Giornale esportato si verifica con lo stesso strumento.

## Stato (3 dicembre 2026)

Quanto è provato, e con che prova, sta in [`teoria/LEGGIMI.md`](teoria/LEGGIMI.md) §5. In breve:

- **Nell'uso vero, con la versione di un progetto per pagina:** pagina creata e riempita da una chat normale di claude.ai; messa agli atti con un clic; una seconda chat che scrive nello stesso registro; tre voci testimoniate dal notaio vero (anche con `notaio_timbra_impronta`); pagina fissata dalla chat con il consenso; un altro utente non vede il registro.
- **Su una situazione costruita, con il sito multi-progetto:** `node prove/prova-pagina.mjs` controlla 48 punti, tra cui due progetti con catene separate, timbro che attraversa i progetti, rifiuto con motivo, stato del notaio (verde, ambra, rosso), testimonianza automatica, esportazione confermata dal verificatore indipendente, manomissione segnalata, telefono senza scorrimento orizzontale.
- **Nell'uso vero, con il sito multi-progetto (3 dicembre 2026):** Claude crea il progetto «prova 1» e deposita una proposta con il timbro; voce N. 1 in formato 2 messa agli atti; **testimonianza automatica** riuscita alla risposta successiva di Claude, senza «timbra», con ricevuta coerente e uguale alla lettura diretta del notaio.
- **Ricerca:** il timbro `vggkwglcrl`, scritto da Claude nella risposta, ritrova la chat con la ricerca di claude.ai.
- **Non ancora provato:** più progetti nella stessa chat nell'uso vero.

È una versione leggera di Vestigium, l'applicazione per computer che segue una cartella di lavoro con Git. Questa non segue file: tiene solo proposte, Giornale e ricevute.

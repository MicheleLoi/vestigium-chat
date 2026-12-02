# Provare Vestigium in chat

> **Servizio sperimentale, non garantito.** Vestigium in chat e il notaio sono offerti così come sono: possono cambiare, interrompersi o non essere disponibili, senza preavviso. Non affidarci niente di cui non hai anche una copia tua: scarica spesso il Giornale (JSON).
>
> Ti interesserebbe un servizio di notaio stabile? Scrivi a **m.loi@icloud.com** e di' quanti euro al mese saresti disposto a pagare.

## Che cosa ottieni

Una pagina tua, nel tuo account Claude, con:

- **Da decidere:** le proposte che Claude deposita;
- **Giornale del lavoro:** le voci che hai messo agli atti con un clic, legate in una catena di impronte SHA-256;
- **Notaio:** quando scrivi a Claude «Ancora Vestigium al notaio», Claude manda al notaio l'impronta dell'ultima voce e il notaio ne testimonia la data. La pagina mostra la ricevuta e controlla che sia coerente.

Non si installa niente sul computer. La conversazione non viene conservata: resta solo la traccia.

## 1. Collega il notaio (una volta sola)

1. Su claude.ai apri **Impostazioni → Connettori → Aggiungi connettore personalizzato**.
2. Nome: `mhc-h`. URL: `https://mhc.micheleloi.pro/notaio-mcp/mcp`.
3. Premi **Connetti**: si apre la pagina di accesso del notaio. Scrivi la tua email e premi **Mandami il link per entrare**.
4. Apri l'email del notaio. Copia il link (tasto destro sul link, «Copia indirizzo») e incollalo nella pagina, poi premi **Entra e autorizza Claude**. Se hai già cliccato il link, incolla l'indirizzo della pagina in cui sei arrivato. Se è la prima volta, il tuo account si crea così, senza password. Le tue impronte sono separate da quelle degli altri.

Fai tutto entro una decina di minuti dal clic su «Connetti»; se il tempo scade, ricomincia da «Connetti».

**Finché il notaio non è aggiornato**, la pagina di accesso chiede email e password, e la password non si crea da soli. Senza notaio tutto il resto funziona (vedi il punto 2, «senza connettore»).

Serve un account Claude che permetta di aggiungere connettori personalizzati.

## 2. Crea la pagina del tuo progetto

In una chat nuova, con il connettore attivo, scrivi:

> Installa Vestigium per il progetto *Nome del progetto*.

Claude chiede al notaio la pagina (`vestigium_installa`) e la pubblica nel tuo account. Poi scrive nella pagina il nome del progetto e la catena presso il notaio, e ti dà il link. Una pagina per progetto. Solo tu puoi mettere agli atti.

**Senza connettore** puoi scrivere invece: «Pubblica come pagina il file `claude/vestigium.html` di github.com/MicheleLoi/vestigium-chat, seguendo il README». Funziona tutto tranne l'ancoraggio al notaio.

## 3. Lavora

Quando lavori sul progetto, di' a Claude: «Il registro Vestigium di questo progetto è *link della pagina*. Leggi le istruzioni con `vestigium_istruzioni`». Se usi un Progetto di Claude, metti questa frase nelle sue istruzioni.

- Chiedi: «proponi una voce su…». La proposta compare nella pagina.
- Sulla pagina: **Metti agli atti**, poi **Conferma**. Oppure **Rifiuta**.
- Quando vuoi fissare la data (a fine giornata, dopo una scelta importante), scrivi a Claude: **«Ancora Vestigium al notaio»**. Claude ti dice la data del notaio e la ricevuta compare sulla pagina.
- **«Verifica Vestigium col notaio»**: Claude controlla se l'ultima impronta presso il notaio coincide con l'ultima voce.
- **Scarica il Giornale (JSON)** ti dà la tua copia. Chiunque può verificarla con `node strumenti/verifica.mjs giornale.json`.

## Che cosa vede chi gestisce il notaio

La tua email (per l'accesso), il nome della catena (`vestigium-chat:` seguito dal nome del progetto, in chiaro), le impronte e il numero di voci, con le date. **Mai il testo delle voci.** Se il nome del progetto è riservato, chiedi a Claude di mettere un nome neutro nel campo `notaio` di `impostazioni/progetto` prima del primo ancoraggio.

## Che cosa non è ancora provato (2 dicembre 2026)

- **L'accesso al notaio con il solo link via email.** È scritto e provato con un Supabase simulato (link copiato, indirizzo d'arrivo, codice), ma non ancora pubblicato sul server né provato con un'email vera.

- **Che una chat normale di claude.ai possa creare la pagina e scriverci.** Finora la pagina è stata pubblicata e riempita da Claude Code. È la prima cosa da verificare: se la tua chat non ci riesce, Claude deve dirtelo, e Vestigium in chat per ora non funziona lì.
- **Lo strumento `notaio_timbra_impronta`**, che ancora con una chiamata sola, è scritto e provato ma non ancora pubblicato sul server. Finché manca, Claude usa la chiusura semplice che il notaio ha già, e il risultato è lo stesso. Anche `vestigium_installa` e `vestigium_istruzioni` arrivano con quella pubblicazione: fino ad allora usa la strada «senza connettore» del punto 2.

Provato il 2 dicembre 2026 sulla pagina vera, da Claude Code: proposta, messa agli atti con un clic, catena integra al verificatore indipendente, ancoraggio fatto dall'assistente con il notaio vero (nessuna seduta rimasta aperta), ricevuta sulla pagina. La chiamata al notaio fatta **dalla pagina** è stata invece rifiutata da Claude: per questo l'ancoraggio passa dalla chat.

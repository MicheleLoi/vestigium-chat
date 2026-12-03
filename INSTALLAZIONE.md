# Provare Vestigium in chat

> **Servizio sperimentale, non garantito.** Vestigium in chat e il notaio sono offerti così come sono: possono cambiare, interrompersi o non essere disponibili, senza preavviso. Non affidarci niente di cui non hai anche una copia tua: scarica spesso il Giornale (JSON).
>
> Ti interesserebbe un servizio di notaio stabile? Scrivi a **m.loi@icloud.com** e di' quanti euro al mese saresti disposto a pagare.

## Che cosa ottieni

Una pagina tua, nel tuo account Claude, il tuo **sito Vestigium**. Dentro ci sono i tuoi progetti, e per ciascuno:

- **Proposte dell'assistente:** ciò che Claude propone di mettere agli atti. Tu metti agli atti con un clic, oppure rifiuti, con un motivo se vuoi.
- **Giornale del lavoro:** le voci messe agli atti, legate in una catena di impronte SHA-256. Ogni voce porta il **timbro** della chat da cui è nata, per ritrovarla con la ricerca di Claude.
- **Notaio:** Claude manda al notaio l'impronta dell'ultima voce e il notaio ne testimonia la data. Una fascia colorata dice a colpo d'occhio se tutto è testimoniato.

**Puoi provarlo senza notaio.** Progetti, proposte e Giornale funzionano anche se il notaio non lo usi mai. Il connettore serve comunque per installare la pagina, ma al notaio non arriva niente del tuo lavoro finché non scrivi «timbra» o non accendi la testimonianza automatica. Se cominci a usarlo più tardi, la prima testimonianza copre anche le voci precedenti, con la data di quel giorno.

Non si installa niente sul computer. La conversazione non viene conservata: resta solo la traccia.

## 1. Collega il notaio (una volta sola)

1. Apri questo link: si apre su claude.ai la finestra «Aggiungi connettore personalizzato», già compilata con nome `mhc-h` e indirizzo `https://mhc.micheleloi.pro/notaio-mcp/mcp`:
   https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=mhc-h&connectorUrl=https%3A%2F%2Fmhc.micheleloi.pro%2Fnotaio-mcp%2Fmcp

   Dai menu: **Plugin** nella barra laterale a sinistra (non quello dentro Impostazioni) → **Connettori** → **+ Aggiungi** → **Aggiungi connettore personalizzato**, poi scrivi nome e indirizzo.
2. Controlla nome e indirizzo, premi **Continua**, lascia le impostazioni d'accesso proposte e premi **Aggiungi**.
3. Premi **Connetti**: si apre la pagina di accesso del notaio. Scegli **Accedi con un codice via email, senza password**, scrivi la tua email e premi **Invia il codice**.
4. Apri l'email del notaio e clicca il link. Nella pagina di conferma premi **Copia il codice di accesso**, torna alla pagina del notaio, incollalo e premi **Entra**. Se è la prima volta, il tuo account si crea così, senza password. Le tue impronte sono separate da quelle degli altri.

Fai tutto entro una decina di minuti dal clic su «Connetti»; se il tempo scade, ricomincia da «Connetti».

Senza notaio tutto il resto funziona: manca solo la data testimoniata.

## 2. Crea il sito (una volta sola)

In una chat nuova, con il connettore attivo (menu **+** nella barra dei messaggi → **Connettori**, `mhc-h` acceso), scrivi:

> Installa il mio sito Vestigium.

Claude chiede al notaio la pagina (`vestigium_installa`), la pubblica nel tuo account e ti dà il link. Poi ti chiede se vuoi fissarla nella barra laterale. Solo tu puoi mettere agli atti; chi riceve il link non vede niente.

**Senza connettore** puoi scrivere invece: «Pubblica come pagina il file `claude/vestigium.html` di github.com/MicheleLoi/vestigium-chat, seguendo il README».

## 3. Crea un progetto

> Crea in Vestigium il progetto *Nome*.

Il progetto compare a sinistra nella pagina (sul telefono, nella tendina in alto). Ogni progetto ha il suo Giornale e la sua catena presso il notaio.

## 4. Lavora

Di' a Claude, in ogni chat, o una volta per tutte nelle istruzioni di un Progetto di claude.ai:

> Il mio sito Vestigium è *link della pagina*. Il progetto predefinito di questa chat è *Nome*. Leggi le istruzioni con `vestigium_istruzioni`.

- Il modo normale è **una chat per progetto**, oppure più chat per lo stesso progetto. Una chat può lavorare anche su più progetti, ma con la testimonianza automatica rallenta: a ogni risposta Claude controlla ciascun progetto in cui ha depositato in quella chat. E Claude può sbagliare progetto. Se te ne accorgi prima del clic, rifiuta la proposta e chiedigli di rifarla nel progetto giusto. Se è già nel Giornale, la voce resta dov'è: chiedi a Claude due voci di correzione, una nel progetto sbagliato e una in quello giusto.
- Chiedi: «proponi una voce su…». Claude ti dice in quale progetto la deposita e scrive il timbro della chat.
- Sulla pagina: **Metti agli atti**, poi **Conferma: metti agli atti**. Oppure **Rifiuta**, con un motivo se vuoi.
- Per far testimoniare la data scrivi a Claude **«timbra»**. Oppure accendi sulla pagina **Testimonianza automatica**: Claude lo farà da sé alla sua risposta successiva.
- **«Verifica Vestigium col notaio»**: Claude controlla che l'ultima impronta presso il notaio coincida con il Giornale.
- **Ritmo:** quanto Claude ti chiede prima di lavorare, da **freno forte** a **gas forte**. All'inizio è **neutro**. Scrivi «Più freno», «Più gas» o «Ritmo freno»: vale per il progetto, anche nelle chat successive. Claude lo indica all'inizio di ogni chat.
- **La traccia è tua.** Puoi scaricare il Giornale quando vuoi e portarlo altrove: un'altra AI, il tuo archivio, chi deve controllarlo.
- Per ritrovare la chat da cui è nata una voce: **Copia per cercare la chat**, poi incolla nella ricerca di Claude.

## Che cosa vede chi gestisce il notaio

La tua email (per l'accesso), il nome della catena (`vestigium-chat:` seguito dall'identificativo del progetto, in chiaro), le impronte e il numero di voci, con le date. **Mai il testo delle voci.** Se il nome del progetto è riservato, chiedi a Claude di creare il progetto con un nome neutro nel campo `notaio`, prima della prima testimonianza.

## Che cosa è provato e che cosa no (3 dicembre 2026)

- **Provato nell'uso vero, su un account solo:** progetti creati da Claude in una chat normale, proposte con il timbro, messa agli atti, testimonianza automatica e ricevute coerenti con il notaio, due progetti nella stessa chat, chat ritrovata cercando il timbro.
- **Non ancora provato:** l'installazione da zero da parte di un'altra persona, con il suo account e la sua email. Se qualcosa non va, scrivilo a m.loi@icloud.com: è proprio questa la prova.

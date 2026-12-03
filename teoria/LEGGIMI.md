---
artifact_type: teoria_prodotto
scope: Vestigium online (vestigium-chat) — che cos'è, a che cosa serve, com'è fatto
status: bozza scritta dall'assistente il 3 dicembre 2026, aggiornata con il sito multi-progetto; da vidimare
modello: teoria di Vestigium per computer (app-tracciabile, teoria-vestigium/LEGGIMI.md)
---

# La teoria di Vestigium online

Questo è il **nucleo** della teoria di Vestigium online: che cos'è, a che cosa serve, com'è fatto. Segue la forma della teoria di Vestigium per computer: dice ciò che il prodotto fa e, per ogni affermazione, con che prova sta in piedi.

**Le prove sono di tre gradi, e non valgono uguale.**

1. **Lettura** — scritto nel codice o nelle istruzioni; nessuno l'ha eseguito.
2. **Prova su stato costruito** — una prova automatica su una situazione fabbricata (pagina in un browser con un database simulato, notaio simulato).
3. **Visto nell'uso vero** — su claude.ai, con il database vero della pagina e il notaio vero. Finora: una persona sola, il founder, su pagine di prova.

In più, in questa bozza, c'è una quarta condizione: **deciso, non ancora costruito**.

Il formato 1 (una pagina per progetto, 2–3 dicembre 2026) non è letto dalla pagina nuova: il suo unico Giornale vero, «Prova chat», è archiviato in `archivio/prova-chat-formato-1.json`.

---

## 0. Glossario

- **Sito** — la pagina Vestigium pubblicata nell'account della persona (un artifact di claude.ai, con il suo database). Uno per persona; si fissa nella barra laterale.
- **Progetto** — l'unità logica. Ha un nome, un identificativo stabile (lo *slug*), le sue proposte, il suo Giornale e la sua catena presso il notaio.
- **Proposta** — un testo che l'assistente deposita in un progetto perché la persona decida.
- **Mettere agli atti** — il gesto della persona, sulla pagina, che porta la proposta nel Giornale del progetto.
- **Giornale** — le voci messe agli atti di un progetto, numerate da 1 e legate in catena: ogni voce porta l'impronta della precedente.
- **Impronta** — SHA-256 della forma canonica della voce; se cambia una virgola, cambia.
- **Chat** — una conversazione con un assistente (claude.ai, Claude per computer, Claude Code, in futuro ChatGPT). Non si conserva.
- **Timbro della chat** — un codice breve e raro che l'assistente scrive nella chat e mette nelle voci che nascono lì; entra nell'impronta. Serve a ritrovare la chat con la ricerca. Forma: `vg` + 8 consonanti minuscole, una parola sola (per esempio `vggkwglcrl`).
- **Progetto predefinito** — il progetto in cui una chat deposita, salvo diversa indicazione della persona.
- **Notaio** — il servizio esterno (MHC-H) che riceve l'impronta dell'ultima voce di un progetto e ne testimonia la data.
- **Catena notarile** — la sequenza di testimonianze di un progetto presso il notaio, con nome `vestigium-chat:<slug>`.
- **Ricevuta** — la risposta del notaio, che l'assistente copia nel progetto perché la pagina la mostri e la controlli.

## 1. Che cos'è e a che cosa serve

Vestigium online è la versione di Vestigium che vive **dentro l'interfaccia dell'assistente**, senza installare niente. Tiene la traccia delle decisioni prese lavorando con un assistente AI: che cosa l'assistente ha proposto, che cosa la persona ha messo agli atti e quando, e una data testimoniata da terzi. Non conserva la conversazione: conserva la traccia e il modo di ritrovare la conversazione.

## 2. La struttura logica

```
Persona
 └─ Sito (una pagina, un database)                1 per persona
     └─ Progetto                                   N per sito
         ├─ Proposte                               N per progetto
         ├─ Giornale: voce 1 ← voce 2 ← … ← voce n  una catena per progetto
         ├─ Ricevute del notaio                    al più una per voce
         └─ Catena notarile vestigium-chat:<slug>  esattamente 1 per progetto

Chat ──(scrive proposte, ancora)──▶ Progetto       molti a molti
Chat ──(1 timbro)──▶ voci nate in quella chat      1 timbro per chat, in uno o più progetti
```

**Progetto e catena notarile: uno a uno.** Ogni progetto ha la sua catena presso il notaio; il notaio separa già le catene per nome (`project`). Due progetti non condividono mai una catena, e la verifica di un progetto non dice niente sugli altri.

**Progetto e chat: molti a molti.** Un progetto riceve proposte da molte chat: giorni diversi, chat nuove, assistenti diversi (claude.ai, Claude Code, ChatGPT). Il registro è del progetto, non della chat. E una chat può lavorare su più progetti (decisione del founder, 3 dicembre 2026). La via di mezzo (decisione del founder, 3 dicembre 2026): ogni chat ha un **progetto predefinito**, che l'assistente usa salvo diversa indicazione; e l'assistente **dice sempre in quale progetto deposita** ogni proposta. Il progetto sta nel percorso della proposta e dentro l'impronta della voce: non si deduce dalla chat. **Il modo normale** è una chat per progetto o più chat per lo stesso progetto; una chat con più progetti è un caso ammesso ma eccezionale, e con la testimonianza automatica il costo di ogni risposta cresce con il numero di progetti con l'automatica in cui la chat ha depositato (circa tre letture per progetto). Vista nell'uso vero il 3 dicembre 2026: una chat, due progetti, lo stesso timbro `vgfhdrvsmh`; nella stessa chat, senza progetto nominato, l'assistente ha dedotto il progetto dalla conversazione e l'ha dichiarato. Il rischio di quel caso è il progetto sbagliato: prima del clic si rifiuta la proposta; dopo, la voce resta dove è (il progetto è nell'impronta) e si correggono con due voci nuove, una per progetto.

**Chat e timbro: uno a uno.** Il timbro nasce alla prima proposta della chat e si ripete nelle successive, anche quando vanno in progetti diversi. Dalla voce si risale alla chat (si cerca il timbro); dal timbro si trovano tutte le voci nate in quella chat, in tutti i progetti: la pagina, che li vede tutti, mostra accanto alla voce le altre voci con lo stesso timbro.

## 3. I vincoli

- **L'assistente propone, la persona dispone.** Niente entra nel Giornale senza il clic della persona sulla pagina.
- **La traccia non blocca il lavoro.** Un notaio che non risponde si dichiara; non ferma niente.
- **Niente conversazione.** Si conservano le voci e il timbro per ritrovare la chat, mai il testo della chat.
- **Al notaio solo impronte e numeri**, mai il testo delle voci.

## 4. Com'è fatto, in breve (i meccanismi)

**§1 Il sito e i progetti.** Una pagina sola, pubblicata nell'account della persona, con un database. Solo il proprietario scrive; chi riceve il link e la può usare non vede niente del registro. Dentro, i progetti (`progetti/<id>`, con l'`id` ricavato dal nome e mai cambiato): ciascuno con proposte, Giornale e ricevute separati. L'assistente crea i progetti su richiesta. La pagina mostra a lato l'elenco dei progetti (sul telefono una tendina) con, per ciascuno, quante proposte aspettano una decisione e quante voci non sono testimoniate, e ricorda nel browser l'ultimo aperto. Dopo l'installazione l'assistente propone di fissare la pagina nella barra laterale e lo fa solo se la persona dice sì.

**§2 L'assistente e le istruzioni.** L'assistente riceve le istruzioni dal notaio (`vestigium_istruzioni`) o dal file `claude/ISTRUZIONI-ASSISTENTE.md`. Il link del sito sta nelle istruzioni del Progetto di claude.ai (o si dice all'inizio della chat), così ogni chat sa dove scrivere; il progetto Vestigium di ogni proposta l'assistente lo dice ogni volta, perché una chat può servirne più d'uno. Se la chat normale non riesce a scrivere nel database, la strada di riserva è Claude Code sul web.

**§3 Proposte, messa agli atti, Giornale.** L'assistente deposita una proposta nel progetto. La persona preme «Metti agli atti» e conferma, oppure «Rifiuta», con un motivo facoltativo che resta scritto: le rifiutate restano visibili, con il motivo. La voce porta il numero successivo, l'impronta della precedente, il progetto e il timbro della chat; l'impronta copre tutto questo (formato `vestigium-chat/2`). Le voci non si modificano: una correzione è una voce nuova.

**§4 Il timbro della chat.** L'assistente sceglie il timbro alla prima proposta della chat, lo scrive nella risposta su una riga a sé («Timbro Vestigium: …») e lo mette in ogni proposta; la pagina lo mostra sulla voce con «Copia per cercare la chat». Lo stesso schema del timbro SB del second brain. La ricerca di claude.ai spezza le parole ai trattini e cerca per inizio di parola (visto il 3 dicembre 2026: `p-20261202-prova-chat` ha restituito ogni chat con una parola in «p»); un timbro di sole lettere, una parola sola, scritto da Claude nella risposta, è stato invece ritrovato (`vggkwglcrl`, 3 dicembre 2026). Quindi la ricerca legge anche le risposte di Claude.

**§5 Il notaio.** La pagina non chiama il notaio: lo fa l'assistente, con il connettore. Ancora l'ultima voce del progetto, perché attraverso la catena copre tutte le precedenti. Due modi: **automatico**, alla risposta successiva dell'assistente in una chat che ha depositato in quel progetto, se la persona l'ha acceso sulla pagina (campo `ancoraggio` del progetto); **a richiesta**, con la parola «timbra». Una fascia in cima al progetto dice lo stato: verde (tutto testimoniato), ambra (voci da testimoniare, e come), rossa (catena o ricevuta che non torna). La ricevuta entra nel progetto e la pagina la controlla (`chain_head` = SHA-256(`prev_session_hash` + impronta)). «Verifica» confronta l'ultima impronta presso il notaio con il Giornale.

**§6 Esportazione e verifica indipendente.** Ogni progetto si scarica in JSON e Markdown; `strumenti/verifica.mjs` ricontrolla la catena senza la pagina e senza l'assistente.

## 5. Che cosa è provato e che cosa no

| Parte | Prova più forte |
|---|---|
| Pagina creata e riempita da una chat normale di claude.ai | vista nell'uso vero (2–3 dicembre 2026, progetto «Prova chat») |
| Proposta, clic, voce in catena, verificatore indipendente | vista nell'uso vero |
| Ancoraggio fatto dall'assistente, ricevuta coerente, verifica | vista nell'uso vero (voce 1); voce 2 non ancora ancorata |
| La pagina che chiama il notaio da sé | vista fallire nell'uso vero (`blocked_by_policy`): per questo passa dalla chat |
| Una seconda chat che scrive nello stesso registro | vista nell'uso vero |
| Fissare la pagina dalla chat, dopo il consenso | vista nell'uso vero |
| Un altro utente non vede il registro | vista sul database vero, al livello «può usare la pagina» |
| Più progetti in un sito, formato 2, rifiuto con motivo, fascia del notaio | prova su stato costruito (`prove/prova-pagina.mjs`, 48 controlli, 3 dicembre 2026); un progetto creato da Claude in una chat normale e una voce in formato 2: vista nell'uso vero (3 dicembre 2026, progetto «prova 1») |
| Timbro della chat, sulla voce e attraverso i progetti | sulla voce: visto nell'uso vero (`vggkwglcrl`); attraverso i progetti: prova su stato costruito |
| Timbro ritrovato con la ricerca di claude.ai | visto nell'uso vero (3 dicembre 2026): `vggkwglcrl`, scritto da Claude nella risposta, ritrova la chat; anche codici in maiuscolo con cifre (`VGSRMT45DP`, `VGD7MJFGZH`); i codici si ritrovano sia nei messaggi della persona sia nelle risposte di Claude; con il trattino (`VG-CRHH3RHY`, `p-20261202-prova-chat`) male o per niente |
| Ancoraggio automatico | visto nell'uso vero (3 dicembre 2026): voce messa agli atti alle 11:13:17, la persona scrive una frase qualsiasi, Claude testimonia alle 11:13:40 con `notaio_timbra_impronta` e salva la ricevuta; ricevuta coerente al verificatore e uguale alla lettura diretta del notaio |
| «timbra» nel sito multi-progetto | solo lettura delle istruzioni (nel formato 1 l'ancoraggio a richiesta è stato visto nell'uso vero) |
| Accesso al notaio con il codice via email (pagina di conferma) | vista nell'uso vero (3 dicembre 2026) |
| Archivio di «Prova chat» (formato 1) | verificatore indipendente: 3 voci, 3 ricevute coerenti |
| ChatGPT | nessuna prova |

## 6. I limiti noti

- **La pagina non può chiamare il notaio.** L'ancoraggio dipende dall'assistente: se la persona non torna in chat, l'ultima voce resta non testimoniata.
- **L'assistente agisce nell'account della persona.** Tecnicamente potrebbe scrivere una voce del Giornale; il clic è il gesto previsto, e la garanzia è quella dell'account, come in Vestigium per computer.
- **Senza notaio una catena si può riscrivere per intero** in modo coerente; il notaio lo impedisce dalla prima testimonianza in poi.
- **Il nome della catena presso il notaio è in chiaro** (`vestigium-chat:<slug>`). Vestigium per computer cifra il nome del progetto; qui no.
- **Il timbro non prova chi ha scritto nella chat**; serve solo a ritrovarla.
- **Il connettore non sa da quale chat viene chiamato.** Misurato il 3 dicembre 2026 con una sonda usa e getta (un server MCP separato, dietro un tunnel temporaneo), chiamata da due chat di claude.ai: in `_meta` arrivano solo `claudecode/toolUseId`, diverso a ogni chiamata, e `progressToken`; tra le intestazioni `user-agent: Claude-User`, `mcp-method`, `mcp-name`, `mcp-protocol-version` e `x-anthropic-client`, uguale nelle due chat. Nessun valore ha la forma dell'identificativo della chat. Su ChatGPT lo stesso esito era stato misurato il 30 novembre (ponte Hermes, MHC-Work-nuovo). Per questo serve il timbro: né il notaio né l'assistente possono ricavare il link della chat.

## 7. Domande aperte

- **Nome della catena opaco?** Usare per il notaio un identificativo casuale invece del nome del progetto, perché il gestore del notaio non legga i nomi dei progetti.
- **Le voci con lo stesso timbro in altri progetti**: la teoria (§2) dice che la pagina le mostra accanto alla voce; non è ancora costruito.

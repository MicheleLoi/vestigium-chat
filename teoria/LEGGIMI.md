---
artifact_type: teoria_prodotto
scope: Vestigium online (vestigium-chat) — che cos'è, a che cosa serve, com'è fatto
status: bozza scritta dall'assistente il 3 dicembre 2026, da vidimare
modello: teoria di Vestigium per computer (app-tracciabile, teoria-vestigium/LEGGIMI.md)
---

# La teoria di Vestigium online

Questo è il **nucleo** della teoria di Vestigium online: che cos'è, a che cosa serve, com'è fatto. Segue la forma della teoria di Vestigium per computer: dice ciò che il prodotto fa e, per ogni affermazione, con che prova sta in piedi.

**Le prove sono di tre gradi, e non valgono uguale.**

1. **Lettura** — scritto nel codice o nelle istruzioni; nessuno l'ha eseguito.
2. **Prova su stato costruito** — una prova automatica su una situazione fabbricata (pagina in un browser con un database simulato, notaio simulato).
3. **Visto nell'uso vero** — su claude.ai, con il database vero della pagina e il notaio vero. Finora: una persona sola, il founder, su pagine di prova.

In più, in questa bozza, c'è una quarta condizione: **deciso, non ancora costruito**.

---

## 0. Glossario

- **Sito** — la pagina Vestigium pubblicata nell'account della persona (un artifact di claude.ai, con il suo database). Uno per persona; si fissa nella barra laterale.
- **Progetto** — l'unità logica. Ha un nome, un identificativo stabile (lo *slug*), le sue proposte, il suo Giornale e la sua catena presso il notaio.
- **Proposta** — un testo che l'assistente deposita in un progetto perché la persona decida.
- **Mettere agli atti** — il gesto della persona, sulla pagina, che porta la proposta nel Giornale del progetto.
- **Giornale** — le voci messe agli atti di un progetto, numerate da 1 e legate in catena: ogni voce porta l'impronta della precedente.
- **Impronta** — SHA-256 della forma canonica della voce; se cambia una virgola, cambia.
- **Chat** — una conversazione con un assistente (claude.ai, Claude per computer, Claude Code, in futuro ChatGPT). Non si conserva.
- **Timbro della chat** — un codice breve e raro (`VG` + 8 caratteri) che l'assistente scrive nella chat e mette nelle voci che nascono lì. Serve a ritrovare la chat con la ricerca.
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

**Progetto e chat: molti a molti.** Un progetto riceve proposte da molte chat: giorni diversi, chat nuove, assistenti diversi (claude.ai, Claude Code, ChatGPT). Il registro è del progetto, non della chat. E una chat può lavorare su più progetti (decisione del founder, 3 dicembre 2026). Per questo l'assistente **dice sempre in quale progetto deposita** ogni proposta, e la proposta porta il progetto come campo: non si deduce dalla chat.

**Chat e timbro: uno a uno.** Il timbro nasce alla prima proposta della chat e si ripete nelle successive, anche quando vanno in progetti diversi. Dalla voce si risale alla chat (si cerca il timbro); dal timbro si trovano tutte le voci nate in quella chat, in tutti i progetti: la pagina, che li vede tutti, mostra accanto alla voce le altre voci con lo stesso timbro.

## 3. I vincoli

- **L'assistente propone, la persona dispone.** Niente entra nel Giornale senza il clic della persona sulla pagina.
- **La traccia non blocca il lavoro.** Un notaio che non risponde si dichiara; non ferma niente.
- **Niente conversazione.** Si conservano le voci e il timbro per ritrovare la chat, mai il testo della chat.
- **Al notaio solo impronte e numeri**, mai il testo delle voci.

## 4. Com'è fatto, in breve (i meccanismi)

**§1 Il sito e i progetti.** Una pagina sola, pubblicata nell'account della persona, con un database. Solo il proprietario scrive; chi riceve il link e la può usare non vede niente del registro. Dentro, i progetti: ciascuno con proposte, Giornale e ricevute separati. La pagina mostra un progetto alla volta e, per ciascuno, che cosa aspetta una decisione e se ci sono voci non testimoniate. Dopo l'installazione l'assistente propone di fissare la pagina nella barra laterale e lo fa solo se la persona dice sì.

**§2 L'assistente e le istruzioni.** L'assistente riceve le istruzioni dal notaio (`vestigium_istruzioni`) o dal file `claude/ISTRUZIONI-ASSISTENTE.md`. Il link del sito sta nelle istruzioni del Progetto di claude.ai (o si dice all'inizio della chat), così ogni chat sa dove scrivere; il progetto Vestigium di ogni proposta l'assistente lo dice ogni volta, perché una chat può servirne più d'uno. Se la chat normale non riesce a scrivere nel database, la strada di riserva è Claude Code sul web.

**§3 Proposte, messa agli atti, Giornale.** L'assistente deposita una proposta nel progetto. La persona preme «Metti agli atti» e conferma, oppure «Rifiuta», con un motivo facoltativo che resta scritto. La voce porta il numero successivo, l'impronta della precedente, il progetto e il timbro della chat; l'impronta copre tutto questo. Le voci non si modificano: una correzione è una voce nuova.

**§4 Il timbro della chat.** L'assistente scrive nella risposta, su una riga a sé, «Timbro Vestigium: VGxxxxxxxx», e lo mette nella proposta; la pagina lo mostra sulla voce con «Copia per cercare la chat». Lo stesso schema del timbro SB del second brain.

**§5 Il notaio.** La pagina non chiama il notaio: lo fa l'assistente, con il connettore. Ancora l'ultima voce del progetto, perché attraverso la catena copre tutte le precedenti. Due modi: **automatico**, alla risposta successiva dell'assistente, se la persona l'ha accettato per quel progetto; **a richiesta**, con la parola «timbra». La ricevuta entra nel progetto e la pagina la controlla (`chain_head` = SHA-256(`prev_session_hash` + impronta)). «Verifica» confronta l'ultima impronta presso il notaio con il Giornale.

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
| Più progetti in un sito, formato 2, rifiuto con motivo | deciso, non ancora costruito |
| Timbro della chat, ritrovato con la ricerca di claude.ai | deciso, non ancora costruito; la ricerca non è stata provata |
| Ancoraggio automatico e «timbra» | deciso, non ancora costruito |
| Accesso al notaio con il solo link via email | prova su stato costruito; non pubblicato sul server |
| ChatGPT | nessuna prova |

## 6. I limiti noti

- **La pagina non può chiamare il notaio.** L'ancoraggio dipende dall'assistente: se la persona non torna in chat, l'ultima voce resta non testimoniata.
- **L'assistente agisce nell'account della persona.** Tecnicamente potrebbe scrivere una voce del Giornale; il clic è il gesto previsto, e la garanzia è quella dell'account, come in Vestigium per computer.
- **Senza notaio una catena si può riscrivere per intero** in modo coerente; il notaio lo impedisce dalla prima testimonianza in poi.
- **Il nome della catena presso il notaio è in chiaro** (`vestigium-chat:<slug>`). Vestigium per computer cifra il nome del progetto; qui no.
- **Il timbro non prova chi ha scritto nella chat**; serve solo a ritrovarla.

## 7. Domande aperte

- **Nome della catena opaco?** Usare per il notaio un identificativo casuale invece del nome del progetto, perché il gestore del notaio non legga i nomi dei progetti.
- **Ricerca delle chat.** Verificare che la ricerca di claude.ai trovi un codice dentro il testo di una chat, non solo nei titoli.
- **Il progetto «Prova chat»** (formato 1, a livello radice del database) resta leggibile nel sito multi-progetto come primo progetto, senza spostare voci.

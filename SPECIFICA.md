# Specifica di Vestigium in chat (formato `vestigium-chat/2`)

Questa specifica non dipende da una piattaforma. Chi la rispetta, su Claude, su ChatGPT o altrove, produce un Giornale che si verifica con lo stesso strumento (`strumenti/verifica.mjs`). Il formato 1 (una pagina per progetto) è descritto in fondo, solo per leggere gli archivi.

## 1. I ruoli

- **L'assistente propone.** Crea i progetti e deposita proposte. Non mette agli atti e non rifiuta.
- **La persona mette agli atti** con un clic sulla pagina, oppure rifiuta, con un motivo facoltativo.
- **Il notaio** (facoltativo) riceve l'impronta dell'ultima voce di un progetto e ne testimonia la data. È il notaio a dare la garanzia, non il luogo in cui il Giornale è conservato.

La conversazione con l'assistente **non** si conserva: Vestigium tiene solo la traccia, più un timbro per ritrovare la chat.

## 2. Il sito e i progetti

Uno spazio dedicato per persona (su Claude: il database di **una** pagina pubblicata, il *sito*), separato da tutto il resto. Dentro, i progetti:

```
progetti/<id>                          il progetto
progetti/<id>/proposte/<pid>           le proposte
progetti/<id>/giornale/voce-NNNNNN     le voci messe agli atti
progetti/<id>/ancore/voce-NNNNNN       le ricevute del notaio
progetti/<id>/sistema/blocco           il blocco breve della messa agli atti
```

L'`id` del progetto è il nome in minuscolo, senza accenti, con trattini al posto di spazi e simboli (`Tesi di dottorato` → `tesi-di-dottorato`). Non cambia mai, anche se il nome cambia.

| Campo di `progetti/<id>` | Tipo | Note |
|---|---|---|
| `nome` | testo | come lo dice la persona |
| `notaio` | testo | la catena presso il notaio: `vestigium-chat:<id>` salvo scelta diversa prima del primo ancoraggio |
| `creato` | data ISO 8601 | |
| `ancoraggio` | `automatico` · `a-richiesta` | lo sceglie la persona sulla pagina; all'inizio `a-richiesta` |

Un progetto, una catena presso il notaio: due progetti non condividono mai una catena. Una catena già usata da un altro Giornale (per esempio `vestigium-chat:prova-chat`, del formato 1) non si riusa.

## 3. Le proposte

| Campo | Tipo | Note |
|---|---|---|
| `titolo` | testo | breve, al presente |
| `testo` | testo | il contenuto che entrerà nel Giornale, così com'è |
| `proponente` | testo | per esempio `assistente-claude`, `assistente-chatgpt` |
| `timbro` | testo | il timbro della chat (§5); vuoto se non c'è |
| `creata` | data ISO 8601 | ora del deposito, in UTC |
| `stato` | `aperta` · `agli-atti` · `rifiutata` | l'assistente scrive sempre `aperta` |
| `motivo` | testo | scritto dalla pagina, se la persona rifiuta con un motivo |
| `voce` | numero | scritto dalla pagina dopo la messa agli atti |
| `chiusa` | data ISO 8601 | scritta dalla pagina |

Identificativo consigliato: `p-AAAAMMGG-breve-descrizione`. Una proposta è «da decidere» se non è rifiutata e nessuna voce del Giornale la cita. Lo stato del Giornale prevale su `stato`. Le proposte rifiutate restano, con il motivo.

## 4. Il Giornale

Un documento per voce, `voce-` seguito da sei cifre. Le voci non si modificano e non si cancellano: una correzione è una voce nuova che cita la vecchia per numero.

| Campo | Tipo | Note |
|---|---|---|
| `progetto` | testo | l'`id` del progetto |
| `n` | intero | 1, 2, 3… senza buchi, per progetto |
| `quando` | data ISO 8601 | momento del clic, in UTC |
| `titolo`, `testo`, `proponente`, `timbro` | testo | copiati dalla proposta, senza modifiche |
| `proposta` | testo | identificativo della proposta |
| `prec` | 64 cifre esadecimali | impronta della voce precedente; per la voce 1, 64 zeri |
| `impronta` | 64 cifre esadecimali | vedi §6 |
| `formato` | `vestigium-chat/2` | |
| `confermata_da` | testo o nullo | identificativo della persona sulla piattaforma; non entra nell'impronta né nell'esportazione |

## 5. Il timbro della chat

Un codice breve e raro che l'assistente sceglie alla prima proposta di una chat, scrive nella risposta su una riga a sé (`Timbro Vestigium: …`) e ripete in tutte le proposte di quella chat, in qualunque progetto. Serve a ritrovare la chat con la ricerca della piattaforma; non prova chi ha scritto.

**Forma:** `vg` seguito da 8 consonanti minuscole a caso, una parola sola, senza cifre né trattini (per esempio `vgtsbgxqhm`). La ricerca di claude.ai spezza le parole ai trattini e cerca per inizio di parola: un codice con trattini o con pezzi corti non si ritrova, mentre un timbro di sole lettere scritto da Claude nella risposta sì (provato il 3 dicembre 2026 con `vggkwglcrl`). Nella stessa prova la ricerca ha ritrovato i codici sia nei messaggi della persona sia nelle risposte di Claude, e anche quelli in maiuscolo con lettere e cifre (`VGSRMT45DP`, `VGD7MJFGZH`); quelli con il trattino (`VG-CRHH3RHY`, `VG-EPR6F2PM`) a fatica. La forma di sole lettere minuscole resta la più sicura. La pagina e il verificatore accettano qualunque testo.

## 6. L'impronta

```
impronta = SHA-256( UTF-8( JSON.stringify([
  "vestigium-chat/2", progetto, n, quando, titolo, testo, proponente, proposta, timbro, prec
]) ) )
```

in esadecimale minuscolo. È un **array**, così l'ordine dei campi è fissato senza ambiguità. In Python equivale a `json.dumps(lista, ensure_ascii=False, separators=(",", ":"))`. Il progetto e il timbro sono dentro l'impronta: una voce non si sposta di progetto e il suo timbro non si cambia senza rompere la catena.

La catena di un progetto è integra se, per ogni voce, `n` è il successivo della precedente, `prec` è l'impronta della precedente, `progetto` è quello giusto e l'impronta ricalcolata coincide.

## 7. Mettere agli atti

1. Si prende il blocco breve del progetto, così due clic contemporanei non producono due voci con lo stesso numero.
2. Si rilegge la proposta: deve esistere e non essere rifiutata né già nel Giornale.
3. Si legge l'ultima voce del progetto: `n` e `prec` derivano da lì.
4. Si calcola l'impronta e si scrive la voce, se il suo numero è libero.
5. Si aggiorna la proposta (`agli-atti`, `voce`, `chiusa`). Se questo passo fallisce non importa: lo stato si ricava dal Giornale.

Il clic chiede una seconda conferma («Conferma: metti agli atti»). Il rifiuto chiede un motivo facoltativo e una conferma («Rifiuta la proposta»).

## 8. Esportazione

Un file JSON per progetto, e un Markdown con le stesse voci:

```json
{ "formato": "vestigium-chat/2",
  "progetto": { "id": "…", "nome": "…", "notaio": "vestigium-chat:…" },
  "esportato": "…",
  "voci": [ { "progetto": "…", "n": 1, "quando": "…", "titolo": "…", "testo": "…", "proponente": "…",
              "proposta": "…", "timbro": "…", "prec": "000…", "impronta": "…" } ],
  "ricevute": [ { "n": 1, "impronta": "…", "sid": "…", "prev_session_hash": "…", "chain_head": "…", "ended_ts": "…" } ] }
```

`node strumenti/verifica.mjs file.json` ricontrolla la catena e la coerenza delle ricevute.

## 9. Il notaio

L'impronta dell'ultima voce copre, attraverso la catena, tutte le precedenti del progetto.

Il notaio di riferimento è MHC-H, raggiunto come connettore MCP (`https://mhc.micheleloi.pro/notaio-mcp/mcp`, accesso OAuth). Ognuno lo usa con il proprio account: il titolare della catena è derivato dall'accesso, mai passato come parametro.

**Chi lo chiama: l'assistente in chat, non la pagina.** Il 2 dicembre 2026, sulla pagina vera, la chiamata diretta dalla pagina al connettore è stata rifiutata (`blocked_by_policy`). La pagina quindi non dichiara connettori: mostra le ricevute e ne controlla la coerenza.

- **Quando:** con `ancoraggio: "automatico"`, alla risposta successiva dell'assistente in una chat che lavora su quel progetto; sempre, quando la persona scrive «timbra».
- **Ancorare:** `notaio_timbra_impronta({project: notaio, impronta, n_voci: n})`, una sola chiamata, nessuna seduta aperta. Ripiego: `notaio_timbra_end` con `sid` = `VC-` seguito dai primi 24 caratteri dell'impronta, `export_sha256` = `head_commit` = `impronta`, `n_new_decisions` = `n`. Ripetere è un replay che restituisce la data della prima testimonianza (`already_stamped`).
- **Ricevuta:** in `progetti/<id>/ancore/voce-NNNNNN`, con `n`, `impronta`, `progetto_notaio`, `sid`, `chain_head`, `prev_session_hash`, `ended_ts`, `esito`, `via`, `chiesta`, `chiesta_da`. La pagina controlla che `chain_head` = SHA-256(`prev_session_hash` + `impronta`).
- **Verificare:** `notaio_ultima_impronta({project})` dà l'ultima impronta testimoniata; si confronta con il Giornale del progetto.

Il notaio riceve solo impronte e numeri, mai il testo delle voci.

## 10. Limiti dichiarati

- L'assistente agisce nell'account della persona: tecnicamente potrebbe scrivere una voce del Giornale. Il clic resta il gesto previsto; la garanzia è quella dell'account personale.
- Senza notaio, chi controlla l'archivio può riscrivere l'intera catena di un progetto in modo coerente. È il notaio a impedirlo.
- Il nome della catena presso il notaio è in chiaro.

## Appendice: il formato 1

La prima versione (2–3 dicembre 2026) aveva una pagina per progetto, con le raccolte `proposte`, `giornale`, `ancore` e il documento `impostazioni/progetto` alla radice del database. L'impronta era:

```
SHA-256(JSON.stringify(["vestigium-chat/1", n, quando, progetto, titolo, testo, proponente, proposta, prec]))
```

con `progetto` uguale al nome del progetto. La pagina nuova non lo legge; il verificatore sì. L'unico Giornale vero in formato 1, «Prova chat», è archiviato in `archivio/prova-chat-formato-1.json`.

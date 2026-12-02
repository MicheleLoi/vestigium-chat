# Specifica di Vestigium in chat (formato `vestigium-chat/1`)

Questa specifica non dipende da una piattaforma. Chi la rispetta, su Claude, su ChatGPT o altrove, produce un Giornale che si verifica con lo stesso strumento (`strumenti/verifica.mjs`).

## 1. I ruoli

- **L'assistente propone.** Deposita proposte: titolo, testo, chi propone. Non mette agli atti.
- **La persona mette agli atti** con un clic sulla pagina, oppure rifiuta.
- **Il notaio** (facoltativo) riceve l'impronta dell'ultima voce e ne testimonia la data. È il notaio a dare la garanzia, non il luogo in cui il Giornale è conservato.

La conversazione con l'assistente **non** si conserva: Vestigium tiene solo la traccia.

## 2. Dove sta il testo

In uno spazio dedicato, separato da tutto il resto: un registro per progetto, con dentro solo proposte e Giornale. Su Claude è il database di una pagina pubblicata (una pagina per progetto). Altrove può essere qualunque archivio che la persona controlla.

## 3. Le proposte

Raccolta `proposte`, un documento per proposta, con un identificativo scelto da chi deposita (consigliato: `p-AAAAMMGG-breve-descrizione`).

| Campo | Tipo | Note |
|---|---|---|
| `titolo` | testo | breve, al presente |
| `testo` | testo | il contenuto che entrerà nel Giornale, così com'è |
| `proponente` | testo | per esempio `assistente-claude`, `assistente-chatgpt` |
| `progetto` | testo | il nome del progetto |
| `creata` | data ISO 8601 | ora del deposito, in UTC |
| `stato` | `aperta` · `agli-atti` · `rifiutata` | l'assistente scrive sempre `aperta` |
| `voce` | numero | scritto dalla pagina dopo la messa agli atti |
| `chiusa` | data ISO 8601 | scritta dalla pagina |

Una proposta è «da decidere» se non è rifiutata e nessuna voce del Giornale la cita. Lo stato del Giornale prevale su `stato`.

## 4. Il Giornale

Raccolta `giornale`, un documento per voce, con identificativo `voce-` seguito da sei cifre (`voce-000001`). Le voci non si modificano e non si cancellano. Una correzione è una voce nuova che cita la vecchia per numero.

| Campo | Tipo | Note |
|---|---|---|
| `n` | intero | 1, 2, 3… senza buchi |
| `quando` | data ISO 8601 | momento del clic, in UTC |
| `progetto` | testo | |
| `titolo` | testo | copiato dalla proposta |
| `testo` | testo | copiato dalla proposta, senza modifiche |
| `proponente` | testo | copiato dalla proposta |
| `proposta` | testo | identificativo della proposta |
| `prec` | 64 cifre esadecimali | impronta della voce precedente; per la voce 1, 64 zeri |
| `impronta` | 64 cifre esadecimali | vedi §5 |
| `formato` | `vestigium-chat/1` | |
| `confermata_da` | testo o nullo | identificativo della persona sulla piattaforma; non entra nell'impronta |

## 5. L'impronta

```
impronta = SHA-256( UTF-8( JSON.stringify([
  "vestigium-chat/1", n, quando, progetto, titolo, testo, proponente, proposta, prec
]) ) )
```

scritta in esadecimale minuscolo. È un **array**, così l'ordine dei campi è fissato senza ambiguità. `JSON.stringify` di JavaScript; in Python equivale a `json.dumps(lista, ensure_ascii=False, separators=(",", ":"))`.

La catena è integra se, per ogni voce, `n` è il successivo della precedente, `prec` è uguale all'impronta della precedente e l'impronta ricalcolata coincide con quella scritta.

## 6. Mettere agli atti

1. Si prende un blocco breve, così due clic contemporanei non producono due voci con lo stesso numero.
2. Si rilegge la proposta: deve esistere e non essere rifiutata né già nel Giornale.
3. Si legge l'ultima voce: `n` e `prec` derivano da lì.
4. Si calcola l'impronta e si scrive la voce, se il suo numero è libero.
5. Si aggiorna la proposta (`agli-atti`, `voce`, `chiusa`). Se questo passo fallisce non importa: lo stato si ricava dal Giornale.

Il clic chiede una seconda conferma sulla pagina («Conferma: metti agli atti»).

## 7. Esportazione

Un file JSON:

```json
{ "formato": "vestigium-chat/1", "progetto": "…", "esportato": "…",
  "voci": [ { "n": 1, "quando": "…", "progetto": "…", "titolo": "…", "testo": "…",
              "proponente": "…", "proposta": "…", "prec": "000…", "impronta": "…" } ] }
```

e, per leggerlo, un Markdown con le stesse voci. Il JSON si verifica con `node strumenti/verifica.mjs file.json`.

## 8. Il notaio

L'impronta dell'ultima voce copre, attraverso la catena, tutte le precedenti. Basta mandare al notaio quella, quando si vuole fissare la data: a fine giornata, a fine seduta o dopo una voce importante. Il prototipo mostra l'impronta e la lascia copiare; il collegamento diretto al notaio è il passo successivo.

## 9. Limiti dichiarati

- L'assistente agisce nell'account della persona. Su Claude, scrivendo nel database della pagina, potrebbe anche scrivere una voce del Giornale. Il clic resta il gesto previsto; la garanzia è quella dell'account personale, come in Vestigium per computer.
- Senza notaio, chi controlla l'archivio può riscrivere l'intera catena in modo coerente. È il notaio a impedirlo.
- Prototipo: provato su una situazione di prova, non ancora nell'uso vero.

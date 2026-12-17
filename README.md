# Totem Flamingo

Touchscreen totem for the bookshop: it suggests books from the shop's Calibre library.
Live site: https://britesma.github.io/totem-flamingo/

## Update the catalog

Do the [first-time setup](#first-time-setup) once on each computer. Then, for every update:

1. In Calibre, add or edit your books and tags. Wait a few minutes before closing Calibre, because it saves the `metadata.opf` files in the background and the import reads those files.
2. Open Terminal (Mac) or PowerShell (Windows) and go to the project folder:

   ```
   cd ~/Desktop/totem-flamingo
   ```

3. Run these commands one at a time. Continue only if the previous one finished without an error.

   ```
   git pull
   node importa-opf.mjs
   node arricchisci-catalogo.mjs --senza-rete --resoconto
   git add catalogo.json copertine profili_libri.json
   git commit -m "Aggiorna catalogo"
   git push
   ```

4. Wait a minute or two, then reload the page on the totem.

| Command | What it does |
|---|---|
| `git pull` | Downloads the latest version of the project |
| `node importa-opf.mjs` | Reads Calibre and creates `catalogo.json` and the covers in `copertine/` |
| `node arricchisci-catalogo.mjs --senza-rete --resoconto` | Builds the book profiles used for suggestions, and the list of books that need more tags |
| `git add`, `git commit`, `git push` | Publish the new files on the site |

The scripts only read Calibre. They never change your library.

**Always update from the same computer.** If two computers have different Calibre libraries, the last one to publish replaces the whole catalog.

**Everything you publish is public**, including all book details in `catalogo.json` and any custom Calibre columns. Don't keep prices paid or private notes in custom columns.

## First-time setup

### Mac

1. Install the LTS version of Node.js from https://nodejs.org.
2. In Terminal, download the project. If macOS offers to install the developer tools, accept, then run the commands again.

   ```
   cd ~/Desktop
   git clone https://github.com/britesma/totem-flamingo.git
   cd totem-flamingo
   ```

3. Create `config.js` with the path to your Calibre library:

   ```
   echo 'window.FLAMINGO_CONFIG = { CARTELLA_CALIBRE: "/Users/NAME/Calibre Library" };' > config.js
   ```

### Windows

1. Install the LTS version of Node.js from https://nodejs.org and Git from https://git-scm.com.
2. In PowerShell, download the project:

   ```
   cd ~/Desktop
   git clone https://github.com/britesma/totem-flamingo.git
   cd totem-flamingo
   ```

3. Create `config.js` with the path to your Calibre library. Write every `\` twice:

   ```
   'window.FLAMINGO_CONFIG = { CARTELLA_CALIBRE: "C:\\Users\\NAME\\Calibre Library" };' | Set-Content -Encoding UTF8 config.js
   ```

### Both

- **Finding the library path:** in Calibre, select any book and press **O** to open its folder. Go up two folders, to the one that contains `metadata.db`. That is the path to use.
- **Publishing:** `git push` needs a GitHub account that can write to this repository. If the first `git commit` asks who you are, run these two commands and commit again:

  ```
  git config --global user.name "Your name"
  git config --global user.email "your GitHub email"
  ```

- `config.js` stays on your computer. Git ignores it, so it is never published.

## Tagging books in Calibre

Capital letters and accents don't matter.

### Genre (required)

A book appears on the totem only if it has at least one of these tags:

| Genre | Also accepted |
|---|---|
| Romanzi Rosa | Romanzo Rosa, Rosa |
| Narrativa Generale | Narrativa |
| Thriller | |
| Psicologia/Medicina | Psicologia e Medicina, Psicologia, Medicina |
| Saggistica | Saggi |
| Biografia | Biografie, Autobiografia |
| Classici | Classico |
| Storia | |
| Romanzi Storici | Romanzo Storico, Storici, Narrativa Storica |
| Ragazzi | Libri per ragazzi |
| Fantasy/Fantascienza | Fantasy e Fantascienza, Fantasy, Fantascienza |

Any tag containing **Magazzino** hides the book, even if it also has a genre.

### Tags that improve suggestions (recommended)

Three or more of these make a book's profile highly reliable, so it is suggested more accurately:

- **Mood:** Suspense, Mistero, Meraviglia, Avventura, Romantica, Leggera, Ironica, Riflessiva, Malinconica, Inquietante, Epica
- **Themes:** Amore, Amicizia, Famiglia, Crescita, Potere, Guerra, Giustizia, Crimine, Viaggio, Natura, Memoria, Identità, Società, Politica, Religione, Scienza, Tecnologia, Arte, Filosofia, Economia, Magia, Morte, Libertà
- **Content:** Violenza, Horror, Finale triste, Sesso esplicito
- **Features:** Ambientato in Italia, Ambientato nel passato, Ambientato nel futuro, Mondo immaginario, Protagonista donna, Protagonista giovane, Protagonista animale, Storia vera, Indagine, Storia d'amore, Saga familiare, Prima persona, Lieto fine, Umorismo, Saga, Film, Premiato, Autore italiano, Racconti
- **Pace and difficulty:** Ritmo lento, Ritmo medio, Ritmo veloce, Lettura leggera, Lettura impegnativa
- **Other:** Per tutti, `Simile a: Il nome della rosa`

To see which books to tag first, open `libri_da_etichettare.csv` in Excel. The update commands create it.

## Adding page counts and original years (optional)

This searches Google Books and Open Library for each book. It improves suggestions by length and by period. Run it after `node importa-opf.mjs`, in small groups:

```
node arricchisci-catalogo.mjs --limite 200
```

Run it again to continue with the next 200 books. Books already found are not searched again. Then publish with the `git add`, `git commit` and `git push` commands above.

If you see many "troppe richieste" messages, press **Ctrl+C** and try again the next day. The results are kept in `cache_arricchimento.json` on that computer, and the normal update commands use them too.

## All options

### `node importa-opf.mjs`

| Option | What it does |
|---|---|
| `--cartella "/path/to/library"` | Uses this library instead of the one in `config.js` |
| `--senza-copertine` | Skips the covers. For tests only: the catalog it creates has no links to the Calibre covers |
| `--lato 800` | Longest side of new covers, in pixels (normally 600) |

### `node arricchisci-catalogo.mjs`

| Option | What it does |
|---|---|
| `--senza-rete` | No online searches; takes seconds |
| `--resoconto` | Creates `libri_da_etichettare.csv` |
| `--limite 200` | Searches at most 200 books online |
| `--aggiorna-rete` | Searches again for books already found |
| `--forza` | Also rebuilds the sample profiles and any written by hand |
| `--catalogo file.json` | Reads a different catalog file |

## Problems

| What you see | What to do |
|---|---|
| `Cartella non trovata` | The path in `config.js` is wrong, or Google Drive isn't running |
| `non c'è il file metadata.db` | The path isn't the main library folder. See "Finding the library path" |
| The import stays on the same book | The file is probably still downloading from Google Drive or iCloud. Make the library available offline and run the command again |
| `PowerShell non riesce a rimpicciolire le copertine` | The import still works, but covers are copied at full size. Check the size of `copertine/` before publishing |
| A book is missing from the totem | Check that it has a genre tag and no Magazzino tag. `arricchisci-catalogo.mjs` prints the tags it doesn't recognize |
| `nothing to commit` | Nothing has changed since the last update |
| `git push` is rejected | Run `git pull`, then `git push` again |
| The site still shows the old catalog | Wait a few minutes and reload. On a computer, press F12 and type `flamingoResocontoCatalogo()` in the console to see how many books were loaded |

## Files

| File | Contents | Published |
|---|---|---|
| `index.html` | The totem | Yes |
| `catalogo.json` | Book list from Calibre | Yes |
| `copertine/` | Covers | Yes |
| `profili_libri.json` | Book profiles for suggestions | Yes |
| `importa-opf.mjs`, `arricchisci-catalogo.mjs` | The two update scripts | Yes |
| `config.js` | Settings for this computer | No |
| `cache_arricchimento.json` | Saved online search results | No |
| `libri_da_etichettare.csv` | Books that need more tags | No |

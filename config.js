// =====================================================================
// FLAMINGO - CONFIGURAZIONE LOCALE
// Questo file NON va pubblicato né condiviso (è nel .gitignore): il percorso di Google Drive
// contiene il tuo indirizzo email e l'eventuale chiave Google Books è personale.
// Se manca, l'app funziona lo stesso con le impostazioni predefinite.
// Nessuna intelligenza artificiale: consigli, trame e profili dei libri non usano l'IA.
// =====================================================================
window.FLAMINGO_CONFIG = {
    // --- CATALOGO (usato da importa-opf.mjs e arricchisci-catalogo.mjs, sul computer) ---
    // Cartella della libreria Calibre su Google Drive (quella con le cartelle Autore/Titolo/metadata.opf).
    // Mac:     "/Users/nome/Library/CloudStorage/GoogleDrive-indirizzo@gmail.com/Il mio Drive/Libreria Calibre"
    // Windows: "G:\\Il mio Drive\\Libreria Calibre"   (le barre \ vanno scritte doppie)
    CARTELLA_CALIBRE: "",

    // Facoltativa. Senza chiave Google Books funziona lo stesso, ma con un limite di richieste al giorno.
    // Google Cloud Console > API e servizi > Credenziali > Crea chiave API (abilita "Books API" nel progetto)
    GOOGLE_BOOKS_API_KEY: "",

    // Per quanti giorni il totem ricorda copertine e trame già trovate
    CACHE_GIORNI: 60,

    // true durante le prove: se una scheda manca, nella box compare il motivo tecnico.
    // Rimettere false prima di installare il totem in negozio.
    MOSTRA_ERRORI: false,

    // --- CERCAMI ---
    // Piccolo vantaggio, a parità di pertinenza, ai libri in negozio da più tempo
    CERCAMI_SPINTA_GIACENZA: true,

    // Quanto conta l'affinità d'insieme (similarità del coseno) rispetto ai punti delle singole risposte.
    // 0 = solo punti · 25 = equilibrio consigliato · 40 = l'affinità pesa molto
    CERCAMI_PESO_AFFINITA: 25,

    // --- TOTEM ---
    // Dopo quanti secondi senza tocchi compare l'avviso "Sei ancora qui, continua se non vuoi perdere
    // le tue ricerche?". Se nessuno tocca "Certamente!" entro il conto alla rovescia, la sessione si
    // cancella (anche I MIEI LIBRI) e il totem torna alla home, pronto per il cliente successivo.
    INATTIVITA_SECONDI: 60,
    INATTIVITA_CONTO_ALLA_ROVESCIA: 10,

    // --- ORDINE AL BANCO ---
    // Quando il cliente conferma "Prendiamo il volo", l'ordine (libri + sconti) parte per email.
    // Incolla qui l'URL dell'app web di Google Apps Script (finisce con /exec): vedi apps-script/ordine-email.gs
    // Se resta vuoto, il totem dice al cliente di rivolgersi alla cassa.
    ORDINE_URL: "https://script.google.com/macros/s/AKfycbyHu8FyaVzWlbCL63L9WqyGZKTdloHAgQHu1KLHHv9QR4zq-MboK21JrIc4yU59kuJ-/exec"
};

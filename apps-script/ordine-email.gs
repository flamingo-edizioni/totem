// =====================================================================
// FLAMINGO - INVIO DEGLI ORDINI DEL TOTEM PER EMAIL (Google Apps Script)
//
// Il totem, quando il cliente conferma "Prendiamo il volo", manda qui l'elenco dei libri
// riservati con i rispettivi sconti; questo script lo trasforma in un'email per il banco.
//
// INSTALLAZIONE (una volta sola, dall'account Google che deve inviare le email):
//  1. Vai su https://script.google.com > "Nuovo progetto", cancella il contenuto e incolla questo file,
//     poi sostituisci il segnaposto di DESTINATARIO (più sotto) con l'indirizzo email del banco.
//  2. Salva (icona del dischetto) e dai un nome al progetto, es. "Totem ordini".
//  3. Seleziona la funzione "provaInvio" in alto e premi "Esegui": Google chiede le autorizzazioni
//     (Gmail). Concedile e controlla che l'email di prova arrivi.
//  4. "Esegui il deployment" > "Nuovo deployment" > tipo "App web":
//       - Esegui come:       Me
//       - Chi ha accesso:    Chiunque
//     Premi "Esegui il deployment" e copia l'URL dell'app web (finisce con /exec).
//  5. Incolla l'URL in config.js alla voce ORDINE_URL.
//
// Se modifichi lo script: "Esegui il deployment" > "Gestisci deployment" > matita > Versione "Nuova versione".
// Così l'URL resta lo stesso. Un "Nuovo deployment" crea invece un URL diverso.
// =====================================================================

// Indirizzo che riceve gli ordini. Nel repository resta un segnaposto: scrivi quello vero
// SOLO nella copia dello script su script.google.com (così l'indirizzo non finisce su GitHub).
const DESTINATARIO = 'INSERISCI-QUI-EMAIL-DEL-BANCO@esempio.com';
const FUSO_ORARIO = 'Europe/Zurich';
const MAX_LIBRI = 15;          // come MAX_LIBRI_TOTALI nel totem
const MAX_LUNGHEZZA = 300;     // taglia i testi troppo lunghi (protezione da invii anomali)

function doPost(e) {
  try {
    const ordine = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const libri = Array.isArray(ordine.libri) ? ordine.libri.slice(0, MAX_LIBRI).map(pulisciLibro) : [];
    if (!libri.length) return risposta({ ok: false, errore: 'ordine vuoto' });
    const codice = testo(ordine.codice).slice(0, 20) || 'senza codice';
    inviaEmailOrdine(codice, libri);
    return risposta({ ok: true });
  } catch (errore) {
    return risposta({ ok: false, errore: String(errore && errore.message || errore) });
  }
}

function inviaEmailOrdine(codice, libri) {
  const quando = Utilities.formatDate(new Date(), FUSO_ORARIO, "dd/MM/yyyy 'alle' HH:mm");
  const scontati = libri.filter((l) => l.sconto > 0).length;
  const oggetto = `Ordine totem ${codice} · ${libri.length} ${libri.length === 1 ? 'libro' : 'libri'}`
    + (scontati ? ` (${scontati} in sconto)` : '');

  const righeTesto = libri.map((l, i) =>
    `${i + 1}. ${l.titolo} - ${l.autore}`
    + (l.editore ? ` (${l.editore})` : '')
    + (l.isbn ? ` · ISBN ${l.isbn}` : '')
    + (l.scaffale ? ` · scaffale ${l.scaffale}` : '')
    + ` · ${l.sconto > 0 ? `SCONTO ${l.sconto}%` : 'prezzo pieno'}`
  );
  const corpo = `Nuovo ordine dal totem, ${quando}\nCodice ordine: ${codice}\n\n${righeTesto.join('\n')}\n\n`
    + `Totale: ${libri.length} ${libri.length === 1 ? 'libro' : 'libri'}, di cui ${scontati} con sconto.`;

  const righeHtml = libri.map((l, i) => `
    <tr style="border-bottom:1px solid #eee">
      <td style="padding:8px">${i + 1}</td>
      <td style="padding:8px"><b>${html(l.titolo)}</b><br><span style="color:#666">${html(l.autore)}</span></td>
      <td style="padding:8px">${html(l.editore)}</td>
      <td style="padding:8px">${html(l.isbn)}</td>
      <td style="padding:8px">${html(l.scaffale)}</td>
      <td style="padding:8px;font-weight:bold;color:${l.sconto > 0 ? '#d6336c' : '#333'}">${l.sconto > 0 ? `-${l.sconto}%` : 'Prezzo pieno'}</td>
    </tr>`).join('');
  const corpoHtml = `
    <div style="font-family:Arial,sans-serif;color:#333">
      <h2 style="color:#d6336c;margin-bottom:4px">Nuovo ordine dal totem</h2>
      <p style="margin-top:0">${html(quando)} · Codice ordine <b>${html(codice)}</b></p>
      <table style="border-collapse:collapse;width:100%;font-size:14px">
        <tr style="background:#f6e8f0;text-align:left">
          <th style="padding:8px">#</th><th style="padding:8px">Libro</th><th style="padding:8px">Editore</th>
          <th style="padding:8px">ISBN</th><th style="padding:8px">Scaffale</th><th style="padding:8px">Sconto</th>
        </tr>${righeHtml}
      </table>
      <p>Totale: <b>${libri.length}</b> ${libri.length === 1 ? 'libro' : 'libri'}, di cui <b>${scontati}</b> con sconto.</p>
    </div>`;

  MailApp.sendEmail({ to: DESTINATARIO, subject: oggetto, body: corpo, htmlBody: corpoHtml, name: 'Totem Flamingo' });
}

// Prova manuale dall'editor di Apps Script (punto 3 dell'installazione)
function provaInvio() {
  inviaEmailOrdine('PROVA', [
    { titolo: 'Il nome della rosa', autore: 'Umberto Eco', editore: 'Bompiani', isbn: '9788845278655', scaffale: '', sconto: 50 },
    { titolo: 'Sostiene Pereira', autore: 'Antonio Tabucchi', editore: 'Feltrinelli', isbn: '', scaffale: '', sconto: 0 }
  ]);
}

function pulisciLibro(libro) {
  const sconto = Number(libro && libro.sconto) || 0;
  return {
    titolo: testo(libro && libro.titolo) || '(senza titolo)',
    autore: testo(libro && libro.autore),
    editore: testo(libro && libro.editore),
    isbn: testo(libro && libro.isbn),
    scaffale: testo(libro && libro.scaffale),
    sconto: sconto > 0 && sconto <= 100 ? Math.round(sconto) : 0
  };
}

function testo(valore) {
  return String(valore == null ? '' : valore).replace(/[\r\n\t]+/g, ' ').trim().slice(0, MAX_LUNGHEZZA);
}

function html(valore) {
  return String(valore == null ? '' : valore)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function risposta(dati) {
  return ContentService.createTextOutput(JSON.stringify(dati)).setMimeType(ContentService.MimeType.JSON);
}

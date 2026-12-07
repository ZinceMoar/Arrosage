// Crée un fichier d'agenda (.ics) lisible par Google Agenda, Calendrier d'Apple, Outlook…
// Un événement par jour d'arrosage, avec une alarme à 9 h.

const nettoyer = (t) => t.replace(/[\;,]/g, (c) => "\\" + c).replace(/\n/g, " ");
const compact = (texte) => texte.replaceAll("-", "");

export function creerFichierAgenda(jours) {
  const maintenant = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  const lignes = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Arrosage//FR",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
  ];
  for (const [date, noms] of jours) {
    const lendemain = new Date(date + "T12:00:00");
    lendemain.setDate(lendemain.getDate() + 1);
    const fin = lendemain.toISOString().slice(0, 10);
    lignes.push(
      "BEGIN:VEVENT",
      `UID:arrosage-${compact(date)}@arrosage`,
      `DTSTAMP:${maintenant}`,
      `DTSTART;VALUE=DATE:${compact(date)}`,
      `DTEND;VALUE=DATE:${compact(fin)}`,
      `SUMMARY:${nettoyer("💧 Arroser : " + noms.join(", "))}`,
      "TRANSP:TRANSPARENT",
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      `DESCRIPTION:${nettoyer("Arroser : " + noms.join(", "))}`,
      "TRIGGER:PT9H",
      "END:VALARM",
      "END:VEVENT",
    );
  }
  lignes.push("END:VCALENDAR");
  return lignes.join("\r\n") + "\r\n";
}

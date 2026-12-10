// Crée un fichier d'agenda (.ics) lisible par Google Agenda, Calendrier d'Apple, Outlook…
// Un événement par jour d'arrosage, avec une alarme à 9 h.

// Protège les caractères spéciaux du format agenda, et met tout sur une ligne
// (un nom ne doit jamais pouvoir ajouter des lignes au fichier).
const nettoyer = (t) => t.replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g, " ").replace(/[\\;,]/g, (c) => "\\" + c);
const compact = (texte) => texte.replaceAll("-", "");

// « soins » : engrais et rempotage, [[date, ["Monstera : engrais", …]], …] (un événement à part).
export function creerFichierAgenda(jours, soins = []) {
  const maintenant = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  const lignes = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Arrosage//FR",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
  ];
  const evenements = [
    ...jours.map(([date, noms]) => ({ date, uid: "arrosage", titre: "💧 Arroser : " + noms.join(", "), texte: "Arroser : " + noms.join(", ") })),
    ...soins.map(([date, textes]) => ({ date, uid: "soins", titre: "🌱 " + textes.join(", "), texte: textes.join(", ") })),
  ];
  for (const { date, uid, titre, texte } of evenements) {
    const lendemain = new Date(date + "T12:00:00");
    lendemain.setDate(lendemain.getDate() + 1);
    const fin = lendemain.toISOString().slice(0, 10);
    lignes.push(
      "BEGIN:VEVENT",
      `UID:${uid}-${compact(date)}@arrosage`,
      `DTSTAMP:${maintenant}`,
      `DTSTART;VALUE=DATE:${compact(date)}`,
      `DTEND;VALUE=DATE:${compact(fin)}`,
      `SUMMARY:${nettoyer(titre)}`,
      "TRANSP:TRANSPARENT",
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      `DESCRIPTION:${nettoyer(texte)}`,
      "TRIGGER:PT9H",
      "END:VALARM",
      "END:VEVENT",
    );
  }
  lignes.push("END:VCALENDAR");
  return lignes.join("\r\n") + "\r\n";
}

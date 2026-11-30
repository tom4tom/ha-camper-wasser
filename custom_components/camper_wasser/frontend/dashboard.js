// Mitgeliefertes Dashboard (Dashboard-Strategie). Baut je Messgerät einen Abschnitt aus den vorhandenen
// Entitäten der Integration, unabhängig davon, wie sie beim Nutzer heißen.
const TEXTE = {
  de: { leer: "Keine Entitäten von Camper Wasser gefunden. Ist die Integration eingerichtet?" },
  en: { leer: "No Camper Wasser entities found. Is the integration set up?" },
};

export function baueDashboard(hass) {
  const t = TEXTE[(hass.language || "en").startsWith("de") ? "de" : "en"];
  // Je Gerät eine Zuordnung translation_key -> entity_id
  const geraete = new Map();
  for (const e of Object.values(hass.entities || {})) {
    if (e.platform !== "camper_wasser" || !e.translation_key || e.hidden) continue;
    if (!geraete.has(e.device_id)) geraete.set(e.device_id, {});
    geraete.get(e.device_id)[e.translation_key] = e.entity_id;
  }

  const abschnitte = [];
  for (const [geraetId, ids] of geraete) {
    const geraet = hass.devices?.[geraetId];
    const titel = geraet?.name_by_user || geraet?.name || "Wasser";
    // Anzeigename ohne den vorangestellten Gerätenamen. Selbst vergebene Namen bleiben.
    const benannt = (entity) => {
      const voll = hass.states?.[entity]?.attributes?.friendly_name;
      const vorsatz = `${titel} `;
      if (!voll) return { entity };
      return { entity, name: voll.startsWith(vorsatz) ? voll.slice(vorsatz.length) : voll };
    };
    const karten = [{ type: "heading", heading: titel }];
    if (ids.level) {
      // Ohne Namen: die Tank-Karte zeigt dann den Gerätenamen
      karten.push({ type: "custom:camper-wasser-tank-card", entity: ids.level,
        grid_options: { columns: "full", rows: 5 } });
    }
    const entities = ["volume", "tank_volume_total", "status", "broadcast_mode", "rssi"]
      .map((k) => ids[k]).filter(Boolean).map(benannt);
    if (entities.length) karten.push({ type: "entities", entities });
    if (ids.level) {
      karten.push({ type: "history-graph", hours_to_show: 168, entities: [benannt(ids.level)] });
    }
    abschnitte.push({ type: "grid", cards: karten });
  }

  if (!geraete.size) abschnitte.push({ type: "grid", cards: [{ type: "markdown", content: t.leer }] });
  return { title: "Wasser", views: [{ title: "Wasser", path: "wasser", icon: "mdi:water", type: "sections",
    sections: abschnitte }] };
}

const ELEMENT = "ll-strategy-dashboard-camper-wasser";

// Die Oberfläche lädt diese Datei gleichzeitig mit ihrer App, und die App ersetzt dabei window.customElements.
// Eine zu frühe Anmeldung geht dann verloren. Deshalb eine Weile nachsehen und bei Bedarf erneut anmelden.
function anmelden() {
  if (window.customElements.get(ELEMENT)) return;
  // Die Klasse jedes Mal neu bilden: HTMLElement kann inzwischen ebenfalls ersetzt sein
  window.customElements.define(ELEMENT, class extends window.HTMLElement {
    static async generate(_config, hass) {
      return baueDashboard(hass);
    }
  });
}

if (typeof window !== "undefined" && window.customElements) {
  anmelden();
  let versuche = 0;
  const takt = setInterval(() => {
    anmelden();
    if (++versuche >= 600) clearInterval(takt); // 60 Sekunden
  }, 100);
  // Neuere Oberflächen bieten die Strategie damit beim Anlegen eines Dashboards an
  window.customStrategies = window.customStrategies || [];
  window.customStrategies.push({ type: "camper-wasser", strategyType: "dashboard", name: "Camper Wasser",
    description: "Dashboard für den Wassertank mit STRx-Messgerät" });
}

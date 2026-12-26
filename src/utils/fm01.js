import fleet from '../data/fm01.json' with { type: 'json' };

export const choices = fleet.choices;
export function calculatorUrl(key) {
    const row = choices.find(c => c.key === key && c.release === 'HOLD' && !c.productionUse);
    if (!row) return null;
    const params = new URLSearchParams({key, source: fleet.sourceSha256});
    return import.meta.env.BASE_URL + 'FM-03.html#' + params;
}
export function trailerFor(key) {
    const row = choices.find(c => c.key === key);
    if (!row || row.productionUse !== false || row.release !== 'HOLD') throw Error('Unknown FM-01 configuration');
    // Replace the entire draft. Unpublished values must not inherit a generic
    // trailer's dimensions, tyre count, mass or uploaded evidence.
    return {
        name: 'Faymonville ' + row.label,
        type: row.status === 'SCREENING_ONLY' ? 'Modular' : '',
        num_axles: row.axles ?? null,
        width_m: row.widthM ?? null,
        length_m: row.lengthM ?? null,
        deck_length_m: row.deckLengthM ?? null,
        deck_height_m: row.deckHeightM ?? null,
        tare_weight_kg: row.tareKg ?? null,
        fm01: { key, revision: fleet.sourceSha256, release: 'HOLD' }
    };
}

export function checkTrailer(trailer) {
    const row = choices.find(c => c.key === trailer.fm01?.key);
    if (!row || trailer.fm01.revision !== fleet.sourceSha256 || trailer.fm01.release !== 'HOLD') {
        return 'FM-01 revision unavailable. Select a current configuration.';
    }
    if (row.status === 'REFERENCE_ONLY') return 'OEM reference only. Missing assembly dimensions and mass data.';
    const original = trailerFor(row.key);
    if (Object.keys(original).some(k => k !== 'fm01' && trailer[k] !== original[k])) {
        return 'Configuration changed. Reapply the catalogue entry or use manual equipment.';
    }
    return null;
}

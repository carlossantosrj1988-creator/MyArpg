// Orquestrador futuro da sequência universal descrita no GDD.
export const DROP_GENERATION_STAGES = Object.freeze(['quantity','category','specificType','itemLevel','removeUnavailableItemLevels','base','initialRarity','identificationAndProperties']);
export class DropGenerator { constructor(context = null) { this.context = context; this.enabled = false; } }

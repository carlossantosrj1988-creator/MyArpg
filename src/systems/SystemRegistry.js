import { SYSTEM_FEATURES } from '../config/features.js';

// Catálogo e dependências previstas. Não instancia nem inicia módulos.
export const SYSTEM_DEPENDENCIES = Object.freeze({
  ItemSystem: [],
  EquipmentSystem: ['ItemSystem', 'AffixSystem'],
  AffixSystem: [],
  DropGenerator: ['ItemSystem', 'AffixSystem', 'PhaseStoneSystem', 'CurrencySystem'],
  CurrencySystem: [],
  CraftingSystem: ['ItemSystem', 'CurrencySystem', 'PhaseStoneSystem'],
  PhaseStoneSystem: ['AffixSystem'],
  SupportSystem: ['ItemSystem'],
  InventorySystem: ['ItemSystem'],
  StashSystem: ['ItemSystem', 'SaveSystem'],
  ExperienceSystem: [],
  StageProgressionSystem: ['GameModeSystem', 'SaveSystem'],
  GameModeSystem: [],
  SaveSystem: [],
  RunStateSystem: ['InventorySystem'],
  RewardBankingSystem: ['RunStateSystem', 'InventorySystem', 'StashSystem', 'SaveSystem']
});

export class SystemRegistry {
  static isEnabled(systemName) {
    return SYSTEM_FEATURES[systemName] === true;
  }
}

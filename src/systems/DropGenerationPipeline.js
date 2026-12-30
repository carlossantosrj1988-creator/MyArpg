import { DROP_GENERATION_STAGES, DROP_SYSTEM_ENABLED } from '../config/dropRules.js';

// Orquestrador estrutural. Sem estratégias de rolagem fornecidas, não cria nem concede itens.
// A geração permanece desligada até probabilidades e regras pendentes serem definidas.
export class DropGenerationPipeline {
  constructor({ enabled = DROP_SYSTEM_ENABLED, stageHandlers = {} } = {}) {
    this.enabled = Boolean(enabled);
    this.stageHandlers = stageHandlers;
  }

  setEnabled(enabled) {
    this.enabled = Boolean(enabled);
  }

  async generate(context = {}) {
    if (!this.enabled) return { generated: false, disabled: true, items: [] };
    const items = [];
    const quantityHandler = this.stageHandlers.quantity;
    if (typeof quantityHandler !== 'function') {
      throw new Error('Etapa quantity não configurada; geração interrompida sem conceder itens.');
    }
    const quantity = await quantityHandler(context);
    if (!Number.isInteger(quantity) || quantity < 0) {
      throw new RangeError('A etapa quantity deve retornar um inteiro não negativo.');
    }

    for (let index = 0; index < quantity; index += 1) {
      const item = { index, context };
      for (const stage of DROP_GENERATION_STAGES.slice(1)) {
        const handler = this.stageHandlers[stage];
        if (typeof handler !== 'function') {
          throw new Error(`Etapa "${stage}" não configurada; geração interrompida sem conceder itens.`);
        }
        item[stage] = await handler({ ...context, item });
      }
      items.push(item);
    }
    return { generated: true, disabled: false, items };
  }
}

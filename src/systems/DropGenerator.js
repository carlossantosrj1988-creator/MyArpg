// Nome usado no SystemRegistry. A implementação única fica em DropGenerationPipeline.js
// e a ordem das etapas em config/dropRules.js.
export { DROP_GENERATION_STAGES } from '../config/dropRules.js';
export { DropGenerationPipeline as DropGenerator } from './DropGenerationPipeline.js';

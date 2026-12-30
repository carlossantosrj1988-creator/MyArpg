// Estado isolado de uma tentativa/run roguelite; sem regras de morte/reinício ativas.
export class RunStateSystem { constructor(context = null) { this.context = context; this.enabled = false; } }

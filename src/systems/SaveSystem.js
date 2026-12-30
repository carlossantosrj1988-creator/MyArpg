// Camada futura de serialização, leitura e versionamento do progresso.
export class SaveSystem { constructor(adapter = null) { this.adapter = adapter; this.enabled = false; } }

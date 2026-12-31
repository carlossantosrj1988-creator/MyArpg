// Os 10 espaços do equipamento e os nomes de cada tipo de item.
export const EQUIPMENT_SLOTS = Object.freeze([
  { id: 'hand1', name: 'Mão 1' }, { id: 'hand2', name: 'Mão 2' },
  { id: 'head', name: 'Cabeça' }, { id: 'chest', name: 'Corpo' },
  { id: 'gloves', name: 'Luvas' }, { id: 'legs', name: 'Pernas' },
  { id: 'amulet', name: 'Amuleto' }, { id: 'belt', name: 'Cinto' },
  { id: 'ring1', name: 'Anel 1' }, { id: 'ring2', name: 'Anel 2' }
].map(Object.freeze));

export const BACKPACK_SIZE = 20;

export const ITEM_TYPE_NAMES = Object.freeze({
  sword: 'Espada', knife: 'Faca', pistol: 'Pistola', rifle: 'Rifle', wand: 'Varinha', staff: 'Cajado', sceptre: 'Cetro',
  chest: 'Corpo', head: 'Cabeça', gloves: 'Luvas', legs: 'Pernas', shield: 'Escudo', ring: 'Anel', amulet: 'Amuleto', belt: 'Cinto'
});

export const ATTRIBUTE_NAMES = Object.freeze({ strength: 'FOR', dexterity: 'DES', intelligence: 'INT' });

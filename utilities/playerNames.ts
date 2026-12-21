const PLAYER_NAME_ALIASES: Record<string, string> = {
  '': 'No Name',
  'DE KLER J L': 'Jordan De Kler',
  'J L DE KLER': 'Jordan De Kler',
  'JORDAN DE KLER': 'Jordan De Kler',
  'WALTON D': 'Derek Walton',
  'DEREK WALTON': 'Derek Walton',
  'LORCAN MORRISON': 'Lorcan Morrison',
  'PARAD-BRO J': 'Jack Paradise Brown',
  'JACK PARADISE BROWN': 'Jack Paradise Brown',
  'MR H L NEWTON': 'Harvey Newton',
  'H NEWTON': 'Harvey Newton',
  'HARVEY NEWTON': 'Harvey Newton',
  'PORTER SM': 'Sam Porter',
  'SAM PORTER': 'Sam Porter',
  'ROOT SYSTEM LIMITED': 'Ciaran Murdoch',
  'C MURDOCH': 'Ciaran Murdoch',
  'CIARAN MURDOCH': 'Ciaran Murdoch',
  'BARTLETT E': 'Ethan Bartlett',
  'E J BARTLETT': 'Ethan Bartlett',
};

export function getPlayerName(name: string): string {
  const normalizedName = name.trim();
  return (
    PLAYER_NAME_ALIASES[normalizedName.toUpperCase()] ??
    normalizedName.toLowerCase().replace(/(^|[\s'-])([a-z])/g, (_, prefix, letter) =>
      `${prefix}${letter.toUpperCase()}`,
    )
  );
}

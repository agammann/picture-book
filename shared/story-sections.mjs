function splitProportionally(units, count) {
  let start = 0;
  return Array.from({ length: count }, (_, i) => {
    const end = Math.floor((i + 1) * units.length / count);
    const section = units.slice(start, end).join(' ');
    start = end;
    return section;
  });
}

function splitSections(text, count, manual) {
  if (!Number.isInteger(count) || count < 1 || count > 48) throw Error('Choose a supported book length.');
  const source = text.trim().replace(/\s+/g, ' ');
  if (!source) {
    if (manual) return Array(count).fill('');
    throw Error('Add some story text first.');
  }

  const sentences = source.split(/(?<=[.!?])\s+/u);
  if (sentences.length >= count) {
    const sections = splitProportionally(sentences, count);
    if (!manual || sections.every(section => section.length <= 3000)) return sections;
  }

  const words = source.split(' ');
  if (!manual && words.length < count) throw Error('This source is too short for that many spreads. Choose a shorter book length.');
  const sections = splitProportionally(words, Math.min(count, words.length));
  if (manual && sections.some(section => section.length > 3000)) {
    throw Error('Each spread holds up to 3,000 characters. Choose more spreads or split long words.');
  }
  while (sections.length < count) sections.push('');
  return sections;
}

export function storySections(text, count) {
  return splitSections(text, count, false);
}

export function manualSections(text, count) {
  return splitSections(text, count, true);
}

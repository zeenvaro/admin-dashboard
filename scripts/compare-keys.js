const fs = require('fs');
const en = JSON.parse(fs.readFileSync('src/messages/en.json', 'utf8'));
const fr = JSON.parse(fs.readFileSync('src/messages/fr.json', 'utf8'));
const ar = JSON.parse(fs.readFileSync('src/messages/ar.json', 'utf8'));

function getKeys(obj, prefix = '') {
  return Object.keys(obj).reduce((res, el) => {
    if(Array.isArray(obj[el])) {
      return [...res, prefix + el];
    } else if (typeof obj[el] === 'object' && obj[el] !== null) {
      return [...res, ...getKeys(obj[el], prefix + el + '.')];
    }
    return [...res, prefix + el];
  }, []);
}

const enKeys = new Set(getKeys(en));
const frKeys = new Set(getKeys(fr));
const arKeys = new Set(getKeys(ar));

function findMissing(source, target, sourceName, targetName) {
  const missing = [];
  for (let key of source) {
    if (!target.has(key)) {
      missing.push(key);
    }
  }
  if (missing.length > 0) {
    console.log(`Missing in ${targetName} (present in ${sourceName}):`);
    missing.forEach(k => console.log('  ' + k));
  } else {
    console.log(`${targetName} has all keys from ${sourceName}`);
  }
}

findMissing(enKeys, frKeys, 'EN', 'FR');
findMissing(enKeys, arKeys, 'EN', 'AR');
findMissing(frKeys, enKeys, 'FR', 'EN');
findMissing(arKeys, enKeys, 'AR', 'EN');
#!/usr/bin/env node

import fs from 'fs';
import path from 'path';

// Mapping van alle tag varianten naar de geprefereerde vorm
// De key is de genormaliseerde vorm, de value is een array van alle varianten
const TAG_NORMALIZATION = {
  // Drum and Bass variaties
  'drum and bass': ['drum & bass', 'drum n bass', "drum'n'bass", 'dnb', "d'n'b", "drum 'n' bass", "drum'n bass", 'drum&bass', 'drumandbass'],
  
  // Hip-hop variaties
  'hip-hop': ['hip hop', 'hiphop'],
  
  // Lo-fi variaties
  'lo-fi': ['lofi', 'lo fi'],
  'lo-fi beats': ['lofi beats'],
  'lo-fi hip-hop': ['lo-fi hip hop', 'lofi hip hop', 'lofi hip-hop', 'lofi hiphop'],
  'lo-fi house': ['lofi house'],
  
  // Chillout/Chillhop variaties
  'chillout': [' chillout', 'chill out', 'chill-out'],
  'chillhop': ['chill-hop', 'chill hop'],
  
  // House variaties
  'deep house': ['deephouse', 'deep-house'],
  'tech house': ['tech-house', 'techhouse'],
  'electro house': ['electro-house', 'electrohouse'],
  'disco house': ['disco-house'],
  'afro house': ['afro-house'],
  
  // Rock variaties
  'post-rock': ['post rock'],
  'indie rock': ['indie-rock'],
  'art rock': ['art-rock'],
  'blues rock': ['blues-rock'],
  'folk rock': ['folk-rock'],
  'jazz rock': ['jazz-rock'],
  'math rock': ['math-rock'],
  'noise rock': ['noise-rock'],
  'punk rock': ['punk-rock', 'punkrock'],
  'alternative rock': ['alternative  rock'], // let op dubbele spatie in origineel
  
  // Pop variaties
  'pop': [' pop'], // let op spatie voor pop
  'indie pop': ['indie-pop', 'indiepop'],
  'synth pop': ['synthpop', 'synth-pop'],
  'dream pop': ['dreampop'],
  'electro pop': ['electropop', 'electro-pop'],
  'dance pop': ['dance-pop', 'dancepop'],
  'power pop': ['powerpop', 'power-pop'],
  'folk pop': ['folk-pop'],
  'pop punk': ['pop-punk'],
  'pop rock': ['pop-rock'],
  
  // Punk variaties
  'post-punk': ['post punk'],
  'art punk': ['art-punk'],
  'dance punk': ['dance-punk'],
  'electro punk': ['electropunk'],
  'folk punk': ['folk-punk'],
  'proto-punk': ['proto punk'],
  'ska punk': ['ska-punk'],
  'street punk': ['streetpunk'],
  'synth punk': ['synthpunk'],
  
  // Hardcore variaties
  'hardcore': ['hard core'],
  'post-hardcore': ['post hardcore'],
  
  // Metal variaties
  'nu metal': ['nu-metal'],
  'alternative metal': ['alternative  metal'], // let op dubbele spatie
  'post-metal': ['post metal'],
  
  // Techno/Electronic variaties
  'techno': ['t e c h n o'],
  'minimal techno': ['minimal-techno'],
  'deep techno': ['deep-techno'],
  'hard techno': ['hardtechno'],
  
  // Trance variaties
  'hard trance': ['hardtrance'],
  'tech trance': ['tech-trance'],
  'goa trance': ['goatrance'],
  
  // Electro variaties
  'electro': ['e-l-e-c-t-r-o'],
  'electro clash': ['electroclash'],
  'electro dub': ['electrodub'],
  'electro funk': ['electro-funk'],
  'electro hop': ['electro-hop'],
  'electro rock': ['electrorock', 'electro-rock'],
  'electro swing': ['electro-swing', 'electroswing'],
  'nu electro': ['nuelectro'],
  
  // Andere electronica
  'electroacoustic': ['electro-acoustic'],
  
  // Disco variaties
  'nu disco': ['nu-disco'],
  'post-disco': ['postdisco'],
  
  // Jazz variaties
  'nu jazz': ['nu-jazz'],
  'jazz funk': ['jazz-funk'],
  'jazz hop': ['jazzhop', 'jazz-hop'],
  'jazzy hip-hop': ['jazzy hip hop'],
  
  // Step variaties
  '2-step': ['2step', '2 step'],
  'dubstep': ['dub-step'],
  
  // Bit variaties
  '8-bit': ['8bit', '8 bit'],
  '16-bit': ['16 bit'],
  
  // Break variaties
  'breakbeats': ['break beats'],
  'nu skool breaks': ['nu-skool breaks'],
  
  // Trip-hop variaties
  'trip-hop': ['trip hop', 'triphop'],
  
  // Singer-songwriter variaties
  'singer-songwriter': ['singer songwriter', 'singer song-writer'],
  
  // Wave variaties
  'new wave': ['new-wave'],
  'new age': ['new-age'],
  'new retrowave': ['new retro wave'],
  'cold wave': ['coldwave'],
  'dark wave': ['darkwave'],
  
  // Soul variaties
  'neo-soul': ['neo soul'],
  
  // Country variaties
  'alt-country': ['alt country'],
  
  // Classical variaties
  'neo-classical': ['neoclassical'],
  'post-classical': ['postclassical', 'post classical'],
  
  // Hop variaties
  'glitch hop': ['glitch-hop'],
  'abstract hip-hop': ['abstract hip hop'],
  'experimental hip-hop': ['experimental hip hop'],
  'instrumental hip-hop': ['instrumental hip hop'],
  'underground hip-hop': ['underground hip-hop', 'underground hiphop'],
  'aussie hip-hop': ['aussie hip hop'],
  'german hip-hop': ['german hiphop'],
  'uk hip-hop': ['uk hip hop'],
  
  // R&B variaties
  'r&b': ['r & b', 'r and b'],
  'rnb': ["r'n'b", 'r-n-b'],
  'rhythm and blues': ['rhythm & blues'],
  
  // Doo-wop variaties
  'doo-wop': ['doo wop'],
  
  // Bossa nova variaties
  'bossa nova': ['bossanova'],
  
  // Downbeat variaties
  'downtempo': ['down tempo'],
  
  // Pop specifieke genres
  'britpop': ['brit pop'],
  'j-pop': ['jpop'],
  'k-pop': ['kpop'],
  'v-pop': ['vpop'],
  
  // Band types
  'jam band': ['jamband'],
  'boy band': ['boyband'],
  'big bang': ['bigbang'],
  
  // Avant-garde variaties
  'avant-garde': ['avant garde'],
  
  // Violence variaties
  'emoviolence': ['emo violence'],
  'powerviolence': ['power violence'],
  
  // Noise variaties
  'powernoise': ['power noise'],
  
  // Death variaties
  'deathrock': ['death rock'],
  'old school death metal': ['oldschool death metal'],
  'oldschool hardcore': ['old school hardcore'],
  
  // Soundtrack variaties
  'soundtrack': [' soundtrack'],
  
  // Mashup variaties
  'mashup': ['mash-up', 'mash up'],
  
  // Space variaties
  'spacesynth': ['space synth'],
  
  // Speed variaties
  'speed garage': ['speedgarage'],
  
  // Rock and roll variaties
  "rock 'n' roll": ['rock n roll'],
  
  // West coast variaties
  'west coast rap': ['westcoast rap'],
  
  // Easy listening variaties
  'easy listening': ['easy-listening'],
  
  // Ed Banger variaties
  'ed banger': ['edbanger'],
  
  // Jump up variaties
  'jump up': ['jump-up'],
  
  // Video game variaties
  'video game': ['videogame'],
  'video games': ['videogames'],
  'video game soundtrack': ['videogame soundtrack'],
  
  // Grind variaties
  'techgrind': ['tech grind'],
  
  // Children's variaties
  "children's": ['childrens'],
  "children's music": ['childrens music'],
  
  // CD Baby variaties
  'cd baby': ['cdbaby'],
  
  // Misc variaties
  'nederlandstalig': ['nederlands talig'],
  'dub reggae': ['dubreggae'],
  'blipblop': ['blip blop'],
  'laid-back lofi beats': ['laid-back lo-fi beats'],
  'tolistento': ['to listen to'],
  'deutschrock': ['deutsch rock'],
};

// Functie om de normalisatie map om te keren voor snelle lookup
function createNormalizationMap() {
  const map = new Map();
  
  // Voeg eerst alle preferred forms toe die naar zichzelf mappen
  Object.keys(TAG_NORMALIZATION).forEach(preferred => {
    map.set(preferred.toLowerCase(), preferred);
  });
  
  // Voeg alle varianten toe
  Object.entries(TAG_NORMALIZATION).forEach(([preferred, variants]) => {
    variants.forEach(variant => {
      map.set(variant.toLowerCase(), preferred);
    });
  });
  
  return map;
}

// Functie om een tag te normaliseren
function normalizeTag(tag, normalizationMap) {
  const normalized = normalizationMap.get(tag.toLowerCase());
  return normalized || tag;
}

// Hoofdfunctie
function main() {
  // Get input file from command line arguments
  const inputPath = process.argv[2];
  
  if (!inputPath) {
    console.error('Error: No input file specified');
    console.error('Usage: node normalize-tags.js <input-file>');
    process.exit(1);
  }
  
  // Generate output path (same directory, add -normalized before extension)
  const parsedPath = path.parse(inputPath);
  const outputPath = path.join(parsedPath.dir, `${parsedPath.name}-normalized${parsedPath.ext}`);
  
  console.log('='.repeat(80));
  console.log('TAG NORMALISATIE');
  console.log('='.repeat(80));
  console.log(`Input:  ${inputPath}`);
  console.log(`Output: ${outputPath}`);
  console.log();
  
  // Laad het bestand
  console.log('Bestand laden...');
  const data = JSON.parse(fs.readFileSync(inputPath, 'utf8'));
  
  // Maak de normalisatie map
  const normalizationMap = createNormalizationMap();
  console.log(`Normalisatie regels geladen: ${normalizationMap.size} mappings`);
  console.log();
  
  // Statistieken
  let stats = {
    totalArtists: 0,
    artistsWithTags: 0,
    totalTagsBefore: 0,
    totalTagsAfter: 0,
    tagsChanged: 0,
    tagChanges: new Map(), // houdt bij welke tag naar welke andere tag is veranderd
  };
  
  // Normaliseer alle tags
  console.log('Tags normaliseren...');
  Object.entries(data.artists).forEach(([artistName, artistData]) => {
    stats.totalArtists++;
    
    if (artistData.tags && Array.isArray(artistData.tags)) {
      stats.artistsWithTags++;
      stats.totalTagsBefore += artistData.tags.length;
      
      // Normaliseer elke tag
      const normalizedTags = artistData.tags.map(tag => {
        const normalized = normalizeTag(tag, normalizationMap);
        
        if (normalized !== tag) {
          stats.tagsChanged++;
          const key = `${tag} → ${normalized}`;
          stats.tagChanges.set(key, (stats.tagChanges.get(key) || 0) + 1);
        }
        
        return normalized;
      });
      
      // Verwijder duplicaten die kunnen ontstaan door normalisatie
      const uniqueTags = [...new Set(normalizedTags)];
      stats.totalTagsAfter += uniqueTags.length;
      
      artistData.tags = uniqueTags;
    }
  });
  
  // Update de lastUpdated timestamp
  data.lastUpdated = new Date().toISOString();
  
  // Schrijf het resultaat
  console.log('Resultaat wegschrijven...');
  fs.writeFileSync(outputPath, JSON.stringify(data, null, 2), 'utf8');
  
  // Toon statistieken
  console.log();
  console.log('='.repeat(80));
  console.log('STATISTIEKEN');
  console.log('-'.repeat(80));
  console.log(`Totaal aantal artiesten: ${stats.totalArtists}`);
  console.log(`Artiesten met tags: ${stats.artistsWithTags}`);
  console.log(`Totaal tags voor normalisatie: ${stats.totalTagsBefore}`);
  console.log(`Totaal tags na normalisatie: ${stats.totalTagsAfter}`);
  console.log(`Tags verwijderd (duplicaten): ${stats.totalTagsBefore - stats.totalTagsAfter}`);
  console.log(`Individuele tag wijzigingen: ${stats.tagsChanged}`);
  console.log();
  
  if (stats.tagChanges.size > 0) {
    console.log('TOP 20 MEEST VOORKOMENDE WIJZIGINGEN:');
    console.log('-'.repeat(80));
    const sorted = [...stats.tagChanges.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 20);
    
    sorted.forEach(([change, count]) => {
      console.log(`  ${count.toString().padStart(4)}x - ${change}`);
    });
  }
  
  console.log();
  console.log('='.repeat(80));
  console.log(`✓ Genormaliseerd bestand opgeslagen: ${outputPath}`);
  console.log('='.repeat(80));
}

// Voer het script uit
try {
  main();
} catch (error) {
  console.error('Fout:', error.message);
  process.exit(1);
}
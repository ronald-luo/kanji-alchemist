# 漢字錬金術 (Kanji Alchemy)

An interactive alchemy-style game where players combine elemental kanji radicals to discover new characters, inspired by Little Alchemy but using the rich relationships found in the Japanese kanji system.

## How to Play

### Starting Elements

You begin with 10 basic elemental kanji across 5 categories:

- **水 (Water)**: 水, 氵 (water radical)
- **火 (Fire)**: 火, 灬 (fire radical)
- **土 (Earth)**: 土, 士 (earth radical)
- **木 (Wood)**: 木, 艹 (grass/wood radical)
- **金 (Metal)**: 金, 釒 (metal radical)

### Gameplay

1. **Drag & Drop**: Drag kanji from the elemental sections into the combination area
2. **Combine**: Click the "🧪 Combine Elements" button to attempt fusion
3. **Discover**: Successfully combined elements create new kanji that you can use in future combinations
4. **Progress**: Track your discoveries in the right panel - aim to discover all possible combinations!

### Game Mechanics

- **Radical-Based Logic**: Combinations are based on actual kanji composition and radical relationships from the original dataset
- **Progressive Discovery**: Newly discovered kanji become available for further combinations
- **Visual Feedback**: Successful discoveries trigger animations and add kanji to your collection
- **Double-click**: Double-click combination zones to clear them

## Technical Details

### Data Source

The game uses the same comprehensive kanji relationship dataset as the original visualization:

- **2,200 kanji characters** with detailed relationship mappings
- **11,351 total connections** between characters
- **Authentic radical relationships** based on linguistic data

### Algorithm

The combination system works by:

1. **Component Analysis**: Checking if target kanji contain the combined elements as radicals
2. **Relationship Mapping**: Using the pre-computed "relatives" data to find connected kanji
3. **Pattern Recognition**: Identifying shared components and radical structures
4. **Discovery Progression**: Preventing rediscovery and ensuring meaningful combinations

### Files

- `kanji-alchemy.html` - Main game interface with beautiful alchemy-themed styling
- `kanji-alchemy.js` - Game logic and combination algorithms
- `kanji.json` - Original dataset with 2,200 kanji and their relationships

## Educational Value

This game teaches:

- **Kanji Structure**: Understanding how complex characters are built from simpler components
- **Radical Recognition**: Learning the building blocks of Japanese writing
- **Cultural Connection**: Exploring the elemental philosophy behind kanji design
- **Pattern Discovery**: Developing intuition for character relationships

## Example Combinations

Try combining:

- 水 + 土 → might create river/mud related kanji
- 火 + 木 → might create burning/forest related kanji
- 金 + 火 → might create metalworking related kanji

The joy is in discovery - each combination reveals the logical structure behind this ancient writing system!

---

_Built with vanilla JavaScript and CSS, leveraging authentic kanji relationship data for educational gaming._

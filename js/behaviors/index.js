// Behavior registry. Regular: { id, tier: 'calm'|'irritated'|'furious', home, spread?, weight?, run }.
// Interruption: { id, tier: 'interruption', kinds: { beaten, again }, run }. run(b) is an async script; main.js documents b.
import calm from './calm.js';
import irritated from './irritated.js';
import furious from './furious.js';
import interruptions from './interruptions.js';

export const BEHAVIORS = [...calm, ...irritated, ...furious, ...interruptions];

// Run the new chapter in an isolated, temporary Firefox profile.
if (process.argv.includes('--classic')) require('./classic-firefox.cjs');
else require('./whole-city-firefox.cjs');

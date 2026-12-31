// Node 20+ smoke test for the current release. Keep v0.6 available separately.
require(process.argv.includes('--classic') ? './classic-offline.cjs' : './whole-city.cjs');

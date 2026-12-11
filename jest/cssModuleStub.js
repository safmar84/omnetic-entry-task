// Returns the class name itself, so styles.card is "card" in tests.
module.exports = new Proxy({}, {get: (_, key) => (key === '__esModule' ? false : key)});

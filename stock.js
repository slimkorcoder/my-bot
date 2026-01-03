// stock.js
// Import the same accounts array as gen.js
const accounts = require('./accounts');

function getStock() {
    return accounts.length; // returns how many accounts are left
}

module.exports = { getStock };

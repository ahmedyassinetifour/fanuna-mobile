const { getDefaultConfig } = require('expo/metro-config');
const fs = require('node:fs');
const path = require('node:path');
const config = getDefaultConfig(__dirname);
// Allow a local dependency junction when developing inside a synced folder.
// On a normal clone, node_modules resolves inside the project and this is inert.
const modules = fs.realpathSync(path.join(__dirname, 'node_modules'));
if (modules !== path.join(__dirname, 'node_modules')) config.watchFolders = [...config.watchFolders, modules];
module.exports = config;

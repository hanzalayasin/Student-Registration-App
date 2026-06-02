const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// 1. Metro ko batana ke .wasm files ko accept kare
config.resolver.assetExts.push('wasm');

// 2. Browser ka SharedArrayBuffer wala error khatam karne ke liye server settings
if (config.server) {
  config.server.experimentalImportBundleWithModernSerializer = true;
}

module.exports = config;
const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

// Metro ko batana ke .wasm files ko as assets treat kare
config.resolver.assetExts.push("wasm");

module.exports = config;

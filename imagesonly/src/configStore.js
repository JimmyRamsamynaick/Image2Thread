const fs = require('fs');
const path = require('path');

const CONFIG_PATH = path.resolve(process.cwd(), 'config.json');

let config = {};
try {
  config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
} catch {
  config = {};
}

function saveConfig() {
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2));
}

function migrateGuildConfig(guildId) {
  if (!config[guildId]) return;
  // If we have the old format, convert to new format
  if (!config[guildId].imageOnlyChannels && config[guildId].imageOnlyChannelId) {
    config[guildId].imageOnlyChannels = [config[guildId].imageOnlyChannelId];
    delete config[guildId].imageOnlyChannelId;
  }
  // Ensure array exists
  if (!config[guildId].imageOnlyChannels) {
    config[guildId].imageOnlyChannels = [];
  }
}

function addImageOnlyChannel(guildId, channelId) {
  if (!config[guildId]) config[guildId] = {};
  
  migrateGuildConfig(guildId);

  if (!config[guildId].imageOnlyChannels.includes(channelId)) {
    config[guildId].imageOnlyChannels.push(channelId);
    saveConfig();
  }
}

function getImageOnlyChannels(guildId) {
  if (!config[guildId]) return [];
  
  // Return either the new array OR the old single ID as an array (without modifying state/saving)
  if (config[guildId].imageOnlyChannels) {
    return config[guildId].imageOnlyChannels;
  }
  
  if (config[guildId].imageOnlyChannelId) {
    return [config[guildId].imageOnlyChannelId];
  }
  
  return [];
}

function removeImageOnlyChannel(guildId, channelId) {
  if (!config[guildId]) return false;
  
  migrateGuildConfig(guildId);

  const index = config[guildId].imageOnlyChannels.indexOf(channelId);
  if (index > -1) {
    config[guildId].imageOnlyChannels.splice(index, 1);
    saveConfig();
    return true;
  }
  return false;
}

module.exports = {
  CONFIG_PATH,
  saveConfig,
  addImageOnlyChannel,
  getImageOnlyChannels,
  removeImageOnlyChannel,
};
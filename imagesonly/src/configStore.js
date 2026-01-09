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

function addImageOnlyChannel(guildId, channelId) {
  if (!config[guildId]) config[guildId] = {};
  if (!config[guildId].imageOnlyChannels) {
    // Migration/Init
    config[guildId].imageOnlyChannels = [];
    if (config[guildId].imageOnlyChannelId) {
      config[guildId].imageOnlyChannels.push(config[guildId].imageOnlyChannelId);
      delete config[guildId].imageOnlyChannelId;
    }
  }
  if (!config[guildId].imageOnlyChannels.includes(channelId)) {
    config[guildId].imageOnlyChannels.push(channelId);
    saveConfig();
  }
}

function getImageOnlyChannels(guildId) {
  if (!config[guildId]) return [];
  // Migration on read if needed
  if (!config[guildId].imageOnlyChannels && config[guildId].imageOnlyChannelId) {
     config[guildId].imageOnlyChannels = [config[guildId].imageOnlyChannelId];
     delete config[guildId].imageOnlyChannelId;
     saveConfig();
  }
  return config[guildId].imageOnlyChannels || [];
}

function removeImageOnlyChannel(guildId, channelId) {
  if (!config[guildId]) return false;
  
  // Ensure we are working with the array
  getImageOnlyChannels(guildId); 

  if (!config[guildId].imageOnlyChannels) return false;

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
const { Client, GatewayIntentBits } = require('discord.js');
const onMessageCreate = require('./events/messageCreate');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

client.once('clientReady', () => {
  console.log(`Bot connecté: ${client.user.tag}`);
});

client.on('messageCreate', (message) => onMessageCreate(message));

module.exports = client;

require('dotenv').config();
const client = require('./src/client');

client.login(process.env.BOT_TOKEN);
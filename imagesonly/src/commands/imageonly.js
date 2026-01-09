const { ChannelType } = require('discord.js');
const { DEV_ID } = require('../constants');
const { addImageOnlyChannel, removeImageOnlyChannel, getImageOnlyChannels } = require('../configStore');

function parseChannelArg(arg) {
  if (!arg) return null;
  const mentionMatch = arg.match(/^<#(\d+)>$/);
  if (mentionMatch) return mentionMatch[1];
  if (/^\d+$/.test(arg)) return arg;
  return null;
}

async function execute(message, args) {
  if (message.author.id !== DEV_ID) {
    return null; // silencieux pour non-DEV
  }

  const subCmd = args[0] ? args[0].toLowerCase() : null;

  // Sous-commande list: +imageonly list
  if (subCmd === 'list') {
    const channels = getImageOnlyChannels(message.guild.id);
    if (!channels || channels.length === 0) {
      return message.reply('Aucun salon configuré en mode image-only.');
    }
    const channelMentions = channels.map(id => `<#${id}>`).join(', ');
    return message.reply(`Salons image-only actuels : ${channelMentions}`);
  }

  // Sous-commande off: +imageonly off #salon
  if (subCmd === 'off') {
    const offChanArg = args[1];
    if (!offChanArg) {
      return message.reply('Utilisation: +imageonly off #salon (ou ID de salon)');
    }
    const offChannelId = parseChannelArg(offChanArg);
    const offTarget = offChannelId ? message.guild.channels.cache.get(offChannelId) : null;
    
    // On permet de retirer un ID même si le salon n'est plus accessible (ex: supprimé)
    // Mais si on le trouve, on vérifie que c'est bien un salon texte
    if (offTarget && offTarget.type !== ChannelType.GuildText) {
      return message.reply('Salon invalide. Mentionne un salon texte ou donne son ID.');
    }

    const idToRemove = offTarget ? offTarget.id : offChannelId;
    if (!idToRemove) {
       return message.reply('ID de salon invalide.');
    }

    const ok = removeImageOnlyChannel(message.guild.id, idToRemove);
    if (ok) {
      return message.reply(`Le mode image-only est désactivé pour <#${idToRemove}>.`);
    }
    return message.reply('Ce salon n’était pas configuré en image-only ou déjà désactivé.');
  }

  // Commande principale: +imageonly #salon
  const chanArg = args[0];
  if (!chanArg) {
    return message.reply('Utilisation: +imageonly #salon (ou ID de salon) | +imageonly off #salon | +imageonly list');
  }
  
  const channelId = parseChannelArg(chanArg);
  const target = channelId ? message.guild.channels.cache.get(channelId) : null;
  if (!target || target.type !== ChannelType.GuildText) {
    return message.reply('Salon invalide. Mentionne un salon texte ou donne son ID.');
  }

  addImageOnlyChannel(message.guild.id, target.id);
  return message.reply(`Seuls les messages avec image seront autorisés dans ${target}.`);
}

module.exports = {
  name: 'imageonly',
  execute,
};
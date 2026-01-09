const { PREFIX, DEV_ID } = require('../constants');
const { getImageOnlyChannels } = require('../configStore');
const imageOnlyCmd = require('../commands/imageonly');
const helpCmd = require('../commands/help');

module.exports = async function messageCreate(message) {
  if (message.author.bot) return;
  const guildId = message.guild?.id;

  // Commandes préfixées (uniquement dans les serveurs)
  if (message.content && message.content.startsWith(PREFIX)) {
    if (!guildId) return; // ignore les DMs
    if (message.author.id !== DEV_ID) return; // ignore silencieusement les non-DEV
    const [cmd, ...args] = message.content.slice(PREFIX.length).trim().split(/\s+/);
    const lc = cmd.toLowerCase();
    try {
      if (lc === imageOnlyCmd.name) {
        await imageOnlyCmd.execute(message, args);
      } else if (lc === helpCmd.name) {
        await helpCmd.execute(message, args);
      }
    } catch (err) {
      console.error('Erreur lors de l\'exécution de la commande:', lc, err);
    }
    return; // ne pas appliquer la règle pour le message de commande
  }

  // Application de la règle "image only"
  if (!guildId) return; // ignorer les DMs pour la modération image-only
  const imageOnlyChannels = getImageOnlyChannels(guildId);
  
  if (imageOnlyChannels && imageOnlyChannels.includes(message.channel.id)) {
    const hasAttachmentImage = message.attachments.some((att) => {
      const ct = (att.contentType || '').toLowerCase();
      if (ct.startsWith('image/')) return true;
      const url = (att.url || '').toLowerCase();
      return /\.(png|jpe?g|gif|webp|bmp|tiff)$/.test(url);
    });

    const contentLower = (message.content || '').toLowerCase();
    const hasImageLink = /(https?:\/\/\S+\.(png|jpe?g|gif|webp|bmp|tiff))(\?\S*)?$/.test(contentLower);

    if (!hasAttachmentImage && !hasImageLink) {
      try {
        await message.delete();
      } catch (err) {
        console.error('Impossible de supprimer le message:', err);
      }
    } else {
      // Crée un fil automatiquement sous l'image
      try {
        const alreadyThread = message.hasThread || message.thread;
        if (!alreadyThread) {
          const thread = await message.startThread({
            name: `fil-image-${message.id}`,
            autoArchiveDuration: 1440, // 24h
            reason: 'Création automatique de fil pour message image',
          });
          await thread.send('Fil créé');
        }
      } catch (err) {
        console.error('Impossible de créer un fil pour ce message:', err);
      }
    }
  }
};
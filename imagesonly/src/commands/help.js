const { DEV_ID } = require('../constants');

async function execute(message) {
  // Silencieux si non-DEV
  if (message.author.id !== DEV_ID) return null;

  const text = [
    '**Commandes disponibles**',
    '- `+help` : afficher ce menu',
    '- `+imageonly #salon` : activer le mode image-only pour un salon (dev uniquement)',
    '- `+imageonly off #salon` : désactiver le mode image-only pour un salon (dev uniquement)',
  ].join('\n');

  try {
    return await message.reply(text);
  } catch {
    try {
      return await message.channel.send(text);
    } catch {
      // si aucune permission pour envoyer, on ignore silencieusement
      return null;
    }
  }
}

module.exports = {
  name: 'help',
  execute,
};
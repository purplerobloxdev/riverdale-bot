require('dotenv').config();
const { SlashCommandBuilder, REST, Routes } = require('discord.js');

// Define all slash commands
const commands = [
  // ===== MESSAGING COMMANDS =====
  new SlashCommandBuilder()
    .setName('dm')
    .setDescription('Send a DM to a specific user')
    .addUserOption(option => option.setName('user').setDescription('User to DM').setRequired(true))
    .addStringOption(option => option.setName('message').setDescription('Message to send').setRequired(true)),
  
  new SlashCommandBuilder()
    .setName('dm_role')
    .setDescription('Send a DM to all members with a specific role')
    .addRoleOption(option => option.setName('role').setDescription('Role to message').setRequired(true))
    .addStringOption(option => option.setName('message').setDescription('Message to send').setRequired(true)),
  
  new SlashCommandBuilder()
    .setName('broadcast')
    .setDescription('Send a message to all server members')
    .addStringOption(option => option.setName('message').setDescription('Message to broadcast').setRequired(true)),
  
  new SlashCommandBuilder()
    .setName('notice')
    .setDescription('Send an official notice to all members (red embed)')
    .addStringOption(option => option.setName('message').setDescription('Notice message').setRequired(true)),
  
  // ===== MODERATION COMMANDS =====
  new SlashCommandBuilder()
    .setName('kick')
    .setDescription('Kick a user from the server')
    .addUserOption(option => option.setName('user').setDescription('User to kick').setRequired(true))
    .addStringOption(option => option.setName('reason').setDescription('Reason for kick').setRequired(false)),
  
  new SlashCommandBuilder()
    .setName('ban')
    .setDescription('Ban a user from the server')
    .addUserOption(option => option.setName('user').setDescription('User to ban').setRequired(true))
    .addStringOption(option => option.setName('reason').setDescription('Reason for ban').setRequired(false)),
  
  new SlashCommandBuilder()
    .setName('warn')
    .setDescription('Warn a user (sends DM notification)')
    .addUserOption(option => option.setName('user').setDescription('User to warn').setRequired(true))
    .addStringOption(option => option.setName('reason').setDescription('Reason for warning').setRequired(false)),
  
  new SlashCommandBuilder()
    .setName('mute')
    .setDescription('Mute a user (timeout)')
    .addUserOption(option => option.setName('user').setDescription('User to mute').setRequired(true))
    .addIntegerOption(option => option.setName('duration').setDescription('Duration in minutes (default 10)').setRequired(false))
    .addStringOption(option => option.setName('reason').setDescription('Reason for mute').setRequired(false)),
  
  new SlashCommandBuilder()
    .setName('unmute')
    .setDescription('Unmute a user')
    .addUserOption(option => option.setName('user').setDescription('User to unmute').setRequired(true)),
  
  new SlashCommandBuilder()
    .setName('purge')
    .setDescription('Delete messages in the current channel')
    .addIntegerOption(option => option.setName('amount').setDescription('Number of messages to delete (1-100, default 10)').setRequired(false)),
  
  // ===== HELP COMMANDS =====
  new SlashCommandBuilder()
    .setName('modhelp')
    .setDescription('Show all moderation commands'),
  
  new SlashCommandBuilder()
    .setName('mshelp')
    .setDescription('Show all messaging commands'),
];

// Deploy commands
async function deployCommands() {
  try {
    const token = process.env.DISCORD_TOKEN;
    
    if (!token) {
      console.error('❌ DISCORD_TOKEN not found in .env file');
      process.exit(1);
    }

    const rest = new REST({ version: '10' }).setToken(token);
    
    console.log('🔄 Starting slash command deployment...');
    console.log(`📝 Registering ${commands.length} commands globally...`);
    
    // Deploy globally (available in all servers)
    const data = await rest.put(
      Routes.applicationCommands(process.env.CLIENT_ID || 'YOUR_CLIENT_ID'),
      { body: commands.map(cmd => cmd.toJSON()) }
    );
    
    console.log(`✅ Successfully registered ${data.length} slash commands!`);
    console.log('\n📋 Registered Commands:');
    data.forEach(cmd => console.log(`   • /${cmd.name} - ${cmd.description}`));
    console.log('\n🎉 All commands are now live!');
    
  } catch (error) {
    console.error('❌ Error deploying commands:', error);
    process.exit(1);
  }
}

// Run deployment
deployCommands();

// Export commands for use in bot.js
module.exports = { commands };

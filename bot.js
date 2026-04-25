require('dotenv').config();
const { Client, GatewayIntentBits, ChannelType, EmbedBuilder, SlashCommandBuilder, REST, Routes } = require('discord.js');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.DirectMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
  ],
});

// Logging function
async function logAction(guild, action, details) {
  const logsChannelId = process.env.LOGS_CHANNEL_ID;
  
  if (!logsChannelId) {
    console.log(`[LOG] ${action}: ${JSON.stringify(details)}`);
    return;
  }

  try {
    const logsChannel = await guild.channels.fetch(logsChannelId);
    
    if (!logsChannel) {
      console.error('Logs channel not found. Please check LOGS_CHANNEL_ID in .env');
      return;
    }

    const embed = new EmbedBuilder()
      .setTitle(`📋 ${action}`)
      .setColor(0x5865F2)
      .setTimestamp()
      .setFooter({ text: 'Riverdale Bot Logs' });

    // Add details to embed
    for (const [key, value] of Object.entries(details)) {
      embed.addFields({ name: key, value: String(value), inline: false });
    }

    await logsChannel.send({ embeds: [embed] });
  } catch (error) {
    console.error('Error sending log:', error);
  }
}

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

client.once('ready', async () => {
  console.log(`✅ Bot logged in as ${client.user.tag}`);

  // Register slash commands globally
  try {
    const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);
    console.log('🔄 Registering slash commands...');
    
    await rest.put(
      Routes.applicationCommands(client.user.id),
      { body: commands.map(cmd => cmd.toJSON()) }
    );
    
    console.log('✅ Slash commands registered!');
  } catch (error) {
    console.error('Error registering commands:', error);
  }
});

// Handle slash command interactions
client.on('interactionCreate', async (interaction) => {
  if (!interaction.isChatInputCommand()) return;

  const { commandName, options, user, guild, member } = interaction;

  try {
    // ===== MESSAGING COMMANDS =====
    if (commandName === 'dm') {
      if (!member.permissions.has('ADMINISTRATOR')) {
        return interaction.reply({ content: '❌ You need Administrator permissions.', ephemeral: true });
      }

      const targetUser = options.getUser('user');
      const message = options.getString('message');

      const dmEmbed = new EmbedBuilder()
        .setTitle('📩 New Message')
        .setDescription(message)
        .setColor(0x5865F2)
        .setFooter({ text: `From: ${guild.name}` })
        .setTimestamp();

      await targetUser.send({ embeds: [dmEmbed] });
      interaction.reply({ content: `✅ DM sent to ${targetUser.tag}`, ephemeral: true });
    }

    else if (commandName === 'dm_role') {
      if (!member.permissions.has('ADMINISTRATOR')) {
        return interaction.reply({ content: '❌ You need Administrator permissions.', ephemeral: true });
      }

      const role = options.getRole('role');
      const message = options.getString('message');

      let sentCount = 0;
      let failCount = 0;

      const roleEmbed = new EmbedBuilder()
        .setTitle(`📩 Message for ${role.name}`)
        .setDescription(message)
        .setColor(role.color || 0x5865F2)
        .setFooter({ text: `From: ${guild.name}` })
        .setTimestamp();

      for (const member of role.members.values()) {
        if (member.user.bot) continue;
        try {
          await member.user.send({ embeds: [roleEmbed] });
          sentCount++;
        } catch (error) {
          failCount++;
        }
      }

      interaction.reply({
        content: `✅ DM to **${role.name}** complete:\n• Sent: ${sentCount}\n• Failed: ${failCount}`,
        ephemeral: true
      });
    }

    else if (commandName === 'broadcast') {
      if (!member.permissions.has('ADMINISTRATOR')) {
        return interaction.reply({ content: '❌ You need Administrator permissions.', ephemeral: true });
      }

      const message = options.getString('message');
      let sentCount = 0;
      let failCount = 0;

      const broadcastEmbed = new EmbedBuilder()
        .setTitle('📢 Server Announcement')
        .setDescription(message)
        .setColor(0x5865F2)
        .setFooter({ text: `From: ${guild.name}` })
        .setTimestamp();

      // Fetch ALL members (not just cached)
      const allMembers = await guild.members.fetch();

      for (const member of allMembers.values()) {
        if (member.user.bot) continue;
        try {
          await member.user.send({ embeds: [broadcastEmbed] });
          sentCount++;
        } catch (error) {
          failCount++;
        }
      }

      interaction.reply({
        content: `✅ Broadcast complete:\n• Sent: ${sentCount}\n• Failed: ${failCount}`,
        ephemeral: true
      });
    }

    else if (commandName === 'notice') {
      if (!member.permissions.has('ADMINISTRATOR')) {
        return interaction.reply({ content: '❌ You need Administrator permissions.', ephemeral: true });
      }

      const message = options.getString('message');
      let sentCount = 0;
      let failCount = 0;

      const noticeEmbed = new EmbedBuilder()
        .setTitle('🛡️ OFFICIAL NOTICE')
        .setDescription(message)
        .setColor(0xFF0000)
        .setThumbnail(guild.iconURL({ dynamic: true }))
        .setFooter({ text: `Official Notice from ${guild.name} • Do not ignore` })
        .setTimestamp();

      // Fetch ALL members (not just cached)
      const allMembers = await guild.members.fetch();

      for (const member of allMembers.values()) {
        if (member.user.bot) continue;
        try {
          await member.user.send({ embeds: [noticeEmbed] });
          sentCount++;
        } catch (error) {
          failCount++;
        }
      }

      await logAction(guild, '🛡️ Official Notice Sent', {
        'Message': message,
        'Sent By': `${user.tag}`,
        'Recipients': sentCount,
        'Failed': failCount
      });

      interaction.reply({
        content: `✅ Official Notice sent to all members:\n• Sent: ${sentCount}\n• Failed: ${failCount}`,
        ephemeral: true
      });
    }

    // ===== MODERATION COMMANDS =====
    else if (commandName === 'kick') {
      if (!member.permissions.has('KICK_MEMBERS')) {
        return interaction.reply({ content: '❌ You need Kick Members permission.', ephemeral: true });
      }

      const targetUser = options.getUser('user');
      const targetMember = await guild.members.fetch(targetUser.id);
      const reason = options.getString('reason') || 'No reason provided';

      if (targetMember.user.bot) {
        return interaction.reply({ content: '❌ Cannot kick bots.', ephemeral: true });
      }

      if (!targetMember.kickable) {
        return interaction.reply({ content: '❌ I cannot kick this user.', ephemeral: true });
      }

      await targetMember.kick(reason);

      try {
        await targetUser.send(`You have been kicked from **${guild.name}** for: ${reason}`);
      } catch (e) {
        console.log(`Could not DM ${targetUser.tag}`);
      }

      await logAction(guild, '👢 Member Kicked', {
        'User': `${targetUser.tag}`,
        'Moderator': `${user.tag}`,
        'Reason': reason
      });

      interaction.reply({
        content: `✅ **${targetUser.tag}** has been kicked.\n📝 Reason: ${reason}`,
        ephemeral: true
      });
    }

    else if (commandName === 'ban') {
      if (!member.permissions.has('BAN_MEMBERS')) {
        return interaction.reply({ content: '❌ You need Ban Members permission.', ephemeral: true });
      }

      const targetUser = options.getUser('user');
      const reason = options.getString('reason') || 'No reason provided';

      const targetMember = await guild.members.fetch(targetUser.id).catch(() => null);

      if (targetMember && targetMember.user.bot) {
        return interaction.reply({ content: '❌ Cannot ban bots.', ephemeral: true });
      }

      if (targetMember && !targetMember.bannable) {
        return interaction.reply({ content: '❌ I cannot ban this user.', ephemeral: true });
      }

      await guild.members.ban(targetUser.id, { reason });

      try {
        await targetUser.send(`You have been banned from **${guild.name}** for: ${reason}`);
      } catch (e) {
        console.log(`Could not DM ${targetUser.tag}`);
      }

      await logAction(guild, '🔨 Member Banned', {
        'User': `${targetUser.tag}`,
        'Moderator': `${user.tag}`,
        'Reason': reason
      });

      interaction.reply({
        content: `✅ **${targetUser.tag}** has been banned.\n📝 Reason: ${reason}`,
        ephemeral: true
      });
    }

    else if (commandName === 'warn') {
      if (!member.permissions.has('MODERATE_MEMBERS')) {
        return interaction.reply({ content: '❌ You need Moderate Members permission.', ephemeral: true });
      }

      const targetUser = options.getUser('user');
      const targetMember = await guild.members.fetch(targetUser.id);
      const reason = options.getString('reason') || 'No reason provided';

      if (targetMember.user.bot) {
        return interaction.reply({ content: '❌ Cannot warn bots.', ephemeral: true });
      }

      try {
        await targetUser.send(
          `⚠️ You have been warned in **${guild.name}**\n📝 Reason: ${reason}`
        );
      } catch (e) {
        console.log(`Could not DM ${targetUser.tag}`);
      }

      await logAction(guild, '⚠️ Member Warned', {
        'User': `${targetUser.tag}`,
        'Moderator': `${user.tag}`,
        'Reason': reason
      });

      interaction.reply({
        content: `⚠️ **${targetUser.tag}** has been warned.\n📝 Reason: ${reason}`,
        ephemeral: true
      });
    }

    else if (commandName === 'mute') {
      if (!member.permissions.has('MODERATE_MEMBERS')) {
        return interaction.reply({ content: '❌ You need Moderate Members permission.', ephemeral: true });
      }

      const targetUser = options.getUser('user');
      const targetMember = await guild.members.fetch(targetUser.id);
      const duration = options.getInteger('duration') || 10;
      const reason = options.getString('reason') || 'No reason provided';

      if (targetMember.user.bot) {
        return interaction.reply({ content: '❌ Cannot mute bots.', ephemeral: true });
      }

      if (!targetMember.moderatable) {
        return interaction.reply({ content: '❌ I cannot mute this user.', ephemeral: true });
      }

      const timeoutMs = Math.min(duration * 60 * 1000, 28 * 24 * 60 * 60 * 1000);
      await targetMember.timeout(timeoutMs, reason);

      try {
        await targetUser.send(
          `🔇 You have been muted in **${guild.name}** for ${duration} minutes\n📝 Reason: ${reason}`
        );
      } catch (e) {
        console.log(`Could not DM ${targetUser.tag}`);
      }

      await logAction(guild, '🔇 Member Muted', {
        'User': `${targetUser.tag}`,
        'Moderator': `${user.tag}`,
        'Duration': `${duration} minutes`,
        'Reason': reason
      });

      interaction.reply({
        content: `🔇 **${targetUser.tag}** has been muted for ${duration} minutes.\n📝 Reason: ${reason}`,
        ephemeral: true
      });
    }

    else if (commandName === 'unmute') {
      if (!member.permissions.has('MODERATE_MEMBERS')) {
        return interaction.reply({ content: '❌ You need Moderate Members permission.', ephemeral: true });
      }

      const targetUser = options.getUser('user');
      const targetMember = await guild.members.fetch(targetUser.id);

      if (!targetMember.communicationDisabledUntil) {
        return interaction.reply({ content: '❌ This user is not muted.', ephemeral: true });
      }

      await targetMember.timeout(null);

      try {
        await targetUser.send(`🔊 You have been unmuted in **${guild.name}**`);
      } catch (e) {
        console.log(`Could not DM ${targetUser.tag}`);
      }

      await logAction(guild, '🔊 Member Unmuted', {
        'User': `${targetUser.tag}`,
        'Moderator': `${user.tag}`
      });

      interaction.reply({
        content: `🔊 **${targetUser.tag}** has been unmuted.`,
        ephemeral: true
      });
    }

    else if (commandName === 'purge') {
      if (!member.permissions.has('MANAGE_MESSAGES')) {
        return interaction.reply({ content: '❌ You need Manage Messages permission.', ephemeral: true });
      }

      const amount = options.getInteger('amount') || 10;

      if (amount < 1 || amount > 100) {
        return interaction.reply({ content: '❌ You can only purge between 1-100 messages.', ephemeral: true });
      }

      const fetched = await interaction.channel.messages.fetch({ limit: amount + 1 });
      await interaction.channel.bulkDelete(fetched);

      await logAction(guild, '🗑️ Messages Purged', {
        'Channel': `${interaction.channel.name}`,
        'Moderator': `${user.tag}`,
        'Messages Deleted': amount
      });

      interaction.reply({
        content: `🗑️ Deleted ${amount} messages.`,
        ephemeral: true
      });
    }

    // ===== HELP COMMANDS =====
    else if (commandName === 'modhelp') {
      const helpEmbed = new EmbedBuilder()
        .setColor(0xFF6B6B)
        .setTitle('🛡️ Moderation Commands')
        .setDescription('Available moderation commands for server admins')
        .addFields(
          { name: '/kick', value: 'Kick a user from the server', inline: false },
          { name: '/ban', value: 'Ban a user from the server', inline: false },
          { name: '/warn', value: 'Warn a user (sends DM)', inline: false },
          { name: '/mute', value: 'Mute a user (timeout)', inline: false },
          { name: '/unmute', value: 'Unmute a user', inline: false },
          { name: '/purge', value: 'Delete messages (1-100)', inline: false }
        )
        .setFooter({ text: 'All commands require appropriate permissions' });

      interaction.reply({ embeds: [helpEmbed], ephemeral: true });
    }

    else if (commandName === 'mshelp') {
      const helpEmbed = new EmbedBuilder()
        .setColor(0x5865F2)
        .setTitle('📩 Messaging Commands')
        .setDescription('Available messaging commands for server admins')
        .addFields(
          { name: '/dm', value: 'Send a DM to a specific user', inline: false },
          { name: '/dm_role', value: 'Send a DM to all members with a role', inline: false },
          { name: '/broadcast', value: 'Send a message to all server members', inline: false },
          { name: '/notice', value: '🛡️ Send an OFFICIAL NOTICE to all members', inline: false }
        )
        .setFooter({ text: 'All commands require Administrator permissions' });

      interaction.reply({ embeds: [helpEmbed], ephemeral: true });
    }
  } catch (error) {
    console.error('Command error:', error);
    interaction.reply({ content: '❌ An error occurred while executing this command.', ephemeral: true }).catch(() => {});
  }
});

client.login(process.env.DISCORD_TOKEN);

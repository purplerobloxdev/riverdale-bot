# Riverdale Bot

A Discord bot built with discord.js that can send and receive direct messages using **slash commands**.

**Slash commands** are Discord's modern command interface - just type `/` and see all available commands with their parameters!

## Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Create a Discord Bot:**
   - Go to [Discord Developer Portal](https://discord.com/developers/applications)
   - Click "New Application"
   - Go to "Bot" tab and click "Add Bot"
   - Copy the token and paste it in `.env` file

3. **Set up environment variables:**
   - Copy `.env.example` to `.env`
   - Add your bot token to the `.env` file
   - (Optional) Add a logs channel ID to log all moderation actions

4. **Enable required intents in Discord Developer Portal:**
   - Go to https://discord.com/developers/applications
   - Select your application
   - Go to **Bot** section on the left
   - Scroll to **PRIVILEGED GATEWAY INTENTS**
   - Enable these toggles:
     - ✅ Message Content Intent
     - ✅ Server Members Intent
   - Then enable **GATEWAY INTENTS** if not already:
     - ✅ Guilds
     - ✅ Direct Messages
     - ✅ Guild Messages
   - **Click "Save Changes"**

5. **Invite bot to server:**
   - Go to OAuth2 > URL Generator
   - Select scopes: `bot`
   - Select permissions: 
     - Send Messages
     - Send Messages in Threads
     - Read Messages/View Channels
   - Use the generated URL to invite the bot

## Running the Bot

```bash
node bot.js
```

**Note:** Slash commands are automatically registered when the bot starts. It may take 1-5 minutes for commands to appear in Discord.

## Features

### Direct Messaging Commands (Slash Commands)
All messages are sent with **professional embeds**:
- `/dm <user> <message>` - Send a formatted DM to a specific user (requires Administrator)
- `/dm_role <role> <message>` - Send a formatted DM to all members with a specific role (requires Administrator)
- `/broadcast <message>` - Send a broadcast message to all users in the server (requires Administrator)
- `/notice <message>` - 🛡️ Send an **OFFICIAL NOTICE** in red with server branding (requires Administrator)

### Moderation Commands (Slash Commands)
All moderation commands require appropriate permissions and notify users via DM:

**Kick & Ban:**
- `/kick <user> [reason]` - Kick a user from the server (requires Kick Members)
- `/ban <user> [reason]` - Ban a user from the server (requires Ban Members)

**Warnings & Muting:**
- `/warn <user> [reason]` - Warn a user with a DM notification (requires Moderate Members)
- `/mute <user> [duration] [reason]` - Mute/timeout a user for X minutes (requires Moderate Members)
- `/unmute <user>` - Remove mute from a user (requires Moderate Members)

**Message Management:**
- `/purge [amount]` - Delete messages in current channel (1-100, default 10, requires Manage Messages)

**Help:**
- `/mshelp` - Shows all messaging commands with descriptions
- `/modhelp` - Shows all moderation commands with descriptions

## File Structure

```
.
├── bot.js              # Main bot file
├── .env                # Environment variables (keep secret!)
├── .env.example        # Template for environment variables
├── package.json        # Project dependencies
└── README.md           # This file
```

## Security Notes

- **Never share your bot token** - Keep it in `.env` and never commit it to version control
- Add `.env` to your `.gitignore` file
- Use environment variables for any sensitive data

## Setting Up Logs Channel

To enable moderation logging, add your logs channel ID to the `.env` file:

1. Create a channel in your Discord server (e.g., `#logs` or `#mod-logs`)
2. Right-click the channel and select "Copy Channel ID"
3. Add it to your `.env`:
   ```
   LOGS_CHANNEL_ID=123456789012345678
   ```
4. The bot will now log all moderation actions to that channel with timestamps and details

If `LOGS_CHANNEL_ID` is not set, logs will only be printed to console.

## Troubleshooting

**Slash commands not appearing:**
- Restart Discord (or wait 5 minutes)
- Slash commands take time to register globally
- Try typing `/` to refresh the command list
- Make sure bot is online in your server

**Bot not responding:**
- Check if bot token is correct in `.env`
- Verify bot has required intents enabled in Developer Portal
- Ensure bot has "Send Messages" permission in the channel/DM
- Check console for error messages

**Can't send DMs:**
- Check if user has DMs enabled
- Verify bot has permission to send DMs
- User might have blocked the bot

## Next Steps

- Add more commands
- Create advanced command handler system
- Add error handling and logging
- Deploy to a hosting service (see DEPLOYMENT.md)


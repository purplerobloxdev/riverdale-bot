# 24/7 Bot Hosting Guide

## Quick Comparison

| Platform | Price | Always-On | Setup Time |
|----------|-------|-----------|-----------|
| **Railway** ⭐ | $5 free credit/month | ✅ Yes | 5 min |
| **Replit** | $7/month | ✅ Yes | 5 min |
| **Render** | Free | ❌ Spins down after 15 min | 10 min |
| **Your PC (PM2)** | Free | ✅ Yes (if PC on) | 3 min |

## Option 1: Railway (RECOMMENDED - Easy & Free Credit) ⭐

Railway gives you $5 free credit/month, which is enough for 24/7 bot hosting!

### Step 1: Push Code to GitHub

1. Go to https://github.com/new and create a new repository called `riverdale-bot`
2. **Choose:** 
   - **Public** ✅ (Recommended) - Easy to deploy, `.env` is protected by `.gitignore`
   - **Private** - More secure but requires extra setup with hosting services
3. In your bot folder, run:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/riverdale-bot.git
   git push -u origin main
   ```

**Important:** Your `.env` file is in `.gitignore`, so your bot token **will NOT** be uploaded to GitHub even if the repo is public. ✅

### Step 2: Deploy to Railway

1. Go to https://railway.app and sign up (use GitHub for easier login)
2. Click **New Project** → **Deploy from GitHub repo**
3. Select your `riverdale-bot` repository
4. Railway auto-detects it's a Node.js project
5. Wait for deployment to complete

### Step 3: Add Environment Variables

1. In Railway dashboard, go to your project
2. Click the service
3. Go to **Variables** tab
4. Add:
   ```
   DISCORD_TOKEN=your_bot_token_here
   LOGS_CHANNEL_ID=your_logs_channel_here
   ```
5. Bot restarts automatically with your variables

✅ **Your bot is now 24/7!**

---

## Option 2: Render (Free but Limited)

⚠️ **WARNING:** Free tier spins down after 15 minutes of inactivity. Your bot will go offline.

To keep it active, you'd need an external service to ping it every 10 minutes (complicated).

### If you want to try Render anyway:

1. Go to https://render.com and sign up with GitHub
2. Click **New +** → **Web Service**
3. Connect your GitHub repo
4. Set:
   - **Start Command**: `node bot.js`
   - **Plan**: Free
5. Add environment variables (DISCORD_TOKEN, LOGS_CHANNEL_ID)
6. Deploy

---

## Option 3: Keep Running on Your PC (PM2)

If you want to keep your bot running 24/7 on your Windows PC without closing terminal:

### Step 1: Install PM2

```bash
npm install -g pm2
```

### Step 2: Start Bot with PM2

```bash
pm2 start bot.js --name "riverdale-bot"
```

### Step 3: Save PM2 Config

```bash
pm2 save
pm2 startup
```

This makes your bot auto-restart on PC reboot.

### Monitor your bot:

```bash
pm2 status              # See if bot is running
pm2 logs riverdale-bot  # View logs
pm2 stop riverdale-bot  # Stop bot
pm2 restart riverdale-bot  # Restart bot
```

⚠️ **Catch:** Your PC must stay ON 24/7 for this to work.

---

## Option 4: Replit (Quick & Easy)

Similar to Railway but slightly less free tier.

1. Go to https://replit.com
2. Click **Create** → **Import from GitHub**
3. Connect your GitHub repo
4. Add secrets (DISCORD_TOKEN, LOGS_CHANNEL_ID)
5. Click **Run**
6. To keep 24/7: Upgrade to Replit Pro ($7/month)

---

## Recommended Setup for YOU: Railway

**Why Railway?**
- ✅ Free $5 credit/month (enough for bot)
- ✅ Truly 24/7 uptime
- ✅ Easy to set up (5 minutes)
- ✅ Auto-redeploys when you push to GitHub
- ✅ Good uptime and reliability

### Quick Railway Setup Summary:

1. **Create GitHub repo** with your bot code
2. **Go to railway.app** → Sign up with GitHub
3. **New Project** → Select your repo
4. **Add variables** (DISCORD_TOKEN, LOGS_CHANNEL_ID)
5. **Done!** Bot runs 24/7

---

## After Deployment

Once your bot is deployed:

1. Invite it to your server (if not already)
2. Check it's online in Discord
3. Test a slash command: `/help` or `/mshelp`
4. Make updates by pushing to GitHub - Railway auto-redeploys!

---

## Troubleshooting

**Bot won't connect:**
- Check DISCORD_TOKEN is correct
- Check bot intents in Discord Developer Portal
- Check logs in your hosting dashboard

**Bot keeps going offline:**
- You're probably on Render free tier (spins down)
- Switch to Railway instead

**Need to update code:**
- Make changes locally
- `git add . && git commit -m "Update"` 
- `git push`
- Hosting auto-redeploys!

---

## Next: Get Started with Railway NOW!

👉 Visit https://railway.app and deploy your bot in 5 minutes!

## Keeping Bot Active (Free Tier Limitation)

**⚠️ Important**: Render's free tier **spins down after 15 minutes** of no incoming traffic, which means your bot will disconnect.

### To avoid this, you have 2 options:

**Option A: Use a Cron Job (Free)**
1. Create a `uptime-kuma` or similar monitoring service (free)
2. Have it ping your Render service every 10 minutes
3. This keeps the bot "awake"

**Option B: Upgrade to Paid Plan ($7/month)**
- Upgrade to Render's **Standard** plan for true 24/7 uptime
- Select your service → **Settings** → **Plan** → **Standard**

### Better Alternative: Railway or Replit

If free 24/7 is important:
- **Railway**: $5 free credit/month (enough for basic bot) at https://railway.app
- **Replit**: $7/month for always-on (or use for free with limitations)

## Updating Your Bot

To update your bot after deployment:

1. Make changes locally
2. Push to GitHub:
   ```bash
   git add .
   git commit -m "Description of changes"
   git push
   ```
3. Render automatically redeploys

## Troubleshooting

**Bot won't connect:**
- Check `DISCORD_TOKEN` is correct in Render environment
- Check bot token hasn't expired/been regenerated
- Check Discord intents are enabled in Developer Portal

**Bot keeps disconnecting:**
- You're on free tier and it's spinning down
- Upgrade plan or use Railway/Replit

**Need logs:**
- View Render logs in Dashboard → your service → **Logs** tab

## Future: Switching to Railway (Recommended)

Railway offers better free tier for 24/7 bots. To switch:
1. Go to https://railway.app
2. Connect your GitHub
3. Create new project from your repo
4. Add environment variables
5. Deploy

That's it! Railway is simpler and better for always-on bots.

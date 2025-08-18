import { Client, GatewayIntentBits } from 'discord.js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Create Discord client
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

// Bot ready event
client.on('ready', () => {
  console.log(`✅ Bot logged in as ${client.user.tag}`);
  
  // Get channel
  const channelId = process.env.DISCORD_CHANNEL_ID;
  const channel = client.channels.cache.get(channelId);
  
  if (channel) {
    console.log(`✅ Found channel: ${channel.name} (${channel.id})`);
    
    // Send test message
    channel.send('🤖 **Arbitrage Bot Test**\n\n✅ Bot is connected and working!\n\nThis is a test message to verify the bot can send messages to this channel.')
      .then(() => {
        console.log('✅ Test message sent successfully!');
        console.log('\n🎉 Bot is working correctly!');
        console.log('\n📋 Next steps:');
        console.log('1. The bot can connect to Discord');
        console.log('2. The bot can find your channel');
        console.log('3. The bot can send messages');
        console.log('\nYou can now run the full arbitrage bot with: npm start');
        
        // Disconnect after 5 seconds
        setTimeout(() => {
          console.log('\n🔄 Disconnecting test bot...');
          client.destroy();
          process.exit(0);
        }, 5000);
      })
      .catch(error => {
        console.error('❌ Error sending message:', error.message);
        console.log('\n🔧 Troubleshooting:');
        console.log('1. Check if bot has "Send Messages" permission');
        console.log('2. Check if bot can view the channel');
        console.log('3. Check if bot role has proper permissions');
        client.destroy();
        process.exit(1);
      });
  } else {
    console.error('❌ Channel not found!');
    console.log('Available channels:');
    client.channels.cache.forEach(channel => {
      if (channel.type === 0) { // Text channel
        console.log(`  - ${channel.name}: ${channel.id}`);
      }
    });
    console.log('\n🔧 Make sure:');
    console.log('1. Your DISCORD_CHANNEL_ID is correct');
    console.log('2. The bot is invited to your server');
    console.log('3. The bot can see the channel');
    client.destroy();
    process.exit(1);
  }
});

// Error handling
client.on('error', (error) => {
  console.error('❌ Discord error:', error.message);
  process.exit(1);
});

// Login
client.login(process.env.DISCORD_TOKEN)
  .then(() => {
    console.log('🔄 Attempting to connect to Discord...');
  })
  .catch(error => {
    console.error('❌ Login failed:', error.message);
    console.log('\n🔧 Check your .env file:');
    console.log('1. DISCORD_TOKEN is correct');
    console.log('2. DISCORD_CHANNEL_ID is correct');
    console.log('3. No extra spaces or characters');
    process.exit(1);
  });

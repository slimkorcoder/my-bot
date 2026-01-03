const {
    Client,
    GatewayIntentBits,
    REST,
    Routes,
    SlashCommandBuilder,
    EmbedBuilder
} = require('discord.js');
const fs = require('fs');
const path = require('path');
const readline = require('readline');
const https = require('https');

const FN_FILE = path.join(__dirname, 'accounts.js');
const ROCKSTAR_FILE = path.join(__dirname, 'rockstarAccounts.js');
const ROBLOX_FILE = path.join(__dirname, 'robloxAccounts.js');

let fortniteAccounts = require('./accounts');
let rockstarAccounts = require('./rockstarAccounts');
let robloxAccounts = require('./robloxAccounts');

const GUILD_ID = '1455739751272419581';
const ADMIN_IDS = ['1332361397064958033'];

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

rl.question('Paste bot token: ', async (TOKEN) => {
    rl.close();

    const client = new Client({ intents: [GatewayIntentBits.Guilds] });

    // ---------- SLASH COMMANDS ----------
    const commands = [
        new SlashCommandBuilder()
            .setName('fgen')
            .setDescription('Generate a Fortnite account'),

        new SlashCommandBuilder()
            .setName('rockstar')
            .setDescription('Generate a Rockstar Games account'),

        new SlashCommandBuilder()
            .setName('roblox')
            .setDescription('Generate a Roblox account'),

        new SlashCommandBuilder()
            .setName('stock')
            .setDescription('Show current stock'),

        new SlashCommandBuilder()
            .setName('addbulk')
            .setDescription('Bulk add Fortnite accounts')
            .addStringOption(o =>
                o.setName('data')
                    .setDescription('Paste Fortnite accounts')
                    .setRequired(false)
            )
            .addAttachmentOption(o =>
                o.setName('file')
                    .setDescription('Upload .txt file with Fortnite accounts')
                    .setRequired(false)
            ),

        new SlashCommandBuilder()
            .setName('addrockstar')
            .setDescription('Bulk add Rockstar accounts')
            .addStringOption(o =>
                o.setName('data')
                    .setDescription('Paste Rockstar accounts')
                    .setRequired(false)
            )
            .addAttachmentOption(o =>
                o.setName('file')
                    .setDescription('Upload .txt file with Rockstar accounts')
                    .setRequired(false)
            ),

        new SlashCommandBuilder()
            .setName('addroblox')
            .setDescription('Bulk add Roblox accounts')
            .addStringOption(o =>
                o.setName('data')
                    .setDescription('Paste Roblox accounts')
                    .setRequired(false)
            )
            .addAttachmentOption(o =>
                o.setName('file')
                    .setDescription('Upload .txt file with Roblox accounts')
                    .setRequired(false)
            )
    ].map(cmd => cmd.toJSON());

    client.once('ready', async () => {
        console.log(`Logged in as ${client.user.tag}`);
        const rest = new REST({ version: '10' }).setToken(TOKEN);
        await rest.put(
            Routes.applicationGuildCommands(client.user.id, GUILD_ID),
            { body: commands }
        );
        console.log('Slash commands registered.');
    });

    // ---------- HELPERS ----------
    function save(file, data) {
        fs.writeFileSync(file, `module.exports = ${JSON.stringify(data, null, 4)};`);
    }

    function parseAccounts(raw, target, file) {
        const lines = raw.split(/\r?\n/);
        let added = 0;

        for (const line of lines) {
            const t = line.trim();
            if (!t) continue;

            const m = t.match(/(.+?)([:|, ]+)(.+)/);
            if (!m) continue;

            target.push({
                email: m[1].trim(),
                password: m[3].trim()
            });
            added++;
        }

        save(file, target);
        return added;
    }

    function handleBulk(interaction, target, file, name) {
        if (!ADMIN_IDS.includes(interaction.user.id)) {
            return interaction.reply({ content: '❌ No permission.', ephemeral: true });
        }

        const text = interaction.options.getString('data');
        const upload = interaction.options.getAttachment('file');

        if (!text && !upload) {
            return interaction.reply({ content: 'Provide text or a .txt file.', ephemeral: true });
        }

        if (upload) {
            if (!upload.name.endsWith('.txt')) {
                return interaction.reply({ content: 'Only .txt files allowed.', ephemeral: true });
            }

            const temp = path.join(__dirname, 'temp.txt');
            const stream = fs.createWriteStream(temp);

            https.get(upload.url, res => {
                res.pipe(stream);
                stream.on('finish', () => {
                    stream.close();
                    const content = fs.readFileSync(temp, 'utf8');
                    fs.unlinkSync(temp);

                    const added = parseAccounts(content, target, file);
                    interaction.reply({ content: `✅ Added ${added} ${name} accounts.`, ephemeral: true });
                });
            });
        } else {
            const added = parseAccounts(text, target, file);
            interaction.reply({ content: `✅ Added ${added} ${name} accounts.`, ephemeral: true });
        }
    }

    // ---------- INTERACTIONS ----------
    client.on('interactionCreate', async interaction => {
        if (!interaction.isChatInputCommand()) return;

        if (interaction.commandName === 'fgen') {
            if (!fortniteAccounts.length)
                return interaction.reply({ content: 'No Fortnite accounts left.', ephemeral: true });

            const acc = fortniteAccounts.shift();
            save(FN_FILE, fortniteAccounts);

            await interaction.user.send({
                embeds: [new EmbedBuilder()
                    .setTitle('Fortnite Accoun  | may not work')
                    .addFields(
                        { name: 'Email', value: acc.email },
                        { name: 'Password', value: acc.password }
                    )
                ]
            });
            interaction.reply({ content: 'Check your DMs.', ephemeral: true });
        }

        if (interaction.commandName === 'rockstar') {
            if (!rockstarAccounts.length)
                return interaction.reply({ content: 'No Rockstar accounts left.', ephemeral: true });

            const acc = rockstarAccounts.shift();
            save(ROCKSTAR_FILE, rockstarAccounts);

            await interaction.user.send({
                embeds: [new EmbedBuilder()
                    .setTitle('Rockstar Games Account | may not work')
                    .addFields(
                        { name: 'Email', value: acc.email },
                        { name: 'Password', value: acc.password }
                    )
                ]
            });
            interaction.reply({ content: 'Check your DMs.', ephemeral: true });
        }

        if (interaction.commandName === 'roblox') {
            if (!robloxAccounts.length)
                return interaction.reply({ content: 'No Roblox accounts left.', ephemeral: true });

            const acc = robloxAccounts.shift();
            save(ROBLOX_FILE, robloxAccounts);

            await interaction.user.send({
                embeds: [new EmbedBuilder()
                    .setTitle('Roblox Account | may not work')
                    .addFields(
                        { name: 'Username / Email', value: acc.email },
                        { name: 'Password', value: acc.password }
                    )
                ]
            });
            interaction.reply({ content: 'Check your DMs.', ephemeral: true });
        }

        if (interaction.commandName === 'stock') {
            interaction.reply({
                content:
`📦 **Stock**
🎮 Fortnite: ${fortniteAccounts.length}
⭐ Rockstar: ${rockstarAccounts.length}
🟦 Roblox: ${robloxAccounts.length}`,
                ephemeral: true
            });
        }

        if (interaction.commandName === 'addbulk')
            handleBulk(interaction, fortniteAccounts, FN_FILE, 'Fortnite');

        if (interaction.commandName === 'addrockstar')
            handleBulk(interaction, rockstarAccounts, ROCKSTAR_FILE, 'Rockstar');

        if (interaction.commandName === 'addroblox')
            handleBulk(interaction, robloxAccounts, ROBLOX_FILE, 'Roblox');
    });

    client.login(TOKEN);
});

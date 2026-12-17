require('http').createServer((req,res)=>{res.end('Alchemist Bot Online')}).listen(process.env.PORT||3000);
const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys');
const fs = require('fs');
const config = JSON.parse(fs.readFileSync('./config.json'));
const handleFun = require('./fun.cjs');
const ownerJid = config.ownerNumber + '@s.whatsapp.net';
let settings = { statusView: true, viewOnce: true, antidelete: true, antideleteStatus: true, alwaysOnline: true, autotyping: false, autoreco: false, masssweep: true, blockCalls: true };
try { settings = { ...settings, ...JSON.parse(fs.readFileSync('./settings.json')) }; } catch(e){}
const saveSettings = () => fs.writeFileSync('./settings.json', JSON.stringify(settings, null, 2));
async function start() {
  const { state, saveCreds } = await useMultiFileAuthState('auth_info');
  const sock = makeWASocket({ auth: state, printQRInTerminal: false, browser: ['Alchemist','Chrome','1.0'] });
  sock.ev.on('creds.update', saveCreds);
  if (!sock.authState.creds.registered) {
    setTimeout(async () => {
      try {
        let code = await sock.requestPairingCode(config.ownerNumber);
        console.log('\nPairing Code for +' + config.ownerNumber + ': ' + code);
      } catch(e){ console.log('Pairing imeshindikana:', e.message); }
    }, 3000);
  }
  sock.ev.on('connection.update', ({ connection, lastDisconnect }) => {
    if (connection === 'open') console.log('Alchemist Ime-link!');
    if (connection === 'close') {
      let r = lastDisconnect?.error?.output?.statusCode;
      if (r !== DisconnectReason.loggedOut) start();
    }
  });
  sock.ev.on('call', async (calls) => {
    if (!settings.blockCalls) return;
    for (let c of calls) { try { await sock.rejectCall(c.id, c.from); } catch(e){} }
  });
  sock.ev.on('messages.upsert', async ({ messages }) => {
    for (let m of messages) { if (m.key.remoteJid === 'status@broadcast') { try { await sock.readMessages([m.key]); console.log('Viewed status'); } catch(e){} } } const msg = messages[0]; if (!msg.message) return;
const from = msg.key.remoteJid;
    const text = msg.message?.conversation || msg.message?.extendedTextMessage?.text || "";
    const sender = msg.key.participant || msg.key.remoteJid;
    const isOwner = true; // self-bot fix LID
    if (settings.statusView && from === 'status@broadcast') { try { await sock.readMessages([msg.key]); } catch(e){} return; }
    if (!isOwner) return;
    if (settings.autotyping) await sock.sendPresenceUpdate('composing', from);
    if (settings.autoreco) await sock.sendPresenceUpdate('recording', from);
    if (settings.alwaysOnline) await sock.sendPresenceUpdate('available', from);
    let handled = await handleFun(sock, msg, config, settings).catch(()=>false);
    if (handled) return;
    if (!text.startsWith(',')) return;
    const args = text.slice(1).trim().split(' ');
    const cmd = args[0].toLowerCase();
    const reply = (t) => sock.sendMessage(from, { text: t }, { quoted: msg });
    const toggle = async (key, val) => { if (val === 'on') settings[key] = true; if (val === 'off') settings[key] = false; saveSettings(); await reply(`${key}: ${settings[key] ? 'on' : 'off'}`); };
    if (cmd === 'ping') return reply('Pong! Alchemist iko live');
    if (cmd === 'jid') return reply('JID: ' + from);
    if (cmd === 'groups') { let g = await sock.groupFetchAllParticipating(); return reply('Groups: ' + Object.keys(g).length); }
    if (cmd === 'sticker') return reply('Tuma picha na caption ,sticker');
    if (cmd === 'vv') return reply('Tuma View Once - View Once: ' + (settings.viewOnce ? 'on' : 'off'));
    if (cmd === 'online') return toggle('alwaysOnline', args[1]);
    if (cmd === 'antidelete') return toggle('antidelete', args[1]);
    if (cmd === 'antideletestatus') return toggle('antideleteStatus', args[1]);
    if (cmd === 'autotyping') return toggle('autotyping', args[1]);
    if (cmd === 'autoreco') return toggle('autoreco', args[1]);
    if (cmd === 'viewonce') return toggle('viewOnce', args[1]);
    if (cmd === 'statusview') return toggle('statusView', args[1]);
    if (cmd === 'masssweep') return toggle('masssweep', args[1]);
    if (cmd === 'sweepexit') return reply('Sweepexit: ' + (args[1] || 'weka groupJid'));
    if (cmd === 'save') return reply('Saved');
    if (cmd === 'call') return toggle('blockCalls', args[1]);
  });
}
start();


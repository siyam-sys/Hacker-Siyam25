const fs = require("fs");
const path = require("path");
const request = require("request");

module.exports.config = {
  name: "ffvideo",
  version: "13.0.0",
  hasPermssion: 0,
  credits: "𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍",
  description: "random ffvideo",
  commandCategory: "sigma",
  usages: "ffvideo | ffvideo <number> | ffvideo unban <id>",
  cooldowns: 0
};

const videoList = [
  "https://i.imgur.com/gX1UC6Z.mp4",
  "https://i.imgur.com/XOZHscf.mp4",
  "https://i.imgur.com/oSea5n7.mp4",
  "https://i.imgur.com/sdYiLgj.mp4",
  "https://i.imgur.com/ARtdo3y.mp4",
  "https://i.imgur.com/ehShfsH.mp4",
  "https://i.imgur.com/96od2AY.mp4",
  "https://i.imgur.com/yPsoM7y.mp4",
  "https://i.imgur.com/Z6yzxVr.mp4",
  "https://i.imgur.com/wpTyRAk.mp4",
  "https://i.imgur.com/vfnCCEJ.mp4",
  "https://i.imgur.com/mMls0Lw.mp4",
  "https://i.imgur.com/hcmsiAt.mp4",
  "https://i.imgur.com/ovOe6Ld.mp4",
  "https://i.imgur.com/u9a1wC5.mp4",
  "https://i.imgur.com/lovWQSe.mp4",
  "https://i.imgur.com/P4L6u20.mp4",
  "https://i.imgur.com/bEcPmra.mp4",
  "https://i.imgur.com/2sD8aOo.mp4",
  "https://i.imgur.com/P9Ih9qX.mp4",
  "https://i.imgur.com/wDccwCw.mp4",
  "https://i.imgur.com/wvO12h7.mp4",
  "https://i.imgur.com/2EPpIwc.mp4",
  "https://i.imgur.com/e7NGkxO.mp4",
  "https://i.imgur.com/X1x55j0.mp4",
  "https://i.imgur.com/rczUIjt.mp4",
  "https://i.imgur.com/i2JUOos.mp4",
  "https://i.imgur.com/ljCsOaB.mp4",
  "https://i.imgur.com/7afYjRL.mp4",
  "https://i.imgur.com/WqnDkow.mp4"
];

const CACHE_DIR = path.join(__dirname, "cache", "sigmaboy_cache");
const DATA_FILE = path.join(__dirname, "cache", "sigmaboy_data.json");
try {
  fs.mkdirSync(CACHE_DIR, { recursive: true });
} catch (e) {}

function loadBanned() {
  try {
    const data = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
    return data.banned || {};
  } catch (e) {
    return {};
  }
}

function saveBanned() {
  try {
    fs.writeFileSync(
      DATA_FILE,
      JSON.stringify({ banned: global.client.sigmaboyBanned }, null, 2)
    );
  } catch (e) {}
}

if (!global.client.sigmaboySpamTracker) global.client.sigmaboySpamTracker = {};
if (!global.client.sigmaboyBanned) global.client.sigmaboyBanned = loadBanned();
if (!global.client.sigmaboyCooldown) global.client.sigmaboyCooldown = {};
if (!global.client.sigmaboyLast) global.client.sigmaboyLast = {};

function toBoldFont(text) {
  const normal = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  const bold = Array.from("𝐀𝐁𝐂𝐃𝐄𝐅𝐆𝐇𝐈𝐉𝐊𝐋𝐌𝐍𝐎𝐏𝐐𝐑𝐒𝐓𝐔𝐕𝐖𝐗𝐘𝐙𝐚𝐛𝐜𝐝𝐞𝐟𝐠𝐡𝐢𝐣𝐤𝐥𝐦𝐧𝐨𝐩𝐪𝐫𝐬𝐭𝐮𝐯𝐰𝐱𝐲𝐳𝟎𝟏𝟐𝟑𝟒𝟓𝟔𝟕𝟖𝟗");
  return Array.from(String(text || "")).map(ch => {
    const i = normal.indexOf(ch);
    return i > -1 ? bold[i] : ch;
  }).join("");
}

function buildFrame(lines) {
  return (
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
${lines.map(l => `» ${l}`).join("\n")}
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`
  );
}

function isAdmin(id) {
  const cfg = global.config || {};
  const list = [].concat(cfg.ADMINBOT || [], cfg.OPERATOR || []).map(String);
  return list.includes(String(id));
}

function pickIndex(threadID) {
  if (videoList.length <= 1) return 0;
  const last = global.client.sigmaboyLast[threadID];
  let idx;
  do {
    idx = Math.floor(Math.random() * videoList.length);
  } while (idx === last);
  global.client.sigmaboyLast[threadID] = idx;
  return idx;
}

function downloadVideo(url, dest) {
  return new Promise((resolve, reject) => {
    const tmp = `${dest}.${Date.now()}.tmp`;
    const ws = fs.createWriteStream(tmp);

    const fail = (err) => {
      try { ws.destroy(); } catch (e) {}
      try { fs.unlinkSync(tmp); } catch (e) {}
      reject(err);
    };

    const req = request(url);
    req.on("response", (res) => {
      if (res.statusCode !== 200) {
        req.abort();
        fail(new Error("HTTP " + res.statusCode));
      }
    });
    req.on("error", fail);
    ws.on("error", fail);
    ws.on("close", () => {
      try {
        if (!fs.existsSync(tmp)) return;
        if (fs.statSync(tmp).size === 0) return fail(new Error("Empty file"));
        fs.renameSync(tmp, dest);
        resolve();
      } catch (e) {
        fail(e);
      }
    });
    req.pipe(ws);
  });
}

async function getVideoFile(index) {
  const url = videoList[index];
  const file = path.join(CACHE_DIR, path.basename(url));
  if (fs.existsSync(file) && fs.statSync(file).size > 0) return file;
  await downloadVideo(url, file);
  return file;
}

function checkUser(api, threadID, replyID, senderID) {
  if (isAdmin(senderID)) return true;

  const now = Date.now();

  if (global.client.sigmaboyBanned[senderID]) {
    api.sendMessage(
      buildFrame([
        `🚫 আপনি ${toBoldFont("BANNED")} আছেন`,
        `⚠️ এই কমান্ড ব্যবহার করতে পারবেন না`,
        `🆔 𝐈𝐃: ${toBoldFont(senderID)}`
      ]),
      threadID,
      replyID
    );
    return false;
  }

  if (!global.client.sigmaboySpamTracker[senderID]) {
    global.client.sigmaboySpamTracker[senderID] = [];
  }
  global.client.sigmaboySpamTracker[senderID] = global.client.sigmaboySpamTracker[senderID]
    .filter(t => now - t < 60000);
  global.client.sigmaboySpamTracker[senderID].push(now);

  if (global.client.sigmaboySpamTracker[senderID].length > 5) {
    global.client.sigmaboyBanned[senderID] = true;
    saveBanned();
    api.sendMessage(
      buildFrame([
        `🚫 ${toBoldFont("SPAM DETECTED")}`,
        `⚠️ ১ মিনিটে ${toBoldFont("5")}-এর বেশি কমান্ড দিয়েছেন`,
        `🔨 আপনাকে ${toBoldFont("BANNED")} করা হয়েছে`
      ]),
      threadID,
      replyID
    );
    return false;
  }

  const lastUsed = global.client.sigmaboyCooldown[senderID] || 0;
  const remaining = 15 - Math.floor((now - lastUsed) / 1000);

  if (remaining > 0) {
    api.sendMessage(
      buildFrame([
        "⏳ কুলডাউন চালু আছে",
        `⏱️ ${toBoldFont(`${remaining}s`)} পর আবার চেষ্টা করুন`
      ]),
      threadID,
      replyID
    );
    return false;
  }
  global.client.sigmaboyCooldown[senderID] = now;
  return true;
}

async function sendVideo(api, threadID, replyID, senderID, index) {
  try {
    const file = await getVideoFile(index);
    const bodyText = buildFrame([
      `🎬 ${toBoldFont("Sigma Boy Video")}`,
      `🔢 নম্বর: ${toBoldFont(`${index + 1}/${videoList.length}`)}`
    ]);

    api.sendMessage(
      { body: bodyText, attachment: fs.createReadStream(file) },
      threadID,
      (err) => {
        if (err) return;
      },
      replyID
    );
  } catch (e) {
    api.sendMessage(
      buildFrame([
        "❌ ভিডিও ডাউনলোড ব্যর্থ হয়েছে",
        `🔁 ${toBoldFont("Try again")}`
      ]),
      threadID,
      replyID
    );
  }
}

module.exports.run = async function ({ api, event, args }) {
  const { threadID, messageID, senderID } = event;

  if (args && args[0] && args[0].toLowerCase() === "unban") {
    if (!isAdmin(senderID)) {
      return api.sendMessage(
        buildFrame([
          `❌ শুধু ${toBoldFont("Admin")} আনব্যান করতে পারবে`,
          "🔒 অনুমতি নেই"
        ]),
        threadID,
        messageID
      );
    }
    const target = args[1];
    if (!target) {
      return api.sendMessage(
        buildFrame([
          "⚠️ সঠিক নিয়ম ব্যবহার করুন",
          `📌 ${toBoldFont("sigmaboy unban <user id>")}`
        ]),
        threadID,
        messageID
      );
    }
    if (!global.client.sigmaboyBanned[target]) {
      return api.sendMessage(
        buildFrame([
          "ℹ️ এই ইউজার ব্যান করা নেই",
          `🆔 𝐈𝐃: ${toBoldFont(target)}`
        ]),
        threadID,
        messageID
      );
    }
    delete global.client.sigmaboyBanned[target];
    delete global.client.sigmaboySpamTracker[target];
    delete global.client.sigmaboyCooldown[target];
    saveBanned();
    return api.sendMessage(
      buildFrame([
        `✅ ${toBoldFont("Unbanned")}`,
        `🆔 𝐈𝐃: ${toBoldFont(target)}`
      ]),
      threadID,
      messageID
    );
  }

  if (videoList.length === 0) {
    return api.sendMessage(
      buildFrame([
        "⚠️ কোনো ভিডিও যুক্ত করা হয়নি",
        `📂 ${toBoldFont("Video list")} খালি`
      ]),
      threadID,
      messageID
    );
  }

  let index = null;
  if (args && args[0]) {
    const n = parseInt(args[0], 10);
    if (isNaN(n) || n < 1 || n > videoList.length) {
      return api.sendMessage(
        buildFrame([
          "❌ ভুল নম্বর দিয়েছেন",
          `🔢 ${toBoldFont(`1`)} থেকে ${toBoldFont(`${videoList.length}`)} এর মধ্যে লিখুন`
        ]),
        threadID,
        messageID
      );
    }
    index = n - 1;
  }

  if (!checkUser(api, threadID, messageID, senderID)) return;

  if (index === null) {
    index = pickIndex(threadID);
  } else {
    global.client.sigmaboyLast[threadID] = index;
  }

  await sendVideo(api, threadID, messageID, senderID, index);
};

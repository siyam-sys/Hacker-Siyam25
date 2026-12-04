const fs = require("fs-extra");
const path = require("path");
const axios = require("axios");

module.exports.config = {
  name: "sigma",
  version: "1.3.0",
  hasPermssion: 0,
  credits: "𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍",
  description: "Sigma Attitude Video",
  commandCategory: "Video",
  usages: "sigma",
  cooldowns: 5,
  dependencies: {
    "axios": "",
    "fs-extra": ""
  }
};

const LINKS = [
  "https://i.imgur.com/8sHM2J9.mp4",
  "https://i.imgur.com/0T0g9FM.mp4",
  "https://i.imgur.com/MpbxZ6H.mp4",
  "https://i.imgur.com/QBPgnPo.mp4",
  "https://i.imgur.com/p8hsZGn.mp4",
  "https://i.imgur.com/PMRxDxn.mp4",
  "https://i.imgur.com/5xoQ2BX.mp4",
  "https://i.imgur.com/awQDVnp.mp4",
  "https://i.imgur.com/oASqo3W.mp4",
  "https://i.imgur.com/91iwAjC.mp4",
  "https://i.imgur.com/nhIyCLK.mp4",
  "https://i.imgur.com/QDZrSQe.mp4",
  "https://i.imgur.com/jzsPtVU.mp4",
  "https://i.imgur.com/2q4zxkb.mp4",
  "https://i.imgur.com/QwirofD.mp4",
  "https://i.imgur.com/aLTUk1s.mp4",
  "https://i.imgur.com/pAWp7pZ.mp4",
  "https://i.imgur.com/Wdm7cEy.mp4",
  "https://i.imgur.com/wlODXWS.mp4",
  "https://i.imgur.com/Gl1FKx8.mp4",
  "https://i.imgur.com/AK1slO1.mp4",
  "https://i.imgur.com/cVozsr0.mp4",
  "https://i.imgur.com/wWB16bB.mp4",
  "https://i.imgur.com/6j38Yae.mp4",
  "https://i.imgur.com/bmh61Gw.mp4",
  "https://i.imgur.com/MvFLaMG.mp4",
  "https://i.imgur.com/VD5DHR0.mp4",
  "https://i.imgur.com/0VtAZEy.mp4",
  "https://i.imgur.com/tlmdTK5.mp4",
  "https://i.imgur.com/jrYsuf3.mp4"
];

const MOODS = [
  "𝐀𝐭𝐭𝐢𝐭𝐮𝐝𝐞 𝐌𝐨𝐝𝐞 😎",
  "𝐒𝐚𝐯𝐚𝐠𝐞 𝐕𝐢𝐛𝐞𝐬 🔥",
  "𝐒𝐢𝐥𝐞𝐧𝐭 𝐊𝐢𝐥𝐥𝐞𝐫 🖤",
  "𝐋𝐨𝐧𝐞 𝐖𝐨𝐥𝐟 🐺",
  "𝐊𝐢𝐧𝐠 𝐌𝐢𝐧𝐝𝐬𝐞𝐭 👑"
];

const MAX_SIZE = 25 * 1024 * 1024;
const MAX_TRIES = 6;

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

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildCaption(index, total) {
  return buildFrame([
    `😈 ${toBoldFont("SIGMA VIDEO")}`,
    `🎬 ভিডিও: ${toBoldFont(`${index}/${total}`)}`,
    `⚡ মুড: ${pick(MOODS)}`
  ]);
}

function download(url, dest) {
  return axios({
    url,
    method: "GET",
    responseType: "stream",
    timeout: 60000,
    maxRedirects: 5,
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Linux; Android 11) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36",
      "Referer": "https://imgur.com/",
      "Accept": "video/mp4,video/*;q=0.9,*/*;q=0.8"
    }
  }).then((res) => {
    const type = String(res.headers["content-type"] || "");
    if (!type.includes("video")) {
      res.data.destroy();
      throw new Error("Not a video (content-type: " + type + ")");
    }

    const len = parseInt(res.headers["content-length"] || "0", 10);
    if (len > MAX_SIZE) {
      res.data.destroy();
      throw new Error("File too large: " + len);
    }

    return new Promise((resolve, reject) => {
      const writer = fs.createWriteStream(dest);
      let received = 0;
      let failed = false;

      const fail = (err) => {
        if (failed) return;
        failed = true;
        try { res.data.destroy(); } catch (e) {}
        try { writer.destroy(); } catch (e) {}
        reject(err);
      };

      res.data.on("data", (chunk) => {
        received += chunk.length;
        if (received > MAX_SIZE) fail(new Error("File too large (stream)"));
      });

      res.data.pipe(writer);
      writer.on("finish", () => { if (!failed) resolve(); });
      writer.on("error", fail);
      res.data.on("error", fail);
    });
  });
}

module.exports.run = async ({ api, event }) => {
  const { threadID, messageID } = event;
  const cacheDir = path.join(__dirname, "cache");
  fs.ensureDirSync(cacheDir);

  const videoPath = path.join(cacheDir, `sigma_${Date.now()}_${threadID}.mp4`);

  const cleanup = () => {
    try {
      if (fs.existsSync(videoPath)) fs.unlinkSync(videoPath);
    } catch (e) {}
  };

  const waitMsg = await new Promise((resolve) =>
    api.sendMessage(
      buildFrame([
        `⏳ ${toBoldFont("Sigma")} ভিডিও লোড হচ্ছে`,
        "⏱️ একটু অপেক্ষা করুন"
      ]),
      threadID,
      (err, info) => resolve(err ? null : info)
    )
  );

  const pool = shuffle(LINKS).slice(0, MAX_TRIES);
  let usedUrl = null;

  for (const url of pool) {
    try {
      await download(url, videoPath);
      const size = fs.statSync(videoPath).size;
      if (size > 0 && size <= MAX_SIZE) {
        usedUrl = url;
        break;
      }
      cleanup();
    } catch (err) {
      cleanup();
    }
  }

  if (waitMsg && waitMsg.messageID) {
    try { api.unsendMessage(waitMsg.messageID); } catch (e) {}
  }

  if (!usedUrl) {
    return api.sendMessage(
      buildFrame([
        `❌ ${toBoldFont("Sigma")} ভিডিও পাঠানো যায়নি`,
        "🔁 আবার চেষ্টা করুন"
      ]),
      threadID,
      messageID
    );
  }

  const caption = buildCaption(LINKS.indexOf(usedUrl) + 1, LINKS.length);

  api.sendMessage(
    {
      body: caption,
      attachment: fs.createReadStream(videoPath)
    },
    threadID,
    () => {
      cleanup();
    },
    messageID
  );
};

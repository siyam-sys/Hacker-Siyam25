module.exports.config = {
  name: "rip",
  version: "1.0.3",
  hasPermssion: 0,
  credits: "𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍",
  description: "scooby doo template memes",
  commandCategory: "Picture",
  usages: "[@mention]",
  cooldowns: 5,
  dependencies: {
    "fs-extra": "",
    "axios": "",
    "canvas": ""
  }
};

function toBold(str) {
  return String(str ?? "").replace(/[A-Za-z0-9]/g, (ch) => {
    const code = ch.charCodeAt(0);
    if (code >= 65 && code <= 90) return String.fromCodePoint(0x1d400 + (code - 65));
    if (code >= 97 && code <= 122) return String.fromCodePoint(0x1d41a + (code - 97));
    if (code >= 48 && code <= 57) return String.fromCodePoint(0x1d7ce + (code - 48));
    return ch;
  });
}

module.exports.run = async ({ event, api }) => {
  const fs = global.nodemodule["fs-extra"];
  const axios = global.nodemodule["axios"];
  const canvas = global.nodemodule["canvas"];

  const TEMPLATES = [
    {
      url: "https://i.imgur.com/MjSL6yI.jpeg",
      ref: { w: 1083, h: 1452 },
      avatar: { x: 78, y: 1010, size: 300 }
    }
  ];

  const tpl = TEMPLATES[Math.floor(Math.random() * TEMPLATES.length)];
  const cacheDir = __dirname + "/cache";
  const outputPath = cacheDir + "/rip_" + Date.now() + ".jpg";

  try {
    fs.ensureDirSync(cacheDir);

    const targetUserId =
      Object.keys(event.mentions || {})[0] ||
      (event.type === "message_reply" && event.messageReply && event.messageReply.senderID) ||
      event.senderID;

    const templateRes = await axios.get(tpl.url, {
      responseType: "arraybuffer",
      headers: { "User-Agent": "Mozilla/5.0" }
    });
    const templateImage = await canvas.loadImage(Buffer.from(templateRes.data));

    let picData;
    try {
      const picRes = await axios.get(
        `https://graph.facebook.com/${targetUserId}/picture?width=512&height=512&access_token=6628568379%7Cc1e620fa708a1d5696fb991c1bde5662`,
        { responseType: "arraybuffer", headers: { "User-Agent": "Mozilla/5.0" } }
      );
      picData = picRes.data;
    } catch (e) {
      const info = await new Promise((resolve, reject) =>
        api.getUserInfo(targetUserId, (err, res) => (err ? reject(err) : resolve(res)))
      );
      const thumb = info[targetUserId] && info[targetUserId].thumbSrc;
      const r2 = await axios.get(thumb, { responseType: "arraybuffer" });
      picData = r2.data;
    }

    const avatar = await canvas.loadImage(Buffer.from(picData));
    const cv = canvas.createCanvas(templateImage.width, templateImage.height);
    const ctx = cv.getContext("2d");
    ctx.drawImage(templateImage, 0, 0);

    const k = templateImage.width / tpl.ref.w;
    const ax = tpl.avatar.x * k;
    const ay = tpl.avatar.y * (templateImage.height / tpl.ref.h);
    const as = tpl.avatar.size * k;

    ctx.save();
    ctx.beginPath();
    ctx.arc(ax + as / 2, ay + as / 2, as / 2, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(avatar, ax, ay, as, as);
    ctx.restore();

    fs.writeFileSync(outputPath, cv.toBuffer("image/jpeg"));

    return api.sendMessage(
      {
        body:
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» তুই একটা বদল
মাথায় গোবর-গু ছাড়া কিছু নাই🤣😹
» 🆔 𝐔𝐈𝐃: ${toBold(targetUserId)}
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
        attachment: fs.createReadStream(outputPath)
      },
      event.threadID,
      () => {
        try {
          fs.unlinkSync(outputPath);
        } catch (e) {}
      },
      event.messageID
    );
  } catch (error) {
    try {
      fs.unlinkSync(outputPath);
    } catch (e) {}
    return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ❌ ${toBold("Error")}: ${toBold(error.message)}
» 🔁 আবার চেষ্টা করুন
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
      event.threadID,
      event.messageID
    );
  }
};

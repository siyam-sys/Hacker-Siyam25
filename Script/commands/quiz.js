const axios = require("axios");

module.exports.config = {
  name: "quiz",
  version: "2.4.0",
  hasPermssion: 0,
  credits: "𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍",
  description: "বাংলা কুইজ গেম (ফ্রি + কয়েন সিস্টেম)",
  usePrefix: false,
  commandCategory: "Game",
  usages: "quiz [h]",
  cooldowns: 5,
  dependencies: {
    "axios": ""
  }
};

const MAX_ATTEMPTS = 3;

function toBold(str) {
  return String(str ?? "").replace(/[A-Za-z0-9]/g, (ch) => {
    const code = ch.charCodeAt(0);
    if (code >= 65 && code <= 90) return String.fromCodePoint(0x1d400 + (code - 65));
    if (code >= 97 && code <= 122) return String.fromCodePoint(0x1d41a + (code - 97));
    if (code >= 48 && code <= 57) return String.fromCodePoint(0x1d7ce + (code - 48));
    return ch;
  });
}

module.exports.run = async function ({ api, event, args }) {
  const { threadID, messageID, senderID } = event;

  if (args[0] && args[0].toLowerCase() === "h") {
    return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» 🧠 কুইজ গাইড
» ➤ কমান্ড: ${toBold("quiz")}
» ➤ সঠিক উত্তর: +${toBold("500")} কয়েন 💰
» ➤ ভুল উত্তর: কোনো কয়েন কাটা যাবে না ❌
» ➤ ${toBold("0")} কয়েন থাকলেও খেলতে পারবে 🎉
» ➤ চেষ্টার সুযোগ: ${toBold("3")} বার (${toBold("3")} বার ভুলে মেসেজ ডিলিট)
» ⚡ শুভকামনা
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
      threadID,
      messageID
    );
  }

  try {
    const res = await axios.get(
      "https://rubish-apihub.onrender.com/rubish/quiz-api?category=Bangla&apikey=rubish69"
    );
    const data = res.data;

    if (!data || !data.question || !data.answer) {
      throw new Error("Quiz data invalid");
    }

    const quizText =
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» 🧠 বাংলা কুইজ
» 📌 প্রশ্ন: ${data.question}
» ${toBold("A")}) ${toBold(data.A)}
» ${toBold("B")}) ${toBold(data.B)}
» ${toBold("C")}) ${toBold(data.C)}
» ${toBold("D")}) ${toBold(data.D)}
» ✍️ রিপ্লাই দিন: ${toBold("A / B / C / D")}
» 🎯 সুযোগ: ${toBold("3")} বার
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`;

    return api.sendMessage(quizText, threadID, (err, info) => {
      if (err || !info) return;

      global.client.handleReply.push({
        name: module.exports.config.name,
        messageID: info.messageID,
        author: senderID,
        answer: String(data.answer).trim().toUpperCase(),
        attemptsLeft: MAX_ATTEMPTS,
        wrongCount: 0
      });
    }, messageID);
  } catch (e) {
    return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ❌ কুইজ লোড করা যায়নি
» 🔁 পরে আবার চেষ্টা করুন
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
      threadID,
      messageID
    );
  }
};

module.exports.handleReply = async function ({
  api,
  event,
  handleReply,
  Currencies,
  Users
}) {
  const { senderID, threadID, messageID, body } = event;

  if (String(senderID) !== String(handleReply.author)) return;

  const userAnswer = String(body || "").trim().toUpperCase();

  if (!["A", "B", "C", "D"].includes(userAnswer)) {
    return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ⚠️ শুধুমাত্র ${toBold("A / B / C / D")} লিখে উত্তর দিন
» 🎯 বাকি সুযোগ: ${toBold(handleReply.attemptsLeft)} বার
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
      threadID,
      messageID
    );
  }

  try {
    const name = await Users.getNameUser(senderID);
    const mention = [{ id: senderID, tag: name }];

    if (userAnswer === String(handleReply.answer).toUpperCase()) {
      try {
        await api.unsendMessage(handleReply.messageID);
      } catch (e) {}

      await Currencies.increaseMoney(senderID, 500);
      const userData = await Currencies.getData(senderID);
      const money = (userData && userData.money) ?? 0;

      const idx = global.client.handleReply.findIndex(
        (e) => e.messageID === handleReply.messageID
      );
      if (idx !== -1) global.client.handleReply.splice(idx, 1);

      return api.sendMessage(
        {
          body:
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» 🎉 অভিনন্দন ${toBold(name)}
» ✅ আপনার উত্তর সঠিক
» 💰 পেয়েছেন: +${toBold("500")} কয়েন
» 🏦 মোট ব্যালেন্স: ${toBold(money)} কয়েন
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
          mentions: mention
        },
        threadID,
        messageID
      );
    }

    handleReply.wrongCount = (handleReply.wrongCount || 0) + 1;
    handleReply.attemptsLeft = Math.max(0, MAX_ATTEMPTS - handleReply.wrongCount);

    if (handleReply.wrongCount >= MAX_ATTEMPTS) {
      try {
        await api.unsendMessage(handleReply.messageID);
      } catch (e) {}

      const idx = global.client.handleReply.findIndex(
        (e) => e.messageID === handleReply.messageID
      );
      if (idx !== -1) global.client.handleReply.splice(idx, 1);

      return api.sendMessage(
        {
          body:
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ❌ দুঃখিত ${toBold(name)}
» 🗑️ ${toBold("3")} বার
» 🌚 ভুল হওয়ায় কুইজটি ডিলিট করা হয়েছে
» ✅ সঠিক উত্তর ছিল: ${toBold(handleReply.answer)}
» ⚡ কোনো কয়েন কাটা হয়নি
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
          mentions: mention
        },
        threadID,
        messageID
      );
    }

    return api.sendMessage(
      {
        body:
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ❌ দুঃখিত ${toBold(name)}, উত্তর ভুল হয়েছে
» 🎯 বাকি সুযোগ: ${toBold(handleReply.attemptsLeft)} বার
» ✍️ আবার রিপ্লাই দিন: ${toBold("A / B / C / D")}
» ⚡ কোনো কয়েন কাটা হয়নি
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
        mentions: mention
      },
      threadID,
      messageID
    );
  } catch (err) {
    return api.sendMessage(
`» 👑 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍 👑
───────────────
» ❌ উত্তর যাচাই করতে 
» ☺️ সমস্যা হয়েছে
» 🔁 আবার চেষ্টা করুন
───────────────
» 🧚‍♀️ ‿𝗡𝗜𝗝𝗛𝗨𝗠 𝗖𝗛𝗔𝗧𝗕𝗢𝗧`,
      threadID,
      messageID
    );
  }
};

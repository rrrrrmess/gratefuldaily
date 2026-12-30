'use strict';
/* 每日一句：只收錄查證過出處的句子。
   text = 顯示的中文（或中文原文）；original = 原文（泰戈爾英文、村上春樹日文等）；
   author / source 顯示在句子下方小字。 */
const QUOTES = [
  /* ===== RM（金南俊）===== */
  { text: '也許我昨天犯了錯，但昨天的我仍是我。今天的我，就是帶著所有缺點的我。', original: "Maybe I made a mistake yesterday, but yesterday's me is still me. I am who I am today, with all my faults.", author: 'RM（金南俊）', source: '聯合國大會演講（2018）' },
  { text: '我有許多缺點，也有許多恐懼，但我會盡力擁抱自己，並一點一點開始愛自己。', original: "I have many faults and I have many fears, but I am going to embrace myself as hard as I can, and I'm starting to love myself, little by little.", author: 'RM（金南俊）', source: '聯合國大會演講（2018）' },
  { text: '我是人，真的會緊張，有時也會被所有能量弄得沮喪、甚至被吞沒。但我努力面對，因為我熱愛音樂。', author: 'RM（金南俊）', source: 'Rolling Stone 對談（2022）' },

  /* ===== 李俊昊 ===== */
  { text: '比起一定要做什麼了不起的事，我領悟到平凡生活的珍貴——就像走在路上看見陽光，心情便好起來的那種感受。自己能健康地活著，本身就是非常值得感謝的事。', author: '李俊昊', source: '《釜山日報》專訪（2018）' },
  { text: '拍攝時常經歷身心艱難的狀況，我開始覺得，痛苦也應該要分享出來。', author: '李俊昊', source: '《釜山日報》專訪（2018）' },
  { text: '日子艱難時，你依靠身邊的人；是他們陪你撐過去。', author: '李俊昊', source: 'The Korea Herald 專訪（2025）' },

  /* ===== 權志龍 ===== */
  { text: '以前我總想戰勝困難，現在就只是認輸，不再試著戰勝它。', author: '權志龍', source: 'tvN《劉QUIZ ON THE BLOCK》（2024）' },
  { text: '從二十多歲至今已過了約十年，我把自己稍微輕輕放下了。所以心情總是像風一樣清爽。', author: '權志龍', source: 'tvN《劉QUIZ ON THE BLOCK》（2024）' },
  { text: '藝術家不只能創作藝術，也能活出為世界帶來幸福與和平的人生。', author: '權志龍', source: 'JusPeace 基金會成立說明（2024）' },

  /* ===== 泰戈爾（英文＋中文）===== */
  { text: '如果你因錯過太陽而流淚，你也會錯過星星。', original: 'If you shed tears when you miss the sun, you also miss the stars.', author: '泰戈爾', source: '《漂鳥集》' },
  { text: '每個孩子來到世上，都帶來一個訊息：上帝對人類還沒有失望。', original: 'Every child comes with the message that God is not yet discouraged of man.', author: '泰戈爾', source: '《漂鳥集》' },
  { text: '當我在一天將盡時站在你面前，你會看見我的傷疤，知道我曾受傷，也曾痊癒。', original: "When I stand before thee at the day's end thou shalt see my scars and know that I had my wounds and also my healing.", author: '泰戈爾', source: '《漂鳥集》' },

  /* ===== 村上春樹（日文＋中文）===== */
  { text: '世上不存在完美的文章，就像不存在完美的絕望一樣。', original: '完璧な文章などといったものは存在しない。完璧な絶望が存在しないようにね。', author: '村上春樹', source: '《聽風的歌》' },
  { text: '如果有一道又高又堅固的牆，和一顆撞上去就會碎的蛋，我永遠站在蛋的那一邊。', original: '高く強固な壁とそれに打ち砕かれる卵があるなら、私は常に卵の側に立つ。', author: '村上春樹', source: '耶路撒冷獎受獎演說（2009）' },
  { text: '有希望的地方，必定也有試煉。', original: '希望があるところには必ず試練があるものだから。', author: '村上春樹', source: '《1Q84》' },

  /* ===== 吉本芭娜娜 ===== */
  { text: '我想，這世上我最喜歡的地方是廚房。', original: '私がこの世でいちばん好きな場所は台所だと思う。', author: '吉本芭娜娜', source: '《廚房》' },
  { text: '沒事的、沒事的，總有一天會走出這裡。', original: '大丈夫、大丈夫、いつかはここを抜ける日がやってくる。', author: '吉本芭娜娜', source: '《月影》' },
  { text: '倒楣事找上門的機率永遠不會變，也不是自己能決定的。所以其他事情，就乾脆徹底地、拼命地明亮起來吧。', author: '吉本芭娜娜', source: '《滿月——廚房2》' },

  /* ===== 太宰治 ===== */
  { text: '人常常被希望欺騙，但同樣地，也會被「絕望」這個觀念欺騙。', original: '人間は、しばしば希望にあざむかれるが、しかし、また『絶望』という観念にも同様にあざむかれる事がある。', author: '太宰治', source: '《潘朵拉之匣》' },
  { text: '可是，相信它一定會來、明天一定會來，然後睡去，這樣就好吧。', original: 'けれども、きっと来る、あすは来る、と信じて寝るのがいいのでしょう。', author: '太宰治', source: '《女生徒》' },
  { text: '再見了，讀者。若還有命，他日再會。打起精神走下去，不要絕望。', original: 'さらば読者よ、命あらばまた他日。元気で行こう。絶望するな。', author: '太宰治', source: '《津輕》' },

  /* ===== 櫻桃子（《櫻桃小丸子》作者）===== */
  { text: '想做的事做不了的時期，正是找到真正夢想的絕佳機會。', original: 'やりたい事がやれない時期は、本当の夢が見つけられる絶好のチャンスです。', author: '櫻桃子', source: '《櫻桃小丸子》第4卷卷末短篇' },
  { text: '每天，有多少人，就發生多少不同的事。沒有相同的一天，連一瞬都沒有。', original: '毎日、人の数だけ違う事が起こっている。同じ日なんて無い。一瞬も無い。', author: '櫻桃子', source: '《ひとりずもう》後記' },
  { text: '這30年間，有很多好事，也有很多辛苦的事，但我作為作家，度過了非常幸福的歲月。感激不盡。', author: '櫻桃子', source: '出道30週年留言（2014）' },

  /* ===== 羽生結弦 ===== */
  { text: '願能成為某個人的光。', original: '誰かの光になれるように。', author: '羽生結弦', source: '2021世界花式滑冰團體錦標賽留言' },
  { text: '我希望能傳遞希望，也希望看這場演出的人，能帶著笑容回家。', author: '羽生結弦', source: 'notte stellata 2025 聲明' },
  { text: '對於徹夜努力、讓今天的演出得以實現的每一個人，我只有感謝。', author: '羽生結弦', source: 'RE_PRAY 冰演受訪（2023）' },

  /* ===== 歐巴馬 ===== */
  { text: '我說的不是盲目樂觀……我說的是更實在的東西。', author: '歐巴馬', source: '民主黨全國代表大會主題演講（2004）' },
  { text: '相信未見之事，相信前方有更好的日子。', original: 'The belief in things not seen; the belief that there are better days ahead.', author: '歐巴馬', source: '民主黨全國代表大會主題演講（2004）' },
  { text: '今天我們齊聚於此，是因為我們選擇了希望而非恐懼，選擇了同心協力而非衝突與不和。', original: 'We have chosen hope over fear, unity of purpose over conflict and discord.', author: '歐巴馬', source: '總統就職演說（2009）' },

  /* ===== 蔡康永 ===== */
  { text: '很多人說要做自己，只是說著玩的。先弄清自己是怎麼回事，才可能開始做自己啊。', author: '蔡康永', source: '《蔡康永的情商課：為你自己活一次》' },
  { text: '情緒，就是我們當下的自己。想要高情商，就要做到適合與平衡，而不是極端的壓抑情緒，或極端的放任情緒。', author: '蔡康永', source: '《蔡康永的情商課：為你自己活一次》' },
  { text: '太多人活得太費力，我想為大家、包括我自己，找到比較省力、又能活得更舒服、也更滿足的方法。', author: '蔡康永', source: '《你願意，人生就會值得：蔡康永的情商課3》' },

  /* ===== 榮格 ===== */
  { text: '沒有陰影，就沒有光；沒有不完美，心靈就沒有完整。', author: '榮格', source: '《心理學與煉金術》' },
  { text: '人不是靠想像光的形象而覺醒，而是靠使黑暗變得有意識。', author: '榮格', source: '《煉金術研究・哲學之樹》' },
  { text: '向外看的人做夢；向內看的人醒來。', author: '榮格', source: '《榮格書信集（1916年致 Fanny Bowditch）》' },

  /* ===== 尼采 ===== */
  { text: '殺不死我的，使我更強大。', author: '尼采', source: '《偶像的黃昏》' },
  { text: '我想越來越學會把事物中必然的部分看作美；這樣，我就會成為使事物變美的人之一。', author: '尼采', source: '《快樂的科學》' },
  { text: '我告訴你們：人心中必須仍有混沌，才能誕生一顆舞動的星。', author: '尼采', source: '《查拉圖斯特拉如是說》' },

  /* ===== 柏拉圖 ===== */
  { text: '任何工作的開始，都是最重要的部分。', author: '柏拉圖', source: '《理想國》' },
  { text: '未經省察的人生，不值得人去活。', author: '柏拉圖', source: '《申辯篇》' },
  { text: '愛可以概括地說，是對善的永恆擁有的愛。', author: '柏拉圖', source: '《會飲篇》' },

  /* ===== 其他作者 ===== */
  { text: '阻礙行動的，反而推動行動；擋在路上的，成為道路本身。', author: '馬可・奧理略', source: '《沉思錄》' },
  { text: '「希望」是長著羽毛的東西，棲息在靈魂裡。', original: '“Hope” is the thing with feathers that perches in the soul.', author: '艾蜜莉・狄金生', source: '《Hope is the thing with feathers》' },
  { text: '現在，先活在問題之中吧。也許有一天，你會在不知不覺間，活進答案裡。', author: '里爾克', source: '《給青年詩人的信》' },
  { text: '合抱之木，生於毫末；九層之臺，起於累土；千里之行，始於足下。', author: '老子', source: '《道德經》' },
  { text: '莫聽穿林打葉聲，何妨吟嘯且徐行。', author: '蘇軾', source: '《定風波》' },
  { text: '一切都可以從人身上奪走，只剩一樣：人在任何處境中選擇自己態度的最後自由。', author: '維克多・法蘭克', source: '《活出意義來》' },
  { text: '樂觀是引向成就的信念；沒有希望，什麼也做不成。', author: '海倫・凱勒', source: '《樂觀》' },
  { text: '不輸給雨，不輸給風；不輸給雪，也不輸給夏日的酷暑。', original: '雨ニモマケズ　風ニモマケズ　雪ニモ夏ノ暑サニモマケヌ', author: '宮澤賢治', source: '《雨ニモマケズ》' },
  { text: '如果一個人自信地朝夢想的方向前進，努力過他所想像的生活，他將遇見平常時刻意想不到的成功。', author: '梭羅', source: '《湖濱散記》' },
  { text: '我住在「可能性」裡——一棟比散文更美的房子。', original: 'I dwell in Possibility — a fairer house than Prose.', author: '艾蜜莉・狄金生', source: '《I dwell in Possibility》' },
  { text: '仰望星辰的運行，彷彿與它們同行。', author: '馬可・奧理略', source: '《沉思錄》' },
  { text: '但願人長久，千里共嬋娟。', author: '蘇軾', source: '《水調歌頭》' },
  { text: '我已經不怕那樣大的黑暗了。我一定會去尋找大家真正的幸福。', original: '僕もうあんな大きな闇の中だって怖くない。きっとみんなの本当の幸を探しに行く。', author: '宮澤賢治', source: '《銀河鐵道之夜》' },
  { text: '知足者富，強行者有志。', author: '老子', source: '《道德經》' },
  { text: '簡化，再簡化。', original: 'Simplify, simplify.', author: '梭羅', source: '《湖濱散記》' },
  { text: '天生我材必有用，千金散盡還復來。', author: '李白', source: '《將進酒》' },
  { text: '採菊東籬下，悠然見南山。', author: '陶淵明', source: '《飲酒・其五》' },
  { text: '悲觀的人從未發現星星的祕密，也未曾航向未知的土地。', author: '海倫・凱勒', source: '《樂觀》' },
  { text: '行到水窮處，坐看雲起時。', author: '王維', source: '《終南別業》' }
];

/* 以台灣時間日期為種子挑選：同一天固定同一句，過午夜才換。
   用與池大小互質的步長跳選，整池輪完才重複，連續兩天必不相同。 */
function quoteDayNumber(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return Math.floor(Date.UTC(y, m - 1, d) / 86400000);
}
function quoteIndexForDate(dateStr, poolSize) {
  const n = poolSize || QUOTES.length;
  const day = quoteDayNumber(dateStr);
  let step = 29;
  const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
  while (gcd(step, n) !== 1) step += 1;
  return (((day * step + 13) % n) + n) % n;
}
function quoteForDate(dateStr) {
  return QUOTES[quoteIndexForDate(dateStr)];
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { QUOTES, quoteForDate, quoteIndexForDate, quoteDayNumber };
}

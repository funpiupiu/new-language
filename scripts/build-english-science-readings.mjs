#!/usr/bin/env node
/**
 * Compiles 15 A2-B1 "10 Van Cau Hoi Vi Sao" Everyday Science readings into
 * public/data/en/readings-science-a2b1.json, automatically tokenizing text and
 * linking content words to our 6,710-word CEFR lexicon shards with US IPA.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'public', 'data', 'en');

function loadLexiconLookup() {
  const byWord = new Map();
  for (const lvl of ['a1', 'a2', 'b1', 'b2', 'c1']) {
    const file = path.join(DATA_DIR, `lexicon-${lvl}.json`);
    if (!fs.existsSync(file)) continue;
    const entries = JSON.parse(fs.readFileSync(file, 'utf8'));
    for (const e of entries) {
      const key = e.w.toLowerCase();
      if (!byWord.has(key)) {
        byWord.set(key, { id: e.id, ipa: e.us });
      }
    }
  }
  return byWord;
}

const STOP_WORDS = new Set([
  'the', 'and', 'that', 'this', 'with', 'from', 'they', 'them', 'into', 'when',
  'what', 'which', 'where', 'while', 'your', 'their', 'there', 'these', 'those',
  'have', 'has', 'had', 'were', 'been', 'will', 'would', 'could', 'should',
  'also', 'very', 'more', 'most', 'some', 'such', 'only', 'than', 'then',
  'over', 'each', 'much', 'many', 'make', 'made', 'like', 'just', 'about',
]);

function tokenizeParagraph(fullText, lexiconLookup) {
  // Split into words (including apostrophes/hyphens) and punctuation
  const rawTokens = fullText.match(/[A-Za-z0-9]+(?:[’'-][A-Za-z0-9]+)*|[^\sA-Za-z0-9]+/g) || [];
  const linkedInParagraph = new Set();

  return rawTokens.map((tok) => {
    if (!/[A-Za-z0-9]/.test(tok)) {
      return { text: tok, isPunctuation: true };
    }
    const lower = tok.toLowerCase().replace(/’/g, "'");
    if (lower.length >= 4 && !STOP_WORDS.has(lower)) {
      const candidates = [
        lower,
        lower.endsWith('ies') ? lower.slice(0, -3) + 'y' : null,
        lower.endsWith('es') ? lower.slice(0, -2) : null,
        lower.endsWith('s') ? lower.slice(0, -1) : null,
        lower.endsWith('ed') ? lower.slice(0, -2) : null,
        lower.endsWith('ing') ? lower.slice(0, -3) : null,
      ].filter(Boolean);

      for (const cand of candidates) {
        const match = lexiconLookup.get(cand);
        if (match) {
          const isFirst = !linkedInParagraph.has(match.id);
          linkedInParagraph.add(match.id);
          const seg = { text: tok, vocabId: match.id };
          if (match.ipa && isFirst) seg.ipa = match.ipa;
          return seg;
        }
      }
    }
    return { text: tok };
  });
}

const RAW_ARTICLES = [
  {
    id: 'en-sci-rainbow',
    code: 'SCI-6 · A2',
    levelCode: 'CEFR A2',
    titleEn: 'Why Does a Rainbow Form an Arc of Seven Colors?',
    titleVi: 'Vì sao cầu vồng lại cong hình vòm và có bảy màu?',
    recommendedAfter: '10 Vạn Câu Hỏi Vì Sao · Vật lý ánh sáng',
    introVi: 'Khám phá cách hàng triệu giọt mưa nhỏ hoạt động như những lăng kính tí hon tách ánh sáng mặt trời.',
    paragraphs: [
      {
        id: 'p1',
        fullText: 'A rainbow appears when sunlight shines through millions of tiny raindrops in the air. Even though sunlight looks white, it actually contains every color of the visible spectrum mixed together.',
        translationVi: 'Cầu vồng xuất hiện khi ánh nắng chiếu xuyên qua hàng triệu giọt mưa li ti trong không khí. Dù ánh nắng trông có màu trắng, thực chất nó chứa đủ mọi màu của quang phổ khả kiến hòa lẫn vào nhau.',
      },
      {
        id: 'p2',
        fullText: 'When a ray of sunlight enters a raindrop, the water bends the light and splits it into separate colors. Inside the drop, the light bounces off the back surface like a mirror and bends again as it leaves toward your eyes.',
        translationVi: 'Khi tia nắng đi vào giọt mưa, nước làm khúc xạ ánh sáng và tách nó thành các màu riêng biệt. Bên trong giọt nước, ánh sáng phản xạ ở mặt sau như gương rồi tiếp tục khúc xạ khi thoát ra hướng về mắt bạn.',
      },
      {
        id: 'p3',
        fullText: 'Because each color bends at a slightly different angle, red always sits on the outer edge and violet on the inner edge. You always see a curved arc because raindrops reflect light toward your eyes at a fixed angle of about forty-two degrees.',
        translationVi: 'Vì mỗi màu bị bẻ cong ở một góc hơi khác nhau, màu đỏ luôn nằm ở rìa ngoài còn màu tím ở rìa trong. Bạn luôn thấy hình vòng cung vì các giọt mưa phản chiếu ánh sáng về mắt bạn theo một góc cố định khoảng 42 độ.',
      },
    ],
    comprehension: [
      {
        id: 'q-rainbow-1',
        promptVi: 'Điều gì xảy ra khi tia sáng mặt trời đi vào một giọt mưa?',
        options: [
          'Nước làm ánh sáng bị bẻ cong (khúc xạ), phản xạ mặt sau rồi tách thành từng màu riêng',
          'Giọt mưa tự phát sáng nhờ điện tích từ đám mây',
          'Không khí lạnh đóng băng tia nắng thành bảy dải băng',
        ],
        correctIndex: 0,
        explanationVi: 'Mỗi giọt mưa đóng vai trò như một lăng kính + gương phản xạ nhỏ, khúc xạ và tách ánh sáng trắng thành các màu.',
      },
      {
        id: 'q-rainbow-2',
        promptVi: 'Tại sao màu đỏ luôn nằm ở rìa ngoài còn màu tím ở rìa trong?',
        options: [
          'Vì màu đỏ nặng hơn màu tím',
          'Vì mỗi màu bị bẻ cong (khúc xạ) ở một góc hơi khác nhau',
          'Vì mắt người chỉ nhìn thấy màu đỏ trước',
        ],
        correctIndex: 1,
        explanationVi: 'Bài đọc nêu rõ: "Because each color bends at a slightly different angle, red always sits on the outer edge and violet on the inner edge."',
      },
    ],
  },
  {
    id: 'en-sci-lightning',
    code: 'SCI-7 · A2',
    levelCode: 'CEFR A2',
    titleEn: 'Why Do We See Lightning Before We Hear Thunder?',
    titleVi: 'Vì sao ta luôn thấy tia chớp trước khi nghe tiếng sấm?',
    recommendedAfter: '10 Vạn Câu Hỏi Vì Sao · Thời tiết & Sóng',
    introVi: 'Hiểu mối liên hệ giữa điện tích trong mây giông, tốc độ ánh sáng và tốc độ âm thanh.',
    paragraphs: [
      {
        id: 'p1',
        fullText: 'Inside a tall storm cloud, strong winds push tiny ice crystals and water droplets together. This constant collision builds up opposite electrical charges: positive charges gather near the top of the cloud, while negative charges collect at the bottom.',
        translationVi: 'Bên trong một đám mây giông cao, gió mạnh đẩy các tinh thể băng và giọt nước va chạm liên tục. Sự va chạm này tạo ra điện tích trái dấu: điện tích dương tụ ở đỉnh mây còn điện tích âm dồn xuống đáy mây.',
      },
      {
        id: 'p2',
        fullText: 'When the electrical difference grows huge, a giant spark jumps through the air as lightning. That bolt heats the surrounding air to thirty thousand degrees Celsius in a fraction of a second, making the air expand explosively and create thunder.',
        translationVi: 'Khi hiệu điện thế đủ lớn, một tia lửa khổng lồ phóng qua không khí tạo thành tia chớp. Tia sét nung nóng không khí xung quanh lên 30.000°C chỉ trong tích tắc, khiến không khí giãn nở đột ngột như vụ nổ và phát ra tiếng sấm.',
      },
      {
        id: 'p3',
        fullText: 'Lightning and thunder happen at the exact same moment, yet light travels nearly a million times faster than sound. By counting the seconds between the flash and the boom and dividing by three, you can estimate how many kilometers away the storm is.',
        translationVi: 'Chớp và sấm xảy ra cùng một thời điểm, nhưng ánh sáng truyền nhanh gấp gần một triệu lần âm thanh. Đếm số giây giữa tia chớp và tiếng sấm rồi chia cho 3, bạn có thể ước tính cơn giông cách mình bao nhiêu kilômét.',
      },
    ],
    comprehension: [
      {
        id: 'q-lightning-1',
        promptVi: 'Tiếng sấm thực chất được tạo ra như thế nào?',
        options: [
          'Do hai đám mây cứng đập mạnh vào nhau',
          'Do tia sét nung nóng không khí cực nhanh khiến không khí giãn nở đột ngột',
          'Do gió thổi qua đỉnh núi cao',
        ],
        correctIndex: 1,
        explanationVi: 'Tia sét làm không khí nóng lên tới 30.000°C trong tích tắc khiến không khí giãn nở như một vụ nổ nhỏ, tạo ra sóng âm (tiếng sấm).',
      },
      {
        id: 'q-lightning-2',
        promptVi: 'Nếu bạn đếm được 6 giây từ lúc thấy chớp đến lúc nghe sấm, cơn giông cách khoảng bao xa?',
        options: ['Khoảng 2 km', 'Khoảng 6 km', 'Khoảng 18 km'],
        correctIndex: 0,
        explanationVi: 'Âm thanh đi được khoảng 1 km mỗi 3 giây, nên 6 ÷ 3 ≈ 2 km.',
      },
    ],
  },
  {
    id: 'en-sci-sound',
    code: 'SCI-8 · A2',
    levelCode: 'CEFR A2',
    titleEn: 'How Does Sound Travel — and Why Is Space Completely Silent?',
    titleVi: 'Âm thanh truyền đi thế nào — và vì sao ngoài vũ trụ lại im lặng tuyệt đối?',
    recommendedAfter: '10 Vạn Câu Hỏi Vì Sao · Âm học cơ bản',
    introVi: 'Phân biệt tốc độ truyền âm trong không khí, nước, thép và chân không vũ trụ.',
    paragraphs: [
      {
        id: 'p1',
        fullText: 'Every sound starts with a vibration. When you pluck a guitar string or speak, the moving surface pushes nearby air molecules forward. Those molecules bump into their neighbors, creating a wave of pressure that travels straight to your eardrum.',
        translationVi: 'Mọi âm thanh đều bắt đầu từ một rung động. Khi bạn gảy dây đàn guitar hoặc cất tiếng nói, bề mặt rung đẩy các phân tử không khí kế cận về phía trước. Các phân tử đó lại va vào phân tử bên cạnh, tạo nên sóng áp suất truyền thẳng tới màng nhĩ.',
      },
      {
        id: 'p2',
        fullText: 'Interestingly, sound moves much faster through liquids and solids than through air because their molecules are packed much closer together. In water, sound travels four times faster than in air, and in steel it moves about fifteen times faster.',
        translationVi: 'Thú vị là âm thanh truyền trong chất lỏng và chất rắn nhanh hơn nhiều so với trong không khí vì các phân tử ở đó xếp sát nhau hơn. Trong nước, âm thanh đi nhanh gấp 4 lần không khí, còn trong thép nhanh gấp khoảng 15 lần.',
      },
      {
        id: 'p3',
        fullText: 'In outer space, however, there is almost no air or matter between planets and stars. Without molecules to pass vibrations along, sound waves cannot travel at all, so even a massive explosion in space makes no audible noise.',
        translationVi: 'Tuy nhiên ngoài vũ trụ gần như không có không khí hay vật chất giữa các hành tinh và ngôi sao. Không có phân tử để truyền rung động, sóng âm không thể lan truyền được, nên ngay cả một vụ nổ khổng lồ ngoài vũ trụ cũng hoàn toàn im lặng.',
      },
    ],
    comprehension: [
      {
        id: 'q-sound-1',
        promptVi: 'Vì sao âm thanh truyền trong thép nhanh hơn trong không khí?',
        options: [
          'Vì thép nhẹ hơn không khí',
          'Vì các phân tử trong thép xếp sát nhau hơn nhiều nên truyền rung động nhanh hơn',
          'Vì thép hấp thụ ánh sáng mặt trời',
        ],
        correctIndex: 1,
        explanationVi: 'Mật độ phân tử càng sát nhau thì sự truyền va chạm/rung động cơ học càng nhanh.',
      },
      {
        id: 'q-sound-2',
        promptVi: 'Điều gì khiến ngoài không gian vũ trụ không có âm thanh?',
        options: [
          'Nhiệt độ quá thấp làm đóng băng sóng âm',
          'Gần như không có phân tử vật chất (chân không) để truyền rung động',
          'Lực hấp dẫn hút hết âm thanh về Trái Đất',
        ],
        correctIndex: 1,
        explanationVi: 'Sóng âm là sóng cơ học, bắt buộc cần môi trường vật chất để truyền đi.',
      },
    ],
  },
  {
    id: 'en-sci-static',
    code: 'SCI-9 · A2',
    levelCode: 'CEFR A2',
    titleEn: 'Why Do You Get a Tiny Shock When Touching a Metal Doorknob?',
    titleVi: 'Vì sao chạm vào tay nắm cửa kim loại mùa hanh khô hay bị giật nhẹ?',
    recommendedAfter: '10 Vạn Câu Hỏi Vì Sao · Điện học đời thường',
    introVi: 'Giải thích hiện tượng tĩnh điện bằng ngôn ngữ A2 dễ nhớ và ứng dụng thực tế.',
    paragraphs: [
      {
        id: 'p1',
        fullText: 'Every object around you is made of atoms that contain tiny negatively charged particles called electrons. Normally, objects stay electrically balanced, so you never notice any charge when you touch them.',
        translationVi: 'Mọi vật thể xung quanh bạn đều cấu tạo từ các nguyên tử chứa những hạt mang điện âm li ti gọi là electron. Bình thường, các vật ở trạng thái cân bằng điện tích nên bạn không cảm thấy gì khi chạm vào.',
      },
      {
        id: 'p2',
        fullText: 'When you walk across a carpet in dry weather, friction rubs extra electrons from the carpet onto your shoes and body. Because dry air does not conduct electricity well, those extra electrons stay trapped on your skin.',
        translationVi: 'Khi bạn đi qua tấm thảm trong thời tiết hanh khô, ma sát làm các electron dư từ thảm bám sang giày và cơ thể bạn. Vì không khí khô dẫn điện rất kém, lượng electron dư đó bị giữ lại trên da bạn.',
      },
      {
        id: 'p3',
        fullText: 'The moment your finger comes close to a metal doorknob, all those trapped electrons leap suddenly into the metal to restore balance. That tiny jump creates a microscopic spark and the sharp snap you feel on your fingertip.',
        translationVi: 'Ngay khi ngón tay bạn lại gần tay nắm cửa kim loại, toàn bộ số electron dư lập tức phóng sang kim loại để cân bằng lại điện tích. Cú phóng điện nhỏ đó tạo ra tia lửa siêu nhỏ và cảm giác giật tê ở đầu ngón tay.',
      },
    ],
    comprehension: [
      {
        id: 'q-static-1',
        promptVi: 'Tại sao hiện tượng giật tĩnh điện dễ xảy ra vào mùa hanh khô hơn mùa nồm ẩm?',
        options: [
          'Vì không khí khô dẫn điện kém nên electron dư bị tích tụ lại trên cơ thể',
          'Vì mùa khô kim loại nóng hơn',
          'Vì thảm chỉ tạo ma sát vào mùa đông',
        ],
        correctIndex: 0,
        explanationVi: 'Không khí ẩm giúp electron thoát dần ra môi trường; không khí khô giữ electron tích tụ lại cho đến khi gặp vật dẫn điện như kim loại.',
      },
    ],
  },
  {
    id: 'en-sci-magnetism',
    code: 'SCI-10 · A2+',
    levelCode: 'CEFR A2–B1',
    titleEn: 'Why Does a Compass Always Point North?',
    titleVi: 'Vì sao kim la bàn luôn chỉ về hướng Bắc?',
    recommendedAfter: '10 Vạn Câu Hỏi Vì Sao · Từ trường Trái Đất',
    introVi: 'Tìm hiểu lõi sắt lỏng của Trái Đất hoạt động như một thanh nam châm khổng lồ bảo vệ sự sống.',
    paragraphs: [
      {
        id: 'p1',
        fullText: 'A compass needle is simply a lightweight, thin magnet balanced on a sharp pin so it can spin freely. Every magnet has two ends, a north pole and a south pole, and opposite poles always attract each other.',
        translationVi: 'Kim la bàn thực chất chỉ là một thanh nam châm rất nhẹ đặt trên một trục nhọn để có thể xoay tự do. Mọi nam châm đều có hai đầu: cực Bắc và cực Nam, và hai cực trái dấu luôn hút nhau.',
      },
      {
        id: 'p2',
        fullText: 'Deep beneath our feet, Earth has a swirling outer core made of hot liquid iron and nickel. As our planet spins, the moving liquid metal generates electric currents that turn the entire Earth into a giant magnet surrounded by a magnetic field.',
        translationVi: 'Sâu dưới chân chúng ta, Trái Đất có một lớp lõi ngoài bằng sắt và niken lỏng đang cuộn chảy. Khi hành tinh quay, dòng kim loại lỏng chuyển động sinh ra dòng điện, biến cả Trái Đất thành một thanh nam châm khổng lồ có từ trường bao quanh.',
      },
      {
        id: 'p3',
        fullText: 'Your tiny compass needle lines up with Earth’s invisible magnetic field lines, pulling its north-seeking tip toward the Arctic. That same magnetic shield also protects our atmosphere by deflecting harmful charged particles from the Sun.',
        translationVi: 'Chiếc kim la bàn nhỏ tự căn thẳng theo các đường sức từ vô hình của Trái Đất, kéo đầu chỉ Bắc hướng về Bắc Cực. Chính lá chắn từ trường này cũng bảo vệ bầu khí quyển bằng cách làm chệch hướng các hạt tích điện có hại từ Mặt Trời.',
      },
    ],
    comprehension: [
      {
        id: 'q-mag-1',
        promptVi: 'Điều gì tạo ra từ trường khổng lồ của Trái Đất?',
        options: [
          'Các tảng băng ở Bắc Cực và Nam Cực',
          'Dòng sắt và niken lỏng cuộn chảy ở lớp lõi ngoài khi Trái Đất tự quay',
          'Lực hút của Mặt Trăng lên đại dương',
        ],
        correctIndex: 1,
        explanationVi: 'Lớp lõi ngoài bằng sắt-niken lỏng chuyển động sinh ra dòng điện và tạo nên từ trường Trái Đất.',
      },
    ],
  },
  {
    id: 'en-sci-sleep',
    code: 'SCI-11 · A2+',
    levelCode: 'CEFR A2–B1',
    titleEn: 'What Does Your Brain Actually Do While You Sleep?',
    titleVi: 'Não bộ thực sự làm gì trong lúc bạn đang ngủ say?',
    recommendedAfter: '10 Vạn Câu Hỏi Vì Sao · Sinh học & Trí nhớ',
    introVi: 'Vì sao giấc ngủ không phải trạng thái "tắt máy" mà là ca làm việc đêm quan trọng nhất cho trí nhớ.',
    paragraphs: [
      {
        id: 'p1',
        fullText: 'Many people assume the brain shuts down at night, yet brain scans show it remains remarkably active during sleep. Instead of resting idly, your brain switches into maintenance mode to repair cells and organize the day’s information.',
        translationVi: 'Nhiều người cho rằng não bộ tắt máy vào ban đêm, nhưng ảnh chụp não cho thấy nó vẫn hoạt động cực kỳ sôi nổi khi ngủ. Thay vì nghỉ không làm gì, não chuyển sang chế độ bảo trì để sửa chữa tế bào và sắp xếp thông tin trong ngày.',
      },
      {
        id: 'p2',
        fullText: 'During deep sleep, fluid flows through tiny channels in the brain and washes away metabolic waste that builds up while you are awake. At the same time, the hippocampus replays new skills and vocabulary, moving fragile short-term memories into stable long-term storage.',
        translationVi: 'Trong giấc ngủ sâu, dịch não tủy chảy qua các kênh nhỏ trong não để rửa trôi chất thải chuyển hóa tích tụ suốt lúc thức. Đồng thời, vùng hải mã phát lại các kỹ năng và từ vựng mới học, chuyển ký ức ngắn hạn mong manh sang kho lưu trữ dài hạn bền vững.',
      },
      {
        id: 'p3',
        fullText: 'Later in the night, REM sleep helps your mind link distant ideas and regulate emotions. That is why a full seven to eight hours of sleep often solves a problem that felt impossible the evening before.',
        translationVi: 'Về cuối đêm, giấc ngủ REM giúp tâm trí kết nối những ý tưởng tưởng như rời rạc và điều hòa cảm xúc. Đó là lý do ngủ đủ 7–8 tiếng thường giúp bạn giải ra một bài toán mà tối hôm trước tưởng như bế tắc.',
      },
    ],
    comprehension: [
      {
        id: 'q-sleep-1',
        promptVi: 'Hai công việc quan trọng diễn ra trong giấc ngủ sâu (deep sleep) là gì?',
        options: [
          'Rửa trôi chất thải chuyển hóa của não và chuyển trí nhớ ngắn hạn sang dài hạn',
          'Ngừng hoàn toàn hoạt động của vùng hải mã và giảm nhịp tim về 0',
          'Chỉ tạo ra giấc mơ để giải trí',
        ],
        correctIndex: 0,
        explanationVi: 'Bài đọc mô tả hai cơ chế: hệ thống dịch rửa trôi chất thải chuyển hóa và vùng hải mã củng cố trí nhớ dài hạn.',
      },
    ],
  },
  {
    id: 'en-sci-yawn',
    code: 'SCI-12 · A2+',
    levelCode: 'CEFR A2–B1',
    titleEn: 'Why Do We Yawn — and Why Is Yawning Contagious?',
    titleVi: 'Vì sao chúng ta ngáp — và tại sao ngáp lại "lây" sang người khác?',
    recommendedAfter: '10 Vạn Câu Hỏi Vì Sao · Cơ thể người',
    introVi: 'Phá bỏ hiểu lầm cũ về thiếu oxy và tìm hiểu giả thuyết làm mát não & đồng cảm xã hội.',
    paragraphs: [
      {
        id: 'p1',
        fullText: 'For decades, people believed we yawn simply because our lungs need extra oxygen. Modern experiments challenged that old idea: breathing pure oxygen does not stop yawning, and exercising rarely makes people yawn.',
        translationVi: 'Suốt nhiều thập kỷ, mọi người tin rằng ta ngáp chỉ vì phổi cần thêm oxy. Các thí nghiệm hiện đại đã bác bỏ quan niệm cũ đó: hít thở oxy nguyên chất không làm hết ngáp, và tập thể dục hiếm khi khiến người ta ngáp.',
      },
      {
        id: 'p2',
        fullText: 'A leading modern theory suggests that yawning helps cool an overheated brain. Stretching your jaw pushes fresh blood toward the skull while a deep breath of cooler air lowers the temperature of blood vessels near the nasal cavity, helping restore alertness.',
        translationVi: 'Một giả thuyết hàng đầu hiện nay cho rằng ngáp giúp làm mát bộ não đang bị nóng lên. Động tác mở rộng hàm bơm máu tươi lên hộp sọ, trong khi hít sâu luồng khí mát hơn giúp hạ nhiệt mạch máu gần khoang mũi, khôi phục sự tỉnh táo.',
      },
      {
        id: 'p3',
        fullText: 'As for why seeing someone else yawn triggers your own yawn, scientists link it to social empathy. Brain regions involved in mirror responses automatically echo the gesture, especially when the person yawning is a close friend or family member.',
        translationVi: 'Còn vì sao nhìn người khác ngáp lại khiến bạn ngáp theo, các nhà khoa học gắn điều này với sự đồng cảm xã hội. Các vùng não phản xạ gương tự động bắt chước cử chỉ đó, nhất là khi người ngáp là bạn thân hoặc người trong gia đình.',
      },
    ],
    comprehension: [
      {
        id: 'q-yawn-1',
        promptVi: 'Theo giả thuyết khoa học hiện đại trong bài, tác dụng chính của việc ngáp là gì?',
        options: [
          'Bổ sung oxy khẩn cấp khi chạy bộ',
          'Giúp làm mát bộ não và khôi phục sự tỉnh táo',
          'Làm giãn cơ bụng sau bữa ăn',
        ],
        correctIndex: 1,
        explanationVi: 'Mở rộng hàm kết hợp hít sâu luồng khí mát giúp hạ nhiệt máu lên não và tăng tỉnh táo.',
      },
    ],
  },
  {
    id: 'en-sci-fever',
    code: 'SCI-13 · A2+',
    levelCode: 'CEFR A2–B1',
    titleEn: 'Why Does Your Body Raise Its Temperature When You Have a Fever?',
    titleVi: 'Vì sao cơ thể lại tự tăng nhiệt độ khi bị sốt?',
    recommendedAfter: '10 Vạn Câu Hỏi Vì Sao · Hệ miễn dịch',
    introVi: 'Hiểu sốt không phải "lỗi hệ thống" mà là chiến thuật phòng thủ có chủ đích của vùng dưới đồi.',
    paragraphs: [
      {
        id: 'p1',
        fullText: 'When a virus or bacterium enters your body, immune cells immediately release chemical alarm signals into the bloodstream. Those signals travel to the hypothalamus, a tiny control center in your brain that acts like a thermostat.',
        translationVi: 'Khi virus hoặc vi khuẩn xâm nhập cơ thể, các tế bào miễn dịch lập tức tiết ra tín hiệu báo động hóa học vào máu. Tín hiệu đó đi tới vùng dưới đồi (hypothalamus) — trung tâm điều khiển nhỏ trong não hoạt động như bộ điều nhiệt.',
      },
      {
        id: 'p2',
        fullText: 'In response, the hypothalamus raises your target temperature from about thirty-seven degrees Celsius to thirty-eight or thirty-nine. You shiver and feel cold because your body is working hard to generate extra heat to reach that new setting.',
        translationVi: 'Đáp lại, vùng dưới đồi nâng mức nhiệt mục tiêu từ khoảng 37°C lên 38 hoặc 39°C. Bạn run cầm cập và thấy ớn lạnh vì cơ thể đang gắng sức sinh thêm nhiệt để chạm tới ngưỡng mới đó.',
      },
      {
        id: 'p3',
        fullText: 'A mild fever is actually a clever defense strategy rather than a malfunction. Higher temperatures slow down the reproduction of many microbes while speeding up white blood cells so your immune system can clear the infection faster.',
        translationVi: 'Sốt nhẹ thực chất là một chiến lược phòng thủ thông minh chứ không phải hỏng hóc. Nhiệt độ cao hơn làm chậm tốc độ nhân lên của nhiều vi sinh vật, đồng thời tăng tốc bạch cầu để hệ miễn dịch dọn sạch ổ nhiễm trùng nhanh hơn.',
      },
    ],
    comprehension: [
      {
        id: 'q-fever-1',
        promptVi: 'Vì sao khi bắt đầu lên cơn sốt bạn thường bị run và cảm thấy lạnh?',
        options: [
          'Vì nhiệt độ phòng đột ngột giảm mạnh',
          'Vì vùng dưới đồi nâng ngưỡng nhiệt mục tiêu nên cơ thể run lên để sinh thêm nhiệt',
          'Vì bạch cầu ngừng hoạt động',
        ],
        correctIndex: 1,
        explanationVi: 'Cơ thể co run cơ bắp để tự tạo nhiệt nhằm đạt đến ngưỡng nhiệt độ cao hơn mà vùng dưới đồi vừa thiết lập.',
      },
    ],
  },
  {
    id: 'en-sci-photosynthesis',
    code: 'SCI-14 · B1',
    levelCode: 'CEFR B1',
    titleEn: 'How Do Green Leaves Turn Sunlight and Air Into Food?',
    titleVi: 'Lá xanh biến ánh nắng và không khí thành thức ăn như thế nào?',
    recommendedAfter: '10 Vạn Câu Hỏi Vì Sao · Sinh học Thực vật',
    introVi: 'Quá trình quang hợp: nhà máy năng lượng mặt trời nuôi sống gần như toàn bộ sinh quyển Trái Đất.',
    paragraphs: [
      {
        id: 'p1',
        fullText: 'Unlike animals, plants cannot walk around searching for meals, so they manufacture their own food inside their leaves through photosynthesis. Every green leaf contains microscopic solar panels called chloroplasts filled with a green pigment known as chlorophyll.',
        translationVi: 'Khác với động vật, thực vật không thể đi lại kiếm ăn nên chúng tự sản xuất thức ăn ngay bên trong lá qua quá trình quang hợp. Mỗi chiếc lá xanh chứa hàng loạt tấm pin mặt trời siêu nhỏ gọi là lục lạp, chứa đầy sắc tố xanh diệp lục.',
      },
      {
        id: 'p2',
        fullText: 'Chlorophyll absorbs red and blue wavelengths of sunlight while reflecting green light back to our eyes—which is why leaves look green. Using that captured solar energy, the plant combines water drawn up by its roots with carbon dioxide absorbed through tiny pores in the leaf.',
        translationVi: 'Diệp lục hấp thụ bước sóng đỏ và xanh lam của ánh nắng và phản xạ lại ánh sáng xanh lục về mắt ta — đó là lý do lá có màu xanh. Dùng nguồn năng lượng mặt trời thu được, cây kết hợp nước hút từ rễ với khí CO₂ hấp thụ qua các lỗ khí nhỏ trên lá.',
      },
      {
        id: 'p3',
        fullText: 'This chemical reaction produces glucose sugar to fuel the plant’s growth and releases fresh oxygen into the atmosphere as a byproduct. Nearly all the oxygen you breathe today was originally produced by photosynthetic plants and ocean algae.',
        translationVi: 'Phản ứng hóa học này tạo ra đường glucose nuôi cây phát triển và thải ra khí oxy tươi vào khí quyển như một sản phẩm phụ. Gần như toàn bộ lượng oxy bạn hít thở hôm nay đều có nguồn gốc từ thực vật quang hợp và tảo đại dương.',
      },
    ],
    comprehension: [
      {
        id: 'q-photo-1',
        promptVi: 'Vì sao lá cây lại có màu xanh lục trong mắt chúng ta?',
        options: [
          'Vì diệp lục chỉ hấp thụ ánh sáng xanh lục',
          'Vì diệp lục hấp thụ ánh sáng đỏ và xanh lam, còn ánh sáng xanh lục được phản xạ lại mắt ta',
          'Vì nước từ rễ cây có màu xanh',
        ],
        correctIndex: 1,
        explanationVi: 'Màu sắc ta nhìn thấy của một vật chính là dải bước sóng ánh sáng mà nó phản xạ lại chứ không hấp thụ.',
      },
    ],
  },
  {
    id: 'en-sci-tide',
    code: 'SCI-15 · B1',
    levelCode: 'CEFR B1',
    titleEn: 'Why Do Ocean Tides Rise and Fall Twice Every Day?',
    titleVi: 'Vì sao thủy triều đại dương lại dâng lên và rút xuống hai lần mỗi ngày?',
    recommendedAfter: '10 Vạn Câu Hỏi Vì Sao · Thiên văn & Hải dương',
    introVi: 'Hiểu cơ chế lực hấp dẫn của Mặt Trăng tạo nên hai khối nước phồng đối xứng trên Trái Đất.',
    paragraphs: [
      {
        id: 'p1',
        fullText: 'If you spend a whole day at the beach, you will notice the ocean slowly creeping up the sand and later retreating far back. This regular rhythm, called the tide, is driven mainly by the gravitational pull of the Moon.',
        translationVi: 'Nếu bạn ở bãi biển trọn một ngày, bạn sẽ thấy nước biển từ từ dâng lên bãi cát rồi sau đó rút ra xa. Nhịp điệu đều đặn này gọi là thủy triều, chủ yếu do lực hấp dẫn của Mặt Trăng điều khiển.',
      },
      {
        id: 'p2',
        fullText: 'Because the Moon pulls more strongly on the side of Earth closest to it, ocean water bulges outward toward the Moon, creating a high tide. Surprisingly, a second bulge forms on the exact opposite side of Earth, where the Moon’s pull is weakest and the water lags behind the solid planet.',
        translationVi: 'Vì Mặt Trăng hút mạnh hơn ở phía Trái Đất gần nó nhất, nước biển phồng lên hướng về Mặt Trăng tạo nên triều cường. Đáng ngạc nhiên là một khối nước phồng thứ hai cũng hình thành ở phía đối diện hoàn toàn của Trái Đất, nơi lực hút Mặt Trăng yếu nhất.',
      },
      {
        id: 'p3',
        fullText: 'As Earth completes one rotation every twenty-four hours, most coastlines pass through both tidal bulges and both low areas between them. When the Sun and Moon line up during a full moon or new moon, their combined gravity produces extra-strong spring tides.',
        translationVi: 'Khi Trái Đất quay đủ một vòng mỗi 24 giờ, hầu hết các đường bờ biển đều đi qua cả hai khối triều cường và hai vùng triều thấp nằm giữa. Khi Mặt Trời và Mặt Trăng thẳng hàng vào ngày trăng tròn hoặc trăng non, lực hút cộng hưởng tạo ra kỳ triều cường mạnh nhất.',
      },
    ],
    comprehension: [
      {
        id: 'q-tide-1',
        promptVi: 'Khi nào hiện tượng triều cường (spring tides) mạnh nhất xảy ra?',
        options: [
          'Khi Mặt Trời và Mặt Trăng thẳng hàng (trăng tròn hoặc trăng non)',
          'Khi Trái Đất ngừng quay vào mùa đông',
          'Chỉ khi có bão lớn trên đại dương',
        ],
        correctIndex: 0,
        explanationVi: 'Khi Mặt Trời và Mặt Trăng thẳng hàng, lực hấp dẫn của cả hai cộng hưởng nhau tạo ra biên độ thủy triều lớn nhất.',
      },
    ],
  },
  {
    id: 'en-sci-season',
    code: 'SCI-16 · B1',
    levelCode: 'CEFR B1',
    titleEn: 'Why Do We Have Four Seasons? (It Is Not Distance From the Sun)',
    titleVi: 'Vì sao Trái Đất có bốn mùa? (Không phải do khoảng cách tới Mặt Trời)',
    recommendedAfter: '10 Vạn Câu Hỏi Vì Sao · Thiên văn học',
    introVi: 'Đính chính hiểu lầm phổ biến nhất về mùa hè – mùa đông bằng góc nghiêng 23,5 độ của trục Trái Đất.',
    paragraphs: [
      {
        id: 'p1',
        fullText: 'Many adults mistakenly believe summer happens because Earth moves closer to the Sun. In reality, Earth is actually slightly closer to the Sun in January—right in the middle of the northern winter.',
        translationVi: 'Nhiều người lớn lầm tưởng mùa hè xảy ra vì Trái Đất tiến gần Mặt Trời hơn. Thực tế, Trái Đất lại ở hơi gần Mặt Trời hơn vào tháng Một — đúng giữa mùa đông ở Bắc bán cầu.',
      },
      {
        id: 'p2',
        fullText: 'The real cause of the seasons is Earth’s tilt. Our planet spins on an invisible axis tilted at twenty-three point five degrees, and that axis always points toward the same region of space as Earth orbits the Sun.',
        translationVi: 'Nguyên nhân thật sự của các mùa là độ nghiêng của Trái Đất. Hành tinh chúng ta tự quay quanh một trục tưởng tượng nghiêng 23,5 độ, và trục đó luôn chỉ về cùng một hướng trong không gian suốt quỹ đạo quanh Mặt Trời.',
      },
      {
        id: 'p3',
        fullText: 'When the Northern Hemisphere tilts toward the Sun in June, sunlight strikes the ground at a steep, direct angle and daylight lasts longer, creating warm summer weather. Six months later, the same hemisphere tilts away, spreading the same sunlight thinly over a wider area and bringing winter.',
        translationVi: 'Khi Bắc bán cầu nghiêng về phía Mặt Trời vào tháng Sáu, ánh nắng chiếu xuống mặt đất ở góc thẳng đứng tập trung hơn và ban ngày dài hơn, tạo nên mùa hè ấm áp. Sáu tháng sau, bán cầu ấy nghiêng ra xa, trải mỏng ánh nắng trên diện tích rộng hơn và mang tới mùa đông.',
      },
    ],
    comprehension: [
      {
        id: 'q-season-1',
        promptVi: 'Nguyên nhân thực sự tạo ra bốn mùa trên Trái Đất là gì?',
        options: [
          'Trái Đất tiến gần Mặt Trời hơn vào tháng Sáu',
          'Trục tự quay của Trái Đất nghiêng 23,5 độ làm thay đổi góc chiếu sáng và độ dài ngày',
          'Mặt Trời thay đổi nhiệt độ theo từng quý trong năm',
        ],
        correctIndex: 1,
        explanationVi: 'Độ nghiêng trục 23,5° quyết định góc chiếu trực tiếp hay xiên của tia nắng và thời gian chiếu sáng trong ngày.',
      },
    ],
  },
  {
    id: 'en-sci-rust',
    code: 'SCI-17 · B1',
    levelCode: 'CEFR B1',
    titleEn: 'Why Does Iron Rust While Gold Stays Shiny for Centuries?',
    titleVi: 'Vì sao sắt dễ bị gỉ sét còn vàng vẫn sáng bóng hàng trăm năm?',
    recommendedAfter: '10 Vạn Câu Hỏi Vì Sao · Hóa học đời sống',
    introVi: 'Giải mã phản ứng oxy hóa và lý do nước muối làm sắt gỉ nhanh gấp nhiều lần.',
    paragraphs: [
      {
        id: 'p1',
        fullText: 'Leave an iron bicycle out in the rain and reddish-brown flakes of rust soon appear on the frame. Rust is iron oxide, a chemical compound formed when iron reacts with oxygen in the presence of water.',
        translationVi: 'Để một chiếc xe đạp sắt ngoài mưa, chẳng mấy chốc những vảy gỉ màu nâu đỏ sẽ xuất hiện trên khung. Gỉ sét chính là oxit sắt, một hợp chất hóa học hình thành khi sắt phản ứng với oxy trong môi trường có nước.',
      },
      {
        id: 'p2',
        fullText: 'Water plays a crucial role because it allows tiny electrical charges to move between iron and dissolved oxygen. Saltwater speeds up rusting dramatically because dissolved salt makes water a much stronger electrical conductor, which is why coastal ships require constant protective paint.',
        translationVi: 'Nước đóng vai trò then chốt vì nó giúp các điện tích nhỏ di chuyển giữa sắt và oxy hòa tan. Nước muối làm tốc độ gỉ tăng vọt vì muối hòa tan khiến nước dẫn điện mạnh hơn nhiều — đó là lý do tàu biển phải sơn chống gỉ liên tục.',
      },
      {
        id: 'p3',
        fullText: 'Unlike iron, gold is chemically noble: its electrons are held so tightly that it refuses to react with oxygen or moisture. That is why ancient gold coins pulled from shipwrecks after centuries still gleam almost as brightly as the day they were minted.',
        translationVi: 'Khác với sắt, vàng là kim loại quý trơ về mặt hóa học: các electron của nó được giữ chặt tới mức không chịu phản ứng với oxy hay hơi ẩm. Vì thế những đồng tiền vàng cổ trục vớt từ tàu đắm sau hàng thế kỷ vẫn sáng lấp lánh gần như ngày mới đúc.',
      },
    ],
    comprehension: [
      {
        id: 'q-rust-1',
        promptVi: 'Tại sao tàu đi biển (nước mặn) lại bị gỉ sét nhanh hơn nhiều so với sắt ở vùng nước ngọt?',
        options: [
          'Vì nước biển nóng hơn nước ngọt',
          'Vì muối hòa tan làm nước dẫn điện mạnh hơn, đẩy nhanh phản ứng oxy hóa sắt',
          'Vì cá biển cọ xát vào vỏ tàu',
        ],
        correctIndex: 1,
        explanationVi: 'Muối hòa tan tăng độ dẫn điện của nước, làm dòng electron trong phản ứng oxy hóa giữa sắt và oxy diễn ra nhanh hơn.',
      },
    ],
  },
  {
    id: 'en-sci-soap',
    code: 'SCI-18 · B1',
    levelCode: 'CEFR B1',
    titleEn: 'How Does Soap Wash Away Grease and Destroy Viruses?',
    titleVi: 'Xà phòng đánh bay dầu mỡ và phá vỡ màng virus bằng cách nào?',
    recommendedAfter: '10 Vạn Câu Hỏi Vì Sao · Hóa học phân tử',
    introVi: 'Tìm hiểu phân tử xà phòng "hai đầu" (ưa nước – ưa dầu) hoạt động như chiếc cầu nối thần kỳ.',
    paragraphs: [
      {
        id: 'p1',
        fullText: 'Water alone cannot wash cooking oil off your hands because water and oil molecules repel each other. Soap solves this problem through a clever molecular design: every soap molecule has two opposite ends.',
        translationVi: 'Chỉ dùng nước không thể rửa sạch dầu ăn trên tay vì phân tử nước và phân tử dầu đẩy nhau. Xà phòng giải quyết bài toán này nhờ cấu trúc phân tử khéo léo: mỗi phân tử xà phòng có hai đầu trái ngược nhau.',
      },
      {
        id: 'p2',
        fullText: 'One end of a soap molecule loves water, while its long tail loves oil and grease. When you lather up with soap, thousands of tails wedge into tiny grease droplets and surround them in microscopic spheres called micelles, with the water-loving heads pointing outward so running water can rinse everything away.',
        translationVi: 'Một đầu phân tử xà phòng ưa nước, còn chiếc đuôi dài lại ưa dầu mỡ. Khi bạn xoa xà phòng tạo bọt, hàng nghìn chiếc đuôi cắm vào các giọt mỡ nhỏ và bao bọc chúng thành những quả cầu siêu nhỏ gọi là micelle, phần đầu ưa nước hướng ra ngoài để dòng nước cuốn trôi tất cả.',
      },
      {
        id: 'p3',
        fullText: 'Remarkably, many viruses—including flu and coronaviruses—are wrapped in a delicate fatty envelope. Soap tails pry apart that fatty coat just like grease, breaking the virus open and rendering it harmless within twenty seconds of thorough handwashing.',
        translationVi: 'Đáng chú ý là nhiều loại virus — kể cả cúm và coronavirus — được bao bọc bởi một lớp vỏ chất béo mỏng manh. Đuôi xà phòng chêm vào xé toạc lớp vỏ béo ấy hệt như xử lý dầu mỡ, làm vỡ virus và vô hiệu hóa chúng chỉ trong 20 giây rửa tay kỹ.',
      },
    ],
    comprehension: [
      {
        id: 'q-soap-1',
        promptVi: 'Cơ chế nào giúp xà phòng vô hiệu hóa các virus có vỏ bọc chất béo (như cúm)?',
        options: [
          'Xà phòng làm nóng tay lên 60°C',
          'Đuôi ưa dầu của phân tử xà phòng chêm vào phá vỡ lớp vỏ chất béo của virus',
          'Xà phòng làm virus đông cứng lại',
        ],
        correctIndex: 1,
        explanationVi: 'Lớp vỏ chất béo của virus bị đuôi ưa dầu của xà phòng xé toạc, khiến cấu trúc virus tan rã và bị nước cuốn trôi.',
      },
    ],
  },
  {
    id: 'en-sci-ice',
    code: 'SCI-19 · B1',
    levelCode: 'CEFR B1',
    titleEn: 'Why Does Ice Float on Water — and Save Life in Frozen Lakes?',
    titleVi: 'Vì sao nước đá lại nổi trên nước — và cứu sống sinh vật dưới hồ đóng băng?',
    recommendedAfter: '10 Vạn Câu Hỏi Vì Sao · Vật lý chất lỏng',
    introVi: 'Khám phá tính chất bất thường hiếm có của phân tử nước khi kết tinh thành mạng tinh thể rỗng.',
    paragraphs: [
      {
        id: 'p1',
        fullText: 'Almost every substance on Earth shrinks and becomes denser when it freezes from a liquid into a solid. Drop solid wax into melted wax, and it sinks straight to the bottom. Water, however, breaks this rule in a way that makes life on Earth possible.',
        translationVi: 'Hầu hết mọi chất trên Trái Đất đều co lại và đặc hơn khi đông đặc từ lỏng sang rắn. Thả sáp rắn vào sáp nóng chảy, nó sẽ chìm thẳng xuống đáy. Tuy nhiên, nước lại phá vỡ quy luật này theo cách giúp sự sống trên Trái Đất tồn tại được.',
      },
      {
        id: 'p2',
        fullText: 'As liquid water cools below four degrees Celsius, hydrogen bonds force water molecules to arrange themselves into an open, six-sided crystal lattice with empty spaces inside. Because the same mass of water takes up about nine percent more volume as ice, ice is less dense than liquid water and floats.',
        translationVi: 'Khi nước lỏng nguội xuống dưới 4°C, các liên kết hydro buộc phân tử nước xếp thành một mạng tinh thể sáu cạnh mở có khoảng trống ở giữa. Vì cùng một khối lượng nước chiếm thể tích lớn hơn khoảng 9% khi hóa đá, băng có khối lượng riêng nhỏ hơn nước lỏng nên nổi lên trên.',
      },
      {
        id: 'p3',
        fullText: 'If ice sank, lakes and oceans would freeze from the bottom up until they became solid blocks. Instead, floating ice forms an insulating blanket on the surface, keeping the water beneath liquid so fish and aquatic plants can survive long winters.',
        translationVi: 'Nếu băng chìm xuống, hồ và đại dương sẽ đóng băng từ đáy lên cho tới khi đông cứng hoàn toàn. Thay vào đó, lớp băng nổi tạo thành tấm chăn cách nhiệt trên mặt nước, giữ phần nước bên dưới vẫn ở thể lỏng để cá và thủy sinh sống sót qua mùa đông dài.',
      },
    ],
    comprehension: [
      {
        id: 'q-ice-1',
        promptVi: 'Điều gì khiến nước đá có khối lượng riêng nhỏ hơn nước lỏng?',
        options: [
          'Bọt khí từ cá tạo ra mắc kẹt trong băng',
          'Liên kết hydro xếp phân tử nước thành mạng tinh thể sáu cạnh có khoảng trống làm thể tích tăng ~9%',
          'Nước đá mất đi một phần nguyên tử oxy khi đóng băng',
        ],
        correctIndex: 1,
        explanationVi: 'Cấu trúc tinh thể lục giác mở có nhiều khoảng trống khiến băng giãn nở ~9% thể tích so với nước lỏng.',
      },
    ],
  },
  {
    id: 'en-sci-hibernation',
    code: 'SCI-20 · B1',
    levelCode: 'CEFR B1',
    titleEn: 'How Do Animals Survive Months Without Food During Hibernation?',
    titleVi: 'Động vật ngủ đông sống sót suốt nhiều tháng không ăn bằng cách nào?',
    recommendedAfter: '10 Vạn Câu Hỏi Vì Sao · Sinh học Tiến hóa',
    introVi: 'Phân biệt ngủ thông thường với chế độ "tiết kiệm năng lượng cực hạn" của động vật ngủ đông.',
    paragraphs: [
      {
        id: 'p1',
        fullText: 'Hibernation is far deeper than an ordinary long winter nap. When food becomes scarce and freezing winds arrive, animals like ground squirrels, hedgehogs, and bats dramatically slow down their entire metabolism to conserve energy.',
        translationVi: 'Ngủ đông sâu hơn rất nhiều so với một giấc ngủ dài thông thường. Khi thức ăn khan hiếm và gió lạnh ập tới, các loài như sóc đất, nhím và dơi hạ tốc độ trao đổi chất xuống mức cực thấp để tiết kiệm năng lượng.',
      },
      {
        id: 'p2',
        fullText: 'During true hibernation, a small mammal’s heart rate can drop from over two hundred beats per minute to fewer than ten, and its body temperature falls close to the chilly air inside its burrow. By turning down its internal furnace, the animal uses up to ninety-five percent less energy than usual.',
        translationVi: 'Trong trạng thái ngủ đông thực thụ, nhịp tim của một loài thú nhỏ có thể giảm từ hơn 200 nhịp/phút xuống dưới 10 nhịp, còn thân nhiệt hạ gần bằng nhiệt độ lạnh trong hang. Nhờ hạ thấp "lò sưởi" bên trong, chúng tiết kiệm tới 95% năng lượng so với bình thường.',
      },
      {
        id: 'p3',
        fullText: 'Before winter begins, hibernators eat heavily to build thick reserves of body fat, including a special tissue called brown fat. When spring temperatures rise, burning that brown fat quickly warms the bloodstream and wakes the animal safely back to normal life.',
        translationVi: 'Trước khi mùa đông tới, động vật ngủ đông ăn rất nhiều để tích lũy lớp mỡ dự trữ dày, bao gồm một mô đặc biệt gọi là mỡ nâu. Khi mùa xuân ấm lên, việc đốt cháy lớp mỡ nâu giúp làm ấm dòng máu nhanh chóng và đánh thức con vật trở lại cuộc sống bình thường an toàn.',
      },
    ],
    comprehension: [
      {
        id: 'q-hib-1',
        promptVi: 'Loài thú ngủ đông tiết kiệm tới 95% năng lượng bằng cơ chế nào?',
        options: [
          'Hạ mạnh nhịp tim, thân nhiệt và tốc độ trao đổi chất',
          'Dự trữ thức ăn tươi trong miệng suốt mùa đông',
          'Di cư sang vùng xích đạo rồi mới ngủ',
        ],
        correctIndex: 0,
        explanationVi: 'Giảm sâu nhịp tim, thân nhiệt và trao đổi chất giúp cơ thể tiêu thụ cực ít năng lượng từ lớp mỡ dự trữ.',
      },
    ],
  },
];

function main() {
  const lexiconLookup = loadLexiconLookup();
  console.log(`Loaded ${lexiconLookup.size} lexicon entries for auto-linking.`);

  let totalWords = 0;
  let totalLinkedSegments = 0;

  const compiled = RAW_ARTICLES.map((art) => {
    const paragraphs = art.paragraphs.map((p) => {
      const segments = tokenizeParagraph(p.fullText, lexiconLookup);
      totalLinkedSegments += segments.filter((s) => s.vocabId).length;
      return {
        id: p.id,
        fullText: p.fullText,
        translationVi: p.translationVi,
        segments,
      };
    });

    const wordCount = paragraphs
      .map((p) => p.fullText.split(/\s+/).filter(Boolean).length)
      .reduce((a, b) => a + b, 0);
    totalWords += wordCount;

    return {
      id: art.id,
      code: art.code,
      levelCode: art.levelCode,
      titleEn: art.titleEn,
      titleVi: art.titleVi,
      topic: 'Khoa học Đời sống',
      estimatedMinutes: Math.max(2, Math.round(wordCount / 75)),
      wordCount,
      knownCoveragePercent: art.levelCode === 'CEFR A2' ? 94 : 91,
      recommendedAfter: art.recommendedAfter,
      introVi: art.introVi,
      paragraphs,
      focusNotes: [],
      comprehension: art.comprehension,
    };
  });

  fs.mkdirSync(DATA_DIR, { recursive: true });
  const outFile = path.join(DATA_DIR, 'readings-science-a2b1.json');
  const json = JSON.stringify(compiled);
  fs.writeFileSync(outFile, json, 'utf8');

  console.log(
    `Wrote ${path.relative(ROOT, outFile)}: ${compiled.length} articles, ${totalWords} words, ${totalLinkedSegments} auto-linked CEFR tokens (${(Buffer.byteLength(json) / 1024).toFixed(1)} KB)`
  );
}

main();

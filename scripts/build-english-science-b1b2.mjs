#!/usr/bin/env node
/**
 * Compiles 15 B1+-B2 Everyday Science & Deep Knowledge readings into
 * public/data/en/readings-science-b1b2.json, auto-linking content words to
 * our 6,710-word CEFR lexicon shards with US IPA.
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
  const rawTokens = fullText.match(/[A-Za-z0-9]+(?:[’'-][A-Za-z0-9]+)*|[^\sA-Za-z0-9]+/g) || [];
  const linked = new Set();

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
          const isFirst = !linked.has(match.id);
          linked.add(match.id);
          const seg = { text: tok, vocabId: match.id };
          if (match.ipa && isFirst) seg.ipa = match.ipa;
          return seg;
        }
      }
    }
    return { text: tok };
  });
}

const RAW_B1B2_ARTICLES = [
  {
    id: 'en-sci-gravity',
    code: 'SCI-21 · B1+',
    levelCode: 'CEFR B1+',
    titleEn: 'Why Don’t Astronauts Fall Back to Earth Inside a Space Station?',
    titleVi: 'Vì sao phi hành gia trên trạm vũ trụ lơ lửng mà không rơi xuống Trái Đất?',
    recommendedAfter: '10 Vạn Câu Hỏi Vì Sao · Vật lý Thiên văn (B1+)',
    introVi: 'Đính chính hiểu lầm "không có trọng lực ngoài trạm ISS": thực ra họ đang rơi tự do liên tục quanh đường cong Trái Đất.',
    paragraphs: [
      {
        id: 'p1',
        fullText: 'Many people assume astronauts float aboard the International Space Station because gravity disappears in outer space. In fact, at four hundred kilometers above Earth, gravity is still roughly ninety percent as strong as it is on the ground.',
        translationVi: 'Nhiều người cho rằng phi hành gia lơ lửng trên Trạm Vũ trụ Quốc tế (ISS) vì trọng lực biến mất ngoài không gian. Thực tế, ở độ cao 400 km phía trên Trái Đất, trọng lực vẫn mạnh xấp xỉ 90% so với mặt đất.',
      },
      {
        id: 'p2',
        fullText: 'Astronauts float because both the station and everyone inside it are in continuous free fall toward Earth. However, the station is simultaneously racing sideways at nearly twenty-eight thousand kilometers per hour, so Earth’s curved surface drops away beneath it at the exact same rate it falls.',
        translationVi: 'Phi hành gia lơ lửng vì cả trạm vũ trụ lẫn mọi người bên trong đều đang rơi tự do liên tục về phía Trái Đất. Tuy nhiên, con tàu đồng thời lao ngang với vận tốc gần 28.000 km/giờ, khiến bề mặt cong của Trái Đất tụt xuống đúng bằng tốc độ rơi của nó.',
      },
      {
        id: 'p3',
        fullText: 'Consequently, the station perpetually falls around the planet rather than into it—a state physicists call orbit. Because astronauts and the walls around them fall at identical speeds, they experience weightlessness even though Earth’s gravity is constantly steering their path.',
        translationVi: 'Hệ quả là trạm vũ trụ liên tục rơi vòng quanh hành tinh thay vì đâm xuống — trạng thái mà các nhà vật lý gọi là quỹ đạo. Vì phi hành gia và vách tàu rơi cùng tốc độ, họ cảm thấy không trọng lượng dù trọng lực Trái Đất vẫn luôn uốn cong đường bay của họ.',
      },
    ],
    comprehension: [
      {
        id: 'q-grav-1',
        promptVi: 'Ở độ cao của Trạm Vũ trụ Quốc tế (400 km), trọng lực của Trái Đất mạnh cỡ nào?',
        options: [
          'Bằng 0% (hoàn toàn không có trọng lực)',
          'Vẫn mạnh khoảng 90% so với trên mặt đất',
          'Mạnh gấp đôi mặt đất',
        ],
        correctIndex: 1,
        explanationVi: 'Bài đọc đính chính: ở độ cao 400 km, trọng lực vẫn đạt ~90%; cảm giác không trọng lượng đến từ trạng thái rơi tự do theo quỹ đạo.',
      },
    ],
  },
  {
    id: 'en-sci-doppler',
    code: 'SCI-22 · B1+',
    levelCode: 'CEFR B1+',
    titleEn: 'Why Does an Ambulance Siren Drop in Pitch as It Passes You?',
    titleVi: 'Vì sao tiếng còi xe cứu thương đang cao vút bỗng trầm hẳn xuống khi chạy ngang qua bạn?',
    recommendedAfter: '10 Vạn Câu Hỏi Vì Sao · Hiệu ứng Doppler (B1+)',
    introVi: 'Hiểu trực quan hiệu ứng Doppler — nguyên lý giúp cả cảnh sát đo tốc độ lẫn nhà thiên văn đo sự giãn nở của vũ trụ.',
    paragraphs: [
      {
        id: 'p1',
        fullText: 'Stand beside a busy road as an ambulance speeds past and you will hear a dramatic shift: the siren sounds high and urgent while approaching, yet drops noticeably lower the instant it pulls away. The siren itself has not changed; your ears are detecting the Doppler effect.',
        translationVi: 'Đứng bên con đường đông đúc khi xe cứu thương lao qua, bạn sẽ nghe một sự chuyển tông rõ rệt: tiếng còi nghe cao và gấp gáp lúc tiến lại, nhưng trầm hẳn xuống ngay khi xe chạy xa dần. Bản thân chiếc còi không hề đổi âm; tai bạn đang cảm nhận hiệu ứng Doppler.',
      },
      {
        id: 'p2',
        fullText: 'As the vehicle rushes toward you, each sound wave is emitted closer to the previous one, compressing the waves together into a shorter wavelength and higher frequency. Once the ambulance passes, the opposite occurs: waves are stretched farther apart, lowering the perceived pitch.',
        translationVi: 'Khi xe lao về phía bạn, mỗi sóng âm được phát ra sát gần sóng trước đó hơn, nén các sóng lại thành bước sóng ngắn và tần số cao hơn. Khi xe vượt qua, điều ngược lại xảy ra: các sóng bị kéo giãn ra xa nhau, làm hạ thấp cao độ mà tai cảm nhận.',
      },
      {
        id: 'p3',
        fullText: 'Remarkably, the exact same principle applies to light and radio waves. Traffic radar guns measure how much reflected radio waves compress to calculate a car’s speed, while astronomers analyze stretched red light from distant galaxies to confirm that our universe is expanding.',
        translationVi: 'Đáng chú ý là đúng nguyên lý này cũng áp dụng cho ánh sáng và sóng vô tuyến. Súng bắn tốc độ đo mức độ nén của sóng vô tuyến phản xạ để tính vận tốc xe, còn các nhà thiên văn phân tích ánh sáng đỏ bị kéo giãn từ các thiên hà xa để xác nhận vũ trụ đang giãn nở.',
      },
    ],
    comprehension: [
      {
        id: 'q-doppler-1',
        promptVi: 'Điều gì xảy ra với các sóng âm khi xe cứu thương đang lao về phía bạn?',
        options: [
          'Các sóng âm bị nén sát nhau hơn → tần số cao hơn → tiếng còi nghe cao hơn',
          'Các sóng âm bị kéo giãn ra xa hơn → tiếng còi nghe trầm hơn',
          'Âm thanh bị tắt hoàn toàn trước khi xe tới',
        ],
        correctIndex: 0,
        explanationVi: 'Chuyển động tiến lại nén bước sóng ngắn lại (tăng tần số), tạo cảm giác cao độ cao hơn.',
      },
    ],
  },
  {
    id: 'en-sci-dream',
    code: 'SCI-23 · B1+',
    levelCode: 'CEFR B1+',
    titleEn: 'Why Do We Dream — and Why Do Most Dreams Vanish Within Minutes?',
    titleVi: 'Vì sao chúng ta nằm mơ — và tại sao hầu hết giấc mơ tan biến chỉ sau vài phút tỉnh dậy?',
    recommendedAfter: '10 Vạn Câu Hỏi Vì Sao · Thần kinh học (B1+)',
    introVi: 'Khám phá phòng mô phỏng cảm xúc trong giấc ngủ REM và vai trò của chất dẫn truyền norepinephrine.',
    paragraphs: [
      {
        id: 'p1',
        fullText: 'Even people who insist they never dream actually experience several vivid dream episodes every single night during REM sleep. In this stage, visual and emotional brain circuits fire intensely while the logical prefrontal cortex dials down its supervision—producing bizarre storylines that feel completely real at the time.',
        translationVi: 'Ngay cả những người khăng khăng mình chưa bao giờ mơ thực chất vẫn trải qua vài giấc mơ sống động mỗi đêm trong giấc ngủ REM. Ở giai đoạn này, mạch thị giác và cảm xúc hoạt động mạnh trong khi vỏ não trước trán logic hạ mức giám sát — tạo nên những kịch bản kỳ lạ mà lúc đó ta thấy hoàn toàn thật.',
      },
      {
        id: 'p2',
        fullText: 'Neuroscientists propose that dreaming serves as overnight emotional therapy and creative rehearsal. By replaying stressful memories in a low-stress chemical environment, the brain strips away sharp emotional pain while keeping the useful lessons intact.',
        translationVi: 'Các nhà khoa học thần kinh đề xuất rằng giấc mơ đóng vai trò như liệu pháp cảm xúc qua đêm và buổi diễn tập sáng tạo. Bằng cách phát lại ký ức căng thẳng trong môi trường hóa học ít stress, não tước bỏ nỗi đau cảm xúc sắc nhọn mà vẫn giữ nguyên bài học hữu ích.',
      },
      {
        id: 'p3',
        fullText: 'Yet nearly ninety percent of dreams evaporate within five minutes of waking. During REM sleep, levels of norepinephrine—a key chemical required to lock experiences into durable memory—drop sharply, leaving dream traces fragile unless you jot them down immediately.',
        translationVi: 'Thế nhưng gần 90% giấc mơ bốc hơi trong vòng năm phút sau khi thức dậy. Trong giấc ngủ REM, nồng độ norepinephrine — chất hóa học thiết yếu để khóa trải nghiệm vào trí nhớ bền vững — giảm mạnh, khiến dấu vết giấc mơ mong manh trừ khi bạn ghi chép lại ngay lập tức.',
      },
    ],
    comprehension: [
      {
        id: 'q-dream-1',
        promptVi: 'Vì sao phần lớn giấc mơ bị quên sạch chỉ trong vòng 5 phút sau khi tỉnh dậy?',
        options: [
          'Vì não không hề hoạt động trong giấc ngủ REM',
          'Vì nồng độ norepinephrine (chất giúp khóa ký ức bền vững) giảm mạnh trong giai đoạn REM',
          'Vì mắt mở ra làm xóa sạch toàn bộ trí nhớ dài hạn',
        ],
        correctIndex: 1,
        explanationVi: 'Thiếu hụt norepinephrine trong giấc ngủ REM khiến dấu vết ký ức giấc mơ rất khó được lưu giữ lâu dài.',
      },
    ],
  },
  {
    id: 'en-sci-immune',
    code: 'SCI-24 · B1+',
    levelCode: 'CEFR B1+',
    titleEn: 'How Does Your Immune System Remember a Virus Years Later?',
    titleVi: 'Hệ miễn dịch ghi nhớ một loại virus nhiều năm sau đó bằng cách nào?',
    recommendedAfter: '10 Vạn Câu Hỏi Vì Sao · Miễn dịch học (B1+)',
    introVi: 'Phân biệt tuyến phòng thủ bẩm sinh nhanh gọn với "hồ sơ truy nã" của tế bào B và tế bào T ghi nhớ.',
    paragraphs: [
      {
        id: 'p1',
        fullText: 'Every day, your body encounters millions of bacteria and viruses without you ever falling ill. Your first shield is innate immunity—skin, stomach acid, and rapid-response white blood cells that attack any unfamiliar invader immediately.',
        translationVi: 'Mỗi ngày cơ thể bạn tiếp xúc với hàng triệu vi khuẩn và virus mà bạn không hề đổ bệnh. Lá chắn đầu tiên là miễn dịch bẩm sinh — da, axit dạ dày và các bạch cầu phản ứng nhanh lập tức tấn công mọi kẻ xâm nhập lạ mặt.',
      },
      {
        id: 'p2',
        fullText: 'When a tough pathogen slips past that initial barrier, your adaptive immune system takes over. Specialized B cells study the invader’s surface proteins and manufacture custom-shaped antibodies that tag the threat for destruction, while killer T cells eliminate already infected cells.',
        translationVi: 'Khi một mầm bệnh cứng đầu vượt qua hàng rào đầu tiên, hệ miễn dịch thích ứng tiếp quản. Các tế bào B chuyên biệt nghiên cứu protein bề mặt của kẻ xâm nhập và chế tạo kháng thể vừa khít để đánh dấu tiêu diệt, trong khi tế bào T sát thủ loại bỏ các tế bào đã bị nhiễm.',
      },
      {
        id: 'p3',
        fullText: 'After the infection clears, a small patrol of memory B and T cells stays behind in your lymph nodes for years—or even a lifetime. If the same virus returns, those veterans recognize it instantly and launch an antibody surge so fast that symptoms often never appear.',
        translationVi: 'Sau khi ổ nhiễm trùng được dọn sạch, một đội tuần tra nhỏ gồm tế bào B và T ghi nhớ ở lại trong hạch bạch huyết suốt nhiều năm — thậm chí cả đời. Nếu cùng virus đó quay lại, các "cựu binh" này nhận diện tức thì và tung ra làn sóng kháng thể nhanh đến mức triệu chứng thường không kịp xuất hiện.',
      },
    ],
    comprehension: [
      {
        id: 'q-imm-1',
        promptVi: 'Điều gì giúp cơ thể phản ứng nhanh hơn hẳn khi gặp lại cùng một loại virus nhiều năm sau?',
        options: [
          'Tế bào B và T ghi nhớ lưu lại trong hạch bạch huyết nhận diện tức thì và tung kháng thể cực nhanh',
          'Axit dạ dày tự động tăng gấp mười lần',
          'Cơ thể hạ thân nhiệt xuống 30°C',
        ],
        correctIndex: 0,
        explanationVi: 'Tế bào miễn dịch ghi nhớ (memory B & T cells) lưu trữ "hồ sơ nhận diện" của mầm bệnh cũ để phản công ngay lập tức.',
      },
    ],
  },
  {
    id: 'en-sci-circadian',
    code: 'SCI-25 · B1+',
    levelCode: 'CEFR B1+',
    titleEn: 'Why Does Scrolling Your Phone at Midnight Trick Your Internal Clock?',
    titleVi: 'Vì sao lướt điện thoại nửa đêm lại đánh lừa đồng hồ sinh học của cơ thể?',
    recommendedAfter: '10 Vạn Câu Hỏi Vì Sao · Nhịp sinh học (B1+)',
    introVi: 'Hiểu cách thụ thể ánh sáng xanh trong võng mạc ức chế hormone melatonin và gây lệch nhịp sinh học.',
    paragraphs: [
      {
        id: 'p1',
        fullText: 'Deep inside your brain sits a master clock of twenty thousand neurons that runs on a roughly twenty-four-hour cycle known as the circadian rhythm. This biological timer coordinates not only when you feel sleepy, but also body temperature, digestion, and hormone release.',
        translationVi: 'Sâu bên trong não bộ là chiếc đồng hồ chủ gồm 20.000 tế bào thần kinh chạy theo chu kỳ xấp xỉ 24 giờ gọi là nhịp sinh học (circadian rhythm). Bộ hẹn giờ sinh học này điều phối không chỉ lúc bạn buồn ngủ mà cả thân nhiệt, tiêu hóa và tiết hormone.',
      },
      {
        id: 'p2',
        fullText: 'To stay synchronized with day and night, your eyes contain specialized light-sensing cells that are especially sensitive to short-wavelength blue light—the exact color abundant in midday sunshine. When evening darkness arrives, the brain signals the pineal gland to release melatonin, preparing the body for rest.',
        translationVi: 'Để đồng bộ với ngày và đêm, mắt bạn chứa các tế bào cảm quang đặc biệt nhạy với ánh sáng xanh bước sóng ngắn — đúng dải màu dồi dào trong nắng trưa. Khi bóng tối buổi tối buông xuống, não báo tuyến tùng tiết melatonin, chuẩn bị cơ thể đi vào giấc ngủ.',
      },
      {
        id: 'p3',
        fullText: 'Staring at a bright phone screen at midnight floods those sensors with blue light, tricking the master clock into thinking the sun is still high. Consequently, melatonin production is delayed by up to two hours, leaving you wired at bedtime and groggy the next morning.',
        translationVi: 'Nhìn chằm chằm vào màn hình điện thoại sáng lúc nửa đêm dội ngập ánh sáng xanh lên các cảm biến ấy, đánh lừa đồng hồ chủ rằng mặt trời vẫn đang trên cao. Hệ quả là quá trình tiết melatonin bị trễ tới hai tiếng, khiến bạn tỉnh táo lúc cần ngủ và uể oải sáng hôm sau.',
      },
    ],
    comprehension: [
      {
        id: 'q-circ-1',
        promptVi: 'Ánh sáng xanh từ màn hình điện thoại vào ban đêm tác động thế nào tới melatonin?',
        options: [
          'Kích thích tiết melatonin sớm hơn hai tiếng',
          'Đánh lừa đồng hồ sinh học là ban ngày và làm trì hoãn tiết melatonin tới 2 tiếng',
          'Không có bất kỳ ảnh hưởng nào tới mắt',
        ],
        correctIndex: 1,
        explanationVi: 'Ánh sáng xanh giống ánh nắng giữa trưa khiến não ức chế/trì hoãn tiết hormone gây ngủ melatonin.',
      },
    ],
  },
  {
    id: 'en-sci-greenhouse',
    code: 'SCI-26 · B2',
    levelCode: 'CEFR B2',
    titleEn: 'How Does the Greenhouse Effect Keep Earth Habitable—and Why Can Too Much Hurt?',
    titleVi: 'Hiệu ứng nhà kính giữ Trái Đất ấm áp thế nào — và vì sao quá mức lại nguy hiểm?',
    recommendedAfter: '10 Vạn Câu Hỏi Vì Sao · Khoa học Khí hậu (B2)',
    introVi: 'Phân biệt hiệu ứng nhà kính tự nhiên (thiết yếu cho sự sống) với hiện tượng giữ nhiệt dư thừa do khí thải.',
    paragraphs: [
      {
        id: 'p1',
        fullText: 'Without a natural greenhouse effect, Earth would be a frozen wasteland with an average surface temperature around minus eighteen degrees Celsius. Sunlight passes easily through our transparent atmosphere to warm oceans and continents during the day.',
        translationVi: 'Nếu không có hiệu ứng nhà kính tự nhiên, Trái Đất sẽ là một vùng đất đóng băng với nhiệt độ bề mặt trung bình khoảng -18°C. Ánh nắng xuyên qua bầu khí quyển trong suốt một cách dễ dàng để làm ấm đại dương và lục địa vào ban ngày.',
      },
      {
        id: 'p2',
        fullText: 'As the warmed surface radiates energy back toward space as invisible infrared heat, trace gases—primarily water vapor, carbon dioxide, and methane—absorb a portion of that outgoing radiation and re-emit it in all directions, including back down to Earth. This gentle atmospheric blanket keeps global temperatures near a comfortable fifteen degrees.',
        translationVi: 'Khi bề mặt ấm bức xạ năng lượng trở lại vũ trụ dưới dạng nhiệt hồng ngoại vô hình, các khí vết — chủ yếu là hơi nước, CO₂ và metan — hấp thụ một phần bức xạ đó rồi phát lại ra mọi hướng, kể cả quay ngược xuống Trái Đất. Tấm chăn khí quyển dịu nhẹ này giữ nhiệt độ toàn cầu quanh mức 15°C dễ chịu.',
      },
      {
        id: 'p3',
        fullText: 'The modern challenge arises because burning fossil fuels has thickened that blanket dramatically over the past two centuries. Trapping even a small percentage of extra infrared heat steadily warms oceans, melts polar ice, and intensifies extreme weather patterns worldwide.',
        translationVi: 'Thách thức hiện đại nảy sinh vì việc đốt nhiên liệu hóa thạch đã làm tấm chăn ấy dày lên đáng kể suốt hai thế kỷ qua. Giữ lại dù chỉ một tỷ lệ nhỏ nhiệt hồng ngoại dư thừa cũng làm ấm đại dương đều đặn, làm tan băng hai cực và khuếch đại thời tiết cực đoan khắp toàn cầu.',
      },
    ],
    comprehension: [
      {
        id: 'q-gh-1',
        promptVi: 'Nếu hoàn toàn không có hiệu ứng nhà kính tự nhiên, nhiệt độ trung bình trên Trái Đất sẽ ra sao?',
        options: [
          'Khoảng -18°C (đóng băng khắc nghiệt)',
          'Khoảng +45°C quanh năm',
          'Vẫn giữ nguyên +15°C như hiện nay',
        ],
        correctIndex: 0,
        explanationVi: 'Hiệu ứng nhà kính tự nhiên nâng nhiệt độ trung bình của Trái Đất từ khoảng -18°C lên mức +15°C thuận lợi cho sự sống.',
      },
    ],
  },
  {
    id: 'en-sci-earthquake',
    code: 'SCI-27 · B2',
    levelCode: 'CEFR B2',
    titleEn: 'Why Does Solid Rock Suddenly Snap and Trigger an Earthquake?',
    titleVi: 'Vì sao lớp đá rắn chắc dưới lòng đất bỗng đứt gãy và gây ra động đất?',
    recommendedAfter: '10 Vạn Câu Hỏi Vì Sao · Địa chất học (B2)',
    introVi: 'Tìm hiểu kiến tạo mảng, ứng suất tích tụ hàng thập kỷ và sự khác biệt giữa sóng P và sóng S.',
    paragraphs: [
      {
        id: 'p1',
        fullText: 'Although the ground beneath our feet feels motionless, Earth’s outer crust is fractured into massive interlocking slabs called tectonic plates. Driven by slow heat currents deep in the mantle, these plates drift constantly at roughly the speed your fingernails grow.',
        translationVi: 'Dù mặt đất dưới chân ta có vẻ bất động, lớp vỏ ngoài của Trái Đất thực ra bị chia cắt thành những phiến khổng lồ ghép khớp vào nhau gọi là mảng kiến tạo. Được đẩy bởi các dòng nhiệt chậm sâu trong lớp manti, các mảng này trôi liên tục với tốc độ xấp xỉ móng tay mọc.',
      },
      {
        id: 'p2',
        fullText: 'Where two plates scrape past or push against each other along a fault line, rough rock edges snag and lock together for decades. Meanwhile, the rest of each plate keeps moving, bending the locked rock like a giant spring until accumulated stress exceeds the rock’s strength and it snaps violently.',
        translationVi: 'Tại nơi hai mảng trượt qua hoặc húc vào nhau dọc đường đứt gãy, các mép đá gồ ghề móc chặt và khóa cứng suốt hàng thập kỷ. Trong lúc đó phần còn lại của mảng vẫn dịch chuyển, uốn cong khối đá bị khóa như một lò xo khổng lồ cho đến khi ứng suất vượt quá giới hạn bền và đá gãy bật dữ dội.',
      },
      {
        id: 'p3',
        fullText: 'That sudden release sends seismic waves racing outward in two main waves: fast P-waves arrive first with a brief jolt, whereas slower, side-to-side S-waves follow seconds later and cause most structural damage. Modern early-warning networks detect P-waves instantly to alert cities precious seconds before heavy shaking hits.',
        translationVi: 'Sự giải phóng đột ngột đó phát ra sóng địa chấn tỏa ra theo hai đợt chính: sóng P nhanh tới trước với cú giật ngắn, còn sóng S chậm hơn rung lắc ngang tới sau vài giây và gây phần lớn hư hại công trình. Hệ thống cảnh báo sớm hiện đại phát hiện sóng P tức thì để báo động các thành phố vài giây quý giá trước khi rung chấn mạnh ập tới.',
      },
    ],
    comprehension: [
      {
        id: 'q-eq-1',
        promptVi: 'Hệ thống cảnh báo sớm động đất dựa vào nguyên lý nào để báo động trước vài giây?',
        options: [
          'Phát hiện sóng P (tới trước, nhanh hơn) để cảnh báo trước khi sóng S (gây rung lắc mạnh) kịp tới',
          'Dự đoán chính xác giờ động đất trước 1 tháng bằng vệ tinh thời tiết',
          'Nghe tiếng gió thổi trên đỉnh núi',
        ],
        correctIndex: 0,
        explanationVi: 'Sóng P truyền nhanh hơn sóng S, giúp cảm biến phát hiện và phát tín hiệu cảnh báo sớm vài giây.',
      },
    ],
  },
  {
    id: 'en-sci-volcano',
    code: 'SCI-28 · B2',
    levelCode: 'CEFR B2',
    titleEn: 'Why Do Some Volcanoes Erupt Explosively While Others Ooze Quietly?',
    titleVi: 'Vì sao có núi lửa phun trào nổ tung dữ dội còn có ngọn chỉ chảy dung nham êm đềm?',
    recommendedAfter: '10 Vạn Câu Hỏi Vì Sao · Địa chất & Áp suất (B2)',
    introVi: 'So sánh độ nhớt của magma giàu silica với chai soda bị lắc mạnh — một ẩn dụ vật lý cực kỳ dễ hiểu.',
    paragraphs: [
      {
        id: 'p1',
        fullText: 'Not all volcanic eruptions look like dramatic explosions blasting ash miles into the sky. Hawaiian volcanoes, for instance, routinely spill glowing rivers of liquid lava that flow steadily enough for geologists to observe safely from a distance.',
        translationVi: 'Không phải mọi vụ phun trào núi lửa đều trông như vụ nổ dữ dội thổi tro bụi cao hàng dặm lên trời. Chẳng hạn, các núi lửa ở Hawaii thường xuyên trào ra những dòng dung nham đỏ rực chảy đều đặn đủ để nhà địa chất quan sát an toàn từ xa.',
      },
      {
        id: 'p2',
        fullText: 'The decisive difference comes down to two properties of molten magma: silica content and trapped gas. Low-silica magma is thin and runny, allowing pressurized gas bubbles to escape smoothly—whereas high-silica magma is thick and sticky like cold honey, trapping gas bubbles beneath immense underground pressure.',
        translationVi: 'Sự khác biệt quyết định nằm ở hai đặc tính của magma nóng chảy: hàm lượng silica và khí bị giữ lại. Magma ít silica thì loãng và dễ chảy, cho phép bọt khí áp suất cao thoát ra êm ái — ngược lại, magma giàu silica lại đặc quánh như mật ong lạnh, giam chặt bọt khí dưới áp suất khổng lồ trong lòng đất.',
      },
      {
        id: 'p3',
        fullText: 'When sticky magma rises toward the surface, dropping pressure makes those trapped gases expand violently—much like uncapping a vigorously shaken bottle of soda. The resulting blast shatters rock into fine volcanic ash and propels a towering plume into the stratosphere.',
        translationVi: 'Khi magma đặc quánh dâng lên gần mặt đất, áp suất giảm khiến lượng khí bị giam giãn nở dữ dội — hệt như mở nắp một chai soda vừa bị lắc mạnh. Vụ nổ xé vụn đá thành tro núi lửa mịn và phóng một cột khói cao vút lên tận tầng bình lưu.',
      },
    ],
    comprehension: [
      {
        id: 'q-vol-1',
        promptVi: 'Yếu tố nào khiến một ngọn núi lửa phun trào nổ tung dữ dội thay vì chảy dung nham êm đềm?',
        options: [
          'Magma giàu silica rất đặc quánh, giữ chặt bọt khí áp suất cao cho tới khi vỡ tung',
          'Núi lửa nằm gần đại dương nên nước làm tắt lửa',
          'Magma quá loãng nên chảy nhanh hơn ánh sáng',
        ],
        correctIndex: 0,
        explanationVi: 'Độ nhớt cao (nhiều silica) giữ bọt khí lại dưới áp suất cực lớn, gây vụ nổ khi áp suất đột ngột giảm.',
      },
    ],
  },
  {
    id: 'en-sci-aurora',
    code: 'SCI-29 · B2',
    levelCode: 'CEFR B2',
    titleEn: 'What Paints the Glowing Green and Violet Curtains of the Northern Lights?',
    titleVi: 'Điều gì vẽ nên những dải lụa cực quang xanh và tím rực rỡ trên bầu trời vùng cực?',
    recommendedAfter: '10 Vạn Câu Hỏi Vì Sao · Vật lý Không gian (B2)',
    introVi: 'Hành trình của gió mặt trời va chạm với oxy và nitơ ở tầng khí quyển cao tạo nên bảng màu neon tự nhiên.',
    paragraphs: [
      {
        id: 'p1',
        fullText: 'High above the Arctic Circle, shimmering curtains of emerald green and violet light sometimes ripple across the winter sky. Known as the aurora borealis, this spectacle begins ninety-three million miles away on the stormy surface of the Sun.',
        translationVi: 'Phía trên Vòng Bắc Cực, những dải rèm ánh sáng xanh ngọc và tím lung linh đôi khi uốn lượn ngang bầu trời mùa đông. Được gọi là cực quang phương Bắc, màn trình diễn này bắt đầu từ khoảng cách 150 triệu km trên bề mặt đầy bão tố của Mặt Trời.',
      },
      {
        id: 'p2',
        fullText: 'The Sun continuously streams electrically charged particles—called the solar wind—outward across space. When this stream encounters Earth’s magnetic shield, most particles are deflected, yet some are funneled along magnetic field lines down toward the North and South Poles.',
        translationVi: 'Mặt Trời liên tục phóng ra dòng hạt tích điện — gọi là gió mặt trời — tỏa khắp không gian. Khi luồng hạt này gặp lá chắn từ trường Trái Đất, phần lớn bị đẩy lệch đi, nhưng một số được dẫn theo các đường sức từ lao xuống hai cực Bắc và Nam.',
      },
      {
        id: 'p3',
        fullText: 'As those energetic particles slam into upper-atmosphere atoms, they excite electrons briefly before the atoms release that extra energy as photons of visible light. Collisions with oxygen at moderate altitudes glow vivid green, whereas nitrogen molecules emit rich pinks and violets—turning the sky into a natural neon sign.',
        translationVi: 'Khi các hạt năng lượng cao ấy va vào nguyên tử tầng khí quyển trên, chúng kích thích electron trong chốc lát trước khi nguyên tử giải phóng năng lượng dư thành photon ánh sáng khả kiến. Va chạm với oxy ở độ cao vừa phát ra sắc xanh lá rực rỡ, còn phân tử nitơ tỏa ra sắc hồng và tím đậm — biến bầu trời thành bảng đèn neon tự nhiên.',
      },
    ],
    comprehension: [
      {
        id: 'q-aur-1',
        promptVi: 'Màu sắc khác nhau của cực quang (xanh lá vs tím/hồng) được quyết định bởi yếu tố nào?',
        options: [
          'Loại khí bị hạt gió mặt trời va chạm (oxy phát sáng xanh lá, nitơ phát sắc hồng/tím)',
          'Ánh sáng phản chiếu từ băng tuyết dưới mặt đất',
          'Đèn thành phố chiếu lên mây',
        ],
        correctIndex: 0,
        explanationVi: 'Mỗi nguyên tử khí phát ra bước sóng ánh sáng đặc trưng khi giải phóng năng lượng kích thích: oxy → xanh lá, nitơ → hồng/tím.',
      },
    ],
  },
  {
    id: 'en-sci-blackhole',
    code: 'SCI-30 · B2',
    levelCode: 'CEFR B2',
    titleEn: 'How Can Astronomers Observe a Black Hole If No Light Can Escape It?',
    titleVi: 'Làm sao các nhà thiên văn quan sát được hố đen khi ngay cả ánh sáng cũng không thoát ra nổi?',
    recommendedAfter: '10 Vạn Câu Hỏi Vì Sao · Vật lý Vũ trụ (B2)',
    introVi: 'Cách khoa học hiện đại "nhìn thấy cái vô hình" qua đĩa bồi tụ siêu nóng và quỹ đạo sao lân cận.',
    paragraphs: [
      {
        id: 'p1',
        fullText: 'When a massive star exhausts its nuclear fuel, gravity crushes its core into a region so extraordinarily dense that nothing—not even a beam of light—can escape once it crosses the boundary called the event horizon. Logically, a black hole itself is completely invisible against the dark sky.',
        translationVi: 'Khi một ngôi sao khổng lồ cạn kiệt nhiên liệu hạt nhân, trọng lực nghiền nát lõi của nó thành một vùng đặc tới mức phi thường đến nỗi không gì — kể cả tia sáng — thoát ra nổi một khi vượt qua ranh giới chân trời sự kiện. Theo logic, bản thân hố đen hoàn toàn vô hình trên nền trời tối.',
      },
      {
        id: 'p2',
        fullText: 'Nevertheless, astronomers detect black holes through their unmistakable gravitational influence on their neighborhood. Nearby stars orbit seemingly empty patches of space at blistering speeds, revealing the presence and exact mass of an unseen companion.',
        translationVi: 'Dẫu vậy, các nhà thiên văn vẫn phát hiện hố đen thông qua tác động hấp dẫn không thể nhầm lẫn lên vùng lân cận. Những ngôi sao gần đó quay quanh khoảng không tưởng như trống rỗng với tốc độ chóng mặt, để lộ sự hiện diện và khối lượng chính xác của thiên thể vô hình.',
      },
      {
        id: 'p3',
        fullText: 'Furthermore, gas pulled toward a black hole spirals into a swirling accretion disk heated by fierce friction to millions of degrees, glowing brilliantly in X-rays and radio waves before vanishing. By linking radio telescopes across continents into an Earth-sized lens, scientists even captured the glowing shadow of supermassive black holes.',
        translationVi: 'Hơn nữa, khí bị hút về phía hố đen xoáy thành một đĩa bồi tụ bị ma sát dữ dội nung nóng tới hàng triệu độ, phát sáng chói lòa ở tia X và sóng vô tuyến trước khi biến mất. Bằng cách kết nối các kính thiên văn vô tuyến khắp các châu lục thành một thấu kính cỡ Trái Đất, các nhà khoa học thậm chí đã chụp được cái bóng rực sáng của các hố đen siêu khối lượng.',
      },
    ],
    comprehension: [
      {
        id: 'q-bh-1',
        promptVi: 'Hai cách chính giúp các nhà thiên văn phát hiện hố đen dù nó không phát sáng là gì?',
        options: [
          'Quan sát quỹ đạo siêu nhanh của sao lân cận và bức xạ rực nóng từ đĩa khí bồi tụ xung quanh nó',
          'Gửi tàu vũ trụ bay xuyên qua chân trời sự kiện rồi quay về báo cáo',
          'Dùng đèn pin cực mạnh chiếu thẳng vào tâm hố đen',
        ],
        correctIndex: 0,
        explanationVi: 'Hố đen lộ diện qua tác động hấp dẫn lên các ngôi sao gần đó và bức xạ tia X/vô tuyến từ đĩa bồi tụ.',
      },
    ],
  },
  {
    id: 'en-sci-fermentation',
    code: 'SCI-31 · B1+',
    levelCode: 'CEFR B1+',
    titleEn: 'How Do Invisible Microbes Turn Flour Into Bread and Milk Into Yogurt?',
    titleVi: 'Vi sinh vật vô hình biến bột mì thành bánh nở xốp và sữa thành sữa chua bằng cách nào?',
    recommendedAfter: '10 Vạn Câu Hỏi Vì Sao · Khoa học Ẩm thực (B1+)',
    introVi: 'Quá trình lên men — công nghệ sinh học lâu đời nhất của nhân loại ngay trong căn bếp mỗi ngày.',
    paragraphs: [
      {
        id: 'p1',
        fullText: 'Long before microscopes existed, humans mastered a subtle form of biotechnology called fermentation. Whenever you enjoy airy sourdough bread, tangy yogurt, or crisp kimchi, you are tasting the handiwork of billions of beneficial microbes.',
        translationVi: 'Từ rất lâu trước khi kính hiển vi ra đời, loài người đã làm chủ một dạng công nghệ sinh học tinh tế gọi là lên men. Bất cứ khi nào bạn thưởng thức bánh mì men tự nhiên nở xốp, sữa chua thanh mát hay kim chi giòn, bạn đang nếm thành quả của hàng tỷ vi sinh vật có lợi.',
      },
      {
        id: 'p2',
        fullText: 'Without needing oxygen, yeast cells consume simple sugars in bread dough and release carbon dioxide gas as a byproduct. Stretchy gluten proteins trap those microscopic gas bubbles, making the dough rise into a soft, spongy loaf once baked.',
        translationVi: 'Không cần đến oxy, các tế bào nấm men tiêu thụ đường đơn trong bột bánh mì và thải ra khí CO₂ như sản phẩm phụ. Mạng protein gluten co giãn giữ chặt các bọt khí li ti đó, khiến khối bột nở phồng thành ổ bánh mềm xốp khi nướng.',
      },
      {
        id: 'p3',
        fullText: 'In yogurt and pickles, friendly lactic acid bacteria convert natural sugars into lactic acid instead. That gentle acidity thickens milk proteins, creates a bright tangy flavor, and naturally blocks harmful spoilage bacteria—making fermentation one of history’s smartest food-preservation methods.',
        translationVi: 'Còn trong sữa chua và dưa muối, vi khuẩn axit lactic thân thiện lại chuyển hóa đường tự nhiên thành axit lactic. Độ chua dịu ấy làm đông đặc protein sữa, tạo hương vị thanh mát và tự nhiên ngăn chặn vi khuẩn gây hỏng — biến lên men thành một trong những phương pháp bảo quản thực phẩm thông minh nhất lịch sử.',
      },
    ],
    comprehension: [
      {
        id: 'q-ferm-1',
        promptVi: 'Điều gì làm khối bột bánh mì nở phồng xốp trong quá trình lên men?',
        options: [
          'Nấm men ăn đường và thải khí CO₂ bị mạng protein gluten giữ lại thành bọt khí',
          'Nước bốc hơi hoàn toàn ở nhiệt độ tủ lạnh',
          'Vi khuẩn tạo ra muối ăn bên trong bột',
        ],
        correctIndex: 0,
        explanationVi: 'Nấm men sinh khí CO₂, còn gluten giữ bọt khí giúp bột nở xốp.',
      },
    ],
  },
  {
    id: 'en-sci-biolum',
    code: 'SCI-32 · B2',
    levelCode: 'CEFR B2',
    titleEn: 'How Do Fireflies and Deep-Sea Creatures Make Cold Light Without Burning?',
    titleVi: 'Đom đóm và sinh vật đáy biển tạo ra "ánh sáng lạnh" không tỏa nhiệt bằng cách nào?',
    recommendedAfter: '10 Vạn Câu Hỏi Vì Sao · Sinh hóa học (B2)',
    introVi: 'Khám phá phản ứng luciferin–luciferase đạt hiệu suất gần 100%, vượt xa mọi bóng đèn nhân tạo.',
    paragraphs: [
      {
        id: 'p1',
        fullText: 'An ordinary incandescent lightbulb wastes nearly ninety percent of its electrical energy as heat, becoming too hot to touch within seconds. A firefly, in contrast, converts chemical energy into pure visible light with close to one hundred percent efficiency—producing "cold light" that never burns its delicate body.',
        translationVi: 'Một bóng đèn sợi đốt thông thường lãng phí gần 90% điện năng thành nhiệt, nóng bỏng tay chỉ sau vài giây. Ngược lại, con đom đóm chuyển hóa năng lượng hóa học thành ánh sáng khả kiến thuần túy với hiệu suất gần 100% — tạo ra "ánh sáng lạnh" không bao giờ làm bỏng cơ thể mong manh của nó.',
      },
      {
        id: 'p2',
        fullText: 'This phenomenon, known as bioluminescence, happens when a light-emitting molecule called luciferin reacts with oxygen inside specialized cells, guided by an enzyme named luciferase. Fireflies control their rhythmic flashes simply by regulating how much oxygen enters their glowing abdomen.',
        translationVi: 'Hiện tượng này gọi là phát quang sinh học, xảy ra khi phân tử phát sáng luciferin phản ứng với oxy trong các tế bào chuyên biệt, dưới sự xúc tác của enzyme luciferase. Đom đóm điều khiển nhịp nhấp nháy đơn giản bằng cách điều tiết lượng oxy đi vào phần bụng phát sáng.',
      },
      {
        id: 'p3',
        fullText: 'While fireflies are the most familiar example on land, over three-quarters of deep-sea creatures—from anglerfish to glowing jellyfish—rely on bioluminescence in the pitch-black ocean. Down in the abyss, living light serves as a Swiss Army knife for luring prey, warning predators, and finding mates.',
        translationVi: 'Dù đom đóm là ví dụ quen thuộc nhất trên cạn, hơn 3/4 sinh vật biển sâu — từ cá cần câu đến sứa phát sáng — dựa vào phát quang sinh học giữa đại dương tối đen. Dưới vực thẳm, ánh sáng sống đóng vai trò đa năng: dụ mồi, cảnh báo kẻ săn mồi và tìm bạn đời.',
      },
    ],
    comprehension: [
      {
        id: 'q-bio-1',
        promptVi: 'Đom đóm điều khiển nhịp chớp tắt ánh sáng của mình bằng cách nào?',
        options: [
          'Điều tiết lượng oxy đi vào vùng bụng chứa luciferin và luciferase',
          'Bật tắt dòng điện cao áp trong cánh',
          'Phản xạ ánh trăng vào mùa hè',
        ],
        correctIndex: 0,
        explanationVi: 'Phản ứng giữa luciferin và enzyme luciferase cần oxy; đom đóm điều tiết luồng oxy để tạo nhịp chớp sáng.',
      },
    ],
  },
  {
    id: 'en-sci-caffeine-b2',
    code: 'SCI-33 · B2',
    levelCode: 'CEFR B2',
    titleEn: 'The Half-Life of Caffeine: Why an Afternoon Coffee Still Affects Midnight Sleep',
    titleVi: 'Chu kỳ bán rã của Caffeine: Vì sao ly cà phê buổi chiều vẫn phá giấc ngủ lúc nửa đêm?',
    recommendedAfter: '10 Vạn Câu Hỏi Vì Sao · Dược lý học (B2)',
    introVi: 'Hiểu khái niệm "half-life" (thời gian bán thải) 5–6 giờ để làm chủ năng lượng mà không đánh đổi giấc ngủ sâu.',
    paragraphs: [
      {
        id: 'p1',
        fullText: 'Many professionals swear they can drink an espresso at four in the afternoon and still fall asleep effortlessly at eleven. While they may drift off on schedule, sleep laboratories reveal that residual caffeine quietly reduces restorative deep sleep by up to twenty percent.',
        translationVi: 'Nhiều người đi làm quả quyết họ có thể uống một ly espresso lúc 4 giờ chiều mà vẫn ngủ dễ dàng lúc 11 giờ đêm. Dù họ có thể chợp mắt đúng giờ, các phòng thí nghiệm giấc ngủ cho thấy lượng caffeine tồn dư âm thầm cắt giảm tới 20% giấc ngủ sâu phục hồi.',
      },
      {
        id: 'p2',
        fullText: 'The reason lies in pharmacology’s concept of half-life: the time your liver takes to clear half of a substance from your bloodstream. For an average adult, caffeine has a half-life of roughly five to six hours—meaning half of a four p.m. coffee is still circulating at ten p.m., and a quarter remains at four a.m.',
        translationVi: 'Lý do nằm ở khái niệm thời gian bán thải (half-life) trong dược lý học: thời gian gan cần để lọc bỏ một nửa lượng chất ra khỏi máu. Với người trưởng thành trung bình, caffeine có thời gian bán thải khoảng 5–6 giờ — nghĩa là một nửa ly cà phê lúc 4 giờ chiều vẫn lưu thông trong máu lúc 10 giờ tối, và 1/4 vẫn còn tới 4 giờ sáng.',
      },
      {
        id: 'p3',
        fullText: 'Because shallow sleep leaves you feeling less refreshed the next morning, you naturally reach for an even stronger cup—creating a subtle dependency loop. Setting a personal caffeine cutoff eight to ten hours before bed lets you enjoy peak daytime focus without borrowing energy from tomorrow.',
        translationVi: 'Vì giấc ngủ nông khiến bạn kém tỉnh táo vào sáng hôm sau, bạn lại theo phản xạ tìm một ly đậm đặc hơn — tạo thành vòng lặp phụ thuộc tinh vi. Đặt mốc ngừng caffeine trước giờ ngủ 8–10 tiếng giúp bạn tận hưởng sự tập trung ban ngày mà không "vay mượn" năng lượng từ ngày mai.',
      },
    ],
    comprehension: [
      {
        id: 'q-caf2-1',
        promptVi: 'Nếu uống 1 ly cà phê lúc 16:00 (với thời gian bán thải ~6 giờ), đến 22:00 trong máu vẫn còn khoảng bao nhiêu caffeine?',
        options: ['Khoảng 50% (một nửa lượng ban đầu)', 'Đã đào thải sạch 100%', 'Còn nguyên 100%'],
        correctIndex: 0,
        explanationVi: 'Half-life 5–6 giờ nghĩa là sau 6 tiếng (16:00 → 22:00), một nửa lượng caffeine vẫn đang lưu thông trong máu.',
      },
    ],
  },
  {
    id: 'en-sci-memory-b2',
    code: 'SCI-34 · B2',
    levelCode: 'CEFR B2',
    titleEn: 'Why Does Testing Yourself Beat Re-Reading a Textbook Five Times?',
    titleVi: 'Vì sao tự kiểm tra lại hiệu quả hơn đọc lại sách giáo khoa năm lần?',
    recommendedAfter: '10 Vạn Câu Hỏi Vì Sao · Khoa học Học tập (B2)',
    introVi: 'Cơ sở khoa học của Active Recall & Spaced Repetition — chính nguyên lý cốt lõi đằng sau New Language.',
    paragraphs: [
      {
        id: 'p1',
        fullText: 'When preparing for an exam, most students highlight colorful paragraphs and re-read their notes repeatedly. Although the material begins to look reassuringly familiar, cognitive psychologists call this trap the "illusion of competence": recognizing a sentence on a page is far easier than retrieving it from memory.',
        translationVi: 'Khi ôn thi, đa số học sinh tô đậm nhiều màu sắc và đọc đi đọc lại ghi chú. Dù tài liệu dần trở nên quen mắt đầy yên tâm, các nhà tâm lý nhận thức gọi cái bẫy này là "ảo giác thành thạo": nhận ra một câu trên trang giấy dễ hơn rất nhiều so với tự truy xuất nó từ trí nhớ.',
      },
      {
        id: 'p2',
        fullText: 'Active retrieval practice—closing the book and forcing your brain to reconstruct an explanation or answer a quiz—feels noticeably harder. Yet that productive struggle is precisely what strengthens neural pathways, signaling your brain that the knowledge is vital enough to preserve.',
        translationVi: 'Luyện truy xuất chủ động — gấp sách lại và buộc não tự dựng lại lời giải thích hoặc làm bài kiểm tra — mang lại cảm giác khó khăn hơn hẳn. Nhưng chính sự gắng sức tích cực đó lại củng cố các đường dẫn thần kinh, báo cho não biết kiến thức này đủ quan trọng để lưu giữ.',
      },
      {
        id: 'p3',
        fullText: 'When retrieval practice is spaced out over expanding intervals—one day, three days, one week, and one month—long-term retention skyrockets with a fraction of the total study hours. In learning science, a brief quiz is not merely a scorecard; it is one of the most powerful learning tools ever discovered.',
        translationVi: 'Khi việc truy xuất chủ động được giãn cách theo các khoảng thời gian tăng dần — 1 ngày, 3 ngày, 1 tuần, 1 tháng — khả năng nhớ dài hạn tăng vọt chỉ với một phần nhỏ thời gian học. Trong khoa học học tập, một bài kiểm tra ngắn không chỉ là bảng điểm; nó là một trong những công cụ học mạnh mẽ nhất từng được khám phá.',
      },
    ],
    comprehension: [
      {
        id: 'q-mem2-1',
        promptVi: 'Thuật ngữ "illusion of competence" (ảo giác thành thạo) trong bài nói về sai lầm nào?',
        options: [
          'Đọc lại ghi chú nhiều lần thấy quen mắt nên tưởng mình đã thuộc, dù thực tế không tự nhớ lại được',
          'Ngủ quá nhiều trước ngày thi',
          'Làm quá nhiều bài tập thực hành',
        ],
        correctIndex: 0,
        explanationVi: 'Nhận diện (recognition) khi nhìn trang giấy khác hoàn toàn với khả năng tự truy xuất (retrieval) từ trí nhớ.',
      },
    ],
  },
  {
    id: 'en-sci-mirage',
    code: 'SCI-35 · B2',
    levelCode: 'CEFR B2',
    titleEn: 'Why Does a Hot Summer Highway Look Like a Shimmering Pool of Water?',
    titleVi: 'Vì sao mặt đường nhựa ngày hè nắng gắt lại trông như có vũng nước lấp lánh ở phía xa?',
    recommendedAfter: '10 Vạn Câu Hỏi Vì Sao · Quang học Khí quyển (B2)',
    introVi: 'Giải mã ảo ảnh quang học (mirage): không phải mắt bị ảo giác, mà là ánh sáng bầu trời bị bẻ cong qua lớp khí nóng.',
    paragraphs: [
      {
        id: 'p1',
        fullText: 'Drive down a sunlit asphalt highway on a sweltering afternoon and you will often spot what looks like a shimmering puddle a few hundred meters ahead—only for it to vanish as you approach. Far from being a trick of a tired mind, a mirage is a real optical phenomenon that even cameras can photograph.',
        translationVi: 'Lái xe trên con đường nhựa ngập nắng vào buổi chiều oi bức, bạn thường thấy thứ trông như vũng nước lấp lánh cách vài trăm mét phía trước — để rồi nó biến mất khi bạn lại gần. Hoàn toàn không phải ảo giác của tâm trí mệt mỏi, ảo ảnh quang học (mirage) là hiện tượng vật lý có thật mà ngay cả máy ảnh cũng chụp được.',
      },
      {
        id: 'p2',
        fullText: 'Dark asphalt absorbs intense sunlight and heats the thin layer of air directly touching the road far hotter than the cooler air above it. Because light travels slightly faster through less dense hot air than through denser cool air, downward-sloping light rays from the blue sky bend gradually upward in a smooth U-curve before reaching your eyes.',
        translationVi: 'Mặt đường nhựa tối màu hấp thụ nắng gắt và nung lớp không khí sát mặt đường nóng hơn nhiều so với tầng khí mát phía trên. Vì ánh sáng đi hơi nhanh hơn trong khí nóng loãng so với khí lạnh đặc, các tia sáng từ bầu trời xanh chiếu xuống bị bẻ cong dần hướng lên theo hình chữ U mượt mà trước khi vào mắt bạn.',
      },
      {
        id: 'p3',
        fullText: 'Your brain, however, is wired to assume that light always travels in straight lines. Tracing those upward-bent sky rays straight back to the pavement, your visual system interprets the bright, quivering patch of refracted sky as a reflection on liquid water.',
        translationVi: 'Tuy nhiên, não bộ lại mặc định rằng ánh sáng luôn truyền theo đường thẳng. Lần ngược các tia sáng bầu trời bị bẻ cong đó thẳng xuống mặt đường, hệ thị giác diễn giải mảng sáng rung rinh của bầu trời khúc xạ kia thành hình ảnh phản chiếu trên mặt nước.',
      },
    ],
    comprehension: [
      {
        id: 'q-mir-1',
        promptVi: 'Thứ "vũng nước" bạn nhìn thấy trên mặt đường nhựa ngày nắng nóng thực chất là gì?',
        options: [
          'Ánh sáng từ bầu trời bị bẻ cong (khúc xạ) qua lớp không khí nóng sát mặt đường hướng lên mắt bạn',
          'Nhựa đường tan chảy thành chất lỏng màu xanh',
          'Ảo giác tâm lý nên máy ảnh không bao giờ chụp được',
        ],
        correctIndex: 0,
        explanationVi: 'Đây là hiện tượng khúc xạ ánh sáng có thật (máy ảnh chụp được) qua gradient nhiệt độ không khí sát mặt đường.',
      },
    ],
  },
];

function main() {
  const lexiconLookup = loadLexiconLookup();
  let totalWords = 0;
  let totalLinked = 0;

  const compiled = RAW_B1B2_ARTICLES.map((art) => {
    const paragraphs = art.paragraphs.map((p) => {
      const segments = tokenizeParagraph(p.fullText, lexiconLookup);
      totalLinked += segments.filter((s) => s.vocabId).length;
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
      estimatedMinutes: Math.max(2, Math.round(wordCount / 80)),
      wordCount,
      knownCoveragePercent: art.levelCode === 'CEFR B2' ? 88 : 90,
      recommendedAfter: art.recommendedAfter,
      introVi: art.introVi,
      paragraphs,
      focusNotes: [],
      comprehension: art.comprehension,
    };
  });

  fs.mkdirSync(DATA_DIR, { recursive: true });
  const outFile = path.join(DATA_DIR, 'readings-science-b1b2.json');
  const json = JSON.stringify(compiled);
  fs.writeFileSync(outFile, json, 'utf8');

  console.log(
    `Wrote ${path.relative(ROOT, outFile)}: ${compiled.length} B1+-B2 articles, ${totalWords} words, ${totalLinked} auto-linked CEFR tokens (${(Buffer.byteLength(json) / 1024).toFixed(1)} KB)`
  );
}

main();

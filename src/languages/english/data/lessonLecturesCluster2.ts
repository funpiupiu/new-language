import type { EnglishLectureDepth } from './lessonLectures';

export const ENGLISH_LECTURE_CLUSTER2: Record<string, EnglishLectureDepth> = {
  'en-a2-u5': {
    coreConceptVi:
      'Mọi quy luật khoa học và sự thật tự nhiên ("Ánh sáng xanh tán xạ mạnh hơn", "Nước bốc hơi khi nóng") đều dùng Hiện tại Đơn (Present Simple) vì chúng đúng ở mọi thời điểm — chỉ dùng V-ing khi mô tả thứ đang diễn ra ngay trước mắt.',
    scenarioBriefVi: {
      settingVi:
        'Minh và Anna ngồi bên cửa sổ ngắm hoàng hôn với tách trà nóng, trò chuyện về lý do bầu trời đổi màu cam đỏ và hiện tượng hơi nước ngưng tụ trên kính.',
      listenGoalVi:
        'Bật "Nghe mù" trước 1 lượt: phân biệt câu nào đang tả cảnh diễn ra ngay lúc nói (V-ing) và câu nào giải thích quy luật vật lý bất biến (Present Simple).',
    },
    listeningCheck: {
      questionVi: 'Nghe nhanh: Theo Anna, vì sao lúc hoàng hôn mắt ta chỉ còn thấy các sóng ánh sáng đỏ ấm?',
      options: [
        'Vì Mặt Trời tự đổi màu sang đỏ vào buổi chiều.',
        'Vì ánh sáng phải đi qua lớp khí quyển dày hơn nên sóng xanh bị tán xạ hết, chỉ còn sóng đỏ tới mắt ta.',
        'Vì hơi nước từ tách trà che mất ánh sáng xanh.',
        'Vì bầu trời chỉ phản chiếu ánh sáng đỏ khi trời lạnh.',
      ],
      correctIndex: 1,
      explanationVi:
        'Trong câu 2, Anna nói: "At sunset, light crosses more air, so only warm red waves reach our eyes."',
    },
    collocationMatrix: [
      {
        wrongLiteralEn: 'break blue light to many directions',
        naturalEn: 'scatter short blue wavelengths',
        contextVi: 'Tán xạ ánh sáng theo mọi hướng trong khí quyển',
        exampleEn: 'Earth’s atmosphere scatters short blue wavelengths in every direction.',
        exampleVi: 'Khí quyển Trái Đất tán xạ các bước sóng xanh ngắn theo mọi hướng.',
      },
      {
        wrongLiteralEn: 'that is very reasonable to understand',
        naturalEn: 'That makes total sense!',
        contextVi: 'Phản hồi tự nhiên khi vừa hiểu ra một điều rất hợp lý',
        exampleEn: 'Oh, that makes total sense—now I know why sunsets look orange!',
        exampleVi: 'Ồ, nghe hoàn toàn hợp lý — giờ tôi đã hiểu sao hoàng hôn có màu cam!',
      },
      {
        wrongLiteralEn: 'turn into drops on the window',
        naturalEn: 'condense on the cool window',
        contextVi: 'Hơi nước ngưng tụ thành giọt trên bề mặt mát',
        exampleEn: 'Warm steam condenses quickly on a cool glass window.',
        exampleVi: 'Hơi nước ấm ngưng tụ rất nhanh trên mặt kính cửa sổ mát.',
      },
      {
        wrongLiteralEn: 'arrive to our eyes',
        naturalEn: 'reach our eyes',
        contextVi: 'Ánh sáng hoặc tín hiệu đi tới mắt (không dùng giới từ "to")',
        exampleEn: 'Only long red wavelengths reach our eyes at sunset.',
        exampleVi: 'Chỉ các bước sóng đỏ dài mới chạm tới mắt ta lúc hoàng hôn.',
      },
    ],
    pronunciationCoaching: [
      {
        phraseEn: 'atmosphere scatters',
        linkedReading: 'AT-məs-feer SKA-tərz',
        ipa: '/ˈætməsfɪr ˈskætərz/',
        stressGuide: 'Nhấn âm 1 ở cả hai từ: AT- và SKA-; đuôi -s của "scatters" đọc là /z/ hữu thanh.',
        tipVi: 'Đừng nuốt âm /z/ cuối động từ số ít "scatters" — đây là dấu hiệu ngữ pháp nghe cực rõ.',
      },
      {
        phraseEn: 'short blue wavelengths',
        linkedReading: 'short blue WAVE-leŋθs',
        ipa: '/ʃɔːrt bluː ˈweɪvleŋθs/',
        stressGuide: 'Nhấn mạnh WAVE; chú ý cụm phụ âm cuối /ŋθs/ (đặt nhẹ đầu lưỡi giữa hai hàm răng rồi xì /s/).',
        tipVi: 'Từ ghép "wave + length" luôn nhấn vào thành phần đầu tiên: WAVE-lengths.',
      },
      {
        phraseEn: 'makes total sense',
        linkedReading: 'makes TO-təl sens',
        ipa: '/meɪks ˈtoʊtl sens/',
        stressGuide: 'Nhấn âm 1 TO-təl và nhấn mạnh cuối ở SENS để thể hiện sự phấn khích khi hiểu bài.',
        tipVi: 'Cụm cửa miệng siêu hữu ích trong giao tiếp đời sống — hãy đọc liền nhịp và bật rõ /s/ cuối.',
      },
    ],
    lectureChapters: [
      {
        code: 'CHƯƠNG 01',
        titleVi: 'Quy luật Tự nhiên (Present Simple) vs Hiện tượng Ngay Trước Mắt (V-ing)',
        summaryVi:
          'Mọi định luật vật lý, sinh học, địa lý đều dùng Hiện tại Đơn (thêm -s/-es với chủ ngữ số ít). Chỉ dùng Present Continuous khi bạn đang chỉ tay vào cảnh đang xảy ra ngay lúc nói.',
        keyPoints: [
          {
            labelVi: 'Quy luật bất biến → Present Simple + s/es',
            detailVi: 'Chủ ngữ số ít ("atmosphere, light, water, steam") bắt buộc chia động từ thêm -s/-es.',
            exampleEn: 'Light crosses more air at sunset, so warm red waves reach our eyes.',
            exampleVi: 'Ánh sáng đi qua nhiều không khí hơn lúc hoàng hôn nên sóng đỏ ấm chạm tới mắt ta.',
          },
          {
            labelVi: 'Cảnh đang diễn ra trước mắt → am/is/are + V-ing',
            detailVi: 'Thường đi kèm dấu hiệu quan sát trực tiếp: "Look!", "right now".',
            exampleEn: 'Look—the steam from my tea is evaporating and condensing on the cool window.',
            exampleVi: 'Nhìn kìa — hơi nước từ tách trà đang bốc hơi và ngưng tụ trên cửa kính mát.',
          },
        ],
        signalContrast: {
          leftTitle: 'Present Simple (Quy luật khoa học)',
          leftItems: ['atmosphere scatters...', 'light crosses more air', 'water boils at 100°C', 'đúng mọi lúc mọi nơi'],
          rightTitle: 'Present Continuous (Đang quan sát)',
          rightItems: ['Look at that sunset!', 'is turning deep orange right now', 'is evaporating and condensing', 'đang diễn ra ngay trước mắt'],
        },
      },
      {
        code: 'CHƯƠNG 02',
        titleVi: 'Đặt câu hỏi "Tại sao?" chuẩn tự nhiên với Why does / Why is',
        summaryVi:
          'Người Việt hay nói "Why the sky blue?" (thiếu trợ động từ). Tiếng Anh bắt buộc đảo "does/do" hoặc "is/are" lên ngay sau "Why".',
        keyPoints: [
          {
            labelVi: 'Why does + S + V nguyên mẫu? (hỏi quy luật)',
            detailVi: 'Khi đã mượn trợ động từ "does", động từ chính trở về nguyên mẫu không thêm -s.',
            exampleEn: 'Why does the sky turn orange at sunset?',
            exampleVi: 'Tại sao bầu trời chuyển màu cam lúc hoàng hôn?',
          },
        ],
      },
      {
        code: 'CHƯƠNG 03 · 10 VẠN CÂU HỎI VÌ SAO',
        titleVi: 'Vì sao cầu vồng có 7 màu và luôn cong hình vòm?',
        summaryVi:
          'Vận dụng Hiện tại Đơn để đọc hiểu một hiện tượng quang học quen thuộc khác trong đời sống.',
        keyPoints: [],
        scienceSpotlight: {
          questionVi: 'Ánh nắng trông có màu trắng, vậy 7 sắc cầu vồng sau cơn mưa đến từ đâu?',
          titleEn: 'Why does sunlight split into a curved seven-color rainbow?',
          passageEn:
            'White sunlight actually contains all visible colors traveling together. When sunlight enters millions of tiny raindrops, each droplet bends and reflects the light at slightly different angles. Because red bends less than violet, the colors fan out into a bright arc.',
          passageVi:
            'Ánh nắng trắng thực chất chứa mọi màu sắc khả kiến đi cùng nhau. Khi nắng đi vào hàng triệu giọt mưa nhỏ, mỗi giọt bẻ cong và phản xạ ánh sáng ở các góc hơi khác nhau. Vì tia đỏ bẻ góc ít hơn tia tím, các màu tách ra thành một vòng cung rực rỡ.',
          takeawayVi:
            'Quan sát toàn bộ động từ Hiện tại Đơn số ít: "contains", "enters", "bends", "reflects" — chuẩn văn phong giải thích khoa học!',
        },
      },
    ],
    vietnameseMistakes: [
      {
        wrongEn: 'Earth’s atmosphere scatter blue light.',
        rightEn: 'Earth’s atmosphere scatters blue light.',
        whyVi: 'Chủ ngữ số ít ("atmosphere", "water", "sunlight") ở Hiện tại Đơn BẮT BUỘC thêm -s/-es.',
      },
      {
        wrongEn: 'Water is boiling at 100 degrees Celsius.',
        rightEn: 'Water boils at 100 degrees Celsius.',
        whyVi: 'Đây là quy luật vật lý bất biến, không phải cảnh cái ấm đang sôi ngay lúc nói.',
      },
    ],
    sentenceFrames: [
      {
        labelVi: 'Khung 1 · Giải thích quy luật tự nhiên',
        patternEn: '[Subject] [Verb-s/es] because [scientific reason].',
        exampleEn: 'Blue light scatters easily because it travels in short wavelengths.',
        exampleVi: 'Ánh sáng xanh dễ tán xạ vì nó truyền đi theo các bước sóng ngắn.',
      },
      {
        labelVi: 'Khung 2 · Mô tả hiện tượng đang quan sát',
        patternEn: 'Look closely—[subject] is [V-ing] right now.',
        exampleEn: 'Look closely—the warm steam is condensing on the cool glass.',
        exampleVi: 'Nhìn kỹ kìa — hơi nước ấm đang ngưng tụ trên mặt kính mát.',
      },
      {
        labelVi: 'Khung 3 · Hỏi "Tại sao?" tự nhiên',
        patternEn: 'Why does [A] happen when [B] occurs?',
        exampleEn: 'Why does the sky turn orange when the sun sets?',
        exampleVi: 'Tại sao bầu trời chuyển màu cam khi mặt trời lặn?',
      },
    ],
    speakingChallenge: {
      promptVi: 'Giải thích trong 45 giây bằng Hiện tại Đơn vì sao bầu trời ban trưa màu xanh còn hoàng hôn màu đỏ cam.',
      durationSec: 45,
      targetPhrases: ['atmosphere', 'scatters', 'wavelengths', 'crosses more air', 'reach our eyes'],
    },
    practiceLab: {
      listeningCloze: [
        {
          id: 'u5-lc1',
          audioTextEn: 'Earth’s atmosphere scatters short blue wavelengths easily.',
          promptBefore: 'Earth’s atmosphere',
          promptAfter: 'short blue wavelengths easily.',
          answer: 'scatters',
          options: ['scatter', 'scatters', 'is scattering', 'scattered'],
          translationVi: 'Khí quyển Trái Đất dễ dàng tán xạ các bước sóng xanh ngắn.',
          explanationVi: 'Quy luật vật lý luôn đúng với chủ ngữ số ít "atmosphere" → thêm -s ("scatters").',
        },
        {
          id: 'u5-lc2',
          audioTextEn: 'At sunset, light crosses more air, so only warm red waves reach our eyes.',
          promptBefore: 'At sunset, light crosses more air, so only warm red waves',
          promptAfter: '.',
          answer: 'reach our eyes',
          options: ['reach to our eyes', 'reaches our eyes', 'reach our eyes', 'are reaching our eyes'],
          translationVi: 'Lúc hoàng hôn, ánh sáng đi qua nhiều không khí hơn nên chỉ sóng đỏ ấm chạm tới mắt ta.',
          explanationVi: '"Waves" là số nhiều nên dùng "reach" nguyên mẫu, và "reach" đi trực tiếp với tân ngữ không có "to".',
        },
        {
          id: 'u5-lc3',
          audioTextEn: 'And look—the steam from my tea is evaporating and condensing on the cool window.',
          promptBefore: 'And look—the steam from my tea',
          promptAfter: 'on the cool window.',
          answer: 'is evaporating and condensing',
          options: ['evaporates and condenses', 'evaporated and condensed', 'is evaporate and condense', 'is evaporating and condensing'],
          translationVi: 'Và nhìn kìa — hơi nước từ tách trà của tôi đang bốc hơi và ngưng tụ trên cửa kính mát.',
          explanationVi: 'Có dấu hiệu "Look—" chỉ hiện tượng đang xảy ra ngay trước mắt → dùng Present Continuous.',
        },
      ],
      errorSpotting: [
        {
          id: 'u5-err1',
          instructionVi: 'Chạm vào động từ bị quên chia số ít trong quy luật khoa học:',
          segments: ['Sunlight', 'travel', 'in short blue waves', 'and long red waves.'],
          errorIndex: 1,
          correctionEn: 'travels',
          fixedSentenceEn: 'Sunlight travels in short blue waves and long red waves.',
          explanationVi: '"Sunlight" là danh từ không đếm được (số ít) → Hiện tại Đơn phải thêm -s ("travels").',
        },
        {
          id: 'u5-err2',
          instructionVi: 'Chạm vào phần câu hỏi bị thiếu trợ động từ:',
          segments: ['Why', 'the sky turns', 'orange', 'at sunset?'],
          errorIndex: 1,
          correctionEn: 'does the sky turn',
          fixedSentenceEn: 'Why does the sky turn orange at sunset?',
          explanationVi: 'Câu hỏi với động từ thường ở Hiện tại Đơn bắt buộc mượn "does" trước chủ ngữ số ít.',
        },
        {
          id: 'u5-err3',
          instructionVi: 'Chạm vào cụm bị thừa giới từ "to" sau động từ "reach":',
          segments: ['At sunset,', 'only warm red waves', 'reach to', 'our eyes.'],
          errorIndex: 2,
          correctionEn: 'reach',
          fixedSentenceEn: 'At sunset, only warm red waves reach our eyes.',
          explanationVi: '"Reach" là ngoại động từ đi thẳng với tân ngữ ("reach our eyes"), không thêm "to".',
        },
      ],
      speakingGuide: {
        stepsVi: [
          'Câu 1 (Ban trưa): Giải thích ánh nắng gồm nhiều màu và khí quyển tán xạ sóng xanh ngắn ("At noon, Earth’s atmosphere scatters short blue wavelengths everywhere").',
          'Câu 2 (Hoàng hôn): Giải thích đường đi dài hơn ("At sunset, sunlight crosses more air before reaching us").',
          'Câu 3 (Kết quả): Chốt màu đỏ cam ("Most blue light scatters away, so only warm red waves reach our eyes").',
        ],
        modelAnswerEn:
          'At noon, sunlight travels straight down through a thinner layer of air. Earth’s atmosphere scatters short blue wavelengths easily in every direction, which makes the whole sky look bright blue. At sunset, however, light crosses more air at a low angle. By the time it reaches us, most blue light has scattered away, so only warm red and orange waves reach our eyes.',
        modelAnswerVi:
          'Vào buổi trưa, ánh nắng chiếu thẳng xuống qua lớp không khí mỏng hơn. Khí quyển Trái Đất dễ dàng tán xạ các bước sóng xanh ngắn ra mọi hướng, làm cả bầu trời trông xanh biếc. Tuy nhiên lúc hoàng hôn, ánh sáng đi qua nhiều không khí hơn theo góc thấp. Khi tới nơi, phần lớn ánh sáng xanh đã tán xạ hết, nên chỉ các sóng đỏ và cam ấm áp chạm tới mắt ta.',
      },
    },
    relatedReadings: [
      { id: 'en-sci-sky', titleVi: 'Vì sao bầu trời màu xanh — còn hoàng hôn lại đỏ rực?', code: 'SCI-1 · A2+' },
      { id: 'en-sci-rainbow', titleVi: 'Vì sao cầu vồng cong hình vòm và có bảy màu?', code: 'SCI-6 · A2' },
    ],
  },
  'en-b1-u6': {
    coreConceptVi:
      'Khi kể lại trải nghiệm hoặc chuỗi thí nghiệm, Past Continuous vẽ phông nền đang diễn ra, còn Past Simple là sự kiện cắt ngang; kết hợp "trigger a reaction" và "in turn" để nối chuỗi nhân–quả như hiệu ứng domino.',
    scenarioBriefVi: {
      settingVi:
        'Khoa kể cho Linh nghe chuyện hôm qua đang đọc bài khoa học dài thì bỗng kiệt sức vì uống cà phê muộn và thức khuya.',
      listenGoalVi:
        'Bật "Nghe mù" trước 1 lượt: nghe xem Khoa đang làm gì lúc cơn mệt ập đến, và caffeine tác động lên thụ thể giấc ngủ theo chuỗi domino thế nào.',
    },
    listeningCheck: {
      questionVi: 'Nghe nhanh: Theo Linh, caffeine làm gì khiến người uống tạm thời không cảm thấy buồn ngủ?',
      options: [
        'Nó tạo ra năng lượng mới trực tiếp cho tế bào não.',
        'Nó chặn các thụ thể giấc ngủ, từ đó che giấu cơn mệt cho đến khi hết tác dụng.',
        'Nó giúp giấc ngủ sâu diễn ra nhanh hơn trong 10 phút.',
        'Nó làm giảm hoàn toàn phản ứng căng thẳng của cơ thể.',
      ],
      correctIndex: 1,
      explanationVi:
        'Trong câu 2, Linh nói: "Caffeine blocks sleep receptors, which in turn hides tiredness until it wears off."',
    },
    collocationMatrix: [
      {
        wrongLiteralEn: 'make a stress reaction',
        naturalEn: 'trigger a stress reaction',
        contextVi: 'Kích hoạt một phản ứng dây chuyền trong cơ thể/tâm lý',
        exampleEn: 'Skipping deep sleep can trigger a stress reaction the next morning.',
        exampleVi: 'Bỏ giấc ngủ sâu có thể kích hoạt phản ứng căng thẳng vào sáng hôm sau.',
      },
      {
        wrongLiteralEn: 'very big tiredness',
        naturalEn: 'overwhelming fatigue',
        contextVi: 'Cơn mệt mỏi rã rời áp đảo hoàn toàn',
        exampleEn: 'After two late nights, he felt overwhelming fatigue during the meeting.',
        exampleVi: 'Sau hai đêm thức khuya, anh ấy cảm thấy mệt mỏi rã rời trong cuộc họp.',
      },
      {
        wrongLiteralEn: 'until the coffee finishes its effect',
        naturalEn: 'until it wears off',
        contextVi: 'Cho đến khi tác dụng của thuốc/cà phê/cảm xúc tan dần',
        exampleEn: 'The caffeine boost feels great until it wears off in the afternoon.',
        exampleVi: 'Cảm giác tỉnh táo từ caffeine rất thích cho đến khi nó tan tác dụng vào buổi chiều.',
      },
      {
        wrongLiteralEn: 'and after that it causes',
        naturalEn: 'which in turn hides / causes...',
        contextVi: 'Nối chuỗi domino nhân–quả A → B → C gọn sắc',
        exampleEn: 'Poor sleep raises stress hormones, which in turn hurts concentration.',
        exampleVi: 'Ngủ kém làm tăng hormone căng thẳng, điều đó lần lượt làm hại sự tập trung.',
      },
    ],
    pronunciationCoaching: [
      {
        phraseEn: 'overwhelming fatigue',
        linkedReading: 'o-vər-WEL-miŋ fə-TEEG',
        ipa: '/ˌoʊvərˈwelmɪŋ fəˈtiːɡ/',
        stressGuide: 'Nhấn âm 2 của "fatigue" (fə-TEEG), tuyệt đối không đọc thành "FA-ti-gyu" hay "fa-tig".',
        tipVi: 'Từ gốc Pháp: đuôi "-igue" đọc là /iːɡ/ giống "league" (/liːɡ/).',
      },
      {
        phraseEn: 'sleep receptors',
        linkedReading: 'sleep ri-SEP-tərz',
        ipa: '/sliːp rɪˈseptərz/',
        stressGuide: 'Nhấn âm 2 SEP; âm đầu "re-" đọc nhẹ là /rɪ/.',
        tipVi: 'Đọc liền hơi "sleep_receptors", giữ rõ âm /p/ ở cả "sleep" và "receptors".',
      },
      {
        phraseEn: 'until it wears off',
        linkedReading: 'ən-til‿it wearz‿off',
        ipa: '/ənˈtɪl ɪt werz ɔːf/',
        stressGuide: 'Nối âm /l/ sang "it" và âm /z/ ở "wears" sang "off": wearz_off.',
        tipVi: 'Cụm phrasal verb "wear off" luôn nhấn vào tiểu từ "OFF".',
      },
    ],
    lectureChapters: [
      {
        code: 'CHƯƠNG 01',
        titleVi: 'Kể chuyện có chiều sâu: Past Continuous (Phông nền) + Past Simple (Cắt ngang)',
        summaryVi:
          'Hãy tưởng tượng một bộ phim: hành động kéo dài đang diễn ra làm phông nền (was/were + V-ing), còn sự kiện đột ngột cắt ngang khung hình dùng Quá khứ Đơn (V2/ed).',
        keyPoints: [
          {
            labelVi: 'Phông nền đang diễn ra + when + Sự kiện đột ngột',
            detailVi: 'Giúp người nghe hình dung sống động bối cảnh trước khi biến cố xảy ra.',
            exampleEn: 'Yesterday I was reading a long science article when I suddenly felt overwhelming fatigue.',
            exampleVi: 'Hôm qua tôi đang đọc một bài khoa học dài thì bỗng thấy mệt rã rời.',
          },
          {
            labelVi: 'While + Past Continuous, Past Simple',
            detailVi: 'Sau "While" ưu tiên dùng thì tiếp diễn để nhấn mạnh khoảng thời gian đang diễn ra.',
            exampleEn: 'While I was skipping sleep, my brain triggered a stress reaction.',
            exampleVi: 'Trong lúc tôi thức khuya bỏ ngủ, não tôi đã kích hoạt phản ứng căng thẳng.',
          },
        ],
        signalContrast: {
          leftTitle: 'Past Continuous (Nền kéo dài)',
          leftItems: ['was reading an article', 'was walking home', 'While I was skipping sleep...', 'Vẽ khung cảnh đang diễn ra'],
          rightTitle: 'Past Simple (Sự kiện cắt ngang)',
          rightItems: ['suddenly felt fatigue', 'when lightning flashed', 'triggered a stress reaction', 'Hành động ngắn, dứt khoát'],
        },
      },
      {
        code: 'CHƯƠNG 02',
        titleVi: 'Hiệu ứng Domino Nhân–Quả với ", which in turn..."',
        summaryVi:
          'Thay vì lặp đi lặp lại "and then... and then...", nối chuỗi A → B → C bằng mệnh đề quan hệ nối tiếp ", which in turn + V-s".',
        keyPoints: [
          {
            labelVi: 'Cấu trúc ", which in turn + Verb-s"',
            detailVi: '"Which" thay cho cả vế trước (số ít) nên động từ theo sau luôn chia số ít (-s/-es).',
            exampleEn: 'Caffeine blocks sleep receptors, which in turn hides tiredness.',
            exampleVi: 'Caffeine chặn thụ thể ngủ, điều đó lần lượt che giấu cơn mệt.',
          },
        ],
      },
      {
        code: 'CHƯƠNG 03 · 10 VẠN CÂU HỎI VÌ SAO',
        titleVi: 'Vì sao uống cà phê buổi chiều lại gây "sập nguồn" (caffeine crash) lúc tối?',
        summaryVi:
          'Hiểu cơ chế phân tử adenosine để vừa giữ sức khỏe vừa nhớ nằm lòng từ vựng Unit 06.',
        keyPoints: [],
        scienceSpotlight: {
          questionVi: 'Nếu caffeine không phải là năng lượng thật, chuyện gì xảy ra khi nó hết tác dụng?',
          titleEn: 'Why does caffeine cause a sudden energy crash hours later?',
          passageEn:
            'Throughout the day, a chemical called adenosine builds up in your brain to signal sleepiness. Caffeine has a similar shape, so it plugs into those receptors and blocks the signal. Meanwhile, adenosine keeps piling up—so when caffeine finally wears off, all that waiting fatigue hits at once.',
          passageVi:
            'Suốt cả ngày, một chất tên là adenosine tích tụ trong não để báo hiệu cơn buồn ngủ. Caffeine có hình dạng tương tự nên cắm vào các thụ thể đó và chặn tín hiệu. Trong khi ấy, adenosine vẫn tiếp tục chất đống — nên khi caffeine tan tác dụng, toàn bộ cơn mệt tích tụ ập đến cùng lúc.',
          takeawayVi:
            'Chú ý cụm "builds up", "blocks the signal", và "wears off" — cực kỳ tự nhiên cho cả đời sống lẫn bài thi B1/B2!',
        },
      },
    ],
    vietnameseMistakes: [
      {
        wrongEn: 'I walked home when lightning flashed.',
        rightEn: 'I was walking home when lightning flashed.',
        whyVi: 'Hành động đi bộ đang kéo dài làm nền khi tia chớp lóe lên → dùng Past Continuous.',
      },
      {
        wrongEn: 'Lack of sleep makes a stress reaction.',
        rightEn: 'Lack of sleep triggers a stress reaction.',
        whyVi: 'Collocation chuẩn sinh học: "trigger a reaction" (kích hoạt một phản ứng), không dùng "make".',
      },
    ],
    sentenceFrames: [
      {
        labelVi: 'Khung 1 · Kể sự cố cắt ngang',
        patternEn: 'While I was [V-ing], [sudden event] happened.',
        exampleEn: 'While I was reading late at night, I suddenly felt overwhelming fatigue.',
        exampleVi: 'Trong lúc đang đọc sách khuya, tôi bỗng thấy mệt rã rời.',
      },
      {
        labelVi: 'Khung 2 · Nối chuỗi domino nhân–quả',
        patternEn: '[A] blocks [B], which in turn [causes C].',
        exampleEn: 'Caffeine blocks sleep receptors, which in turn hides your tiredness.',
        exampleVi: 'Caffeine chặn thụ thể ngủ, điều đó lần lượt che giấu cơn mệt.',
      },
      {
        labelVi: 'Khung 3 · Kích hoạt phản ứng cơ thể',
        patternEn: '[Trigger] can trigger a [reaction] that [effect].',
        exampleEn: 'Skipping deep sleep triggers a stress reaction that hurts focus.',
        exampleVi: 'Bỏ giấc ngủ sâu kích hoạt phản ứng căng thẳng làm hại sự tập trung.',
      },
    ],
    speakingChallenge: {
      promptVi: 'Kể lại trong 60 giây một lần bạn bị mất ngủ hoặc mệt mỏi và giải thích cơ chế nhân–quả phía sau.',
      durationSec: 60,
      targetPhrases: ['was working', 'overwhelming fatigue', 'receptors', 'in turn', 'triggered'],
    },
    practiceLab: {
      listeningCloze: [
        {
          id: 'u6-lc1',
          audioTextEn: 'Yesterday I was reading a long science article when I suddenly felt overwhelming fatigue.',
          promptBefore: 'Yesterday I',
          promptAfter: 'a long science article when I suddenly felt overwhelming fatigue.',
          answer: 'was reading',
          options: ['read', 'have read', 'was reading', 'am reading'],
          translationVi: 'Hôm qua tôi đang đọc một bài khoa học dài thì bỗng thấy mệt rã rời.',
          explanationVi: 'Hành động đang kéo dài làm nền trước "when + Past Simple" → dùng Past Continuous ("was reading").',
        },
        {
          id: 'u6-lc2',
          audioTextEn: 'Caffeine blocks sleep receptors, which in turn hides tiredness until it wears off.',
          promptBefore: 'Caffeine blocks sleep receptors,',
          promptAfter: 'hides tiredness until it wears off.',
          answer: 'which in turn',
          options: ['which in turn', 'that in return', 'what in turn', 'who in turn'],
          translationVi: 'Caffeine chặn các thụ thể ngủ, điều đó lần lượt che giấu cơn mệt cho tới khi hết tác dụng.',
          explanationVi: 'Mệnh đề quan hệ nối tiếp sau dấu phẩy luôn dùng "which" (không dùng "that"), đi cùng "in turn".',
        },
        {
          id: 'u6-lc3',
          audioTextEn: 'While I was skipping sleep, my brain triggered a stress reaction that ruined my focus.',
          promptBefore: 'While I was skipping sleep, my brain',
          promptAfter: 'that ruined my focus.',
          answer: 'triggered a stress reaction',
          options: ['made a stress feeling', 'triggered a stress reaction', 'did a stress reaction', 'opened a stress reaction'],
          translationVi: 'Trong lúc tôi thức khuya bỏ ngủ, não tôi đã kích hoạt phản ứng căng thẳng phá hỏng sự tập trung.',
          explanationVi: 'Collocation chuẩn sinh học: "trigger a stress reaction".',
        },
      ],
      errorSpotting: [
        {
          id: 'u6-err1',
          instructionVi: 'Chạm vào cụm bị dùng sai thì cho hành động đang diễn ra làm nền:',
          segments: ['While I', 'worked', 'on my slides late at night,', 'my eyes suddenly blurred.'],
          errorIndex: 1,
          correctionEn: 'was working',
          fixedSentenceEn: 'While I was working on my slides late at night, my eyes suddenly blurred.',
          explanationVi: 'Sau "While" diễn tả hành động nền đang kéo dài khi sự cố xảy ra → dùng Past Continuous ("was working").',
        },
        {
          id: 'u6-err2',
          instructionVi: 'Chạm vào động từ bị ghép sai collocation với "a stress reaction":',
          segments: ['Drinking coffee at 6 p.m.', 'made', 'a stress reaction', 'later that night.'],
          errorIndex: 1,
          correctionEn: 'triggered',
          fixedSentenceEn: 'Drinking coffee at 6 p.m. triggered a stress reaction later that night.',
          explanationVi: 'Dùng "trigger a reaction" (kích hoạt phản ứng), không dùng "make".',
        },
        {
          id: 'u6-err3',
          instructionVi: 'Chạm vào đại từ quan hệ bị dùng sai sau dấu phẩy:',
          segments: ['Caffeine blocks sleep receptors,', 'that in turn', 'hides tiredness', 'for hours.'],
          errorIndex: 1,
          correctionEn: 'which in turn',
          fixedSentenceEn: 'Caffeine blocks sleep receptors, which in turn hides tiredness for hours.',
          explanationVi: 'Không bao giờ dùng "that" sau dấu phẩy để thay cho cả mệnh đề trước — phải dùng "which".',
        },
      ],
      speakingGuide: {
        stepsVi: [
          'Câu 1 (Phông nền + Cắt ngang): Kể bối cảnh ("Last week, while I was working late on a report, I suddenly felt overwhelming fatigue").',
          'Câu 2 (Cơ chế domino): Giải thích nguyên nhân ("I had drunk iced coffee at 5 p.m. Caffeine blocks sleep receptors, which in turn hides tiredness until it wears off").',
          'Câu 3 (Bài học): Chốt hệ quả ("Skipping deep sleep triggered a stress reaction the next day, so now I stop drinking coffee after 2 p.m.").',
        ],
        modelAnswerEn:
          'Last Thursday, while I was working on a deadline late at night, I suddenly felt overwhelming fatigue. Earlier that evening I had drunk strong coffee to stay awake. I later learned that caffeine blocks sleep receptors, which in turn hides tiredness until it wears off. Skipping deep sleep triggered a stress reaction that ruined my focus the next morning, so now I switch to herbal tea after two in the afternoon.',
        modelAnswerVi:
          'Thứ Năm tuần trước, trong lúc tôi đang làm gấp báo cáo lúc khuya, tôi bỗng thấy mệt mỏi rã rời. Đầu tối hôm đó tôi đã uống cà phê đặc để tỉnh táo. Sau đó tôi mới biết caffeine chặn các thụ thể ngủ, từ đó che giấu cơn mệt cho tới khi tan tác dụng. Việc bỏ giấc ngủ sâu đã kích hoạt phản ứng căng thẳng phá hỏng sự tập trung sáng hôm sau, nên giờ tôi chuyển sang trà thảo mộc sau 2 giờ chiều.',
      },
    },
    relatedReadings: [
      { id: 'en-sci-sleep', titleVi: 'Não bộ thực sự làm gì trong lúc bạn đang ngủ say?', code: 'SCI-11 · A2+' },
      { id: 'en-sci-lightning', titleVi: 'Vì sao ta thấy tia chớp trước khi nghe tiếng sấm?', code: 'SCI-7 · A2' },
    ],
  },
  'en-b1-u7': {
    coreConceptVi:
      'Để bài giải thích kiến thức hấp dẫn, hãy bắt đầu bằng việc đính chính hiểu lầm ("Contrary to popular belief") rồi dùng các từ điều chỉnh cường độ so sánh chính xác ("far faster", "much bigger role", "slightly cooler").',
    scenarioBriefVi: {
      settingVi:
        'Anna và Minh thảo luận một hiểu lầm khoa học kinh điển về bốn mùa trên Trái Đất và lý do sự mới lạ giúp não ghi nhớ sâu hơn.',
      listenGoalVi:
        'Bật "Nghe mù" trước 1 lượt: nghe xem yếu tố nào thực sự tạo ra các mùa (khoảng cách hay độ nghiêng trục), và điều gì giúp não mã hóa ký ức sâu hơn.',
    },
    listeningCheck: {
      questionVi: 'Nghe nhanh: Theo Anna và Minh, nguyên nhân chính tạo ra bốn mùa trên Trái Đất là gì?',
      options: [
        'Trái Đất tiến lại gần Mặt Trời hơn vào mùa hè.',
        'Độ nghiêng trục của Trái Đất đóng vai trò lớn hơn nhiều so với khoảng cách.',
        'Tốc độ tự quay của Trái Đất tăng nhanh vào mùa đông.',
        'Ánh sáng Mặt Trời nóng hơn vào giữa năm.',
      ],
      correctIndex: 1,
      explanationVi:
        'Trong câu 2, Minh nói: "So Earth’s tilt plays a much bigger role than distance."',
    },
    collocationMatrix: [
      {
        wrongLiteralEn: 'opposite to what many people think',
        naturalEn: 'Contrary to popular belief',
        contextVi: 'Mở đầu cực cuốn để phá vỡ một hiểu lầm phổ biến',
        exampleEn: 'Contrary to popular belief, Earth is actually closest to the Sun in January.',
        exampleVi: 'Trái với quan niệm phổ biến, Trái Đất thực ra gần Mặt Trời nhất vào tháng Một.',
      },
      {
        wrongLiteralEn: 'has a very big role in',
        naturalEn: 'plays a much bigger role than',
        contextVi: 'So sánh tầm quan trọng giữa hai nguyên nhân',
        exampleEn: 'Consistent daily habits play a much bigger role than raw talent.',
        exampleVi: 'Thói quen đều đặn hằng ngày đóng vai trò lớn hơn nhiều so với năng khiếu bẩm sinh.',
      },
      {
        wrongLiteralEn: 'very faster / very more deeply',
        naturalEn: 'far faster / far more deeply',
        contextVi: 'Nhấn mạnh cấp độ so sánh hơn (tuyệt đối không dùng "very")',
        exampleEn: 'Surprising examples help you encode new words far more deeply.',
        exampleVi: 'Các ví dụ bất ngờ giúp bạn mã hóa từ mới sâu sắc hơn nhiều.',
      },
      {
        wrongLiteralEn: 'different with routine facts',
        naturalEn: 'in contrast to routine facts',
        contextVi: 'Đặt hai đối tượng lên bàn cân đối chiếu trực tiếp',
        exampleEn: 'In contrast to passive reading, speaking aloud activates motor memory.',
        exampleVi: 'Trái với việc đọc thụ động, nói thành tiếng kích hoạt trí nhớ vận động.',
      },
    ],
    pronunciationCoaching: [
      {
        phraseEn: 'Contrary to popular belief',
        linkedReading: 'KON-tre-ri tə PO-pyə-lər bi-LEEF',
        ipa: '/ˈkɒntreri tə ˈpɒpjələr bɪˈliːf/',
        stressGuide: 'Nhấn âm 1 KON-trary, âm 1 PO-pular và âm 2 bi-LEEF.',
        tipVi: 'Đọc lướt "to" thành /tə/ và dừng nhẹ nửa nhịp sau "belief," để tạo sự tò mò cho người nghe.',
      },
      {
        phraseEn: 'encode memories',
        linkedReading: 'in-KODE ME-mə-riz',
        ipa: '/ɪnˈkoʊd ˈmeməriz/',
        stressGuide: 'Động từ 2 âm tiết "en-CODE" nhấn âm 2; "ME-mories" nhấn âm 1.',
        tipVi: 'Nguyên âm đôi /oʊ/ trong "code" phải tròn môi rõ, tránh đọc dẹt thành "cốt".',
      },
      {
        phraseEn: 'far more deeply',
        linkedReading: 'far more DEEP-li',
        ipa: '/fɑːr mɔːr ˈdiːpli/',
        stressGuide: 'Kéo nhẹ "far" và nhấn cao ở "DEEP" để làm nổi bật độ chênh lệch so sánh.',
        tipVi: 'Ngữ điệu nhấn vào từ bổ nghĩa "far" nghe thuyết phục hơn hẳn đọc đều đều.',
      },
    ],
    lectureChapters: [
      {
        code: 'CHƯƠNG 01',
        titleVi: 'Luật Vàng Bổ Nghĩa So Sánh Hơn (Cấm "very + comparative")',
        summaryVi:
          'Lỗi sai phổ biến nhất của người học Việt ở B1 là nói "very faster" hoặc "very bigger". Tiếng Anh có bộ từ đo cường độ riêng cho so sánh hơn.',
        keyPoints: [
          {
            labelVi: 'Nhấn mạnh chênh lệch lớn: far / much / significantly',
            detailVi: 'Đứng ngay trước tính từ/trạng từ so sánh hơn ("far faster", "much bigger role", "far more deeply").',
            exampleEn: 'Novelty helps your brain encode memories far more deeply.',
            exampleVi: 'Sự mới lạ giúp não bộ mã hóa ký ức sâu sắc hơn nhiều.',
          },
          {
            labelVi: 'Nhấn mạnh chênh lệch nhỏ: slightly / a bit',
            detailVi: 'Dùng khi muốn diễn đạt sự khác biệt tinh tế, chính xác.',
            exampleEn: 'The northern hemisphere is slightly cooler at this altitude.',
            exampleVi: 'Bán cầu bắc mát hơn một chút ở độ cao này.',
          },
        ],
        signalContrast: {
          leftTitle: 'Sai (Lỗi dịch từng chữ)',
          leftItems: ['very faster', 'very bigger role', 'very more deeply', 'opposite to popular think'],
          rightTitle: 'Chuẩn bản xứ (B1+)',
          rightItems: ['far / much faster', 'much bigger role', 'far more deeply', 'Contrary to popular belief'],
        },
      },
      {
        code: 'CHƯƠNG 02',
        titleVi: 'Kỹ thuật Mở bài "Đính chính Hiểu lầm" (Myth → Truth)',
        summaryVi:
          'Bắt đầu câu trả lời Speaking hoặc thuyết trình bằng "Contrary to popular belief..." lập tức thu hút sự chú ý của người nghe.',
        keyPoints: [
          {
            labelVi: 'Cấu trúc Myth → Contrast → Truth',
            detailVi: 'Phủ định hiểu lầm trước, rồi đưa ra cơ chế đúng bằng "plays a much bigger role" hoặc "in contrast to".',
            exampleEn: 'Contrary to popular belief, summer does not happen because Earth moves closer to the Sun.',
            exampleVi: 'Trái với quan niệm phổ biến, mùa hè không xảy ra vì Trái Đất tiến gần Mặt Trời hơn.',
          },
        ],
      },
      {
        code: 'CHƯƠNG 03 · 10 VẠN CÂU HỎI VÌ SAO',
        titleVi: 'Vì sao vũ trụ hoàn toàn im lặng dù các ngôi sao bùng nổ dữ dội?',
        summaryVi:
          'Áp dụng so sánh cường độ ("far faster", "in contrast to") vào một hiện tượng vật lý kinh điển về âm thanh.',
        keyPoints: [],
        scienceSpotlight: {
          questionVi: 'Trong phim khoa học viễn tưởng tàu vũ trụ nổ ầm ầm — ngoài đời thật bạn có nghe thấy gì không?',
          titleEn: 'Why is outer space completely silent?',
          passageEn:
            'Contrary to popular belief from sci-fi movies, space is completely silent. Sound travels as vibrations passing from one molecule to the next. In contrast to air—and steel, where sound moves far faster—outer space is nearly a vacuum with almost no molecules to carry the wave.',
          passageVi:
            'Trái với quan niệm phổ biến từ phim viễn tưởng, vũ trụ hoàn toàn im lặng. Âm thanh truyền đi dưới dạng rung động từ phân tử này sang phân tử kế tiếp. Trái với không khí — và thép, nơi âm thanh truyền nhanh hơn nhiều — không gian vũ trụ gần như là chân không nên hầu như không có phân tử nào để tải sóng âm.',
          takeawayVi:
            'Ghi nhớ bộ ba trong đoạn: "Contrary to popular belief", "In contrast to", và "moves far faster"!',
        },
      },
    ],
    vietnameseMistakes: [
      {
        wrongEn: 'Sound travels very faster in steel than in air.',
        rightEn: 'Sound travels far faster in steel than in air.',
        whyVi: 'TUYỆT ĐỐI không dùng "very" trước so sánh hơn; dùng "much / far / significantly".',
      },
      {
        wrongEn: 'Opposite to common think, summer is not closer to the Sun.',
        rightEn: 'Contrary to popular belief, Earth is not closer to the Sun in summer.',
        whyVi: 'Cụm thành ngữ chuẩn học thuật & đời sống là "Contrary to popular belief".',
      },
    ],
    sentenceFrames: [
      {
        labelVi: 'Khung 1 · Đính chính hiểu lầm phổ biến',
        patternEn: 'Contrary to popular belief, [A] does not [myth]; instead, [truth].',
        exampleEn: 'Contrary to popular belief, yawning does not happen because we lack oxygen.',
        exampleVi: 'Trái với quan niệm phổ biến, ngáp không phải vì thiếu oxy.',
      },
      {
        labelVi: 'Khung 2 · So sánh mức độ chính xác',
        patternEn: '[A] plays a much bigger role in [X] than [B].',
        exampleEn: 'Earth’s axial tilt plays a much bigger role in seasons than distance.',
        exampleVi: 'Độ nghiêng trục Trái Đất đóng vai trò lớn hơn nhiều so với khoảng cách.',
      },
      {
        labelVi: 'Khung 3 · Đối chiếu trực tiếp',
        patternEn: 'In contrast to [A], [B] helps us [verb] far more deeply.',
        exampleEn: 'In contrast to routine facts, novelty helps the brain encode memories deeply.',
        exampleVi: 'Trái với thông tin quen thuộc, sự mới lạ giúp não mã hóa ký ức sâu hơn.',
      },
    ],
    speakingChallenge: {
      promptVi: 'Nói 60 giây đính chính một hiểu lầm khoa học thú vị mà bạn vừa đọc (4 mùa, ngáp, hoặc âm thanh).',
      durationSec: 60,
      targetPhrases: ['Contrary to popular belief', 'plays a much bigger role', 'in contrast to', 'far faster', 'encode'],
    },
    practiceLab: {
      listeningCloze: [
        {
          id: 'u7-lc1',
          audioTextEn: 'Contrary to popular belief, summer does not happen because Earth moves closer to the Sun.',
          promptBefore: '',
          promptAfter: ', summer does not happen because Earth moves closer to the Sun.',
          answer: 'Contrary to popular belief',
          options: ['Opposite to common think', 'Against popular mind', 'Contrary to popular belief', 'Different from belief'],
          translationVi: 'Trái với quan niệm phổ biến, mùa hè không xảy ra vì Trái Đất tiến lại gần Mặt Trời hơn.',
          explanationVi: 'Cụm cố định chuẩn tự nhiên để mở đầu đính chính hiểu lầm là "Contrary to popular belief".',
        },
        {
          id: 'u7-lc2',
          audioTextEn: 'So Earth’s tilt plays a much bigger role than distance.',
          promptBefore: 'So Earth’s tilt',
          promptAfter: 'than distance.',
          answer: 'plays a much bigger role',
          options: ['plays a very bigger role', 'plays a much bigger role', 'makes a bigger role', 'does a much big role'],
          translationVi: 'Vậy độ nghiêng trục Trái Đất đóng vai trò lớn hơn nhiều so với khoảng cách.',
          explanationVi: 'Collocation "play a role" + bổ ngữ so sánh hơn "much bigger" (cấm "very bigger").',
        },
        {
          id: 'u7-lc3',
          audioTextEn: 'And in contrast to routine facts, surprising novelty helps your brain encode memories far more deeply.',
          promptBefore: 'And in contrast to routine facts, surprising novelty helps your brain encode memories',
          promptAfter: '.',
          answer: 'far more deeply',
          options: ['very more deeply', 'much deep', 'more far deeply', 'far more deeply'],
          translationVi: 'Và trái với thông tin quen thuộc, sự mới lạ bất ngờ giúp não bạn mã hóa ký ức sâu hơn nhiều.',
          explanationVi: 'Trạng từ nhấn mạnh so sánh hơn "far" đứng trước "more deeply".',
        },
      ],
      errorSpotting: [
        {
          id: 'u7-err1',
          instructionVi: 'Chạm vào từ bổ nghĩa bị dùng sai trước so sánh hơn:',
          segments: ['Sound travels', 'very faster', 'in solid steel', 'than in open air.'],
          errorIndex: 1,
          correctionEn: 'far faster',
          fixedSentenceEn: 'Sound travels far faster in solid steel than in open air.',
          explanationVi: 'Không dùng "very" trước so sánh hơn ("faster"); phải dùng "far / much / significantly".',
        },
        {
          id: 'u7-err2',
          instructionVi: 'Chạm vào động từ ghép sai collocation với "a bigger role":',
          segments: ['Earth’s axial tilt', 'makes', 'a much bigger role', 'than distance from the Sun.'],
          errorIndex: 1,
          correctionEn: 'plays',
          fixedSentenceEn: 'Earth’s axial tilt plays a much bigger role than distance from the Sun.',
          explanationVi: 'Collocation chuẩn luôn là "play a role in..." (đóng vai trò trong việc gì).',
        },
        {
          id: 'u7-err3',
          instructionVi: 'Chạm vào giới từ bị dùng sai sau cụm "In contrast":',
          segments: ['In contrast', 'with', 'boring drills,', 'curiosity helps you remember longer.'],
          errorIndex: 1,
          correctionEn: 'to',
          fixedSentenceEn: 'In contrast to boring drills, curiosity helps you remember longer.',
          explanationVi: 'Cụm chuẩn phổ biến nhất trong văn nói & học thuật là "in contrast TO + Noun".',
        },
      ],
      speakingGuide: {
        stepsVi: [
          'Câu 1 (Phá vỡ hiểu lầm): Mở bằng "Contrary to popular belief, summer does not happen because..."',
          'Câu 2 (Nguyên nhân thực sự): Nêu yếu tố chính bằng "Earth’s axial tilt plays a much bigger role than distance..."',
          'Câu 3 (Liên hệ học tập): Nối sang trải nghiệm ghi nhớ bằng "In contrast to dry facts, surprising science helps us encode English far more deeply."',
        ],
        modelAnswerEn:
          'Contrary to popular belief, summer does not happen because Earth moves closer to the Sun. In fact, Earth’s axial tilt plays a much bigger role than distance, because tilting toward the Sun brings more direct sunlight and longer days. In contrast to memorizing dry word lists, learning surprising facts like this helps my brain encode English vocabulary far more deeply.',
        modelAnswerVi:
          'Trái với quan niệm phổ biến, mùa hè không xảy ra vì Trái Đất tiến lại gần Mặt Trời hơn. Thực tế, độ nghiêng trục của Trái Đất đóng vai trò lớn hơn nhiều so với khoảng cách, vì nghiêng về phía Mặt Trời mang lại ánh nắng chiếu trực diện hơn và ngày dài hơn. Trái với việc học thuộc danh sách từ khô khan, tìm hiểu những sự thật bất ngờ thế này giúp não tôi mã hóa từ vựng Tiếng Anh sâu sắc hơn nhiều.',
      },
    },
    relatedReadings: [
      { id: 'en-sci-season', titleVi: 'Vì sao Trái Đất có bốn mùa?', code: 'SCI-16 · B1' },
      { id: 'en-sci-sound', titleVi: 'Âm thanh truyền đi thế nào — vì sao vũ trụ im lặng?', code: 'SCI-8 · A2' },
    ],
  },
  'en-b1-u8': {
    coreConceptVi:
      'Khung Giải Thích 3 Câu (1. Hook/Đối chiếu → 2. Cơ chế nhân–quả → 3. Kết quả thực tế) giúp người ở trình độ B1 nói trôi chảy 60 giây về bất kỳ hiện tượng nào mà không bị rối câu dài.',
    scenarioBriefVi: {
      settingVi:
        'Linh thách Khoa giải thích hiện tượng "Vì sao nước đá nổi trên nước?" trong chưa đầy 1 phút bằng cấu trúc 3 câu rõ ràng, mạch lạc.',
      listenGoalVi:
        'Bật "Nghe mù" trước 1 lượt: đếm xem Khoa chia câu trả lời làm 3 phần nào (xu hướng đa số vật liệu → cấu trúc tinh thể của nước đá → ý nghĩa với cá dưới hồ).',
    },
    listeningCheck: {
      questionVi: 'Nghe nhanh: Vì sao nước đá lại nhẹ hơn nước lỏng và nổi lên trên mặt hồ?',
      options: [
        'Vì nước đá chứa nhiều muối hơn nước lỏng.',
        'Vì nước co lại chặt hơn khi đóng băng.',
        'Vì khi đóng băng, nước giãn nở thành cấu trúc tinh thể mở nên nhẹ hơn nước lỏng.',
        'Vì cá dưới hồ đẩy lớp băng nổi lên trên.',
      ],
      correctIndex: 2,
      explanationVi:
        'Trong câu 2, Khoa nói: "Water, in contrast, expands into an open crystal structure, so ice is lighter and floats—protecting fish under frozen lakes."',
    },
    collocationMatrix: [
      {
        wrongLiteralEn: 'explain clear why ice floats',
        naturalEn: 'clarify why ice floats',
        contextVi: 'Giải thích sáng rõ một hiện tượng hoặc vấn đề',
        exampleEn: 'Could you clarify why ice floats in less than one minute?',
        exampleVi: 'Bạn có thể làm rõ vì sao băng nổi trong chưa đầy một phút không?',
      },
      {
        wrongLiteralEn: 'usually sink when frozen',
        naturalEn: 'tend to sink when they freeze',
        contextVi: 'Diễn đạt xu hướng tự nhiên của đa số sự vật một cách khách quan',
        exampleEn: 'Most solid materials tend to sink in their own liquid form.',
        exampleVi: 'Đa số vật liệu rắn có xu hướng chìm trong chính thể lỏng của chúng.',
      },
      {
        wrongLiteralEn: 'clear and not changing',
        naturalEn: 'lucid and consistent',
        contextVi: 'Lời giải thích sáng rõ, mạch lạc và nhất quán từ đầu tới cuối',
        exampleEn: 'Her three-sentence explanation was remarkably lucid and consistent.',
        exampleVi: 'Lời giải thích ba câu của cô ấy sáng rõ và nhất quán đáng nể.',
      },
      {
        wrongLiteralEn: 'guess what happens if ice sank',
        naturalEn: 'predict what would happen if ice sank',
        contextVi: 'Dự đoán kịch bản giả định bằng động từ chuẩn khoa học',
        exampleEn: 'Anyone can predict what would happen to lakes if ice sank instead.',
        exampleVi: 'Ai cũng có thể dự đoán chuyện gì sẽ xảy ra với các hồ nếu băng chìm xuống.',
      },
    ],
    pronunciationCoaching: [
      {
        phraseEn: 'open crystal structure',
        linkedReading: 'O-pən KRIS-təl STRUK-chər',
        ipa: '/ˈoʊpən ˈkrɪstl ˈstrʌktʃər/',
        stressGuide: 'Nhấn âm 1 ở cả ba từ: O-, KRIS-, STRUK-; đuôi "-ture" đọc là /tʃər/ (chờ nhẹ).',
        tipVi: 'Nhóm từ đuôi "-ture" (structure, nature, picture) luôn đọc là /tʃər/, không đọc /tuə/.',
      },
      {
        phraseEn: 'lucid and consistent',
        linkedReading: 'LOO-sid‿ən kən-SIS-tənt',
        ipa: '/ˈluːsɪd ən kənˈsɪstənt/',
        stressGuide: 'Nhấn LOO- và SIS-; từ "and" lướt rất nhẹ thành /ən/.',
        tipVi: 'Lướt nhanh "and" giúp nhịp câu mượt như người bản xứ thay vì đọc cứng từng từ.',
      },
      {
        phraseEn: 'protecting fish',
        linkedReading: 'prə-TEK-tiŋ fish',
        ipa: '/prəˈtektɪŋ fɪʃ/',
        stressGuide: 'Nhấn âm 2 TEK; âm cuối "fish" có âm /ʃ/ tròn môi rõ.',
        tipVi: 'Chú ý phân biệt /ʃ/ (fish) với /s/ (fix) để không gây nhầm nghĩa.',
      },
    ],
    lectureChapters: [
      {
        code: 'CHƯƠNG 01',
        titleVi: 'Công thức Nói 60 Giây Không Bị Bí: Khung 3 Câu (Hook → Mechanism → Impact)',
        summaryVi:
          'Khi được hỏi một câu "Tại sao?", đừng cố nhồi 10 ý rời rạc. Chỉ cần đúng 3 câu nối nhau mạch lạc là bạn đã đạt chuẩn B1+ vững chắc.',
        keyPoints: [
          {
            labelVi: 'Câu 1 · Xu hướng chung & Ngoại lệ (Hook)',
            detailVi: 'Dùng "Most... tend to... [X], in contrast, ..." để tạo độ tương phản ngay lập tức.',
            exampleEn: 'Most materials tend to sink when they freeze. Water, in contrast, expands.',
            exampleVi: 'Đa số vật liệu có xu hướng chìm khi đóng băng. Nước, ngược lại, lại giãn nở.',
          },
          {
            labelVi: 'Câu 2 · Cơ chế cốt lõi (Mechanism)',
            detailVi: 'Giải thích nguyên nhân trực tiếp bằng "into an open crystal structure, so..."',
            exampleEn: 'It expands into an open crystal structure, so ice is lighter and floats.',
            exampleVi: 'Nó giãn nở thành cấu trúc tinh thể mở nên băng nhẹ hơn và nổi.',
          },
          {
            labelVi: 'Câu 3 · Ý nghĩa thực tế (Impact)',
            detailVi: 'Chốt bằng mệnh đề V-ing chỉ kết quả ("—protecting fish under frozen lakes") hoặc "That is why...".',
            exampleEn: 'That floating ice layer insulates the water below, protecting fish all winter.',
            exampleVi: 'Lớp băng nổi đó cách nhiệt cho nước bên dưới, bảo vệ cá suốt mùa đông.',
          },
        ],
        signalContrast: {
          leftTitle: 'Nói lan man (dễ đứt mạch)',
          leftItems: ['Um, ice is cold and water is liquid...', 'It has air so maybe it floats...', 'Fish can live, that’s good.'],
          rightTitle: 'Khung 3 Câu B1+ (Lucid)',
          rightItems: ['1. Most materials tend to... In contrast...', '2. It expands into..., so...', '3. —protecting... / That is why...'],
        },
      },
      {
        code: 'CHƯƠNG 02',
        titleVi: 'Dùng "In contrast" kẹp giữa chủ ngữ và động từ cho nhịp văn tinh tế',
        summaryVi:
          'Đặt ", in contrast," ngay sau chủ ngữ ("Water, in contrast, expands...") giúp nhấn mạnh tuyệt đối đối tượng ngoại lệ.',
        keyPoints: [
          {
            labelVi: 'Nhịp ngắt hai dấu phẩy khi nói',
            detailVi: 'Đọc cao nhẹ ở "Water", nghỉ 0.3 giây, đọc "in contrast", rồi nhấn mạnh "expands".',
            exampleEn: 'Soap, in contrast, has one end that grabs oil and another that loves water.',
            exampleVi: 'Xà phòng, ngược lại, có một đầu bám dầu và một đầu ưa nước.',
          },
        ],
      },
      {
        code: 'CHƯƠNG 03 · 10 VẠN CÂU HỎI VÌ SAO',
        titleVi: 'Vì sao xà phòng đánh bay dầu mỡ còn nước lã thì chịu thua?',
        summaryVi:
          'Thực hành ngay Khung 3 Câu trên một hiện tượng hóa học quen thuộc mỗi ngày.',
        keyPoints: [],
        scienceSpotlight: {
          questionVi: 'Dầu không tan trong nước — vậy phân tử xà phòng dùng "mẹo" gì để kéo dầu trôi sạch?',
          titleEn: 'How does soap lift grease off your hands when plain water cannot?',
          passageEn:
            'Most oils tend to repel plain water, so rinsing alone leaves grease behind. Soap molecules, in contrast, act like tiny double-sided bridges: one end locks onto oil while the other binds to water. That is why scrubbing with soap traps grease in tiny bubbles and washes it cleanly away.',
          passageVi:
            'Đa số dầu mỡ có xu hướng đẩy nước lã, nên chỉ tráng nước sẽ để lại lớp nhờn. Phân tử xà phòng, ngược lại, hoạt động như những cây cầu hai đầu tí hon: một đầu khóa chặt dầu trong khi đầu kia gắn với nước. Đó là lý do chà tay với xà phòng nhốt dầu vào các bọt nhỏ và cuốn trôi sạch.',
          takeawayVi:
            'Đoạn văn trên áp dụng đúng 100% Khung 3 Câu của Unit 08 — bạn có thể mượn làm dàn ý cho bài nói 60 giây!',
        },
      },
    ],
    vietnameseMistakes: [
      {
        wrongEn: 'Most materials must sink, water floats.',
        rightEn: 'Most materials tend to sink; water, in contrast, floats.',
        whyVi: 'Dùng "tend to" để nói xu hướng chung có ngoại lệ và dùng "in contrast" nối hai vế đối lập.',
      },
      {
        wrongEn: 'Let me clear why ice floats.',
        rightEn: 'Let me clarify why ice floats.',
        whyVi: '"Clear" là tính từ; động từ nghĩa là "làm rõ / giải thích sáng tỏ" là "clarify".',
      },
    ],
    sentenceFrames: [
      {
        labelVi: 'Khung 1 · Bước 1 — Nêu xu hướng chung & ngoại lệ',
        patternEn: 'Most [items] tend to [A]. [Exception], in contrast, [B].',
        exampleEn: 'Most substances tend to shrink when frozen. Water, in contrast, expands.',
        exampleVi: 'Đa số chất co lại khi đóng băng. Nước, ngược lại, lại giãn nở.',
      },
      {
        labelVi: 'Khung 2 · Bước 2 — Giải thích cơ chế ngắn gọn',
        patternEn: 'Because [mechanism], [subject] becomes [result].',
        exampleEn: 'Because hydrogen bonds form an open lattice, ice becomes lighter than water.',
        exampleVi: 'Vì liên kết hydro tạo mạng tinh thể mở, băng trở nên nhẹ hơn nước.',
      },
      {
        labelVi: 'Khung 3 · Bước 3 — Chốt ý nghĩa đời sống',
        patternEn: 'That is why [practical impact], protecting [outcome].',
        exampleEn: 'That is why ice floats on lakes, protecting fish through freezing winters.',
        exampleVi: 'Đó là lý do băng nổi trên hồ, bảo vệ cá qua mùa đông băng giá.',
      },
    ],
    speakingChallenge: {
      promptVi: 'Áp dụng đúng Khung 3 Câu giải thích trong 60 giây: "Vì sao xà phòng rửa sạch dầu mỡ còn nước thường thì không?"',
      durationSec: 60,
      targetPhrases: ['tend to', 'in contrast', 'clarify', 'That is why', 'predict'],
    },
    practiceLab: {
      listeningCloze: [
        {
          id: 'u8-lc1',
          audioTextEn: 'How would you clarify why ice floats on water in less than one minute?',
          promptBefore: 'How would you',
          promptAfter: 'why ice floats on water in less than one minute?',
          answer: 'clarify',
          options: ['clear', 'clarify', 'clean', 'clarity'],
          translationVi: 'Bạn sẽ làm rõ vì sao băng nổi trên nước trong chưa đầy một phút bằng cách nào?',
          explanationVi: 'Động từ "làm rõ / giải thích sáng tỏ" sau "would you" là "clarify".',
        },
        {
          id: 'u8-lc2',
          audioTextEn: 'First, most materials tend to sink when they freeze. Water, in contrast, expands into an open crystal structure.',
          promptBefore: 'Water,',
          promptAfter: ', expands into an open crystal structure.',
          answer: 'in contrast',
          options: ['in opposite', 'on contrast', 'in contrast', 'by contrast to'],
          translationVi: 'Nước, ngược lại, giãn nở thành một cấu trúc tinh thể mở.',
          explanationVi: 'Cụm nối đối lập chuẩn đặt giữa hai dấu phẩy là ", in contrast,".',
        },
        {
          id: 'u8-lc3',
          audioTextEn: 'Anyone can predict what would happen to lakes if ice sank instead.',
          promptBefore: 'Anyone can',
          promptAfter: 'what would happen to lakes if ice sank instead.',
          answer: 'predict',
          options: ['guess out', 'forecasting', 'tell before', 'predict'],
          translationVi: 'Ai cũng có thể dự đoán chuyện gì sẽ xảy ra với các hồ nếu băng chìm xuống.',
          explanationVi: 'Sau "can" dùng động từ nguyên mẫu "predict" (dự đoán dựa trên quy luật).',
        },
      ],
      errorSpotting: [
        {
          id: 'u8-err1',
          instructionVi: 'Chạm vào từ bị dùng nhầm tính từ thay cho động từ "clarify":',
          segments: ['Let me', 'clear', 'why soap removes grease', 'in three simple sentences.'],
          errorIndex: 1,
          correctionEn: 'clarify',
          fixedSentenceEn: 'Let me clarify why soap removes grease in three simple sentences.',
          explanationVi: '"Clear" là tính từ; động từ nghĩa là "làm rõ / giải thích" phải là "clarify".',
        },
        {
          id: 'u8-err2',
          instructionVi: 'Chạm vào động từ bị thiếu chia số ít sau chủ ngữ "Water":',
          segments: ['Water,', 'in contrast,', 'expand', 'into an open crystal structure.'],
          errorIndex: 2,
          correctionEn: 'expands',
          fixedSentenceEn: 'Water, in contrast, expands into an open crystal structure.',
          explanationVi: '"Water" là danh từ không đếm được (số ít) → Hiện tại Đơn phải thêm -s ("expands").',
        },
        {
          id: 'u8-err3',
          instructionVi: 'Chạm vào cụm bị dùng sai thì trong giả định Type 2:',
          segments: ['Anyone can predict', 'what will happened', 'to lakes', 'if ice sank instead.'],
          errorIndex: 1,
          correctionEn: 'what would happen',
          fixedSentenceEn: 'Anyone can predict what would happen to lakes if ice sank instead.',
          explanationVi: 'Phối hợp với "if ice sank" (Type 2) dùng "would + V nguyên mẫu" ("would happen").',
        },
      ],
      speakingGuide: {
        stepsVi: [
          'Câu 1 (Hook): "Let me clarify why soap cleans grease. Most oils tend to repel plain water, so rinsing alone leaves grease behind."',
          'Câu 2 (Mechanism): "Soap molecules, in contrast, act like tiny bridges that grab oil with one end and bind to water with the other."',
          'Câu 3 (Impact): "That is why washing with soap lifts grease cleanly off your hands—and you can easily predict why plain water fails."',
        ],
        modelAnswerEn:
          'Let me clarify why soap removes grease while plain water cannot. First, most oils tend to repel water, so rinsing your hands with water alone simply slides over the grease. Soap molecules, in contrast, have two different ends: one end locks onto oil while the other binds to water. That is why scrubbing with soap traps grease in tiny bubbles and washes it cleanly away.',
        modelAnswerVi:
          'Hãy để tôi làm rõ vì sao xà phòng tẩy sạch dầu mỡ trong khi nước thường thì không. Trước hết, đa số dầu mỡ có xu hướng đẩy nước, nên chỉ tráng nước lã thì nước sẽ trượt qua lớp dầu. Phân tử xà phòng, ngược lại, có hai đầu khác nhau: một đầu khóa chặt dầu còn đầu kia gắn với nước. Đó là lý do chà tay với xà phòng nhốt dầu vào các bọt nhỏ và cuốn trôi sạch sẽ.',
      },
    },
    relatedReadings: [
      { id: 'en-sci-ice', titleVi: 'Vì sao nước đá lại nổi trên nước?', code: 'SCI-19 · B1' },
      { id: 'en-sci-soap', titleVi: 'Xà phòng đánh bay dầu mỡ & virus bằng cách nào?', code: 'SCI-18 · B1' },
    ],
  },
};

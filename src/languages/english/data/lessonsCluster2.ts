import type { EnglishLessonUnit } from '@core/domain/types';

export const ENGLISH_LESSONS_CLUSTER_2: EnglishLessonUnit[] = [
  {
    id: 'en-a2-u5',
    order: 5,
    code: 'CEFR A2 · UNIT 05',
    levelCode: 'A2',
    titleVi: 'Vật lý Đời thường & Quy luật Tự nhiên',
    titleEn: 'Daily Physics & How Nature Works',
    subtitleVi:
      'Sử dụng Hiện tại Đơn để giải thích quy luật khoa học bất biến, phân biệt với Hiện tại Tiếp diễn khi mô tả hiện tượng đang xảy ra trước mắt.',
    estimatedMinutes: 14,
    status: 'available',
    objectives: [
      'Diễn đạt quy luật tự nhiên chuẩn xác bằng Present Simple (Water boils, molecules scatter light).',
      'Phân biệt quy luật chung với tiến trình đang diễn ra ngay lúc nói (The water is evaporating right now).',
      'Nắm vững 4 từ vựng khoa học đời sống: atmosphere, wavelength, scatter, evaporate.',
    ],
    focusCalloutVi:
      'Mọi giải thích khoa học ("Nước sôi ở 100°C", "Khí quyển tán xạ ánh sáng xanh") đều dùng Present Simple vì đó là quy luật đúng ở mọi thời điểm.',
    dialogue: [
      {
        speaker: 'MINH',
        speakerRole: 'Curious Reader',
        fullText: 'Look at that sunset! Why is the sky turning deep orange right now when it looks blue at noon?',
        translationVi:
          'Nhìn hoàng hôn kìa! Vì sao bầu trời lúc này lại đang chuyển sang cam đậm trong khi buổi trưa trông nó màu xanh?',
        segments: [
          { text: 'Look' },
          { text: 'at' },
          { text: 'that' },
          { text: 'sunset' },
          { text: '!', isPunctuation: true },
          { text: 'Why' },
          { text: 'is' },
          { text: 'the' },
          { text: 'sky' },
          { text: 'turning' },
          { text: 'deep' },
          { text: 'orange' },
          { text: 'right' },
          { text: 'now' },
          { text: 'when' },
          { text: 'it' },
          { text: 'looks' },
          { text: 'blue' },
          { text: 'at' },
          { text: 'noon' },
          { text: '?', isPunctuation: true },
        ],
      },
      {
        speaker: 'ANNA',
        speakerRole: 'Science Guide',
        fullText:
          'Earth’s atmosphere scatters short blue wavelengths easily. At sunset, light crosses more air, so only warm red waves reach our eyes.',
        translationVi:
          'Khí quyển Trái Đất tán xạ rất dễ các bước sóng xanh ngắn. Lúc hoàng hôn, ánh sáng đi qua nhiều không khí hơn nên chỉ sóng đỏ ấm mới tới mắt ta.',
        segments: [
          { text: 'Earth’s' },
          { text: 'atmosphere', ipa: '/ˈæt.mə.sfɪər/', vocabId: 'en_atmosphere' },
          { text: 'scatters', ipa: '/ˈskæt.ərz/', vocabId: 'en_scatter' },
          { text: 'short' },
          { text: 'blue' },
          { text: 'wavelengths', ipa: '/ˈweɪv.leŋθs/', vocabId: 'en_wavelength' },
          { text: 'easily' },
          { text: '.', isPunctuation: true },
          { text: 'At' },
          { text: 'sunset' },
          { text: ',', isPunctuation: true },
          { text: 'light' },
          { text: 'crosses' },
          { text: 'more' },
          { text: 'air' },
          { text: ',', isPunctuation: true },
          { text: 'so' },
          { text: 'only' },
          { text: 'warm' },
          { text: 'red' },
          { text: 'waves' },
          { text: 'reach' },
          { text: 'our' },
          { text: 'eyes' },
          { text: '.', isPunctuation: true },
        ],
      },
      {
        speaker: 'MINH',
        speakerRole: 'Curious Reader',
        fullText: 'That makes total sense! And look—the steam from my tea is evaporating and condensing on the cool window.',
        translationVi:
          'Nghe hợp lý thật! Và nhìn kìa — hơi nóng từ tách trà của mình đang bốc hơi rồi ngưng tụ trên ô cửa kính mát.',
        segments: [
          { text: 'That' },
          { text: 'makes' },
          { text: 'total' },
          { text: 'sense' },
          { text: '!', isPunctuation: true },
          { text: 'And' },
          { text: 'look' },
          { text: '—', isPunctuation: true },
          { text: 'the' },
          { text: 'steam' },
          { text: 'from' },
          { text: 'my' },
          { text: 'tea' },
          { text: 'is' },
          { text: 'evaporating', ipa: '/ɪˈvæp.ə.reɪtɪŋ/', vocabId: 'en_evaporate' },
          { text: 'and' },
          { text: 'condensing', ipa: '/kənˈden.sɪŋ/', vocabId: 'en_condense' },
          { text: 'on' },
          { text: 'the' },
          { text: 'cool' },
          { text: 'window' },
          { text: '.', isPunctuation: true },
        ],
      },
    ],
    vocabIds: ['en_atmosphere', 'en_wavelength', 'en_scatter', 'en_evaporate', 'en_condense'],
    grammar: [
      {
        id: 'en-g-u5-nature',
        titleVi: 'Quy luật Tự nhiên (Present Simple) vs Hiện tượng Đang Diễn Ra (Present Continuous)',
        timelineType: 'present_simple',
        timelineCaptionVi: 'Quy luật tự nhiên đúng mãi mãi → Present Simple; hiện tượng quan sát ngay lúc nói → be + V-ing.',
        formulaBlocks: [
          { label: 'Scientific Law', accent: true },
          { label: 'Subject + V(s/es)' },
          { label: 'vs' },
          { label: 'Happening Now', accent: true },
          { label: 'am/is/are + V-ing' },
        ],
        explanationVi:
          'Khi giải thích bản chất một hiện tượng ("Băng nổi trên nước", "Xà phòng phá vỡ dầu mỡ"), luôn dùng Hiện tại Đơn. Chỉ chuyển sang Hiện tại Tiếp diễn khi chỉ vào một cảnh tượng đang biến đổi ngay trước mắt.',
        contrastiveNoteVi:
          'Tiếng Việt không chia đuôi -s/-es, nên người Việt hay quên chia động từ số ít trong câu khoa học: phải nói "Water evaporates" (KHÔNG nói "Water evaporate").',
        examples: [
          {
            sentenceEn: 'Warm air rises because it is lighter than cold air.',
            translationVi: 'Không khí ấm bốc lên vì nó nhẹ hơn không khí lạnh.',
            segments: [
              { text: 'Warm' }, { text: 'air' }, { text: 'rises' }, { text: 'because' },
              { text: 'it' }, { text: 'is' }, { text: 'lighter' }, { text: 'than' },
              { text: 'cold' }, { text: 'air' }, { text: '.', isPunctuation: true },
            ],
          },
          {
            sentenceEn: 'Look closely—the ice cube is melting faster in warm water.',
            translationVi: 'Nhìn kỹ kìa — viên đá đang tan nhanh hơn trong nước ấm.',
            segments: [
              { text: 'Look' }, { text: 'closely' }, { text: '—', isPunctuation: true },
              { text: 'the' }, { text: 'ice' }, { text: 'cube' }, { text: 'is' },
              { text: 'melting' }, { text: 'faster' }, { text: 'in' }, { text: 'warm' },
              { text: 'water' }, { text: '.', isPunctuation: true },
            ],
          },
        ],
      },
    ],
    quiz: [
      {
        id: 'en-q-u5-1',
        promptVi: 'Chọn câu đúng ngữ pháp để giải thích quy luật tự nhiên:',
        options: [
          'Earth’s atmosphere scatters short blue wavelengths.',
          'Earth’s atmosphere scatter short blue wavelengths.',
          'Earth’s atmosphere is scatter short blue wavelengths.',
        ],
        correctIndex: 0,
        explanationVi: 'Chủ ngữ số ít "Earth’s atmosphere" + quy luật tự nhiên → bắt buộc chia Hiện tại Đơn thêm -s: "scatters".',
      },
      {
        id: 'en-q-u5-2',
        promptVi: 'Từ nào mô tả quá trình hơi nước biến ngược trở lại thành giọt nước lỏng trên mặt kính lạnh?',
        options: ['condense', 'evaporate', 'scatter', 'mimic'],
        correctIndex: 0,
        explanationVi: '"Evaporate" là bay hơi (lỏng → khí), còn "condense" là ngưng tụ (khí → lỏng).',
      },
      {
        id: 'en-q-u5-3',
        promptVi: 'Điền dạng đúng: "Look at the kettle! The water ___ right now."',
        options: ['is boiling', 'boils', 'boiled', 'boil'],
        correctIndex: 0,
        explanationVi: 'Có dấu hiệu quan sát ngay lúc nói ("Look at the kettle! ... right now") → dùng Hiện tại Tiếp diễn "is boiling".',
      },
    ],
  },
  {
    id: 'en-b1-u6',
    order: 6,
    code: 'CEFR A2–B1 · UNIT 06',
    levelCode: 'B1',
    titleVi: 'Kể Chuyện, Sự cố & Mạch Nhân – Quả',
    titleEn: 'Stories, Experiments & Cause–Effect',
    subtitleVi:
      'Kết hợp Quá khứ Tiếp diễn (bối cảnh nền) với Quá khứ Đơn (sự kiện đột ngột) và dùng "trigger a reaction / in turn" để nối chuỗi nguyên nhân – kết quả.',
    estimatedMinutes: 15,
    status: 'available',
    objectives: [
      'Dựng khung kể chuyện tự nhiên: While X was happening, Y happened.',
      'Diễn đạt chuỗi nhân – quả khoa học mượt mà bằng "trigger a reaction" và "in turn".',
      'Nắm vững từ vựng sinh học & nhận thức: fatigue, receptor, trigger a reaction, in turn.',
    ],
    focusCalloutVi:
      'Trong kể chuyện và mô tả thí nghiệm, Past Continuous vẽ phông nền đang diễn ra, còn Past Simple là sự kiện cắt ngang làm thay đổi tình huống.',
    dialogue: [
      {
        speaker: 'KHOA',
        speakerRole: 'Learner',
        fullText: 'Yesterday I was reading a long science article when I suddenly felt overwhelming fatigue.',
        translationVi:
          'Hôm qua mình đang đọc một bài khoa học dài thì bỗng dưng thấy mệt rã rời.',
        segments: [
          { text: 'Yesterday' }, { text: 'I' }, { text: 'was' }, { text: 'reading' },
          { text: 'a' }, { text: 'long' }, { text: 'science' }, { text: 'article' },
          { text: 'when' }, { text: 'I' }, { text: 'suddenly' }, { text: 'felt' },
          { text: 'overwhelming' }, { text: 'fatigue', ipa: '/fəˈtiːɡ/', vocabId: 'en_fatigue' },
          { text: '.', isPunctuation: true },
        ],
      },
      {
        speaker: 'LINH',
        speakerRole: 'Study Partner',
        fullText: 'Did you drink coffee late? Caffeine blocks sleep receptors, which in turn hides tiredness until it wears off.',
        translationVi:
          'Cậu có uống cà phê muộn không? Caffeine chặn các thụ thể buồn ngủ, điều đó lần lượt che giấu cơn mệt cho đến khi thuốc tan.',
        segments: [
          { text: 'Did' }, { text: 'you' }, { text: 'drink' }, { text: 'coffee' },
          { text: 'late' }, { text: '?', isPunctuation: true },
          { text: 'Caffeine' }, { text: 'blocks' }, { text: 'sleep' },
          { text: 'receptors', ipa: '/rɪˈsep.tərz/', vocabId: 'en_receptor' },
          { text: ',', isPunctuation: true }, { text: 'which' },
          { text: 'in turn', ipa: '/ɪn tɜːrn/', vocabId: 'en_in_turn', isCollocation: true },
          { text: 'hides' }, { text: 'tiredness' }, { text: 'until' }, { text: 'it' },
          { text: 'wears' }, { text: 'off' }, { text: '.', isPunctuation: true },
        ],
      },
      {
        speaker: 'KHOA',
        speakerRole: 'Learner',
        fullText: 'Exactly! While I was skipping sleep, my brain triggered a stress reaction that ruined my focus.',
        translationVi:
          'Chuẩn luôn! Trong lúc mình cắt bớt giấc ngủ, não đã kích hoạt một phản ứng căng thẳng làm hỏng sự tập trung.',
        segments: [
          { text: 'Exactly' }, { text: '!', isPunctuation: true },
          { text: 'While' }, { text: 'I' }, { text: 'was' }, { text: 'skipping' },
          { text: 'sleep' }, { text: ',', isPunctuation: true }, { text: 'my' },
          { text: 'brain' },
          { text: 'triggered a stress reaction', vocabId: 'en_trigger_reaction', isCollocation: true },
          { text: 'that' }, { text: 'ruined' }, { text: 'my' }, { text: 'focus' },
          { text: '.', isPunctuation: true },
        ],
      },
    ],
    vocabIds: ['en_fatigue', 'en_receptor', 'en_mimic', 'en_trigger_reaction', 'en_in_turn'],
    grammar: [
      {
        id: 'en-g-u6-past-cont',
        titleVi: 'Bối cảnh Nền (Past Continuous) + Sự kiện Cắt Ngang (Past Simple)',
        timelineType: 'past_continuous',
        timelineCaptionVi: 'Hành động kéo dài làm nền (was/were + V-ing) bị cắt ngang bởi một biến cố ngắn (V-ed/V2).',
        formulaBlocks: [
          { label: 'Background', accent: true },
          { label: 'was/were + V-ing' },
          { label: '+ when +' },
          { label: 'Interruption', accent: true },
          { label: 'Past Simple' },
        ],
        explanationVi:
          'Dùng cấu trúc này khi kể lại sự cố, trải nghiệm hoặc thí nghiệm thực tế. Phông nền giúp người nghe hình dung bối cảnh trước khi điều bất ngờ xảy ra.',
        contrastiveNoteVi:
          'Tránh dùng 2 Past Simple rời rạc nếu hành động đầu đang diễn ra dở dang. "I was walking home when it started to rain" tự nhiên hơn nhiều so với "I walked home when it rained".',
        examples: [
          {
            sentenceEn: 'We were walking across the carpet when a static spark shocked my hand.',
            translationVi: 'Chúng tôi đang đi qua tấm thảm thì một tia tĩnh điện giật nhẹ vào tay tôi.',
            segments: [
              { text: 'We' }, { text: 'were' }, { text: 'walking' }, { text: 'across' },
              { text: 'the' }, { text: 'carpet' }, { text: 'when' }, { text: 'a' },
              { text: 'static' }, { text: 'spark' }, { text: 'shocked' }, { text: 'my' },
              { text: 'hand' }, { text: '.', isPunctuation: true },
            ],
          },
        ],
      },
    ],
    quiz: [
      {
        id: 'en-q-u6-1',
        promptVi: 'Hoàn thành câu kể chuyện chuẩn xác: "I ___ to a podcast when the lightning flashed."',
        options: ['was listening', 'listened', 'am listening', 'listen'],
        correctIndex: 0,
        explanationVi: 'Hành động nghe podcast đang diễn ra làm nền khi tia chớp lóe lên → Past Continuous "was listening".',
      },
      {
        id: 'en-q-u6-2',
        promptVi: 'Cụm từ "in turn" dùng trong giải thích nhân – quả mang nghĩa gì?',
        options: [
          'Điều đó lần lượt dẫn tới (hệ quả kế tiếp)',
          'Ngược lại hoàn toàn',
          'Bất chấp lý do',
          'Trong trường hợp khẩn cấp',
        ],
        correctIndex: 0,
        explanationVi: '"In turn" nối chuỗi domino A → B → C: A gây ra B, và B lần lượt (in turn) dẫn tới C.',
      },
      {
        id: 'en-q-u6-3',
        promptVi: 'Chọn cụm động từ tự nhiên nhất: "Cold water on the face can ___ a calming reflex."',
        options: ['trigger', 'do', 'say', 'arrive'],
        correctIndex: 0,
        explanationVi: 'Collocation chuẩn khoa học: "trigger a reaction / trigger a reflex" (kích hoạt một phản ứng/phản xạ).',
      },
    ],
  },
  {
    id: 'en-b1-u7',
    order: 7,
    code: 'CEFR B1 · UNIT 07',
    levelCode: 'B1',
    titleVi: 'Đặt Câu Hỏi "Tại Sao?" & So Sánh Chính Xác',
    titleEn: 'Asking Why & Comparing Clearly',
    subtitleVi:
      'Làm chủ cách so sánh đối chiếu sắc bén ("in contrast", "far faster than") và phản biện hiểu lầm phổ biến bằng "contrary to popular belief".',
    estimatedMinutes: 15,
    status: 'available',
    objectives: [
      'Dùng "contrary to popular belief" để mở đầu một sự thật khoa học bất ngờ.',
      'So sánh chính xác cường độ bằng "much / far / slightly + comparative" và "in contrast".',
      'Nắm vững nhóm từ nhận thức & trí nhớ: perceive, novelty, encode, play a role.',
    ],
    focusCalloutVi:
      'Khi giải thích kiến thức cho người khác, công thức gây hứng thú nhất là: "Trái với suy nghĩ phổ biến (Contrary to popular belief), thực ra..." rồi đưa phép so sánh cụ thể.',
    dialogue: [
      {
        speaker: 'ANNA',
        speakerRole: 'Science Guide',
        fullText: 'Contrary to popular belief, summer does not happen because Earth moves closer to the Sun.',
        translationVi:
          'Trái với suy nghĩ phổ biến, mùa hè không xảy ra vì Trái Đất tiến lại gần Mặt Trời hơn.',
        segments: [
          { text: 'Contrary to popular belief', vocabId: 'en_contrary_belief', isCollocation: true },
          { text: ',', isPunctuation: true }, { text: 'summer' }, { text: 'does' },
          { text: 'not' }, { text: 'happen' }, { text: 'because' }, { text: 'Earth' },
          { text: 'moves' }, { text: 'closer' }, { text: 'to' }, { text: 'the' },
          { text: 'Sun' }, { text: '.', isPunctuation: true },
        ],
      },
      {
        speaker: 'MINH',
        speakerRole: 'Curious Reader',
        fullText: 'Really? So Earth’s tilt plays a much bigger role than distance. That explains why we perceive seasons so differently!',
        translationVi:
          'Thật sao? Vậy độ nghiêng của Trái Đất đóng vai trò lớn hơn nhiều so với khoảng cách. Thảo nào ta cảm nhận các mùa khác biệt đến vậy!',
        segments: [
          { text: 'Really' }, { text: '?', isPunctuation: true }, { text: 'So' },
          { text: 'Earth’s' }, { text: 'tilt' },
          { text: 'plays a much bigger role', vocabId: 'en_play_role', isCollocation: true },
          { text: 'than' }, { text: 'distance' }, { text: '.', isPunctuation: true },
          { text: 'That' }, { text: 'explains' }, { text: 'why' }, { text: 'we' },
          { text: 'perceive', ipa: '/pərˈsiːv/', vocabId: 'en_perceive' },
          { text: 'seasons' }, { text: 'so' }, { text: 'differently' }, { text: '!', isPunctuation: true },
        ],
      },
      {
        speaker: 'ANNA',
        speakerRole: 'Science Guide',
        fullText: 'Exactly. And in contrast to routine facts, surprising novelty helps your brain encode memories far more deeply.',
        translationVi:
          'Chính xác. Và trái ngược với những thông tin quen thuộc nhàm chán, yếu tố mới lạ bất ngờ giúp não bạn mã hóa ký ức sâu hơn nhiều.',
        segments: [
          { text: 'Exactly' }, { text: '.', isPunctuation: true }, { text: 'And' },
          { text: 'in contrast', vocabId: 'en_in_contrast', isCollocation: true },
          { text: 'to' }, { text: 'routine' }, { text: 'facts' }, { text: ',', isPunctuation: true },
          { text: 'surprising' }, { text: 'novelty', ipa: '/ˈnɒv.əl.ti/', vocabId: 'en_novelty' },
          { text: 'helps' }, { text: 'your' }, { text: 'brain' },
          { text: 'encode', ipa: '/ɪnˈkoʊd/', vocabId: 'en_encode' },
          { text: 'memories' }, { text: 'far' }, { text: 'more' }, { text: 'deeply' },
          { text: '.', isPunctuation: true },
        ],
      },
    ],
    vocabIds: ['en_contrary_belief', 'en_play_role', 'en_perceive', 'en_novelty', 'en_encode', 'en_in_contrast'],
    grammar: [
      {
        id: 'en-g-u7-compare',
        titleVi: 'So sánh Mức độ Chính xác (far / much / slightly + Comparative) & Đối chiếu',
        timelineType: 'certainty_scale',
        timelineCaptionVi: 'Điều chỉnh cường độ so sánh từ nhẹ (slightly) đến mạnh (much / far) để diễn đạt khoa học chính xác.',
        formulaBlocks: [
          { label: 'slightly / far / much', accent: true },
          { label: '+ adj-er / more + adj' },
          { label: '+ than' },
        ],
        explanationVi:
          'Người học ở mức A2 hay dùng lặp đi lặp lại "very + so sánh" (sai ngữ pháp: KHÔNG nói "very faster"). Chuẩn B1+ dùng "much faster", "far more deeply", hoặc "slightly cooler".',
        contrastiveNoteVi:
          'TUYỆT ĐỐI tránh "very bigger" hay "more faster". Trước tính từ so sánh hơn chỉ dùng: a bit / slightly (hơi), much / far / significantly (nhiều hơn hẳn).',
        examples: [
          {
            sentenceEn: 'Sound travels far faster in steel than in air.',
            translationVi: 'Âm thanh truyền trong thép nhanh hơn rất nhiều so với trong không khí.',
            segments: [
              { text: 'Sound' }, { text: 'travels' }, { text: 'far' }, { text: 'faster' },
              { text: 'in' }, { text: 'steel' }, { text: 'than' }, { text: 'in' },
              { text: 'air' }, { text: '.', isPunctuation: true },
            ],
          },
        ],
      },
    ],
    quiz: [
      {
        id: 'en-q-u7-1',
        promptVi: 'Câu nào dùng từ bổ trợ so sánh hơn ĐÚNG chuẩn Tiếng Anh?',
        options: [
          'Sound moves far faster in water than in air.',
          'Sound moves very faster in water than in air.',
          'Sound moves more faster in water than in air.',
        ],
        correctIndex: 0,
        explanationVi: 'Không dùng "very" hay "more" trước "faster". Dùng "much faster" hoặc "far faster".',
      },
      {
        id: 'en-q-u7-2',
        promptVi: 'Cụm "Contrary to popular belief" có tác dụng gì trong giao tiếp?',
        options: [
          'Mở đầu một sự thật đính chính hiểu lầm phổ biến',
          'Đồng ý hoàn toàn với số đông',
          'Xin lỗi vì đến muộn',
        ],
        correctIndex: 0,
        explanationVi: '"Contrary to popular belief" = "Trái với quan niệm phổ biến", cực kỳ hữu ích khi chia sẻ kiến thức khoa học thú vị.',
      },
      {
        id: 'en-q-u7-3',
        promptVi: 'Động từ "encode" trong khoa học trí nhớ có nghĩa là gì?',
        stimulusEn: 'encode',
        stimulusIpa: '/ɪnˈkoʊd/',
        options: ['Mã hóa thông tin để lưu vào trí nhớ', 'Xóa sạch ký ức cũ', 'Sao chép nguyên văn không hiểu'],
        correctIndex: 0,
        explanationVi: 'Não bộ "encodes" (mã hóa) trải nghiệm mới lạ thành dấu vết trí nhớ dài hạn.',
      },
    ],
  },
  {
    id: 'en-b1-u8',
    order: 8,
    code: 'CEFR B1 · UNIT 08',
    levelCode: 'B1',
    titleVi: 'Giải Thích Đời Thường & Khung Nói 3 Câu',
    titleEn: 'Explaining Clearly in 3 Sentences',
    subtitleVi:
      'Tổng kết Chặng A2→B1: Dùng khung 3 câu (Hiện tượng → Cơ chế → Kết quả thực tế) để giải thích bất kỳ câu hỏi "Tại sao?" nào trôi chảy trong 60 giây.',
    estimatedMinutes: 16,
    status: 'available',
    objectives: [
      'Áp dụng khung nói 3 câu: 1) Hook/Myth → 2) Core Mechanism → 3) Real-world Result.',
      'Dùng tự nhiên các từ khóa làm rõ ý: clarify, predict, tend to, consistent.',
      'Hoàn tất chuẩn bị để bước vào Bài Thi Tổng Hợp #2 (Cổng Lên Trình B1).',
    ],
    focusCalloutVi:
      'Để không bị "bí ý" khi nói Tiếng Anh 60 giây, đừng cố dịch từng câu tiếng Việt dài; hãy bám khung 3 bước: (1) Nêu hiện tượng, (2) Giải thích cơ chế bằng 1 câu nhân–quả, (3) Chốt 1 ví dụ đời sống.',
    dialogue: [
      {
        speaker: 'LINH',
        speakerRole: 'Study Partner',
        fullText: 'How would you clarify why ice floats on water in less than one minute?',
        translationVi:
          'Cậu sẽ giải thích rõ ràng vì sao nước đá nổi trên nước trong chưa đầy một phút như thế nào?',
        segments: [
          { text: 'How' }, { text: 'would' }, { text: 'you' },
          { text: 'clarify', ipa: '/ˈklær.ə.faɪ/', vocabId: 'en_clarify' },
          { text: 'why' }, { text: 'ice' }, { text: 'floats' }, { text: 'on' },
          { text: 'water' }, { text: 'in' }, { text: 'less' }, { text: 'than' },
          { text: 'one' }, { text: 'minute' }, { text: '?', isPunctuation: true },
        ],
      },
      {
        speaker: 'KHOA',
        speakerRole: 'Learner',
        fullText:
          'First, most materials tend to sink when they freeze. Water, in contrast, expands into an open crystal structure, so ice is lighter and floats—protecting fish under frozen lakes.',
        translationVi:
          'Đầu tiên, đa số vật chất thường chìm khi đông đặc. Nước, ngược lại, giãn nở thành cấu trúc tinh thể mở nên băng nhẹ hơn và nổi — bảo vệ cá bên dưới các hồ đóng băng.',
        segments: [
          { text: 'First' }, { text: ',', isPunctuation: true }, { text: 'most' },
          { text: 'materials' },
          { text: 'tend to', vocabId: 'en_tend_to', isCollocation: true },
          { text: 'sink' }, { text: 'when' }, { text: 'they' }, { text: 'freeze' },
          { text: '.', isPunctuation: true }, { text: 'Water' }, { text: ',', isPunctuation: true },
          { text: 'in contrast', vocabId: 'en_in_contrast', isCollocation: true },
          { text: ',', isPunctuation: true }, { text: 'expands' }, { text: 'into' },
          { text: 'an' }, { text: 'open' }, { text: 'crystal' }, { text: 'structure' },
          { text: ',', isPunctuation: true }, { text: 'so' }, { text: 'ice' }, { text: 'is' },
          { text: 'lighter' }, { text: 'and' }, { text: 'floats' }, { text: '—', isPunctuation: true },
          { text: 'protecting' }, { text: 'fish' }, { text: 'under' }, { text: 'frozen' },
          { text: 'lakes' }, { text: '.', isPunctuation: true },
        ],
      },
      {
        speaker: 'LINH',
        speakerRole: 'Study Partner',
        fullText: 'That was lucid and consistent! Anyone can predict what would happen to lakes if ice sank instead.',
        translationVi:
          'Giải thích vừa mạch lạc vừa nhất quán! Ai cũng có thể dự đoán điều gì xảy ra với các hồ nếu băng chìm xuống.',
        segments: [
          { text: 'That' }, { text: 'was' },
          { text: 'lucid', ipa: '/ˈluː.sɪd/', vocabId: 'en_lucid' },
          { text: 'and' },
          { text: 'consistent', ipa: '/kənˈsɪs.tənt/', vocabId: 'en_consistent' },
          { text: '!', isPunctuation: true }, { text: 'Anyone' }, { text: 'can' },
          { text: 'predict', ipa: '/prɪˈdɪkt/', vocabId: 'en_predict' },
          { text: 'what' }, { text: 'would' }, { text: 'happen' }, { text: 'to' },
          { text: 'lakes' }, { text: 'if' }, { text: 'ice' }, { text: 'sank' },
          { text: 'instead' }, { text: '.', isPunctuation: true },
        ],
      },
    ],
    vocabIds: ['en_clarify', 'en_tend_to', 'en_lucid', 'en_consistent', 'en_predict'],
    grammar: [
      {
        id: 'en-g-u8-3sentence',
        titleVi: 'Khung Giải Thích 3 Câu (3-Sentence Explanation Framework)',
        timelineType: 'present_perfect',
        timelineCaptionVi: 'Tổ chức ý nói thành 3 khối rõ ràng: 1) Hook/Contrast → 2) Mechanism (because/so) → 3) Everyday Result.',
        formulaBlocks: [
          { label: '1. Hook / Contrast', accent: true },
          { label: '→' },
          { label: '2. Mechanism (because / so)', accent: true },
          { label: '→' },
          { label: '3. Practical Impact' },
        ],
        explanationVi:
          'Đây là khung phản xạ giúp người ở trình độ B1 nói liền mạch 45–60 giây mà không bị vấp. Khi đọc xong một bài "10 vạn câu hỏi vì sao", hãy tóm tắt lại đúng theo 3 câu này.',
        contrastiveNoteVi:
          'Đừng cố nhồi mọi chi tiết nhỏ vào 1 câu dài. Chia thành 3 câu ngắn có từ nối ("First...", "In contrast...", "That is why...") nghe tự nhiên và thuyết phục hơn rất nhiều.',
        examples: [
          {
            sentenceEn: 'Soap has two ends: one loves oil and the other loves water, so running water washes grease away easily.',
            translationVi: 'Xà phòng có hai đầu: một đầu ưa dầu và đầu kia ưa nước, nên dòng nước dễ dàng cuốn trôi dầu mỡ.',
            segments: [
              { text: 'Soap' }, { text: 'has' }, { text: 'two' }, { text: 'ends' },
              { text: ':', isPunctuation: true }, { text: 'one' }, { text: 'loves' },
              { text: 'oil' }, { text: 'and' }, { text: 'the' }, { text: 'other' },
              { text: 'loves' }, { text: 'water' }, { text: ',', isPunctuation: true },
              { text: 'so' }, { text: 'running' }, { text: 'water' }, { text: 'washes' },
              { text: 'grease' }, { text: 'away' }, { text: 'easily' }, { text: '.', isPunctuation: true },
            ],
          },
        ],
      },
    ],
    quiz: [
      {
        id: 'en-q-u8-1',
        promptVi: 'Thứ tự hợp lý nhất của Khung Giải Thích 3 Câu (3-Sentence Framework) là gì?',
        options: [
          'Nêu hiện tượng/đối chiếu → Giải thích cơ chế nhân–quả → Kết quả đời sống',
          'Nêu kết quả trước → Bỏ qua cơ chế → Đọc thuộc bảng số liệu',
          'Dịch từng từ câu tiếng Việt dài 50 chữ',
        ],
        correctIndex: 0,
        explanationVi: 'Khung 3 câu giúp người nghe dễ theo dõi và giúp bạn giữ mạch nói trôi chảy trong 45–60 giây.',
      },
      {
        id: 'en-q-u8-2',
        promptVi: 'Động từ nào có nghĩa "làm sáng tỏ, giải thích rõ ràng một vấn đề"?',
        options: ['clarify', 'condense', 'scatter', 'mimic'],
        correctIndex: 0,
        explanationVi: '"Clarify" (gốc Latin clarus = rõ ràng) nghĩa là làm rõ một khái niệm hoặc hiểu lầm.',
      },
      {
        id: 'en-q-u8-3',
        promptVi: 'Chọn cấu trúc giảm nhẹ khẳng định (hedging) tự nhiên: "Most substances ___ shrink when they freeze."',
        options: ['tend to', 'must to', 'are tend', 'tending'],
        correctIndex: 0,
        explanationVi: '"Tend to + V" ("có xu hướng...") giúp câu nói khoa học chính xác và tinh tế khi vẫn có ngoại lệ (như nước).',
      },
    ],
  },
];

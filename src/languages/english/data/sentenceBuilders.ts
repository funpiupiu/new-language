export interface SentenceBuilderItem {
  id: string;
  promptVi: string;
  chunks: string[];
  shuffledChunks: string[];
  hintVi: string;
  explanationVi: string;
}

export const ENGLISH_SENTENCE_BUILDERS: Record<string, SentenceBuilderItem[]> = {
  'en-b1-u1': [
    {
      id: 'u1-sb1',
      promptVi: 'Thường thì chúng tôi ra quyết định vào thứ Sáu, nhưng tuần này chúng tôi đang thử một chu kỳ ngắn hơn.',
      chunks: ['Usually we', 'make decisions', 'on Fridays,', 'but this week', 'we are testing', 'a shorter cycle.'],
      shuffledChunks: ['we are testing', 'on Fridays,', 'Usually we', 'a shorter cycle.', 'make decisions', 'but this week'],
      hintVi: 'Vế đầu dùng Hiện tại Đơn + collocation "make decisions"; vế sau dùng Hiện tại Tiếp diễn cho thử nghiệm tạm thời.',
      explanationVi: 'Present Simple (Usually we make decisions) đặt quy luật ổn định trước, rồi đối lập bằng "but this week we are testing" (Present Continuous).',
    },
    {
      id: 'u1-sb2',
      promptVi: 'Hai kỹ sư đã chủ động viết ghi chú súc tích để cả nhóm đạt được đồng thuận nhanh hơn.',
      chunks: ['Two engineers', 'took the initiative', 'to write', 'concise notes,', 'so we reach', 'a consensus faster.'],
      shuffledChunks: ['concise notes,', 'so we reach', 'Two engineers', 'a consensus faster.', 'to write', 'took the initiative'],
      hintVi: 'Nhớ giữ nguyên cụm "took the initiative to + V" và "reach a consensus".',
      explanationVi: 'Hai collocation cốt lõi của Unit 01 đi liền mạch: "take the initiative to do sth" → "reach a consensus".',
    },
  ],
  'en-b1-u2': [
    {
      id: 'u2-sb1',
      promptVi: 'Chúng tôi ra mắt bản cập nhật vào tháng Tư, và kể từ đó tốc độ tải đã cải thiện rõ rệt.',
      chunks: ['We launched', 'the update', 'in April,', 'and since then', 'loading speed', 'has improved markedly.'],
      shuffledChunks: ['and since then', 'the update', 'has improved markedly.', 'We launched', 'loading speed', 'in April,'],
      hintVi: 'Mốc quá khứ đóng ("in April") đi với Past Simple; kết nối kéo dài tới hiện tại ("since then") đi với Present Perfect.',
      explanationVi: 'Tách bạch trục thời gian: "launched ... in April" (quá khứ đóng) vs "since then ... has improved" (Present Perfect).',
    },
    {
      id: 'u2-sb2',
      promptVi: 'Từ đầu quý này đến giờ, nhóm đã tinh gọn quy trình nhập môn mà không cắt bỏ bước kiểm tra nào.',
      chunks: ['So far', 'this quarter,', 'the team', 'has streamlined', 'onboarding', 'without cutting checks.'],
      shuffledChunks: ['has streamlined', 'the team', 'without cutting checks.', 'So far', 'onboarding', 'this quarter,'],
      hintVi: 'Cụm "So far this quarter" (khung thời gian chưa khép lại) luôn kéo theo Present Perfect.',
      explanationVi: '"So far this quarter" là khoảng thời gian còn mở → dùng "has streamlined" thay vì Past Simple.',
    },
  ],
  'en-b2-u3': [
    {
      id: 'u3-sb1',
      promptVi: 'Nếu chúng ta cắt bỏ hai biểu đồ phụ, việc thêm gói ngoại tuyến sẽ trở nên khả thi trước tháng Bảy.',
      chunks: ['If we cut', 'two minor charts,', 'adding offline packs', 'would become', 'feasible', 'before July.'],
      shuffledChunks: ['would become', 'two minor charts,', 'before July.', 'If we cut', 'feasible', 'adding offline packs'],
      hintVi: 'Câu điều kiện loại 2 mô phỏng phương án đánh đổi: If + S + V2, S + would + V.',
      explanationVi: 'Dùng "If we cut ... would become feasible" để giả lập kịch bản đánh đổi một cách chuyên nghiệp, không hứa suông.',
    },
    {
      id: 'u3-sb2',
      promptVi: 'Giả sử cả nhóm đã chốt mục tiêu cốt lõi, chúng ta có thể ra mắt bản thử nghiệm gọn trong hai tuần.',
      chunks: ['Assuming that', 'we clarify', 'the core goal,', 'we can ship', 'a clean prototype', 'in two weeks.'],
      shuffledChunks: ['we can ship', 'the core goal,', 'Assuming that', 'in two weeks.', 'a clean prototype', 'we clarify'],
      hintVi: 'Thay "If" bằng liên từ nâng cấp B2 "Assuming that" ở đầu câu.',
      explanationVi: '"Assuming that + mệnh đề điều kiện thực tế" giúp câu lập luận sắc nét và tự nhiên hơn hẳn "If" lặp đi lặp lại.',
    },
  ],
  'en-b2-u4': [
    {
      id: 'u4-sb1',
      promptVi: 'Tôi thấy phương án này rất có giá trị, chỉ có một lưu ý là chúng ta cần kế hoạch dự phòng.',
      chunks: ['I see', 'real merit', 'in this approach,', 'with one caveat:', 'we need', 'a contingency plan.'],
      shuffledChunks: ['with one caveat:', 'in this approach,', 'we need', 'I see', 'a contingency plan.', 'real merit'],
      hintVi: 'Công thức phản biện 2 bước: Ghi nhận giá trị ("see real merit in...") → Nêu điểm lưu ý ("with one caveat:").',
      explanationVi: 'Khung phản biện lịch sự chuẩn B2 giúp bạn bảo vệ quan điểm mà không tạo cảm giác đối đầu.',
    },
    {
      id: 'u4-sb2',
      promptVi: 'Có cơ sở để nói rằng tốc độ quan trọng hơn sự hoàn hảo; dẫu vậy, rủi ro lớn vẫn cần được kiểm soát.',
      chunks: ['Speed is', 'arguably more', 'valuable than perfection;', 'nevertheless,', 'major risks', 'must stay controlled.'],
      shuffledChunks: ['nevertheless,', 'valuable than perfection;', 'must stay controlled.', 'Speed is', 'major risks', 'arguably more'],
      hintVi: 'Dùng trạng từ giảm nhẹ "arguably" và từ nối nhượng bộ "nevertheless,".',
      explanationVi: 'Kết hợp hedging ("arguably") với discourse marker ("nevertheless,") tạo giọng văn luận giải khách quan chuẩn B2.',
    },
  ],
  'en-a2-u5': [
    {
      id: 'u5-sb1',
      promptVi: 'Khí quyển Trái Đất tán xạ ánh sáng xanh rất dễ, nhưng lúc này bầu trời đang chuyển sang màu cam.',
      chunks: ['Earth’s atmosphere', 'scatters blue light', 'easily,', 'yet right now', 'the sky is', 'turning deep orange.'],
      shuffledChunks: ['yet right now', 'scatters blue light', 'turning deep orange.', 'Earth’s atmosphere', 'the sky is', 'easily,'],
      hintVi: 'Quy luật tự nhiên dùng Hiện tại Đơn ("scatters"); hiện tượng đang diễn ra trước mắt dùng Hiện tại Tiếp diễn ("is turning").',
      explanationVi: 'Sự tương phản giữa quy luật vật lý bất biến (Present Simple) và khoảnh khắc hoàng hôn đang diễn ra (Present Continuous).',
    },
    {
      id: 'u5-sb2',
      promptVi: 'Khi mồ hôi bay hơi khỏi da, nó rút nhiệt lượng ra ngoài và làm cơ thể bạn mát đi.',
      chunks: ['When sweat', 'evaporates from', 'your skin,', 'it pulls', 'heat away', 'and cools your body.'],
      shuffledChunks: ['it pulls', 'your skin,', 'and cools your body.', 'When sweat', 'heat away', 'evaporates from'],
      hintVi: 'Chuỗi nhân–quả khoa học chia nhất quán ở Hiện tại Đơn số ít (-s: evaporates, pulls, cools).',
      explanationVi: 'Động từ số ít "evaporates", "pulls", "cools" giữ mạch giải thích khoa học chuẩn xác ở Present Simple.',
    },
  ],
  'en-b1-u6': [
    {
      id: 'u6-sb1',
      promptVi: 'Ánh sáng xanh lúc nửa đêm chặn tín hiệu ngủ vì bộ não nhầm tưởng vẫn đang là ban ngày.',
      chunks: ['Midnight blue light', 'blocks sleep signals', 'because', 'the brain', 'mistakes it for', 'bright daytime.'],
      shuffledChunks: ['the brain', 'blocks sleep signals', 'bright daytime.', 'Midnight blue light', 'mistakes it for', 'because'],
      hintVi: 'Dùng cấu trúc giải thích nguyên nhân "because" + cụm "mistake A for B".',
      explanationVi: 'Cấu trúc "A blocks B because C mistakes A for D" cực kỳ hiệu quả khi giải thích cơ chế sinh học đời thường.',
    },
    {
      id: 'u6-sb2',
      promptVi: 'Đi bộ ngắn sau bữa trưa giúp ổn định đường huyết, do đó bạn tránh được cơn buồn ngủ buổi chiều.',
      chunks: ['A short walk', 'after lunch', 'stabilizes blood sugar,', 'so you avoid', 'the afternoon', 'energy crash.'],
      shuffledChunks: ['so you avoid', 'after lunch', 'energy crash.', 'A short walk', 'the afternoon', 'stabilizes blood sugar,'],
      hintVi: 'Mệnh đề nguyên nhân (động từ số ít "stabilizes") nối với hệ quả bằng ", so".',
      explanationVi: 'Chủ ngữ cụm danh từ "A short walk after lunch" là số ít → "stabilizes", nối hệ quả tự nhiên bằng ", so".',
    },
  ],
  'en-b1-u7': [
    {
      id: 'u7-sb1',
      promptVi: 'Chiếc máy bay nặng hàng trăm tấn vẫn bay lên được nhờ luồng khí di chuyển nhanh hơn phía trên cánh.',
      chunks: ['A heavy aircraft', 'lifts off', 'because air', 'moves faster', 'over the curved', 'top of its wings.'],
      shuffledChunks: ['moves faster', 'lifts off', 'top of its wings.', 'A heavy aircraft', 'over the curved', 'because air'],
      hintVi: 'Chú ý trật tự: Chủ ngữ + động từ ("lifts off") + lý do ("because air moves faster over...").',
      explanationVi: 'Giải thích lực nâng khí động học gọn gàng bằng chuỗi cụm động từ tự nhiên "lifts off" + "moves faster over".',
    },
    {
      id: 'u7-sb2',
      promptVi: 'Cáp quang truyền dữ liệu đi xa nhanh hơn dây đồng nhiều vì xung ánh sáng ít bị suy hao năng lượng.',
      chunks: ['Fiber-optic cables', 'carry data', 'much faster than', 'copper wires', 'because light pulses', 'lose little energy.'],
      shuffledChunks: ['copper wires', 'carry data', 'lose little energy.', 'Fiber-optic cables', 'because light pulses', 'much faster than'],
      hintVi: 'So sánh hơn kèm từ nhấn mạnh mức độ ("much faster than") trước mệnh đề lý do.',
      explanationVi: 'Dùng "much faster than" để nhấn mạnh chênh lệch rõ rệt, sau đó chốt nguyên nhân vật lý bằng "because".',
    },
  ],
  'en-b1-u8': [
    {
      id: 'u8-sb1',
      promptVi: 'Vì trục Trái Đất nghiêng khoảng 23,5 độ, bán cầu Bắc nhận ánh nắng trực tiếp hơn vào mùa hè.',
      chunks: ['Because Earth’s axis', 'tilts at', '23.5 degrees,', 'the northern hemisphere', 'receives more', 'direct sunlight in summer.'],
      shuffledChunks: ['the northern hemisphere', 'tilts at', 'direct sunlight in summer.', 'Because Earth’s axis', 'receives more', '23.5 degrees,'],
      hintVi: 'Đặt mệnh đề nguyên nhân ("Because...") lên đầu câu để dẫn tự nhiên sang kết quả.',
      explanationVi: 'Đưa nguyên nhân cốt lõi lên trước giúp bài nói 60s về bốn mùa có mạch logic chặt chẽ và dễ nghe.',
    },
    {
      id: 'u8-sb2',
      promptVi: 'Nhờ lớp khí quyển giữ lại một phần nhiệt hồng ngoại, hành tinh của chúng ta duy trì được nước ở thể lỏng.',
      chunks: ['Because the atmosphere', 'traps part of', 'infrared heat,', 'our planet', 'maintains liquid water', 'across its surface.'],
      shuffledChunks: ['our planet', 'traps part of', 'across its surface.', 'Because the atmosphere', 'maintains liquid water', 'infrared heat,'],
      hintVi: 'Giữ nguyên cụm khoa học "traps part of infrared heat" và "maintains liquid water".',
      explanationVi: 'Kết hợp từ vựng khí hậu chuẩn xác ở Present Simple để diễn đạt cơ chế hiệu ứng nhà kính tự nhiên.',
    },
  ],
  'en-b2-u9': [
    {
      id: 'u9-sb1',
      promptVi: 'Khi ánh sáng xanh chiếu vào võng mạc lúc nửa đêm, quá trình tiết melatonin bị trì hoãn tới hai giờ.',
      chunks: ['When blue light', 'hits your retina', 'at midnight,', 'melatonin release', 'is delayed by', 'up to two hours.'],
      shuffledChunks: ['melatonin release', 'hits your retina', 'up to two hours.', 'When blue light', 'is delayed by', 'at midnight,'],
      hintVi: 'Vế điều kiện dùng Chủ động ("hits"), vế kết quả chuyển sang Bị động khoa học ("is delayed by").',
      explanationVi: 'Đưa "melatonin release" lên làm chủ ngữ bị động giúp giữ đúng trọng tâm khoa học của câu.',
    },
    {
      id: 'u9-sb2',
      promptVi: 'Từ vựng mới được mã hóa kém hiệu quả hơn nhiều khi các thụ thể giấc ngủ bị caffeine tồn dư chặn lại.',
      chunks: ['New vocabulary', 'is encoded', 'far less efficiently', 'when sleep receptors', 'are blocked by', 'residual caffeine.'],
      shuffledChunks: ['when sleep receptors', 'is encoded', 'residual caffeine.', 'New vocabulary', 'are blocked by', 'far less efficiently'],
      hintVi: 'Cả hai vế đều dùng Bị động Hiện tại Đơn: "is encoded" (số ít) và "are blocked by" (số nhiều).',
      explanationVi: 'Chú ý hòa hợp chủ–vị trong câu bị động: "vocabulary" (không đếm được → is encoded) vs "receptors" (số nhiều → are blocked).',
    },
  ],
  'en-b2-u10': [
    {
      id: 'u10-sb1',
      promptVi: 'Các cảnh báo được truyền tới những thành phố lân cận có thể tự động dừng tàu cao tốc chỉ trong vài giây.',
      chunks: ['Alerts transmitted', 'to nearby cities', 'can automatically', 'halt high-speed trains', 'within a few', 'precious seconds.'],
      shuffledChunks: ['can automatically', 'to nearby cities', 'precious seconds.', 'Alerts transmitted', 'within a few', 'halt high-speed trains'],
      hintVi: 'Rút gọn mệnh đề quan hệ bị động: "Alerts [that are] transmitted to nearby cities" + động từ chính "can halt".',
      explanationVi: 'Dùng phân từ quá khứ "transmitted" rút gọn mệnh đề quan hệ giúp câu văn B2 nén thông tin cực kỳ sắc gọn.',
    },
    {
      id: 'u10-sb2',
      promptVi: 'Các cảm biến theo dõi đứt gãy địa chất phát hiện sóng P trước khi rung chấn phá hủy ập tới.',
      chunks: ['Sensors monitoring', 'major fault lines', 'detect fast P-waves', 'before destructive', 'side-to-side shaking', 'reaches the city.'],
      shuffledChunks: ['detect fast P-waves', 'major fault lines', 'reaches the city.', 'Sensors monitoring', 'side-to-side shaking', 'before destructive'],
      hintVi: 'Rút gọn mệnh đề quan hệ chủ động bằng V-ing: "Sensors [that monitor] → Sensors monitoring...".',
      explanationVi: 'Phân biệt rõ rút gọn chủ động (Sensors monitoring...) với rút gọn bị động (Alerts transmitted...).',
    },
  ],
  'en-b2-u11': [
    {
      id: 'u11-sb1',
      promptVi: 'Bóng đèn sợi đốt lãng phí 90% năng lượng thành nhiệt, trong khi đom đóm đạt hiệu suất phát sáng gần 100%.',
      chunks: ['Incandescent bulbs', 'waste ninety percent', 'of energy as heat,', 'whereas fireflies', 'achieve nearly', 'total light efficiency.'],
      shuffledChunks: ['whereas fireflies', 'waste ninety percent', 'total light efficiency.', 'Incandescent bulbs', 'achieve nearly', 'of energy as heat,'],
      hintVi: 'Dùng liên từ đối lập trong cùng một câu: ", whereas + S + V".',
      explanationVi: '"Whereas" đặt hai đối tượng tương phản cạnh nhau trong một câu phức mượt mà — dấu ấn đặc trưng của trình B2.',
    },
    {
      id: 'u11-sb2',
      promptVi: 'Caffeine có thời gian bán thải khoảng sáu giờ; hệ quả là ly cà phê buổi chiều vẫn cắt giảm giấc ngủ sâu.',
      chunks: ['Caffeine has', 'a six-hour half-life;', 'consequently,', 'an afternoon cup', 'still cuts into', 'restorative deep sleep.'],
      shuffledChunks: ['consequently,', 'a six-hour half-life;', 'restorative deep sleep.', 'Caffeine has', 'still cuts into', 'an afternoon cup'],
      hintVi: 'Nối nguyên nhân–hệ quả trang trọng bằng dấu chấm phẩy + "; consequently,".',
      explanationVi: '"; consequently," là trạng từ nối nguyên nhân–hệ quả chuẩn học thuật B2, khác với "so" trong văn nói thường.',
    },
  ],
  'en-b2-u12': [
    {
      id: 'u12-sb1',
      promptVi: 'Nhiều người học đọc lại ghi chú nhiều lần, trong khi tự kiểm tra chủ động mã hóa ký ức bền vững hơn hẳn.',
      chunks: ['Many learners', 're-read notes', 'repeatedly,', 'whereas active recall', 'encodes memories', 'far more durably.'],
      shuffledChunks: ['whereas active recall', 're-read notes', 'far more durably.', 'Many learners', 'encodes memories', 'repeatedly,'],
      hintVi: 'Đối chiếu thói quen thụ động vs khoa học trí nhớ bằng ", whereas".',
      explanationVi: 'Tổng hợp chuẩn B2: tương phản rõ ràng hai phương pháp học với cụm trạng từ nhấn mạnh "far more durably".',
    },
    {
      id: 'u12-sb2',
      promptVi: 'Dẫu việc tự nhớ lại ban đầu có cảm giác khó hơn, nó củng cố các đường dẫn thần kinh dài hạn.',
      chunks: ['Although retrieving', 'an idea from memory', 'feels harder at first,', 'it strengthens', 'long-term neural', 'pathways reliably.'],
      shuffledChunks: ['it strengthens', 'an idea from memory', 'pathways reliably.', 'Although retrieving', 'long-term neural', 'feels harder at first,'],
      hintVi: 'Cụm danh động từ làm chủ ngữ ("retrieving an idea from memory") luôn chia động từ số ít ("feels").',
      explanationVi: 'Kết hợp mệnh đề nhượng bộ "Although" với chủ ngữ V-ing ("retrieving...") tạo câu tổng hợp B2 đầy thuyết phục.',
    },
  ],
};

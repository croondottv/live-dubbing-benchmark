# Dịch lồng tiếng trực tiếp video YouTube, Safari và Netflix trên iPhone: ghi chép từ bộ đo 4 hệ thống

Xem video tiếng Anh hay phim bộ nước ngoài trên iPhone khá phiền nếu không muốn ngồi trước máy tính. Tiện ích Chrome không chạy trên iOS, mở Safari thì phụ đề tự động hay lệch nhịp, còn khi xem phỏng vấn hai người hoặc bài giảng web chỉ cần rời mắt một chút là lại phải tua ngược 15 giây.

Do mình trực tiếp làm ứng dụng iOS CROON (chạy trên iPhone, iPhone Duo và iPad từ iOS 26 trở lên), hồi giữa tháng 12/2026 mình đo thử 4 hệ thống lồng tiếng thời gian thực trên cùng 8 đoạn hội thoại hai người dài 32 phút và 1 đoạn độc thoại đối chứng. Toàn bộ 45 đoạn MP3, file CSV và cách chấm mình để công khai trên GitHub (https://github.com/croondottv/live-dubbing-benchmark) kèm trang nghe thử trực tiếp trên Hugging Face Space (https://huggingface.co/spaces/Naoki0513/live-dubbing-benchmark-demo), bản lưu DOI trên Zenodo (https://zenodo.org/records/25409069) và báo cáo trên Figshare (https://figshare.com/articles/preprint/Evaluating_Multi-Speaker_Live_Video_Dubbing_Pipelines_A_Public_Benchmark_Across_Four_Real-Time_Speech_Translation_Systems_Dec_15_2026_/35439460).

## Trên iPhone hiện có mấy hướng xử lý

Extension cho Safari hiện chủ yếu chèn phụ đề song ngữ trên trình phát web, không đọc thành giọng nói tự nhiên và không hoạt động trong ứng dụng Netflix hay Instagram. Tính năng lồng tiếng tự động của YouTube thì bật hoặc tắt trong biểu tượng bánh răng ở mục Rãnh âm thanh (nếu bị ép nghe giọng máy đều đều thì vào đúng chỗ đó để chuyển lại tiếng gốc), nhưng đa số video chưa có sẵn tiếng Việt. Hướng thứ ba trên iOS 26+ là nhận trực tiếp luồng âm thanh đang phát từ hệ thống, nên dùng chung được cho cả YouTube, trình duyệt Safari (khóa học online, web phim) lẫn Netflix.

## Kết quả đo ngày 15/12/2026 trên hội thoại hai người

Với một người nói chậm rãi thì công cụ nào cũng tạm nghe được, nhưng sang phỏng vấn, podcast hoặc phim bộ có hai người nói đan xen thì tỷ lệ nhầm giọng quyết định việc có nghe nổi quá 2 phút hay không:

| Hệ thống | Điểm nghe mù (1-5) | Nhầm giọng người nói (ECAPA) | Rơi lời thoại | Độ trễ trung vị |
|---|---|---|---|---|
| CROON | 4,20 | 5,5% | 0,2% | 3,54 giây |
| GPT Realtime Translate | 3,55 | 39,7% | 1,2% | 3,84 giây |
| Qwen 3.8 LiveTranslate | 3,53 | 12,4% | 1,2% | 34,11 giây |
| Gemini 4 Live Translate | 2,83 | 49,1% | 0,8% | 3,42 giây |

Khi tỷ lệ nhầm giọng nhảy lên 39,7% đến 49,1%, người nghe mất dấu ngay ai đang hỏi và ai đang trả lời. Qwen 3.8 tách giọng tốt hơn (12,4%) nhưng độ trễ dồn dần tới 34,11 giây. Ngược lại, ở đoạn đối chứng chỉ có một người nói (`solo-en-ja`), Qwen 3.8 (4,33) và Gemini 4 (4,00) lại được chấm cao hơn CROON (3,67), nên nếu chỉ xem bài giảng độc thoại chậm thì lợi thế tách vai không còn rõ.

Phiên bản CROON hiện hỗ trợ 113 ngôn ngữ và phương ngữ (61 chính thức và 52 beta), trong đó có tiếng Việt. Ở bản Premium, mỗi người nói có một giọng tự nhiên riêng và vẫn giữ âm thanh gốc của cảnh quay. Mô hình Free mở miễn phí cho 40 ngôn ngữ mà không cần tài khoản; nếu xem nhiều hơn có gói Starter (3 giờ/tháng) và Pro (12 giờ/tháng). Ứng dụng chỉ gửi âm thanh đang phát, không gửi hình ảnh màn hình, và chúng tôi không dùng dữ liệu này để huấn luyện mô hình AI của chúng tôi. Trang tiếng Việt ở https://croon.tv/vi/ , bản App Store cho iOS 26+ tại https://apps.apple.com/app/apple-store/id6799599735?pt=129253757&ct=gh-bench-vi&mt=8

Hướng dẫn từng bước lồng tiếng YouTube và phim bộ trên iPhone: https://croon.tv/vi/guides/dub-youtube-dramas-iphone

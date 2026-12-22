/* Ngôn ngữ giao diện: Tiếng Việt (gốc) / English.
 * Giao diện được viết bằng tiếng Việt; khi chọn English, lớp này thay các chuỗi giao diện
 * trong DOM bằng bản tiếng Anh (từ điển + mẫu có số). Nội dung hướng dẫn tiếng Anh được tải
 * riêng từ data/content.en.json.
 */
(function (global) {
  'use strict';
  const KEY = 'tv1:lang';
  const D = {
    // Shell & navigation
    'Bỏ qua điều hướng': 'Skip navigation', 'Thăm Viếng': 'Pastoral Visits', 'An ủi · Cầu nguyện': 'Comfort · Prayer',
    'Tổng quan': 'Dashboard', 'Thăm viếng': 'Visits', 'Hoàn cảnh thăm viếng': 'Visit situations', 'Kinh Thánh an ủi': 'Scriptures of comfort',
    'Cầu nguyện cho người bệnh': 'Praying for the sick', 'Thăm viếng cuối đời': 'End-of-life visits', 'Gia đình & người chăm sóc': 'Family & caregivers',
    'Chăm sóc mục vụ': 'Pastoral care', 'Người được thăm': 'People visited', 'Lịch sử thăm viếng': 'Visit history', 'Nhắc lịch': 'Reminders',
    'Yêu thích': 'Favorites', 'Hệ thống': 'System', 'Quản trị nội dung': 'Content admin', 'Cài đặt & sao lưu': 'Settings & backup',
    'Nguyên tắc & nguồn': 'Principles & sources', 'Người thăm viếng': 'Visitor', 'Quản trị viên': 'Administrator', 'Chưa đặt tên': 'No name set',
    'Tìm hoàn cảnh, Kinh Thánh…': 'Search situations, Scripture…', 'Hoàn cảnh': 'Situations', 'Kinh Thánh': 'Scripture', 'Thêm': 'More',
    'Đóng': 'Close', 'Hủy': 'Cancel', 'Đồng ý': 'OK', 'Ứng dụng đã khóa': 'App locked', 'Nhập mã PIN để mở.': 'Enter your PIN to open.',
    'Mở khóa': 'Unlock', 'Điều hướng chính': 'Main navigation', 'Tài khoản và cài đặt': 'Account and settings',
    'Thu gọn hoặc mở thanh điều hướng': 'Collapse or expand navigation', 'Quay lại': 'Back', 'Vị trí': 'Breadcrumb', 'Tìm kiếm': 'Search',
    'Thông báo': 'Notifications', 'Cài đặt': 'Settings', 'Điều hướng nhanh': 'Quick navigation', 'Mở menu': 'Open menu',
    'Tìm hoàn cảnh, phân đoạn Kinh Thánh, người được thăm…': 'Search situations, Bible passages, people visited…', 'Mã PIN': 'PIN',
    'Đi nhanh đến': 'Go to', 'Trang': 'Pages', 'Không tìm thấy kết quả': 'No results', 'Thử từ khóa khác, ví dụ: mổ, ung thư, Thi-thiên 23.': 'Try another keyword, e.g. surgery, cancer, Psalm 23.',
    'Xem tất cả lịch nhắc': 'See all reminders', 'Không có lịch thăm sắp đến': 'No upcoming visits', 'Lịch hẹn trong 7 ngày tới sẽ hiện ở đây.': 'Appointments in the next 7 days will appear here.',
    // Dashboard
    'Bình an!': 'Peace be with you!', 'Phục vụ người bệnh trong danh Chúa Giê-xu Christ': 'Serving the sick in the name of Jesus Christ',
    'Tìm hoàn cảnh': 'Find a situation', 'Ghi lần thăm': 'Log a visit', 'Lần thăm tháng này': 'Visits this month', 'Lịch hẹn 7 ngày tới': 'Appointments, next 7 days',
    'Không có lịch quá hạn': 'Nothing overdue', 'Nội dung đã duyệt': 'Approved content', 'Hướng dẫn thăm viếng': 'Visitation guides', 'hoàn cảnh': 'situations', 'THĂM VIẾNG NGƯỜI BỆNH': 'VISIT THE SICK', 'Bắt đầu': 'Start',
    'TÌM THEO HOÀN CẢNH': 'FIND BY SITUATION', 'KINH THÁNH AN ỦI': 'SCRIPTURES OF COMFORT', 'CẦU NGUYỆN CHO NGƯỜI BỆNH': 'PRAY FOR THE SICK',
    'THĂM VIẾNG CUỐI ĐỜI': 'END-OF-LIFE VISITS', 'GIA ĐÌNH VÀ NGƯỜI CHĂM SÓC': 'FAMILY & CAREGIVERS', 'LỊCH SỬ THĂM VIẾNG': 'VISIT HISTORY',
    'Hoạt động thăm viếng 6 tháng gần nhất': 'Visit activity, last 6 months', 'Xem lịch sử': 'View history',
    'Hãy mang lấy gánh nặng cho nhau, như vậy anh em sẽ làm trọn luật pháp của Đấng Cơ-đốc.': 'Bear ye one another’s burdens, and so fulfil the law of Christ.',
    'Ga-la-ti 6:2': 'Galatians 6:2', 'Ban Thăm Viếng': 'Visitation team', 'Lịch sử': 'History', 'Lối tắt': 'Shortcuts', 'Lịch thăm sắp tới': 'Upcoming visits',
    'Tất cả': 'All', 'Thăm viếng gần đây': 'Recent visits', 'Cần lưu ý': 'Needs attention', 'Xem danh sách': 'View list', 'Chưa sao lưu dữ liệu. Nên': 'Data not backed up yet. Please',
    'tạo tệp sao lưu có mật khẩu': 'create a password-protected backup', 'Chưa có lần thăm nào được ghi': 'No visits logged yet',
    'Sau mỗi lần thăm, bấm “Đánh dấu đã thăm” để theo dõi việc chăm sóc.': 'After each visit, tap “Mark as visited” to keep track of care.',
    'Ghi lần thăm đầu tiên': 'Log the first visit', 'Tên người thăm viếng sẽ hiện ở đây sau khi ghi lần thăm.': 'Visitor names appear here once visits are logged.',
    'Nhập tên của anh/chị': 'Enter your name', 'Chưa có lịch hẹn. Khi ghi lần thăm, chọn ngày hẹn tiếp theo để được nhắc.': 'No appointments. When logging a visit, choose a next date to get reminders.',
    'Chưa có dữ liệu.': 'No data yet.', 'Thêm người được thăm': 'Add a person', 'Nhập tên người thăm viếng trong': 'Enter the visitor’s name in',
    'để ghi nhận ai đã thăm khi Ban Thăm Viếng dùng chung dữ liệu.': 'to record who visited when the team shares data.',
    'Toàn bộ nội dung do AI soạn từ tài liệu nền trong Project, ở trạng thái CHỜ DUYỆT. Mục sư quản trị cần kiểm tra và phê duyệt từng mục trước khi dùng chính thức.': 'All content was drafted by AI from the Project’s source documents and is PENDING REVIEW. The administering pastor must check and approve each item before official use.',
    'Quá hạn': 'Overdue', 'Hôm nay': 'Today', 'Hẹn thăm tiếp theo': 'Next visit', '(không tên)': '(no name)',
    // Situation list
    'Chọn hoàn cảnh của người bệnh để mở hướng dẫn đầy đủ: Kinh Thánh, ý nghĩa bản văn, lời khích lệ, hướng dẫn và mẫu cầu nguyện.': 'Choose the patient’s situation to open the full guide: Scripture, meaning of the text, encouragement, prayer guidance and a sample prayer.',
    'Gõ từ khóa: mổ, ung thư, sợ chết, chăm sóc…': 'Type a keyword: surgery, cancer, fear of death, caregiving…', 'Tìm hoàn cảnh ': 'Find a situation', 'Lọc theo nhóm': 'Filter by group',
    'Không tìm thấy hoàn cảnh phù hợp': 'No matching situation', 'Thử từ khóa khác hoặc chọn “Tất cả”.': 'Try another keyword or choose “All”.',
    'A. Bệnh tật và điều trị': 'A. Illness and treatment', 'B. Tâm lý và đời sống thuộc linh': 'B. Emotional and spiritual life', 'C. Bệnh nặng và cuối đời': 'C. Serious illness and end of life',
    'D. Gia đình và người chăm sóc': 'D. Family and caregivers', 'E. Sau bệnh tật và phục hồi': 'E. After illness and recovery',
    'Bệnh tật và điều trị': 'Illness and treatment', 'Tâm lý và đời sống thuộc linh': 'Emotional and spiritual life', 'Bệnh nặng và cuối đời': 'Serious illness and end of life',
    'Gia đình và người chăm sóc': 'Family and caregivers', 'Sau bệnh tật và phục hồi': 'After illness and recovery',
    // Guide
    'Chờ duyệt': 'Pending review', 'Đã duyệt': 'Approved', 'Cần sửa': 'Needs revision', 'Đánh dấu đã thăm': 'Mark as visited', 'Đọc': 'Read aloud', 'Dừng đọc': 'Stop',
    'Chép lời cầu nguyện': 'Copy prayer', 'Đã lưu': 'Saved', 'In / PDF': 'Print / PDF', 'Chia sẻ': 'Share', 'Ý nghĩa bản văn': 'Meaning of the text',
    'Lời khích lệ': 'Encouragement', 'Hướng dẫn cầu nguyện': 'Prayer guidance', 'Mẫu cầu nguyện': 'Sample prayer', 'Kết thúc thăm viếng': 'Closing the visit',
    'Tên người bệnh': 'Patient’s name', '(tùy chọn, không lưu)': '(optional, not saved)', 'Tên hoàn cảnh': 'Situation', 'Mô tả ngắn': 'Short description',
    'Nhu cầu thuộc linh chính': 'Main spiritual need', 'Mục tiêu của lần thăm viếng': 'Goal of the visit', 'Vì sao phù hợp với hoàn cảnh này:': 'Why it fits this situation:',
    'Mở từng phân đoạn để xem bối cảnh, ý nghĩa, chân lý thần học, áp dụng và giới hạn áp dụng.': 'Open each passage to see its context, meaning, theological truth, application and limits of application.',
    'Bối cảnh lịch sử và văn học': 'Historical and literary context', 'Đối tượng trước giả đang nói đến': 'Original audience', 'Ý nghĩa chính của phân đoạn': 'Main meaning of the passage',
    'Mục đích của phân đoạn trong toàn sách': 'Purpose of the passage in the book', 'Chân lý thần học': 'Theological truth', 'Áp dụng hợp lệ cho người bệnh': 'Valid application for the sick',
    'Giới hạn áp dụng, điều phân đoạn KHÔNG hứa hoặc KHÔNG khẳng định:': 'Limits of application – what the passage does NOT promise or claim:', 'Mức cơ sở:': 'Basis:', 'Nguồn:': 'Sources:',
    'Có thể đọc nguyên văn hoặc dùng làm khung để cầu nguyện bằng lời của mình. Chỗ [tên] sẽ đổi thành tên người bệnh nếu anh/chị nhập ở trên.': 'Read it as written or use it as a frame to pray in your own words. [name] is replaced with the patient’s name if you enter it above.',
    'Câu Kinh Thánh để ghi nhớ': 'Verse to remember', 'Lời chúc bình an': 'Blessing of peace', 'Gợi ý cầu nguyện tiếp tục tại nhà': 'Suggestions for continued prayer at home',
    'Đề nghị Hội Thánh tiếp tục đồng hành': 'How the church can keep walking alongside', 'Nguồn tham khảo để kiểm tra': 'Sources for verification', 'ngoài Project': 'outside Project',
    'Trạng thái:': 'Status:', 'Công cụ': 'Tools', 'Giảm cỡ chữ': 'Smaller text', 'Tăng cỡ chữ': 'Larger text', 'Các phần': 'Sections', 'vd: chị Lan': 'e.g. Sister Lan',
    'Lưu ý cho người thăm viếng:': 'Note for the visitor:', 'CHƯA ĐỦ CƠ SỞ TỪ TÀI LIỆU NỀN ĐỂ ĐƯA RA KẾT LUẬN.': 'INSUFFICIENT BASIS IN THE SOURCE DOCUMENTS TO DRAW A CONCLUSION.',
    'Bản văn: Kinh Thánh Bản Truyền Thống 1925 (hiệu đính 1934).': 'Text: King James Version (public domain).',
    // Bible library & prayers
    'Mỗi phân đoạn có bối cảnh, ý nghĩa, chân lý thần học, áp dụng và giới hạn áp dụng, kèm nguồn trong tài liệu nền.': 'Each passage has its context, meaning, theological truth, application and limits of application, with sources from the reference documents.',
    'Tìm sách, câu hoặc chủ đề…': 'Search book, verse or topic…', 'Tìm phân đoạn': 'Search passages', 'Không tìm thấy phân đoạn phù hợp': 'No matching passage',
    'Thử tên sách, ví dụ: Thi-thiên, Gia-cơ.': 'Try a book name, e.g. Psalms, James.', 'Dùng trong các hoàn cảnh': 'Used in these situations', 'Chưa gắn với hoàn cảnh nào.': 'Not linked to any situation.',
    'Mỗi hoàn cảnh có lời cầu nguyện riêng. Chọn một hoàn cảnh để mở thẳng phần Mẫu cầu nguyện.': 'Each situation has its own prayer. Choose one to open its sample prayer directly.',
    'Nguyên tắc khi cầu nguyện cho người bệnh': 'Principles for praying for the sick',
    'Cầu xin sự chữa lành với lòng tin cậy, như Gia-cơ 5 dạy và Tuyên tín C&MA xác nhận, nhưng': 'Ask for healing with trust, as James 5 teaches and the C&MA Statement of Faith affirms, but',
    'không tuyên bố chắc chắn': 'do not declare with certainty', 'người bệnh sẽ lành.': 'that the person will be healed.',
    'Không bao giờ nói hoặc ngụ ý người bệnh chưa lành vì thiếu đức tin hay vì tội riêng.': 'Never say or imply that the person is not healed because of lack of faith or personal sin.',
    'Cầu nguyện cho bác sĩ và việc điều trị; dùng thuốc men là nhận lấy ơn Chúa ban (Grudem, ch. 53).': 'Pray for doctors and treatment; using medicine is receiving God’s good gifts (Grudem, ch. 53).',
    'Ngắn gọn, nhẹ nhàng, phù hợp sức của người bệnh; phó thác mọi sự cho ý muốn tốt lành của Chúa.': 'Be brief and gentle, suited to the patient’s strength; entrust everything to God’s good will.',
    // People
    'Chỉ ghi những thông tin cần cho việc chăm sóc mục vụ. Dữ liệu lưu trên thiết bị này; xem': 'Record only what pastoral care needs. Data stays on this device; see',
    'để sao lưu có mật khẩu.': 'for password-protected backup.', 'Thêm người': 'Add person', 'chưa đồng ý': 'no consent', 'Lọc theo tên…': 'Filter by name…', 'Lọc danh sách': 'Filter list',
    'Chưa ghi nhận sự đồng ý': 'Consent not recorded', 'Thông tin': 'Details', 'Đã đồng ý ghi nhận': 'Consent recorded', 'Họ tên hoặc tên gọi *': 'Full name or name used *',
    'Vui lòng nhập tên.': 'Please enter a name.', 'Điện thoại liên lạc': 'Contact phone', '(tùy chọn)': '(optional)', 'Nơi thăm': 'Visit location',
    '(nhà, bệnh viện, khoa, phòng – tùy chọn)': '(home, hospital, ward, room – optional)', 'Hoàn cảnh hiện tại': 'Current situation', '– Chọn –': '– Select –',
    'Ghi chú mục vụ': 'Pastoral notes', '(nhu cầu cầu nguyện, gia đình)': '(prayer needs, family)',
    'Người này (hoặc gia đình) đã đồng ý cho Hội Thánh ghi nhận thông tin để chăm sóc.': 'This person (or family) has agreed that the church may record this information for their care.',
    'Lưu': 'Save', 'Xóa': 'Delete', 'Không ghi chi tiết chẩn đoán y khoa nếu không thật cần thiết.': 'Do not record medical diagnosis details unless truly necessary.',
    'Thông tin người được thăm': 'Person details', 'Chưa có ai trong danh sách': 'No one on the list yet', 'Thêm người được thăm để theo dõi các lần thăm và lịch hẹn.': 'Add people to track visits and appointments.',
    'Thêm người đầu tiên': 'Add the first person', 'Chưa ghi nhận sự đồng ý ': 'Consent not recorded',
    'Người này (hoặc gia đình) chưa được đánh dấu là đã đồng ý cho Hội Thánh ghi nhận thông tin. Vẫn lưu?': 'This person (or family) is not marked as having consented to the church recording this information. Save anyway?',
    'Vẫn lưu': 'Save anyway', 'Xóa người này?': 'Delete this person?', 'Thông tin của người này sẽ bị xóa. Các lần thăm vẫn được giữ lại nhưng không còn tên.': 'This person’s details will be deleted. Their visits are kept but without a name.',
    // Visits
    'Mọi lần thăm đã ghi trên thiết bị này, mới nhất ở trên.': 'All visits logged on this device, newest first.', 'Lọc theo tên, hoàn cảnh, người thăm…': 'Filter by name, situation, visitor…',
    'Lọc lần thăm': 'Filter visits', 'Chưa có lần thăm nào': 'No visits yet', 'Sau mỗi lần thăm, ghi lại để Ban Thăm Viếng tiếp tục chăm sóc.': 'Log each visit so the team can continue caring.',
    'Ghi lần thăm viếng': 'Log a visit', 'Thông tin lần thăm': 'Visit details', 'Người được thăm *': 'Person visited *', '+ Thêm người mới…': '+ Add new person…',
    'Vui lòng chọn người được thăm.': 'Please choose who was visited.', 'Tên người mới *': 'New person’s name *', 'Đã được đồng ý ghi nhận thông tin.': 'Consent to record information given.',
    'Ngày thăm *': 'Visit date *', 'Có thể chọn nhiều': 'Multiple allowed', 'Lọc hoàn cảnh…': 'Filter situations…', 'Lọc hoàn cảnh': 'Filter situations',
    'Nhu cầu cầu nguyện': 'Prayer needs', 'Nội dung đã chia sẻ': 'What was shared', 'Nhu cầu cần tiếp tục chăm sóc': 'Ongoing care needs', 'Hẹn lần thăm tiếp theo': 'Schedule next visit',
    '+1 tuần': '+1 week', '+2 tuần': '+2 weeks', '+1 tháng': '+1 month', 'Bỏ hẹn': 'Clear', 'Lưu lần thăm': 'Save visit', 'Ngày hẹn thăm tiếp theo': 'Next visit date',
    'Thêm vào lịch': 'Add to calendar', 'Xóa lần thăm này?': 'Delete this visit?', 'Nhập tên người mới.': 'Enter the new person’s name.', 'Chọn ngày thăm.': 'Choose the visit date.',
    // Reminders
    'Lịch hẹn thăm tiếp theo, lấy từ lần thăm gần nhất của mỗi người. Xuất vào lịch của điện thoại hoặc máy tính (Google Calendar, iPhone, Outlook) để nhận thông báo nhắc.': 'Next appointments, taken from each person’s latest visit. Export to your phone or computer calendar (Google Calendar, iPhone, Outlook) to get alerts.',
    'Bật thông báo': 'Enable notifications', 'Xuất vào lịch (.ics)': 'Export to calendar (.ics)', 'quá hạn': 'overdue', 'hôm nay': 'today', 'Trong 7 ngày tới': 'Next 7 days', 'Sau đó': 'Later',
    'Chưa có lịch hẹn nào': 'No appointments yet', 'Khi ghi lần thăm, hãy chọn ngày hẹn tiếp theo để được nhắc.': 'When logging a visit, choose a next date to be reminded.',
    // Favorites
    'Hoàn cảnh và phân đoạn Kinh Thánh anh/chị đã lưu để mở nhanh.': 'Situations and Bible passages you saved for quick access.', 'Chưa lưu nội dung nào': 'Nothing saved yet',
    'Bấm “Yêu thích” trong trang hướng dẫn hoặc phân đoạn Kinh Thánh.': 'Tap “Favorite” on a guide or Bible passage.', 'Xem các hoàn cảnh': 'Browse situations', 'Phân đoạn Kinh Thánh': 'Bible passage',
    // Settings
    'Người sử dụng': 'User', 'Tên người thăm viếng trên thiết bị này': 'Visitor name on this device', 'Cỡ chữ khi đọc': 'Reading text size', 'Khóa ứng dụng bằng mã PIN': 'Lock the app with a PIN',
    'Đang tắt': 'Off', 'Đang bật': 'On', 'Bật khóa': 'Turn on lock', 'Đổi PIN': 'Change PIN', 'Tắt khóa': 'Turn off lock',
    'Khi bật, ứng dụng hỏi mã PIN mỗi lần mở, giúp bảo vệ danh sách người bệnh nếu điện thoại bị người khác cầm. Mã PIN chỉ ngăn truy cập qua giao diện; để bảo vệ dữ liệu khi chia sẻ, hãy dùng sao lưu có mật khẩu bên dưới.': 'When on, the app asks for the PIN every time it opens, protecting the patient list if someone else picks up the phone. The PIN only blocks access through the interface; to protect data when sharing, use the password-protected backup below.',
    'Sao lưu và khôi phục': 'Backup and restore', 'Chưa sao lưu': 'Not backed up',
    'Dữ liệu (người được thăm, lần thăm, yêu thích, chỉnh sửa nội dung) chỉ lưu trên thiết bị này. Hãy sao lưu định kỳ. Nên đặt mật khẩu: tệp sẽ được mã hóa AES-256.': 'Data (people, visits, favorites, content edits) is stored only on this device. Back up regularly. Set a password: the file will be encrypted with AES-256.',
    'Mật khẩu sao lưu': 'Backup password', '(khuyến nghị)': '(recommended)', 'Tải tệp sao lưu': 'Download backup', 'Khôi phục hoặc gộp từ tệp': 'Restore or merge from file',
    'Ban Thăm Viếng dùng chung dữ liệu': 'Sharing data within the visitation team',
    'Mỗi thành viên dùng ứng dụng trên thiết bị của mình. Để cập nhật cho nhau: một người tải “tệp sao lưu” (có mật khẩu), gửi cho người khác qua kênh riêng tư; người nhận chọn “Khôi phục hoặc gộp”. Ứng dụng gộp theo thời gian cập nhật, không ghi đè bản mới hơn và giữ lại tên người thăm viếng. Đồng bộ tự động qua Internet cần một máy chủ dữ liệu; tính năng này đã được thiết kế sẵn trong cấu trúc dữ liệu và chờ Mục sư quyết định nơi lưu trữ.': 'Each member uses the app on their own device. To update one another: one person downloads a password-protected backup and sends it through a private channel; the recipient chooses “Restore or merge”. The app merges by update time, never overwrites newer records and keeps the visitor’s name. Automatic sync over the Internet needs a data server; the data structure is ready for it and awaits the pastor’s decision on where to host it.',
    'Cài ứng dụng lên thiết bị': 'Install the app on your device', 'iPhone/iPad (Safari):': 'iPhone/iPad (Safari):', 'bấm nút Chia sẻ, chọn “Thêm vào MH chính”.': 'tap Share, then “Add to Home Screen”.',
    'menu ⋮, chọn “Cài đặt ứng dụng” hoặc “Thêm vào màn hình chính”.': 'menu ⋮, then “Install app” or “Add to Home screen”.', 'bấm biểu tượng cài đặt trên thanh địa chỉ, chọn “Cài đặt”.': 'click the install icon in the address bar, then “Install”.',
    'Sau khi mở một lần có Internet, ứng dụng hoạt động offline (Kinh Thánh và toàn bộ hướng dẫn).': 'After opening once online, the app works offline (Scripture and all guides).',
    'Xóa dữ liệu': 'Delete data', 'Xóa người được thăm, lần thăm, yêu thích và mọi chỉnh sửa trên thiết bị này. Không thể hoàn tác nếu chưa sao lưu.': 'Deletes people, visits, favorites and all edits on this device. Cannot be undone without a backup.',
    'Xóa toàn bộ dữ liệu trên thiết bị này': 'Delete all data on this device', 'vd: MS. Cường, CS. Hoa': 'e.g. Pastor Cuong, Deacon Hoa', 'PIN mới (4–8 số)': 'New PIN (4–8 digits)', 'PIN mới': 'New PIN',
    'Ngôn ngữ': 'Language', 'Đã lưu tên người thăm viếng.': 'Visitor name saved.', 'PIN gồm 4–8 chữ số.': 'PIN must be 4–8 digits.', 'Đã bật khóa PIN.': 'PIN lock turned on.', 'Đã tắt khóa.': 'Lock turned off.',
    'Tắt khóa PIN?': 'Turn off PIN lock?', 'Ứng dụng sẽ mở mà không cần mã PIN.': 'The app will open without a PIN.', 'Sao lưu không có mật khẩu?': 'Back up without a password?',
    'Tệp không có mật khẩu sẽ chứa thông tin người bệnh ở dạng đọc được. Nên nhập mật khẩu để mã hóa.': 'A file without a password contains patient information in readable form. Please enter a password to encrypt it.',
    'Vẫn tải': 'Download anyway', 'Đã tạo tệp sao lưu.': 'Backup file created.', 'Nhập mật khẩu': 'Enter password', 'Tệp sao lưu này được mã hóa. Nhập mật khẩu để mở.': 'This backup is encrypted. Enter the password to open it.',
    'Mở tệp': 'Open file', 'Mật khẩu': 'Password', 'Sai mật khẩu.': 'Wrong password.', 'Xóa toàn bộ dữ liệu?': 'Delete all data?',
    'Mọi dữ liệu trên thiết bị này sẽ bị xóa. Không thể hoàn tác nếu chưa sao lưu.': 'All data on this device will be deleted. This cannot be undone without a backup.', 'Tiếp tục': 'Continue',
    'Xác nhận lần cuối': 'Final confirmation', 'Anh/chị chắc chắn muốn xóa toàn bộ dữ liệu?': 'Are you sure you want to delete all data?', 'Xóa toàn bộ': 'Delete everything', 'Đã xóa.': 'Deleted.',
    // About
    'Nguyên tắc thần học của ứng dụng': 'Theological principles of the app',
    'Kinh Thánh là thẩm quyền tối cao. Mỗi phân đoạn được giải thích theo văn mạch: bối cảnh, đối tượng, ý nghĩa, mục đích trong sách, chân lý thần học, áp dụng hợp lệ và': 'Scripture is the supreme authority. Each passage is explained in context: setting, audience, meaning, purpose in the book, theological truth, valid application and',
    'giới hạn áp dụng': 'limits of application',
    'Phân biệt rõ: bản văn Kinh Thánh · giải thích của tài liệu nền · giáo lý chính thức C&MA · đề nghị thực hành.': 'Clearly distinguished: the Bible text · explanation from source documents · official C&MA doctrine · practical suggestions.',
    'Theo Tuyên tín C&MA (điều 1.8), sự cứu chuộc của Chúa Giê-xu Christ có sự cung ứng cho sự chữa lành toàn diện; Hội Thánh cầu nguyện và xức dầu cho người bệnh (Gia-cơ 5:13-16).': 'According to the C&MA Statement of Faith (art. 1.8), provision is made in the redemptive work of the Lord Jesus Christ for the healing of the whole person; the church prays for and anoints the sick (James 5:13-16).',
    'Không bao giờ hứa chắc chắn sự chữa lành thể xác; không quy lỗi bệnh tật cho người bệnh là thiếu đức tin hoặc do tội riêng; không khuyên bỏ điều trị y khoa; không dùng Kinh Thánh để gây áp lực.': 'Never guarantee physical healing; never blame illness on the patient’s lack of faith or personal sin; never advise abandoning medical treatment; never use Scripture to pressure.',
    'Nơi tài liệu nền không đủ căn cứ, ứng dụng ghi: “CHƯA ĐỦ CƠ SỞ TỪ TÀI LIỆU NỀN ĐỂ ĐƯA RA KẾT LUẬN.”': 'Where the source documents lack sufficient basis, the app states: “INSUFFICIENT BASIS IN THE SOURCE DOCUMENTS TO DRAW A CONCLUSION.”',
    'Toàn bộ nội dung ban đầu do AI soạn từ tài liệu nền và ở trạng thái': 'All initial content was drafted by AI from the source documents and remains', 'cho đến khi Mục sư quản trị phê duyệt.': 'until the administering pastor approves it.',
    'Nguồn tham khảo': 'References', 'Trang “PDF tr.” là số trang của tệp PDF trong Project (không phải số trang in của sách).': '“PDF p.” refers to the page of the PDF file in the Project (not the printed page).',
    'Quyền riêng tư': 'Privacy',
    'Thông tin người được thăm chỉ lưu trên thiết bị của người dùng, không gửi lên máy chủ nào. Chỉ ghi những gì cần cho chăm sóc mục vụ, và chỉ khi có sự đồng ý. Khi chia sẻ giữa Ban Thăm Viếng, hãy dùng tệp sao lưu có mật khẩu.': 'Information about people visited is stored only on the user’s device and is never sent to any server. Record only what pastoral care needs, and only with consent. When sharing within the team, use a password-protected backup.',
    // Admin
    'Thiết lập quyền quản trị': 'Set up admin access', 'Đặt mã PIN quản trị cho thiết bị này. Chỉ người quản trị (Mục sư hoặc người được giao) mới duyệt và sửa nội dung.': 'Set an admin PIN for this device. Only the administrator (the pastor or a designee) reviews and edits content.',
    'PIN quản trị (4–8 số)': 'Admin PIN (4–8 digits)', 'Lưu và vào trang quản trị': 'Save and open admin', 'Đăng nhập quản trị': 'Admin sign-in', 'Nhập mã PIN quản trị để duyệt và chỉnh sửa nội dung.': 'Enter the admin PIN to review and edit content.',
    'PIN quản trị': 'Admin PIN', 'Đăng nhập': 'Sign in', 'Sai PIN.': 'Wrong PIN.',
    'Theo nguyên tắc dự án, AI chỉ hỗ trợ soạn và trình bày; Mục sư quản trị là người kiểm tra và phê duyệt. Mỗi hoàn cảnh hiển thị trạng thái duyệt cho người dùng.': 'By project policy, AI only assists with drafting and presentation; the administering pastor checks and approves. Each situation shows its review status to users.',
    'Thư viện phân đoạn': 'Passage library', 'Thêm hoàn cảnh': 'Add situation', 'Xuất dữ liệu': 'Export data', 'Xuất nội dung (content.json)': 'Export content (content.json)', 'Xuất báo cáo duyệt (CSV)': 'Export review report (CSV)',
    '“Xuất nội dung” tạo tệp content.json đã gộp mọi chỉnh sửa và trạng thái duyệt. Đưa tệp này lên nơi lưu trữ ứng dụng để mọi thiết bị nhận bản mới. Có thể gửi tệp sao lưu (Cài đặt) cho quản trị viên khác để gộp các chỉnh sửa.': '“Export content” creates a content.json that merges all edits and review statuses. Upload it to the app’s hosting so every device gets the new version. You can also send a backup (Settings) to another administrator to merge edits.',
    'Mở': 'Open the', 'trang hướng dẫn': 'guide page',
    'để đọc toàn bộ. Kiểm tra: phân đoạn đúng văn mạch, giới hạn áp dụng, không hứa chắc chắn chữa lành, không quy lỗi cho người bệnh, nguồn tham khảo đúng.': 'to read it in full. Check: passages used in context, limits of application, no guaranteed healing, no blaming the patient, correct references.',
    'Ghi chú duyệt': 'Review note', 'Người duyệt': 'Reviewer', 'Phê duyệt': 'Approve', 'Đặt lại chờ duyệt': 'Reset to pending', 'Chỉnh sửa nội dung': 'Edit content',
    'Phân đoạn dùng trong hoàn cảnh này': 'Passages used in this situation', 'Thêm phân đoạn': 'Add passage', 'Sửa hoàn cảnh': 'Edit situation', 'Sửa phân đoạn': 'Edit passage',
    'Thêm hoàn cảnh ': 'Add situation', 'Mã:': 'ID:', 'Nhóm': 'Group', 'Đã cập nhật trạng thái.': 'Status updated.', 'Bỏ mọi chỉnh sửa?': 'Discard all edits?', 'Mục này sẽ trở về bản gốc.': 'This item will revert to the original.', 'Về bản gốc': 'Revert',
    'Lưu (trạng thái về “Chờ duyệt”)': 'Save (status returns to “Pending review”)',
    'Nội dung tiếng Anh được dịch từ bản tiếng Việt. Kinh Thánh: bản King James (KJV).': 'English content is translated from the Vietnamese. Scripture: King James Version (KJV).',
    'Phần quản trị chỉnh sửa bản tiếng Việt. Chuyển sang Tiếng Việt để sửa nội dung.': 'The admin area edits the Vietnamese version. Switch to Vietnamese to edit content.',
    // Toasts
    'Đã lưu.': 'Saved.', 'Đã lưu lần thăm.': 'Visit saved.', 'Đã xóa lần thăm.': 'Visit deleted.', 'Đã lưu vào Yêu thích.': 'Added to favorites.', 'Đã bỏ khỏi Yêu thích.': 'Removed from favorites.',
    'Đã chép lời cầu nguyện.': 'Prayer copied.', 'Chưa có ngày hẹn thăm tiếp theo.': 'No next visit date yet.', 'Chưa có lịch hẹn để xuất.': 'No appointments to export.',
    'Đã bật. Ứng dụng sẽ nhắc khi mở.': 'Enabled. The app will remind you when opened.', 'Thông báo chưa được cho phép.': 'Notifications not allowed.',
    'Thiết bị không hỗ trợ đọc nội dung.': 'This device does not support reading aloud.', 'Không chép được.': 'Could not copy.',
    'Thiết bị không hỗ trợ chia sẻ trực tiếp. Đã chép nội dung để dán vào tin nhắn.': 'Direct sharing isn’t supported. Content copied for pasting into a message.',
    'Thiết bị chưa cài giọng đọc tiếng Việt; có thể vào Cài đặt hệ thống để thêm.': 'No Vietnamese voice installed; add one in system settings.',
    'Thiết bị chưa cài giọng đọc tiếng Anh; có thể vào Cài đặt hệ thống để thêm.': 'No English voice installed; add one in system settings.',
    'Hãy chọn người được thăm.': 'Please choose who was visited.', 'Nhập tên hoàn cảnh.': 'Enter the situation name.', 'Nhập tham chiếu.': 'Enter the reference.',
    'Không tải được nội dung. Hãy mở ứng dụng khi có Internet một lần để tải về dùng offline.': 'Could not load content. Open the app once while online to download it for offline use.'
  };
  const SEC = { 'Hoàn cảnh': 'Situation', 'Kinh Thánh': 'Scripture' };
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const pl = (n, w) => n + ' ' + w + (+n === 1 ? '' : 's');
  const tr = s => D[s] || s;
  const P = [
    [/^Bản văn: (.*)\.$/, (m, a) => 'Text: ' + a + '.'],
    [/^(.+) – Thăm Viếng$/, (m, a) => tr(a) + ' – Pastoral Visits'],
    [/^Bình an, (.+)!$/, (m, a) => 'Peace be with you, ' + a + '!'],
    [/^Th(\d{1,2})\/(\d{4}): (\d+) lần thăm$/, (m, a, y, n) => MON[a - 1] + ' ' + y + ': ' + pl(n, 'visit')],
    [/^Th(\d{1,2})$/, (m, a) => MON[a - 1] || m],
    [/^(\d+) người đã đồng ý ghi nhận$/, (m, n) => n + ' gave consent'],
    [/^Tổng cộng (\d+) lần đã ghi$/, (m, n) => pl(n, 'visit') + ' logged in total'],
    [/^(\d+) lịch quá hạn$/, (m, n) => n + ' overdue'],
    [/^(\d+) chờ duyệt · (\d+) cần sửa$/, (m, a, b) => a + ' pending · ' + b + ' to revise'],
    [/^(\d+) hoàn cảnh$/, (m, n) => pl(n, 'situation')],
    [/^(\d+) phân đoạn$/, (m, n) => pl(n, 'passage')],
    [/^(\d+) phân đoạn Kinh Thánh$/, (m, n) => pl(n, 'Bible passage')],
    [/^(\d+) lời cầu nguyện$/, (m, n) => pl(n, 'prayer')],
    [/^(\d+) lần thăm$/, (m, n) => pl(n, 'visit')],
    [/^(\d+) lần$/, (m, n) => pl(n, 'visit')],
    [/^(\d+) lần thăm đã ghi$/, (m, n) => pl(n, 'visit') + ' logged'],
    [/^(.+): (\d+) lần thăm$/, (m, a, n) => a + ': ' + pl(n, 'visit')],
    [/^Quá hạn · (.*)$/, (m, a) => 'Overdue · ' + tr(a)],
    [/^Hôm nay · (.*)$/, (m, a) => 'Today · ' + tr(a)],
    [/^Thông báo \((\d+) lịch thăm sắp đến\)$/, (m, n) => 'Notifications (' + n + ' upcoming)'],
    [/^(\d+)% hoàn cảnh đã duyệt$/, (m, n) => n + '% of situations approved'],
    [/^(\d+) trên (\d+) hoàn cảnh đã duyệt$/, (m, a, b) => a + ' of ' + b + ' situations approved'],
    [/^Số lần thăm viếng mỗi tháng trong 6 tháng gần nhất: (.*)$/, () => 'Visits per month over the last 6 months'],
    [/^(\d+) lần thăm · gần nhất (\S+)(.*)$/, (m, n, d, r) => pl(n, 'visit') + ' · latest ' + d + r],
    [/^(.*) · thăm bởi (.*)$/, (m, a, b) => tr(a) + ' · visited by ' + b],
    [/^thăm bởi (.*)$/, (m, b) => 'visited by ' + b],
    [/^Chưa chọn hoàn cảnh$/, () => 'No situation selected'],
    [/^hẹn (\S+)$/, (m, d) => 'next ' + d],
    [/^Lần thăm (\d\S+)$/, (m, d) => 'Visit on ' + d],
    [/^Đã chọn (\d+)$/, (m, n) => n + ' selected'],
    [/^(\d+) lịch trong 7 ngày$/, (m, n) => n + ' in the next 7 days'],
    [/^Duyệt: (.*)$/, (m, a) => 'Review: ' + a],
    [/^(\d+) phân đoạn\. Chọn để xem và chỉnh sửa phần giải nghĩa\.$/, (m, n) => pl(n, 'passage') + '. Choose one to view and edit its explanation.'],
    [/^(\d+) hoàn cảnh phù hợp với “(.*)”$/, (m, n, q) => pl(n, 'situation') + ' matching “' + q + '”'],
    [/^([A-E])\. (.+) · Hoàn cảnh (\d+)$/, (m, g, n, i) => tr(g + '. ' + n) + ' · Situation ' + i],
    [/^Gần nhất: (.*)$/, (m, d) => 'Last: ' + d],
    [/^Cỡ chữ: (\d+)%$/, (m, n) => 'Text size: ' + n + '%'],
    [/^Đã gộp: (\d+) mới, (\d+) cập nhật, (\d+) giữ nguyên\.$/, (m, a, b, c) => 'Merged: ' + a + ' new, ' + b + ' updated, ' + c + ' unchanged.'],
    [/^Lần thăm ngày (\S+) sẽ bị xóa khỏi lịch sử\.$/, (m, d) => 'The visit on ' + d + ' will be removed from history.'],
    [/^Lần sao lưu gần nhất: (\S+)\. Nên$/, (m, d) => 'Last backup: ' + d + '. Please'],
    [/^(\d+) hoàn cảnh chưa được Mục sư phê duyệt\.$/, (m, n) => pl(n, 'situation') + ' not yet approved by the pastor.'],
    [/^Phiên bản nội dung (.*)$/, (m, a) => 'Content version ' + a],
    [/^Không có mã phân đoạn: (.*)$/, (m, a) => 'Unknown passage ID: ' + a],
    [/^Không đọc được tệp: (.*)$/, (m, a) => 'Could not read file: ' + a],
    [/^Thêm (hoàn cảnh|phân đoạn)$/, (m, a) => a === 'hoàn cảnh' ? 'Add situation' : 'Add passage'],
    [/^(\d+)\. (.+)$/, (m, n, a) => D[a] ? n + '. ' + (SEC[a] || D[a]) : m],
    [/^(Đã chọn|Chọn)$/, (m) => m]
  ];
  function translate(s) {
    const t = s.trim(); if (!t) return s;
    let out = D[t];
    if (!out) for (const [re, fn] of P) { const m = t.match(re); if (m) { const r = fn(...m); if (r !== t) { out = r; break; } } }
    if (!out || out === t) return s;
    return s.replace(t, out);
  }
  const ATTRS = ['placeholder', 'title', 'aria-label'];
  const I18N = {
    lang: (localStorage.getItem(KEY) === 'en') ? 'en' : 'vi',
    t(s) { return this.lang === 'en' ? translate(s) : s; },
    set(l) { this.lang = l; localStorage.setItem(KEY, l); document.documentElement.lang = l; },
    apply(root) {
      if (this.lang !== 'en') return;
      root = root || document.body;
      if (root.nodeType === 3) { if (!root.parentNode || root.parentNode.closest && root.parentNode.closest('[data-raw]')) return; const v = translate(root.nodeValue); if (v !== root.nodeValue) root.nodeValue = v; return; }
      if (root.nodeType !== 1) return;
      if (root.closest && root.closest('[data-raw]')) return;
      const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => (n.parentNode && n.parentNode.closest && n.parentNode.closest('[data-raw],script,style,textarea')) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
      const nodes = []; let n; while ((n = w.nextNode())) nodes.push(n);
      nodes.forEach(x => { const v = translate(x.nodeValue); if (v !== x.nodeValue) x.nodeValue = v; });
      const els = [root].concat(Array.from(root.querySelectorAll('[placeholder],[title],[aria-label]')));
      els.forEach(e => ATTRS.forEach(a => { if (e.hasAttribute && e.hasAttribute(a)) { const v = e.getAttribute(a), t2 = translate(v); if (t2 !== v) e.setAttribute(a, t2); } }));
      const dt = translate(document.title); if (dt !== document.title) document.title = dt;
    },
    observe() {
      const mo = new MutationObserver(ms => {
        if (this.lang !== 'en') return;
        ms.forEach(m => {
          if (m.type === 'childList') m.addedNodes.forEach(x => this.apply(x));
          else if (m.type === 'attributes') { const v = m.target.getAttribute(m.attributeName); if (v) { const t2 = translate(v); if (t2 !== v) m.target.setAttribute(m.attributeName, t2); } }
          else if (m.type === 'characterData') this.apply(m.target);
        });
      });
      mo.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
      new MutationObserver(() => { if (this.lang === 'en') { const dt = translate(document.title); if (dt !== document.title) document.title = dt; } }).observe(document.querySelector('title'), { childList: true });
    }
  };
  document.documentElement.lang = I18N.lang;
  global.I18N = I18N;
})(window);

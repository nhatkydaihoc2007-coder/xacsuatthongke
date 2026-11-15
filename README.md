# 📚 Kho Bài Tập Tự Luận & Trắc Nghiệm (Phiên Bản Nâng Cấp Firebase)

Trang web ngân hàng câu hỏi & luyện thi trắc nghiệm trực tuyến, kết nối cơ sở dữ liệu đám mây **Google Firebase Firestore**, lưu trữ an toàn, hỗ trợ hiển thị công thức Toán **LaTeX / MathJax**, chạy mượt mà trên **GitHub Pages** hoặc máy cá nhân mà **hoàn toàn 0đ (miễn phí)**.

---

## 🌟 Các tính năng mới được nâng cấp

1. **🔥 Cơ sở dữ liệu Firebase Firestore:**
   - Dữ liệu lưu trữ tập trung trên Database đám mây, không còn bị giới hạn hay xung đột ghi đè như file JSON cũ.
   - Thêm/Sửa/Xóa/Nhập đề bài cập nhật tức thì theo thời gian thực (Realtime).
   - Tự động nạp dự phòng (Fallback) từ file `data/exercises.json` nếu chưa cấu hình Firebase.
2. **🔐 Bảo mật tuyệt đối với `.env` & `.gitignore`:**
   - Thông tin kết nối Firebase được quản lý qua file `.env` hoặc lưu trong `localStorage` trình duyệt.
   - File `.env` và `firebase-config.js` đã được thêm vào `.gitignore`, **tuyệt đối không bị đẩy lên Git**.
3. **⚡ Nhập đề LaTeX hàng loạt giữ nguyên 100% thói quen gõ:**
   - Vẫn dùng cú pháp quen thuộc: `\begin{ex} ... \choice{A}{B}{\True C}{D} \loigiai{...} \end{ex}`.
   - Lưu thẳng vào Firestore bằng Batch Write siêu tốc (chỉ mất 1–2 giây cho hàng trăm câu).
4. **🔄 Nút 1-Click đồng bộ 947 câu hỏi lên Firebase:**
   - Trong trang Admin (tab *Đồng bộ & Sao lưu*), chỉ cần bấm 1 nút là toàn bộ 947 câu trong `data/exercises.json` được đẩy lên Firestore có thanh tiến trình trực quan.
5. **🗂️ Chế độ Flashcard (Lật thẻ ghi nhớ):**
   - Học lý thuyết và bài tập dạng Flashcard 3D, hỗ trợ phím tắt (`Space` để lật, `←` câu trước, `→` câu sau).
6. **⭐ Đánh dấu câu yêu thích (Bookmark):**
   - Lưu lại các câu quan trọng hoặc câu khó để ôn thi nước rút.
7. **🔍 Tìm kiếm thông minh tiếng Việt:**
   - Hỗ trợ gõ không dấu (gõ `xac suat` tìm được `Xác suất`).
8. **⏱️ Thi thử nâng cấp:**
   - Bảng lưới câu hỏi trực quan, tính năng đặt cờ 🚩 xem lại câu phân vân, nộp bài tính điểm và nút "Làm lại các câu sai trong đề".

---

## 📁 Cấu trúc thư mục

```text
├── index.html                  ← Giao diện học sinh (Luyện bài, Flashcard, Thi thử, Xuất đề)
├── admin.html                  ← Giao diện Quản trị viên (Nhập LaTeX, Quản lý câu hỏi, Môn/Chương)
├── firebase-init.js            ← Thư viện kết nối Firebase Firestore & các hàm Database
├── generate-config.js          ← Script tự động sinh firebase-config.js từ .env
├── .env.example                ← File mẫu cấu hình Firebase
├── .env                        ← File chứa API Key thật (ĐÃ NẰM TRONG .gitignore, KHÔNG ĐẨY LÊN GIT)
├── firebase-config.example.js  ← File cấu hình Firebase mẫu cho trình duyệt
├── firebase-config.js          ← File cấu hình sinh tự động (ĐÃ NẰM TRONG .gitignore)
├── author-config.js            ← Cấu hình thông tin tác giả & donate (tùy chọn)
├── data/
│   └── exercises.json          ← Dữ liệu gốc 947 câu hỏi ban đầu
└── .gitignore                  ← Khai báo bỏ qua .env và firebase-config.js
```

---

## 🚀 Hướng dẫn cài đặt & Kết nối Firebase (Rất đơn giản)

### Cách 1: Nhập trực tiếp trên trang Admin (Khuyên dùng - Nhanh nhất)
1. Mở trang quản trị: mở file `admin.html` trên trình duyệt.
2. Nếu chưa kết nối, giao diện sẽ hiện khung **"Kết nối Firebase Firestore Database"**.
3. Điền **API Key** và **Project ID** từ dự án Firebase của bạn rồi nhấn **"Lưu cấu hình & Kết nối"**.
   *(Thông tin này lưu an toàn trong trình duyệt của bạn, không bị đẩy lên Git)*.
4. Chuyển sang tab **"🔄 Đồng bộ & Sao lưu"** -> Bấm **"🚀 Bắt đầu nạp toàn bộ lên Firebase"** để đẩy 947 câu hỏi từ file vào Database.

### Cách 2: Sử dụng file `.env` (Dành cho lập trình viên)
1. Mở file `.env` (hoặc sao chép từ `.env.example`).
2. Điền thông số Firebase:
   ```env
   FIREBASE_API_KEY=AIzaSy...
   FIREBASE_PROJECT_ID=ten-du-an-cua-ban
   FIREBASE_AUTH_DOMAIN=ten-du-an-cua-ban.firebaseapp.com
   FIREBASE_STORAGE_BUCKET=ten-du-an-cua-ban.appspot.com
   ```
3. Mở terminal tại thư mục dự án và chạy:
   ```bash
   node generate-config.js
   ```
   Lệnh này sẽ tự động sinh file `firebase-config.js` đã được `.gitignore` bảo vệ.

---

## 🔒 Quy tắc bảo mật Firebase Firestore khuyến nghị

Trên Firebase Console, vào **Firestore Database** -> tab **Rules** (Quy tắc), bạn có thể cấu hình phân quyền như sau:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Mọi người đều có thể đọc bài tập để học
    match /exercises/{docId} {
      allow read: if true;
      allow write: if true; // Nếu muốn bảo mật hơn, có thể dùng Firebase Auth
    }
    match /metadata/{docId} {
      allow read: if true;
      allow write: if true;
    }
  }
}
```

---

## 📝 Định dạng nhập đề LaTeX quen thuộc

Vào trang `admin.html` -> Chọn tab **↑ Nhập LaTeX hàng loạt**:

```latex
\begin{ex}
Một hộp có 5 viên bi trắng và 4 viên bi đen. Lấy ngẫu nhiên 3 viên bi. Xác suất để được ít nhất 1 viên bi trắng là:
\choice
{$\dfrac{5}{42}$}
{$\dfrac{37}{42}$}
{\True $\dfrac{41}{42}$}
{$\dfrac{1}{42}$}
\loigiai{
Biến cố đối $\bar{A}$: "Lấy được 3 viên bi đen".\\
Số cách lấy 3 viên đen: $C_4^3 = 4$.\\
Tổng số cách lấy 3 viên bất kỳ: $C_9^3 = 84$.\\
Xác suất: $P(A) = 1 - P(\bar{A}) = 1 - \dfrac{4}{84} = \dfrac{41}{42}$.
}
\end{ex}
```

Nhấn nút **"🚀 Nhập và lưu lên Firebase"** -> Dữ liệu lưu thẳng vào Database trong 1-2 giây!

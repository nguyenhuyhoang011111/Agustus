# 📁 Fullstack Developer Test

> Bộ sưu tập các bài test về nhiều chủ đề lập trình: **.NET Dependency Injection**, **SQL Optimization**, **JavaScript Algorithms**, và **React Shopify Polaris Form**.

---

## 📑 Mục lục

- [Cấu trúc thư mục](#-cấu-trúc-thư-mục)
- [File 1: dotnet\_dependency\_injection.md — Dependency Injection trong .NET](#-file-1-dotnet_dependency_injectionmd--dependency-injection-trong-net)
- [File 2: sql\_event\_optimization.sql — Tối ưu SQL cho dữ liệu lớn](#-file-2-sql_event_optimizationsql--tối-ưu-sql-cho-dữ-liệu-lớn)
- [File 3: student\_scores.js — Quản lý điểm số học sinh](#-file-3-student_scoresjs--quản-lý-điểm-số-học-sinh)
- [Folder: volume-discount/ — Shopify Polaris Discount Form](#-folder-volume-discount--shopify-polaris-discount-form)
- [Hướng dẫn chạy](#-hướng-dẫn-chạy)

---

## 🗂 Cấu trúc thư mục

```
Fullstack Developer Test/
├── README.md                              # File hướng dẫn này
├── dotnet_dependency_injection.md         # Tài liệu về Dependency Injection (.NET)
├── sql_event_optimization.sql             # Chiến lược tối ưu SQL cho 10M records/ngày
├── student_scores.js                 # Bài tập thuật toán: sắp xếp + tìm kiếm
└── volume-discount/                  # Ứng dụng React - Shopify Polaris Form
    ├── package.json
    ├── vite.config.js
    ├── index.html
    └── src/
        ├── main.jsx                  # Entry point
        ├── App.jsx                   # Root component + Polaris AppProvider
        ├── App.css                   # Toàn bộ CSS styling
        └── components/
            ├── VolumeDiscountForm.jsx # Form chính với React Hook Form
            └── PreviewPanel.jsx      # Bảng preview real-time
```

---

## 📄 File 1: `dotnet_dependency_injection.md` — Dependency Injection trong .NET

### Mô tả

Tài liệu tổng hợp kiến thức về **Dependency Injection (DI)** — một design pattern quan trọng trong kiến trúc phần mềm, trình bày dưới dạng Markdown có ví dụ code C#.

### Nội dung chi tiết

| Phần | Nội dung | Điểm chính |
|------|----------|-------------|
| **1. DI là gì?** | Giải thích khái niệm IoC (Inversion of Control) | So sánh tight coupling vs loose coupling, 3 loại injection |
| **2. DI trong .NET Core** | Built-in DI Container | 3 lifetime: `Transient`, `Scoped`, `Singleton`; cách dùng trong ASP.NET Core & Console App |
| **3. .NET Framework** | Không có DI tích hợp sẵn | 4 giải pháp: Autofac, Unity, Ninject, Manual DI |
| **4. So sánh nhanh** | Bảng so sánh .NET Core vs .NET Framework | Sự khác biệt về package, cấu hình, lifetime |
| **5. Lợi ích** | Tại sao nên dùng DI | Loose coupling, testability, maintainability |

### Kiến thức cốt lõi

- **Constructor Injection** là cách phổ biến nhất — dependency được tiêm qua constructor
- **.NET Core** hỗ trợ DI built-in qua `Microsoft.Extensions.DependencyInjection`
- **.NET Framework** cần thư viện bên thứ 3 (Autofac, Unity, Ninject)
- 3 Lifetime quan trọng:
  - `AddTransient<T>()` → Instance mới mỗi lần request
  - `AddScoped<T>()` → 1 instance mỗi HTTP request
  - `AddSingleton<T>()` → 1 instance duy nhất cho toàn bộ app

### Cách sử dụng

Đây là file tài liệu tham khảo dạng Markdown, mở bằng bất kỳ text editor nào để đọc:

```bash
# Mở bằng VS Code
code dotnet_dependency_injection.md

# Hoặc xem trên terminal
cat dotnet_dependency_injection.md
```

---

## 📄 File 2: `sql_event_optimization.sql` — Tối ưu SQL cho dữ liệu lớn

### Mô tả

File SQL chứa **10 chiến lược tối ưu hóa** truy vấn database cho hệ thống xử lý **10 triệu event records/ngày**, dựa trên thực tế các doanh nghiệp lớn (Shopee, Grab, Tiki, VNG).

### Nội dung chi tiết

| # | Chiến lược | Mô tả | Hiệu quả |
|---|-----------|-------|-----------|
| 1 | **Table Partitioning** | Phân vùng bảng theo ngày (PostgreSQL & MySQL) | Giảm 95% dữ liệu cần quét |
| 2 | **Indexing Strategy** | B-Tree, Composite, Covering, Partial, BRIN Index | Từ Seq Scan → Index Scan |
| 3 | **Query Optimization** | Viết query đúng cách, Keyset Pagination | Tránh full table scan |
| 4 | **Materialized Views** | Pre-aggregation cho dashboard/báo cáo | Tránh aggregate 10M rows mỗi lần |
| 5 | **Data Lifecycle** | Hot/Warm/Cold Storage, drop partition | Quản lý chi phí storage |
| 6 | **Batch Insert** | Multi-row insert, COPY command | Giảm 100x overhead write |
| 7 | **Connection Pooling** | PgBouncer + Redis Cache | Giảm load DB |
| 8 | **Read Replicas** | Tách Read/Write traffic | Scale read horizontally |
| 9 | **Monitoring** | EXPLAIN ANALYZE, pg_stat_statements | Phát hiện slow query sớm |
| 10 | **Khi nào thoát SQL?** | ClickHouse, TimescaleDB, Elasticsearch | Giải pháp cho > 1 tỷ records/ngày |

### Cách sử dụng

File này là tài liệu tham khảo + chứa các câu lệnh SQL thực thi được:

```bash
# Xem file
code sql_event_optimization.sql

# Chạy trên PostgreSQL (nếu có database)
psql -d your_database -f sql_event_optimization.sql
```

> ⚠️ **Lưu ý**: File chứa lệnh `CREATE TABLE`, `DROP TABLE`, `CREATE INDEX`. Chỉ chạy trên database test/dev, **KHÔNG chạy trên production**.

---

## 📄 File 3: `student_scores.js` — Quản lý điểm số học sinh

### Mô tả

Bài tập JavaScript triển khai hệ thống quản lý điểm học sinh gồm 3 phần: **khởi tạo dữ liệu**, **sắp xếp tùy chỉnh**, và **tìm kiếm nhị phân**. Toàn bộ thuật toán được viết từ đầu (from scratch), không dùng hàm có sẵn.

### Cấu trúc code

```
student_scores.js
│
├── Class Score             → Lưu điểm 3 môn: Math, Physic, Chemistry
├── Class Student           → Bao gồm name + Score, tính TB, hiển thị
│
├── PHẦN 1: Khởi tạo       → Tạo 15 học sinh random + 3 học sinh TB=8
├── PHẦN 2: Merge Sort      → Sắp xếp TB giảm dần, cùng TB thì name A-Z
└── PHẦN 3: Binary Search   → Tìm tất cả học sinh có TB = 8
```

### Chi tiết thuật toán

#### Merge Sort (Phần 2)
- **Độ phức tạp**: `O(n log n)`
- **Đặc điểm**: Stable sort — giữ nguyên thứ tự tương đối của phần tử bằng nhau
- **Tiêu chí sắp xếp**:
  1. Điểm trung bình **giảm dần** (cao → thấp)
  2. Nếu TB bằng nhau → tên **tăng dần** (A → Z)
- **Không** sử dụng `Array.sort()` hay thư viện ngoài

#### Binary Search (Phần 3)
- **Độ phức tạp**: `O(log n)` cho việc tìm, sau đó mở rộng sang 2 phía
- **Xử lý floating point**: Dùng `epsilon = 1e-9` để so sánh số thực
- **Tìm nhiều kết quả**: Sau khi tìm được 1 phần tử khớp, mở rộng sang trái & phải

### Cách chạy

```bash
# Chạy bằng Node.js
node student_scores.js
```

### Output mẫu

```
==========================================================================================
DANH SÁCH HỌC SINH (CHƯA SẮP XẾP)
==========================================================================================
   1. Nguyen Van An           | Math:  7 | Physic:  3 | Chemistry:  9 | TB: 6.33
   2. Tran Thi Binh           | Math:  5 | Physic:  8 | Chemistry:  2 | TB: 5.00
   ...

==========================================================================================
DANH SÁCH HỌC SINH (ĐÃ SẮP XẾP - TB giảm dần, cùng TB thì name A-Z)
==========================================================================================
   ...

==========================================================================================
TÌM HỌC SINH CÓ ĐIỂM TRUNG BÌNH = 8 (Binary Search - O(log n))
==========================================================================================
  ✅ Tìm thấy 3 học sinh có TB = 8:
     1. Anh Test TBTam         | Math:  8 | Physic:  8 | Chemistry:  8 | TB: 8.00
     2. Bui Van TBTam          | Math:  7 | Physic:  9 | Chemistry:  8 | TB: 8.00
     3. Cao Thi TBTam          | Math: 10 | Physic:  6 | Chemistry:  8 | TB: 8.00
```

---

## 📂 Folder: `volume-discount/` — Shopify Polaris Discount Form

### Mô tả

Ứng dụng **React** sử dụng **Shopify Polaris** (UI framework) và **React Hook Form** để xây dựng form quản lý Volume Discount — cho phép tạo nhiều discount option với live preview.

### Tech Stack

| Công nghệ | Phiên bản | Vai trò |
|-----------|-----------|---------|
| **React** | 18.3.x | UI Library |
| **Vite** | 6.x | Build tool & dev server |
| **Shopify Polaris** | 13.9.x | UI Component Library (TextField, Select, Button, Card, DataTable...) |
| **React Hook Form** | 7.54.x | Form state management & validation |

### Cấu trúc file chính

#### `src/main.jsx` — Entry Point
- Render `<App />` component vào DOM
- File khởi tạo ứng dụng React

#### `src/App.jsx` — Root Component
- Bọc toàn bộ app trong `<AppProvider>` của Shopify Polaris (bắt buộc)
- Import CSS styles từ Polaris và custom `App.css`
- Render `<VolumeDiscountForm />` component

#### `src/components/VolumeDiscountForm.jsx` — Form chính (391 dòng)

Đây là file quan trọng nhất, chứa logic form và UI:

| Thành phần | Mô tả |
|-----------|-------|
| **useForm** | Khởi tạo form với default values (campaign, title, description, options) |
| **useFieldArray** | Quản lý mảng dynamic options (add/remove) |
| **useWatch** | Theo dõi giá trị form real-time cho live preview |
| **Controller** | Kết nối Polaris components với React Hook Form |
| **OptionCard** | Sub-component cho từng discount option |
| **onSubmit** | Mock API call tới jsonplaceholder, hiện toast khi thành công |

**Validation rules:**
- `campaign` → Required (bắt buộc nhập)
- `options[].title` → Required
- `options[].quantity` → Required + phải là số nguyên (`/^\d+$/`)
- `options[].amount` → Required khi discountType ≠ "none" + phải là số (`/^\d+(\.\d+)?$/`)

**Discount Types:**
- `none` — Không giảm giá
- `percent` — Giảm theo % (hiện suffix `%`)
- `each` — Giảm cố định/sản phẩm (hiện suffix `$`)

#### `src/components/PreviewPanel.jsx` — Bảng Preview (42 dòng)

- Nhận props: `title`, `description`, `options`
- Dùng Polaris `<DataTable>` để hiển thị bảng preview
- Cập nhật **real-time** khi user thay đổi form (nhờ `useWatch`)
- Hiển thị 4 cột: Title, Discount Type, Quantity, Amount

#### `src/App.css` — Custom Styling

- Layout 2 cột (form bên trái, preview bên phải)
- Style cho option cards, buttons, toast notification
- Responsive design

### Cách chạy

```bash
# 1. Di chuyển vào thư mục
cd volume-discount

# 2. Cài đặt dependencies
npm install

# 3. Chạy dev server
npm run dev

# 4. Mở trình duyệt tại URL hiện ra (thường là http://localhost:5173)
```

### Tính năng chính

| # | Tính năng | Mô tả |
|---|----------|-------|
| 1 | **Dynamic Options** | Thêm/xóa discount option tự do (tối thiểu 1 option) |
| 2 | **Real-time Validation** | Validate khi submit, hiển thị lỗi trực tiếp trên field |
| 3 | **Live Preview** | Panel preview cập nhật real-time khi nhập liệu |
| 4 | **Conditional Fields** | Field "Amount" chỉ hiện khi discount type ≠ "none" |
| 5 | **Auto Quantity** | Khi thêm option mới, quantity tự tăng từ option trước |
| 6 | **Mock Save** | Gửi POST request tới jsonplaceholder, hiện toast kết quả |

---

## 🚀 Hướng dẫn chạy

### Yêu cầu hệ thống

| Tool | Phiên bản tối thiểu | Dùng cho |
|------|---------------------|----------|
| **Node.js** | 16+ | Chạy `student_scores.js` và `volume-discount` |
| **npm** | 8+ | Cài đặt dependencies cho `volume-discount` |
| **Text Editor** | Bất kỳ | Đọc `demo1` và `sql_event_optimization.sql` |
| **PostgreSQL/MySQL** | (tùy chọn) | Thực thi các câu lệnh trong file SQL |

### Chạy nhanh từng file

```bash
# 📄 dotnet_dependency_injection.md — Chỉ cần đọc
cat dotnet_dependency_injection.md
# hoặc mở bằng VS Code: code dotnet_dependency_injection.md

# 📄 sql_event_optimization.sql — Chỉ cần đọc (hoặc chạy trên DB test)
cat sql_event_optimization.sql

# 📄 student_scores.js — Chạy bằng Node.js
node student_scores.js

# 📂 volume-discount — Chạy React app
cd volume-discount && npm install && npm run dev
```

---

## 📝 Tổng kết

| File/Folder | Chủ đề | Ngôn ngữ | Loại |
|-------------|--------|-----------|------|
| `dotnet_dependency_injection.md` | Dependency Injection | C# (.NET) | 📖 Tài liệu |
| `sql_event_optimization.sql` | Tối ưu SQL 10M records/ngày | SQL (PostgreSQL) | 📖 Tài liệu + Code |
| `student_scores.js` | Merge Sort + Binary Search | JavaScript | 💻 Code thực thi |
| `volume-discount/` | Shopify Polaris Form | React + JSX | 🌐 Web App |

---

*Tạo bởi Augustus — Cập nhật: Tháng 5, 2026*

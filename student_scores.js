// ============================================================
// BÀI TẬP: QUẢN LÝ ĐIỂM SỐ HỌC SINH
// ============================================================

// -------------------- PHẦN 1 --------------------
// Khởi tạo class Student và tạo mảng dữ liệu ngẫu nhiên

class Score {
    constructor(math, physic, chemistry) {
        this.math = math;
        this.physic = physic;
        this.chemistry = chemistry;
    }
}

class Student {
    constructor(name, math, physic, chemistry) {
        this.name = name;
        this.score = new Score(math, physic, chemistry);
    }

    // Tính điểm trung bình 3 môn
    getAverage() {
        return (this.score.math + this.score.physic + this.score.chemistry) / 3;
    }

    // Hiển thị thông tin học sinh
    display() {
        const avg = this.getAverage();
        return `${this.name.padEnd(20)} | Math: ${this.score.math.toString().padStart(2)} | Physic: ${this.score.physic.toString().padStart(2)} | Chemistry: ${this.score.chemistry.toString().padStart(2)} | TB: ${avg.toFixed(2)}`;
    }
}

// Hàm tạo tên ngẫu nhiên
function randomName() {
    const ho = ["Nguyen", "Tran", "Le", "Pham", "Hoang", "Vu", "Dang", "Bui", "Do", "Ngo"];
    const dem = ["Van", "Thi", "Duc", "Minh", "Quoc", "Thanh", "Huu", "Dinh", "Xuan", "Ngoc"];
    const ten = ["An", "Binh", "Chi", "Dung", "Em", "Giang", "Hoa", "Khanh", "Linh", "Mai",
                 "Nam", "Oanh", "Phuc", "Quang", "Son", "Tuan", "Uyen", "Vy", "Xuan", "Yen"];

    const h = ho[Math.floor(Math.random() * ho.length)];
    const d = dem[Math.floor(Math.random() * dem.length)];
    const t = ten[Math.floor(Math.random() * ten.length)];
    return `${h} ${d} ${t}`;
}

// Hàm tạo điểm ngẫu nhiên (0 - 10, số nguyên)
function randomScore() {
    return Math.floor(Math.random() * 11); // 0 đến 10
}

// Khởi tạo mảng 15 học sinh với dữ liệu ngẫu nhiên
const students = [];
for (let i = 0; i < 15; i++) {
    students.push(new Student(
        randomName(),
        randomScore(),
        randomScore(),
        randomScore()
    ));
}

// Thêm vài học sinh có điểm TB = 8 để kiểm tra phần 3
students.push(new Student("Anh Test TBTam", 8, 8, 8));       // TB = 8.00
students.push(new Student("Bui Van TBTam", 7, 9, 8));        // TB = 8.00
students.push(new Student("Cao Thi TBTam", 10, 6, 8));       // TB = 8.00

console.log("=".repeat(90));
console.log("DANH SÁCH HỌC SINH (CHƯA SẮP XẾP)");
console.log("=".repeat(90));
students.forEach((s, i) => console.log(`  ${(i + 1).toString().padStart(2)}. ${s.display()}`));


// -------------------- PHẦN 2 --------------------
// Sắp xếp bằng Merge Sort (KHÔNG dùng Array.sort)
// Tiêu chí: TB giảm dần, nếu bằng nhau thì name tăng dần (alphabet)

function compare(a, b) {
    const avgA = a.getAverage();
    const avgB = b.getAverage();

    // So sánh điểm TB giảm dần
    if (Math.abs(avgA - avgB) > 1e-9) {
        return avgB - avgA; // > 0 nghĩa là a đứng trước (avgA > avgB)
    }

    // Nếu TB bằng nhau, so sánh name tăng dần (alphabet)
    const nameA = a.name.toLowerCase();
    const nameB = b.name.toLowerCase();
    if (nameA < nameB) return -1;
    if (nameA > nameB) return 1;
    return 0;
}

// Merge Sort - O(n log n), ổn định (stable)
function mergeSort(arr) {
    if (arr.length <= 1) return arr;

    const mid = Math.floor(arr.length / 2);
    const left = mergeSort(arr.slice(0, mid));
    const right = mergeSort(arr.slice(mid));

    return merge(left, right);
}

function merge(left, right) {
    const result = [];
    let i = 0, j = 0;

    while (i < left.length && j < right.length) {
        // compare < 0 => left[i] đứng trước
        if (compare(left[i], right[j]) <= 0) {
            result.push(left[i]);
            i++;
        } else {
            result.push(right[j]);
            j++;
        }
    }

    while (i < left.length) {
        result.push(left[i]);
        i++;
    }

    while (j < right.length) {
        result.push(right[j]);
        j++;
    }

    return result;
}

// Thực hiện sắp xếp
const sortedStudents = mergeSort(students);

console.log("\n" + "=".repeat(90));
console.log("DANH SÁCH HỌC SINH (ĐÃ SẮP XẾP - TB giảm dần, cùng TB thì name A-Z)");
console.log("=".repeat(90));
sortedStudents.forEach((s, i) => console.log(`  ${(i + 1).toString().padStart(2)}. ${s.display()}`));


// -------------------- PHẦN 3 --------------------
// Tìm học sinh có điểm TB = 8 bằng Binary Search
// Vì mảng đã sắp xếp theo TB giảm dần => dùng Binary Search O(log n)

function binarySearchByAverage(arr, targetAvg) {
    let low = 0;
    let high = arr.length - 1;
    const epsilon = 1e-9; // sai số cho phép khi so sánh số thực

    while (low <= high) {
        const mid = Math.floor((low + high) / 2);
        const midAvg = arr[mid].getAverage();

        if (Math.abs(midAvg - targetAvg) < epsilon) {
            // Tìm thấy! Nhưng có thể có nhiều kết quả => mở rộng sang 2 phía
            const results = [arr[mid]];

            // Tìm về bên trái
            let left = mid - 1;
            while (left >= 0 && Math.abs(arr[left].getAverage() - targetAvg) < epsilon) {
                results.unshift(arr[left]);
                left--;
            }

            // Tìm về bên phải
            let right = mid + 1;
            while (right < arr.length && Math.abs(arr[right].getAverage() - targetAvg) < epsilon) {
                results.push(arr[right]);
                right++;
            }

            return results;
        }

        // Mảng sắp xếp giảm dần => nếu midAvg > target, tìm bên phải
        if (midAvg > targetAvg) {
            low = mid + 1;
        } else {
            high = mid - 1;
        }
    }

    return []; // Không tìm thấy
}

const targetAvg = 8;
const found = binarySearchByAverage(sortedStudents, targetAvg);

console.log("\n" + "=".repeat(90));
console.log(`TÌM HỌC SINH CÓ ĐIỂM TRUNG BÌNH = ${targetAvg} (Binary Search - O(log n))`);
console.log("=".repeat(90));

if (found.length > 0) {
    console.log(`  ✅ Tìm thấy ${found.length} học sinh có TB = ${targetAvg}:`);
    found.forEach((s, i) => console.log(`     ${i + 1}. ${s.display()}`));
} else {
    console.log(`  ❌ Không tìm thấy học sinh nào có TB = ${targetAvg}`);
}

console.log("\n" + "=".repeat(90));
console.log("GIẢI THÍCH THUẬT TOÁN");
console.log("=".repeat(90));
console.log(`
  📌 Phần 2 - Sắp xếp:
     • Sử dụng Merge Sort - thuật toán sắp xếp O(n log n)
     • Là thuật toán ổn định (stable sort)
     • Không sử dụng Array.sort() hay thư viện ngoài
     • Tiêu chí: TB giảm dần → nếu bằng nhau → name tăng dần (A-Z)

  📌 Phần 3 - Tìm kiếm:
     • Sử dụng Binary Search - thuật toán tìm kiếm O(log n)
     • Nhanh nhất có thể vì mảng đã được sắp xếp theo TB
     • Sau khi tìm được 1 phần tử, mở rộng sang 2 phía để lấy tất cả kết quả
     • So sánh số thực dùng epsilon = 1e-9 để tránh lỗi floating point
`);

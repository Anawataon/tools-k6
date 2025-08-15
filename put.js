import http from 'k6/http';
import { check, sleep } from 'k6';

// 1. ตั้งค่าการ Load Test
export let options = {
    scenarios: {
        steady_rps: {
            executor: 'constant-arrival-rate',
            rate: 1000, // 1000 requests ต่อวินาที
            timeUnit: '1s', // หน่วยเวลาอัตรา
            duration: '5s',
            preAllocatedVUs: 100, // VUs กันไว้ล่วงหน้า (ปรับตามต้องการ)
            maxVUs: 5000, // เพดาน VUs สูงสุด
        },
    },
    thresholds: {
        // กำหนดเงื่อนไขที่ถือว่าการทดสอบผ่าน
        http_req_duration: ['p(95)<500'], // 95% ของ Request ต้องใช้เวลาไม่เกิน 500ms
        http_req_failed: ['rate<0.01'], // อัตราการ Error ต้องน้อยกว่า 1%
    },
};

// 2. Headers ของ Request
const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
};

// 3. Main Test Function
export default function () {
    // กำหนด URL ของ API ที่ต้องการยิง
    const url = 'http://localhost:8080/api/recipes/8';

    const body = JSON.stringify({
        name: 'แกงอ่อมหมูป่า',
        description: 'อร่อย',
        ingredient: 'เนื้อ น้ำปลาร้า น้ำพริกแกงเหนือ',
        instruction: 'ต้มๆ ผัดน้ำพริกก่อน',
        imageUrl: 'https://i.ytimg.com/vi/UyS8k9hogEA/maxresdefault.jpg',
        cookingDurationID: 2,
        difficultyID: 3,
    });

    // ยิง Request แบบ PUT
    const res = http.put(url, body, { headers: headers });

    // ตรวจสอบสถานะการตอบกลับ
    check(res, {
        'status is 200': (r) => r.status === 200,
    });

    // "think time" ของผู้ใช้แต่ละคน
    sleep(1);
}

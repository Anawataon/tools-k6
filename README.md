# K6
test performance api 

## Step
1. install k6 [link](https://grafana.com/docs/k6/latest/set-up/install-k6/#install-k6)
```
MacOS: brew install k6
```
```
Windows: winget install k6 --source winget
```
2. setup api in file get.js หรือ post.js แล้วแต่ว่าจะ test api เส้นไหน
3. run k6
```
k6 run get.js
```

## Setup stages
### แบบที่ 1 test concurrency
```
scenarios: {
    constant_concurrency: {
        executor: 'constant-vus',
        vus: 100,                 // ผู้ใช้พร้อมกันคงที่ = 100
        duration: '1m',           // รัน 5 นาที
        gracefulStop: '30s',
    },
}
```
### แบบที่ 2 test constant arrival rate (req/s)
```
scenarios: {
    steady_rps: {
        executor: 'constant-arrival-rate',
        rate: 200,                 // 200 requests ต่อวินาที
        timeUnit: '1s',            // หน่วยเวลาอัตรา
        duration: '1m',
        preAllocatedVUs: 100,      // VUs กันไว้ล่วงหน้า (ปรับตามต้องการ)
        maxVUs: 500,               // เพดาน VUs สูงสุด
    },
}
```

# Result

![alt text](images/result.png)

### THRESHOLDS

- http_req_duration
	- เกณฑ์: 'p(95)<500' = เวลา response ของ 95% ของ request ต้องน้อยกว่า 500ms
	- ผล: p(95)=11.55ms → ผ่านสบายมาก (เร็วกว่าเยอะ)
- http_req_failed
	- เกณฑ์: 'rate<0.01' = อัตรา request ล้มเหลวน้อยกว่า 1%
	- ผล: rate=0.00% → ไม่มี request ไหนล้มเหลวเลย

### TOTAL RESULTS
- สรุปการตรวจสอบ (checks) ทั้งหมด
    - checks_total = 58,982 → จำนวนครั้งที่รัน check() รวมทั้งหมด
	- checks_succeeded = 100% (58,982) → ทุก check ผ่านหมด
	- checks_failed = 0% → ไม่มี check ตก
	- หมายเหตุ: ในสคริปต์มี check 'status is 200' ซึ่งทุก request ได้ HTTP 200

### HTTP
- สถิติ performance ของ HTTP request
	- http_req_duration (รวม DNS, TCP, TLS, processing, และ transfer)
	- avg=4.81ms → โดยเฉลี่ยแต่ละ request ใช้เวลา 4.81ms
	- min=1.78ms → เร็วที่สุด
	- med=2.71ms → ค่ากลาง
	- max=301.81ms → ช้าที่สุด
	- p(90)=4.04ms → 90% ของ request เร็วกว่านี้
	- p(95)=11.55ms → 95% ของ request เร็วกว่านี้
	- http_req_failed = 0.00% → ไม่มี request ล้มเหลว
	- http_reqs = 58,982 (966.16 req/s) → จำนวน request ทั้งหมด และอัตราเฉลี่ยต่อวินาที

### EXECUTION
- การทำงานของ Virtual Users (VUs) และ iterations
    - dropped_iterations = 1,021 (16.72/s) หมายถึง k6 ไม่สามารถเริ่ม iteration ใหม่ได้ตามแผนที่ตั้งไว้ (เช่น RPS สูงเกินกำลังของ VUs หรือ CPU/Network ไม่ทัน) — ตัวนี้บอกว่ามีบางรอบที่ระบบ test หรือเครื่อง client ทำไม่ทัน
    - iteration_duration เวลาที่ใช้ทำ 1 iteration
	- avg = 1s → เพราะในสคริปต์น่าจะมี sleep(1)
	- iterations = 58,982 (966.16/s) → จำนวนรอบทั้งหมดที่ทำสำเร็จ
	- vus = 49 (min=49, max=1,048) → จำนวน VUs ที่ใช้งานจริงในแต่ละช่วงของ test
	- vus_max = 1,102 (min=540, max=1,102) → เพดาน VUs ที่ระบบ allocate ให้ได้สูงสุดใน test นี้

### NETWORK
- ปริมาณข้อมูลที่รับส่ง
    - data_received = 234 MB (~3.8 MB/s) → ข้อมูลที่ได้จาก server
    - ata_sent = 8.2 MB (~134 kB/s) → ข้อมูลที่ส่งจาก client (k6) ไปหา server
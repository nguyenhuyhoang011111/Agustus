-- ============================================================================
-- TỐI ƯU TỐC ĐỘ TRUY VẤN SQL CHO DỮ LIỆU SỰ KIỆN 10 TRIỆU BẢN GHI/NGÀY
-- Các chiến lược thực tế doanh nghiệp đang sử dụng (2024-2026)
-- ============================================================================

-- ============================================================================
-- 1. TABLE PARTITIONING (Phân vùng bảng) — Chiến lược SỐ 1
-- ============================================================================
-- Hầu hết doanh nghiệp lớn (Shopee, VNG, Tiki, Grab) đều dùng partition theo ngày/tháng.
-- Khi query chỉ cần quét 1 partition thay vì toàn bộ bảng.

-- PostgreSQL: Range Partition theo ngày
CREATE TABLE events (
    id              BIGSERIAL,
    event_type      VARCHAR(50) NOT NULL,
    user_id         BIGINT NOT NULL,
    payload         JSONB,
    created_at      TIMESTAMP NOT NULL DEFAULT NOW(),
    PRIMARY KEY (id, created_at)  -- partition key phải nằm trong PK
) PARTITION BY RANGE (created_at);

-- Tạo partition cho từng ngày (tự động hóa bằng cron job hoặc pg_partman)
CREATE TABLE events_2026_05_21 PARTITION OF events
    FOR VALUES FROM ('2026-05-21') TO ('2026-05-22');

CREATE TABLE events_2026_05_22 PARTITION OF events
    FOR VALUES FROM ('2026-05-22') TO ('2026-05-23');

-- MySQL: Range Partition
CREATE TABLE events (
    id              BIGINT AUTO_INCREMENT,
    event_type      VARCHAR(50) NOT NULL,
    user_id         BIGINT NOT NULL,
    payload         JSON,
    created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id, created_at)
) PARTITION BY RANGE (TO_DAYS(created_at)) (
    PARTITION p_20260521 VALUES LESS THAN (TO_DAYS('2026-05-22')),
    PARTITION p_20260522 VALUES LESS THAN (TO_DAYS('2026-05-23')),
    PARTITION p_future   VALUES LESS THAN MAXVALUE
);

-- Tự động hóa tạo partition hàng ngày (PostgreSQL + pg_partman)
-- Đây là cách Grab, Shopee, và các fintech đang làm
CREATE EXTENSION pg_partman;
SELECT partman.create_parent(
    p_parent_table  => 'public.events',
    p_control       => 'created_at',
    p_type          => 'native',
    p_interval      => 'daily',
    p_premake       => 7  -- tạo trước 7 ngày
);


-- ============================================================================
-- 2. INDEXING STRATEGY (Chiến lược đánh Index)
-- ============================================================================
-- Nguyên tắc: Chỉ index những cột thường xuyên WHERE, JOIN, ORDER BY

-- B-Tree Index: dùng cho exact match và range query
CREATE INDEX idx_events_user_id ON events (user_id);
CREATE INDEX idx_events_type ON events (event_type);

-- Composite Index: thứ tự cột QUAN TRỌNG — cột selective nhất đặt trước
-- Query phổ biến: WHERE event_type = 'purchase' AND created_at BETWEEN ...
CREATE INDEX idx_events_type_created ON events (event_type, created_at);

-- Covering Index: bao gồm luôn cột SELECT để tránh quay lại bảng (Index-Only Scan)
-- Cực kỳ hiệu quả, Netflix và Uber dùng kỹ thuật này rất nhiều
CREATE INDEX idx_events_covering ON events (user_id, event_type)
    INCLUDE (payload);  -- PostgreSQL 11+

-- Partial Index: chỉ index một phần dữ liệu — tiết kiệm dung lượng
-- Ví dụ: chỉ index event quan trọng
CREATE INDEX idx_events_purchase ON events (user_id, created_at)
    WHERE event_type = 'purchase';

-- BRIN Index (PostgreSQL): siêu nhẹ cho dữ liệu time-series đã sắp xếp
-- Dùng cực ít bộ nhớ, phù hợp cho cột created_at trên bảng lớn
CREATE INDEX idx_events_brin ON events USING BRIN (created_at)
    WITH (pages_per_range = 32);


-- ============================================================================
-- 3. QUERY OPTIMIZATION — Viết truy vấn đúng cách
-- ============================================================================

-- SAI: Full table scan, không tận dụng partition pruning
SELECT * FROM events WHERE DATE(created_at) = '2026-05-21';

-- ĐÚNG: Partition pruning hoạt động, index được sử dụng
SELECT * FROM events
WHERE created_at >= '2026-05-21 00:00:00'
  AND created_at <  '2026-05-22 00:00:00';

-- SAI: SELECT * lấy toàn bộ cột, tốn I/O
SELECT * FROM events WHERE user_id = 12345;

-- ĐÚNG: Chỉ lấy cột cần thiết
SELECT id, event_type, created_at FROM events WHERE user_id = 12345;

-- Pagination: ĐỪNG dùng OFFSET lớn (Shopee, Tiki đều tránh cách này)
-- SAI: Offset 1 triệu → DB phải quét 1 triệu dòng rồi bỏ
SELECT * FROM events ORDER BY id LIMIT 20 OFFSET 1000000;

-- ĐÚNG: Keyset Pagination (Cursor-based) — O(1) thay vì O(n)
SELECT * FROM events
WHERE id > 5000000  -- ID cuối cùng của trang trước
ORDER BY id
LIMIT 20;


-- ============================================================================
-- 4. MATERIALIZED VIEWS & PRE-AGGREGATION
-- ============================================================================
-- Dùng cho dashboard, báo cáo — tránh chạy aggregate trên 10M records mỗi lần

-- PostgreSQL: Materialized View cho báo cáo hàng ngày
CREATE MATERIALIZED VIEW daily_event_stats AS
SELECT
    date_trunc('hour', created_at) AS hour,
    event_type,
    COUNT(*)                       AS event_count,
    COUNT(DISTINCT user_id)        AS unique_users
FROM events
WHERE created_at >= CURRENT_DATE
GROUP BY 1, 2;

-- Refresh định kỳ (cron job mỗi 5-15 phút)
REFRESH MATERIALIZED VIEW CONCURRENTLY daily_event_stats;

-- Tạo index trên materialized view
CREATE UNIQUE INDEX idx_daily_stats ON daily_event_stats (hour, event_type);

-- Summary Table: cách Grab, Shopee dùng cho real-time dashboard
CREATE TABLE event_hourly_summary (
    summary_date    DATE NOT NULL,
    hour            SMALLINT NOT NULL,
    event_type      VARCHAR(50) NOT NULL,
    event_count     BIGINT DEFAULT 0,
    unique_users    BIGINT DEFAULT 0,
    updated_at      TIMESTAMP DEFAULT NOW(),
    PRIMARY KEY (summary_date, hour, event_type)
);

-- Upsert summary mỗi khi có batch event mới (chạy mỗi phút)
INSERT INTO event_hourly_summary (summary_date, hour, event_type, event_count, unique_users)
SELECT
    created_at::date,
    EXTRACT(HOUR FROM created_at),
    event_type,
    COUNT(*),
    COUNT(DISTINCT user_id)
FROM events
WHERE created_at >= NOW() - INTERVAL '5 minutes'
GROUP BY 1, 2, 3
ON CONFLICT (summary_date, hour, event_type)
DO UPDATE SET
    event_count  = event_hourly_summary.event_count + EXCLUDED.event_count,
    unique_users = EXCLUDED.unique_users,
    updated_at   = NOW();


-- ============================================================================
-- 5. DATA LIFECYCLE — Hot/Warm/Cold Storage
-- ============================================================================
-- Đây là cách các công ty fintech và e-commerce quản lý chi phí storage

-- Chiến lược phổ biến:
-- Hot  (0-7 ngày):   SSD, full index, query nhanh nhất
-- Warm (7-90 ngày):  HDD hoặc compressed, index giảm
-- Cold (90+ ngày):   Archive sang S3/GCS, hoặc xóa partition

-- PostgreSQL: Di chuyển partition cũ sang tablespace rẻ hơn
CREATE TABLESPACE warm_storage LOCATION '/mnt/hdd/pg_warm';

ALTER TABLE events_2026_04_01
    SET TABLESPACE warm_storage;

-- Xóa partition cũ (thay vì DELETE — DROP partition là O(1))
-- DELETE 10 triệu rows: chậm, lock bảng, sinh WAL khổng lồ
-- DROP partition: tức thì, không lock
DROP TABLE events_2026_03_01;  -- Xóa data tháng 3

-- Nén dữ liệu cũ (TimescaleDB — extension phổ biến cho time-series)
-- TimescaleDB được dùng bởi nhiều startup và enterprise
ALTER TABLE events SET (
    timescaledb.compress,
    timescaledb.compress_segmentby = 'event_type',
    timescaledb.compress_orderby = 'created_at DESC'
);
SELECT compress_chunk(older_than => INTERVAL '7 days');


-- ============================================================================
-- 6. BATCH INSERT — Tối ưu ghi dữ liệu
-- ============================================================================

-- SAI: Insert từng dòng (10 triệu lần round-trip/ngày)
INSERT INTO events (event_type, user_id, payload, created_at) VALUES ('click', 1, '{}', NOW());
INSERT INTO events (event_type, user_id, payload, created_at) VALUES ('click', 2, '{}', NOW());

-- ĐÚNG: Batch insert (giảm 100x round-trip)
INSERT INTO events (event_type, user_id, payload, created_at) VALUES
    ('click', 1, '{}', '2026-05-21 10:00:00'),
    ('click', 2, '{}', '2026-05-21 10:00:01'),
    ('purchase', 3, '{"amount": 500000}', '2026-05-21 10:00:02');
    -- ... batch 1000-5000 rows mỗi lần

-- PostgreSQL: COPY command — nhanh nhất để bulk load
-- Kafka Consumer -> file CSV -> COPY vào DB (cách Grab, VNPay đang làm)
COPY events (event_type, user_id, payload, created_at)
FROM '/tmp/events_batch.csv'
WITH (FORMAT CSV, HEADER TRUE);

-- Tắt index tạm khi bulk load lượng lớn (maintenance window)
-- Tạo lại index sau khi load xong — nhanh hơn 10x so với index real-time
ALTER INDEX idx_events_user_id SET (fastupdate = off);  -- GIN index
-- ... bulk load ...
REINDEX INDEX idx_events_user_id;


-- ============================================================================
-- 7. CONNECTION POOLING & CACHING
-- ============================================================================

-- PgBouncer: Connection Pooler — hầu hết doanh nghiệp dùng PostgreSQL đều cài
-- Config PgBouncer (/etc/pgbouncer/pgbouncer.ini):
-- [databases]
-- mydb = host=127.0.0.1 port=5432 dbname=events_db
--
-- [pgbouncer]
-- pool_mode = transaction        -- Tốt nhất cho web app
-- max_client_conn = 1000
-- default_pool_size = 50
-- reserve_pool_size = 10

-- Redis Cache Layer (pseudo-code pattern):
-- Đây là pattern chuẩn mà Tiki, Shopee, Lazada đều dùng
--
-- async function getEventStats(date, eventType) {
--     const cacheKey = `stats:${date}:${eventType}`;
--     let result = await redis.get(cacheKey);
--     if (result) return JSON.parse(result);       // Cache HIT
--
--     result = await db.query(`
--         SELECT * FROM event_hourly_summary
--         WHERE summary_date = $1 AND event_type = $2
--     `, [date, eventType]);
--
--     await redis.setex(cacheKey, 300, JSON.stringify(result)); // TTL 5 phút
--     return result;
-- }


-- ============================================================================
-- 8. READ REPLICAS — Tách Read/Write
-- ============================================================================
-- Mọi hệ thống lớn đều dùng: 1 Primary (write) + N Replica (read)
--
-- Architecture:
--   App Write → Primary DB (PostgreSQL/MySQL)
--                   |
--           Streaming Replication
--                   |
--        ┌──────────┼──────────┐
--   Read Replica 1   Read Replica 2   Read Replica 3
--        ↑               ↑               ↑
--   Dashboard        Analytics        API Read
--
-- Cấu hình trong application (Node.js + Sequelize ví dụ):
-- const sequelize = new Sequelize({
--   replication: {
--     read: [
--       { host: 'replica-1.db.internal', port: 5432 },
--       { host: 'replica-2.db.internal', port: 5432 },
--     ],
--     write: { host: 'primary.db.internal', port: 5432 },
--   },
--   pool: { max: 50, min: 5, idle: 10000 }
-- });


-- ============================================================================
-- 9. MONITORING & EXPLAIN — Phân tích query thực tế
-- ============================================================================

-- LUÔN chạy EXPLAIN ANALYZE trước khi deploy query mới
EXPLAIN (ANALYZE, BUFFERS, FORMAT TEXT)
SELECT event_type, COUNT(*)
FROM events
WHERE created_at >= '2026-05-21' AND created_at < '2026-05-22'
GROUP BY event_type;

-- Kết quả mong muốn:
-- ✅ "Partition Pruning" xuất hiện → chỉ quét 1 partition
-- ✅ "Index Scan" hoặc "Index Only Scan" → dùng index
-- ✅ "Bitmap Index Scan" → OK cho multi-condition
-- ❌ "Seq Scan" trên bảng lớn → CẦN TỐI ƯU

-- Tìm slow query trong PostgreSQL
SELECT query, calls, mean_exec_time, total_exec_time
FROM pg_stat_statements
ORDER BY mean_exec_time DESC
LIMIT 20;

-- Kiểm tra index nào không được dùng (nên xóa để giảm overhead write)
SELECT indexrelname, idx_scan
FROM pg_stat_user_indexes
WHERE idx_scan = 0 AND schemaname = 'public'
ORDER BY pg_relation_size(indexrelid) DESC;


-- ============================================================================
-- 10. KHI NÀO CẦN THOÁT KHỎI SQL? (Thực tế doanh nghiệp)
-- ============================================================================
--
-- | Kịch bản                        | Giải pháp phổ biến          |
-- |----------------------------------|-----------------------------|
-- | Event logging thuần túy          | Kafka + ClickHouse          |
-- | Phân tích real-time              | Apache Druid, ClickHouse    |
-- | Time-series metrics              | TimescaleDB, InfluxDB       |
-- | Full-text search trên event      | Elasticsearch               |
-- | > 1 tỷ records/ngày             | ClickHouse + S3             |
-- | Vẫn muốn SQL + scale tốt        | CockroachDB, TiDB, Citus   |
--
-- ClickHouse: Yandex phát triển, xử lý hàng tỷ row/giây
-- Shopee, VNG, nhiều công ty VN đang dùng cho analytics
--
-- CREATE TABLE events ON CLUSTER '{cluster}' (
--     event_date   Date,
--     event_type   LowCardinality(String),
--     user_id      UInt64,
--     payload      String,
--     created_at   DateTime
-- ) ENGINE = MergeTree()
-- PARTITION BY event_date
-- ORDER BY (event_type, user_id, created_at)
-- TTL event_date + INTERVAL 90 DAY;


-- ============================================================================
-- TÓM TẮT: CHECKLIST TRIỂN KHAI THỰC TẾ
-- ============================================================================
--
-- Ưu tiên từ trên xuống (ROI cao nhất trước):
--
-- 1. ✅ Partition theo ngày          — Giảm 95% dữ liệu cần quét
-- 2. ✅ Index đúng cột               — Từ Seq Scan → Index Scan
-- 3. ✅ Viết query đúng              — Tránh function trên WHERE column
-- 4. ✅ Batch insert                  — Giảm 100x overhead write
-- 5. ✅ Summary table / Mat. View    — Dashboard không query raw data
-- 6. ✅ Connection pooling            — PgBouncer / ProxySQL
-- 7. ✅ Redis cache                   — Giảm load DB cho hot data
-- 8. ✅ Read replica                  — Tách read/write traffic
-- 9. ✅ Data lifecycle                — Drop partition cũ, archive S3
-- 10.✅ Monitor + EXPLAIN             — Phát hiện slow query sớm
--
-- Nếu vẫn không đủ → chuyển sang ClickHouse hoặc TimescaleDB
-- ============================================================================

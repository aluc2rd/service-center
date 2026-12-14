-- ============================================================================
-- Сервисный центр. Актуальный набор демонстрационных данных.
-- Загружается после schema.sql.
-- ============================================================================

BEGIN;

-- Загрузка демонстрационного снимка: FK проверяются после полной вставки.
SET session_replication_role = replica;

TRUNCATE TABLE refund,
               payment,
               installed_part,
               performed_work,
               repair_order,
               part,
               work_type,
               request_status,
               employee,
               client,
               device,
               device_model,
               device_type
    RESTART IDENTITY CASCADE;

--
-- PostgreSQL database dump
--


-- Dumped from database version 18.6
-- Dumped by pg_dump version 18.6

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Data for Name: client; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.client OVERRIDING SYSTEM VALUE VALUES (1, 'a.petrov@mail.ru', 'Петров', 'Алексей', 'Иванович', '+79211234567', '2026-03-12 20:42:00+04', 'Санкт-Петербург');
INSERT INTO public.client OVERRIDING SYSTEM VALUE VALUES (2, 'olga.s@gmail.com', 'Смирнова', 'Ольга', 'Павловна', '+79031234567', '2026-04-02 09:15:00+04', 'Москва');
INSERT INTO public.client OVERRIDING SYSTEM VALUE VALUES (3, 'ivanov_d@yandex.ru', 'Иванов', 'Дмитрий', 'Сергеевич', '+79161234567', '2026-05-18 22:03:00+04', 'Москва');
INSERT INTO public.client OVERRIDING SYSTEM VALUE VALUES (4, 'm.sidorova@list.ru', 'Сидорова', 'Мария', 'Николаевна', '+79271234567', '2026-06-01 13:30:00+04', 'Казань');
INSERT INTO public.client OVERRIDING SYSTEM VALUE VALUES (5, 'mikhail.k@outlook.com', 'Кузнецов', 'Михаил', 'Андреевич', '+79051234567', '2026-06-20 18:55:00+04', 'Нижний Новгород');
INSERT INTO public.client OVERRIDING SYSTEM VALUE VALUES (6, 't.vasilieva@mail.ru', 'Васильева', 'Татьяна', 'Игоревна', '+79171234567', '2026-07-15 11:08:00+04', 'Самара');
INSERT INTO public.client OVERRIDING SYSTEM VALUE VALUES (7, 'egor.moroz@icloud.com', 'Морозов', 'Егор', NULL, '+79991234567', '2026-09-20 23:47:00+04', 'Москва');
INSERT INTO public.client OVERRIDING SYSTEM VALUE VALUES (8, 'n.volkova@bk.ru', 'Волкова', 'Наталья', 'Дмитриевна', '+79261234567', '2026-07-15 15:22:00+04', 'Москва');
INSERT INTO public.client OVERRIDING SYSTEM VALUE VALUES (9, 'k.vasiliev@mail.ru', 'Васильев', 'Константин', 'Олегович', '+79211234568', '2026-10-01 11:00:00+04', 'Санкт-Петербург');
INSERT INTO public.client OVERRIDING SYSTEM VALUE VALUES (10, 'a.smirnov@gmail.com', 'Смирнов', 'Андрей', 'Петрович', '+79031234568', '2026-10-15 15:30:00+04', 'Москва');
INSERT INTO public.client OVERRIDING SYSTEM VALUE VALUES (11, 'a.novikov@yandex.ru', 'Новиков', 'Артем', 'Владимирович', '+79001234567', '2026-11-01 10:00:00+04', 'Москва');
INSERT INTO public.client OVERRIDING SYSTEM VALUE VALUES (13, 'fedorova.anna@example.ru', 'Фёдорова', 'Анна', 'Сергеевна', '+79990001122', '2026-12-02 14:06:11.178956+04', 'Екатеринбург');
INSERT INTO public.client OVERRIDING SYSTEM VALUE VALUES (14, 'tikhonov.pavel@example.ru', 'Тихонов', 'Павел', 'Викторович', '+79990003344', '2026-12-02 14:06:11.212002+04', 'Новосибирск');
INSERT INTO public.client OVERRIDING SYSTEM VALUE VALUES (15, 'lebedeva.irina@example.ru', 'Лебедева', 'Ирина', 'Олеговна', '+79990005566', '2026-12-02 14:06:11.228192+04', 'Краснодар');


--
-- Data for Name: device_type; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.device_type OVERRIDING SYSTEM VALUE VALUES (1, 'Смартфон');
INSERT INTO public.device_type OVERRIDING SYSTEM VALUE VALUES (2, 'Ноутбук');
INSERT INTO public.device_type OVERRIDING SYSTEM VALUE VALUES (3, 'Планшет');
INSERT INTO public.device_type OVERRIDING SYSTEM VALUE VALUES (4, 'Смарт-часы');
INSERT INTO public.device_type OVERRIDING SYSTEM VALUE VALUES (5, 'Беспроводные наушники');


--
-- Data for Name: device_model; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (1, 1, 'iPhone 13', 'Apple', 2021);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (2, 1, 'Galaxy S22', 'Samsung', 2022);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (3, 1, 'Redmi Note 12', 'Xiaomi', 2023);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (4, 2, 'ThinkPad T480', 'Lenovo', 2018);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (5, 2, 'LTE 286', 'Compaq', 1990);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (6, 3, 'iPad Air 4', 'Apple', 2020);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (7, 4, 'Watch Series 8', 'Apple', 2022);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (8, 5, 'AirPods Pro 2', 'Apple', 2022);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (9, 1, 'iPhone 14', 'Apple', 2022);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (10, 1, 'Galaxy S23', 'Samsung', 2023);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (11, 1, 'Pixel 7', 'Google', 2022);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (12, 2, 'ThinkPad X1 Carbon', 'Lenovo', 2022);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (13, 2, 'ProBook 450 G9', 'HP', 2022);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (14, 2, 'Latitude 5430', 'Dell', 2022);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (15, 3, 'Galaxy Tab S8', 'Samsung', 2022);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (16, 3, 'Tab P11', 'Lenovo', 2021);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (17, 3, 'MatePad 11', 'Huawei', 2021);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (18, 4, 'Galaxy Watch 5', 'Samsung', 2022);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (19, 4, 'Forerunner 255', 'Garmin', 2022);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (20, 4, 'Mi Band 7', 'Xiaomi', 2022);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (21, 5, 'Galaxy Buds 2', 'Samsung', 2021);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (22, 5, 'WF-1000XM4', 'Sony', 2021);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (23, 5, 'Tune 230NC', 'JBL', 2022);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (24, 1, 'iPhone 15', 'Apple', 2023);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (25, 1, 'iPhone 15 Pro', 'Apple', 2023);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (26, 1, 'iPhone SE 3', 'Apple', 2022);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (27, 1, 'Galaxy S21', 'Samsung', 2021);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (28, 1, 'Galaxy S24', 'Samsung', 2024);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (29, 1, 'Galaxy A54', 'Samsung', 2023);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (30, 1, 'Xiaomi 13', 'Xiaomi', 2023);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (31, 1, 'Xiaomi 14', 'Xiaomi', 2024);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (32, 1, 'Redmi Note 13', 'Xiaomi', 2024);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (33, 1, 'Pixel 8', 'Google', 2023);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (34, 1, 'Pixel 8 Pro', 'Google', 2023);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (35, 1, 'OnePlus 11', 'OnePlus', 2023);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (36, 1, 'OnePlus 12', 'OnePlus', 2024);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (37, 1, 'Huawei P60', 'Huawei', 2023);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (38, 1, 'Honor Magic 5', 'Honor', 2023);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (39, 1, 'Nothing Phone (2)', 'Nothing', 2023);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (40, 2, 'ThinkPad X1 Yoga', 'Lenovo', 2022);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (41, 2, 'ThinkPad E14', 'Lenovo', 2023);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (42, 2, 'IdeaPad 3', 'Lenovo', 2021);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (43, 2, 'MacBook Pro 14 M3', 'Apple', 2023);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (44, 2, 'MacBook Air M1', 'Apple', 2020);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (45, 2, 'Pavilion 15', 'HP', 2022);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (46, 2, 'EliteBook 840 G9', 'HP', 2022);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (47, 2, 'Inspiron 15 3520', 'Dell', 2022);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (48, 2, 'XPS 13 9315', 'Dell', 2022);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (49, 2, 'Zenbook 14 OLED', 'ASUS', 2023);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (50, 2, 'Vivobook 15', 'ASUS', 2022);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (51, 2, 'Aspire 5', 'Acer', 2022);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (52, 2, 'Swift 3', 'Acer', 2021);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (53, 2, 'Galaxy Book3', 'Samsung', 2023);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (54, 2, 'Surface Laptop 5', 'Microsoft', 2022);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (55, 2, 'Yoga Slim 7', 'Lenovo', 2022);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (56, 2, 'Prestige 14', 'MSI', 2022);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (57, 3, 'iPad Pro 11 M2', 'Apple', 2022);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (58, 3, 'iPad 10', 'Apple', 2022);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (59, 3, 'iPad mini 6', 'Apple', 2021);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (60, 3, 'Galaxy Tab S9', 'Samsung', 2023);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (61, 3, 'Galaxy Tab A8', 'Samsung', 2021);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (62, 3, 'Galaxy Tab S6 Lite', 'Samsung', 2022);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (63, 3, 'Tab M10 Plus', 'Lenovo', 2022);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (64, 3, 'Yoga Tab 13', 'Lenovo', 2021);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (65, 3, 'MatePad Pro 11', 'Huawei', 2022);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (66, 3, 'MatePad SE 10.4', 'Huawei', 2022);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (67, 3, 'Xiaomi Pad 5', 'Xiaomi', 2021);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (68, 3, 'Redmi Pad', 'Xiaomi', 2022);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (69, 3, 'Surface Pro 9', 'Microsoft', 2022);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (70, 3, 'Surface Go 3', 'Microsoft', 2021);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (71, 3, 'Pixel Tablet', 'Google', 2023);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (72, 3, 'OnePlus Pad', 'OnePlus', 2023);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (73, 3, 'Realme Pad X', 'Realme', 2022);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (74, 3, 'Nokia T20', 'Nokia', 2021);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (75, 4, 'Apple Watch SE 2', 'Apple', 2022);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (76, 4, 'Apple Watch Ultra', 'Apple', 2022);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (77, 4, 'Apple Watch Series 9', 'Apple', 2023);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (78, 4, 'Galaxy Watch 6', 'Samsung', 2023);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (79, 4, 'Galaxy Watch 4', 'Samsung', 2021);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (80, 4, 'Galaxy Watch 6 Classic', 'Samsung', 2023);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (81, 4, 'Venu 2', 'Garmin', 2021);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (82, 4, 'Fenix 7', 'Garmin', 2022);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (83, 4, 'Instinct 2', 'Garmin', 2022);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (84, 4, 'Watch GT 3', 'Huawei', 2021);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (85, 4, 'Watch Fit 2', 'Huawei', 2022);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (86, 4, 'GTR 4', 'Amazfit', 2022);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (87, 4, 'Bip 3', 'Amazfit', 2022);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (88, 4, 'Watch S1', 'Xiaomi', 2021);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (89, 4, 'Redmi Watch 3', 'Xiaomi', 2023);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (90, 4, 'Versa 4', 'Fitbit', 2022);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (91, 4, 'Charge 5', 'Fitbit', 2021);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (92, 4, 'Pacer Pro', 'Polar', 2022);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (93, 5, 'AirPods 3', 'Apple', 2021);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (94, 5, 'AirPods Pro 1', 'Apple', 2019);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (95, 5, 'AirPods 2', 'Apple', 2019);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (96, 5, 'Galaxy Buds 2 Pro', 'Samsung', 2022);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (97, 5, 'Galaxy Buds FE', 'Samsung', 2023);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (98, 5, 'Galaxy Buds Live', 'Samsung', 2020);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (99, 5, 'WF-1000XM5', 'Sony', 2023);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (100, 5, 'LinkBuds S', 'Sony', 2022);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (101, 5, 'WF-C700N', 'Sony', 2023);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (102, 5, 'FreeBuds 5i', 'Huawei', 2023);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (103, 5, 'FreeBuds Pro 2', 'Huawei', 2022);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (104, 5, 'Redmi Buds 4 Pro', 'Xiaomi', 2022);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (105, 5, 'Xiaomi Buds 3', 'Xiaomi', 2021);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (106, 5, 'Tune Flex', 'JBL', 2022);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (107, 5, 'Live Pro 2', 'JBL', 2022);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (108, 5, 'QuietComfort Earbuds II', 'Bose', 2022);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (109, 5, 'Momentum True Wireless 3', 'Sennheiser', 2022);
INSERT INTO public.device_model OVERRIDING SYSTEM VALUE VALUES (110, 5, 'Beats Studio Buds', 'Beats', 2021);


--
-- Data for Name: device; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.device OVERRIDING SYSTEM VALUE VALUES (1, 'FVFXC1ABCD01', 1, 2021, 'Сколы на корпусе');
INSERT INTO public.device OVERRIDING SYSTEM VALUE VALUES (2, 'RF8M21QWXYZK', 2, 2022, NULL);
INSERT INTO public.device OVERRIDING SYSTEM VALUE VALUES (3, NULL, 3, 2023, 'Серийный номер не читается после замены задней крышки');
INSERT INTO public.device OVERRIDING SYSTEM VALUE VALUES (4, NULL, 3, 2023, 'Номер стёрт при эксплуатации');
INSERT INTO public.device OVERRIDING SYSTEM VALUE VALUES (5, 'PF3KHX7701', 4, 2019, NULL);
INSERT INTO public.device OVERRIDING SYSTEM VALUE VALUES (6, 'CPQ-LTE-0042', 5, 1990, 'Ретро-ноутбук, коллекционный экземпляр');
INSERT INTO public.device OVERRIDING SYSTEM VALUE VALUES (7, 'DMPX94QR21', 6, 2021, NULL);
INSERT INTO public.device OVERRIDING SYSTEM VALUE VALUES (8, 'GH2XW1KL08', 7, 2023, NULL);
INSERT INTO public.device OVERRIDING SYSTEM VALUE VALUES (9, 'AP299120XL', 8, 2023, 'Комплектность: зарядный кейс и оба наушника');
INSERT INTO public.device OVERRIDING SYSTEM VALUE VALUES (10, 'F2H88QX310', 4, NULL, 'Корпоративный ноутбук, год выпуска не указан');
INSERT INTO public.device OVERRIDING SYSTEM VALUE VALUES (11, 'C39XX8812K', 1, 2022, NULL);
INSERT INTO public.device OVERRIDING SYSTEM VALUE VALUES (12, 'SN-IP13-NEW', 1, 2021, 'Новое устройство для тестов');
INSERT INTO public.device OVERRIDING SYSTEM VALUE VALUES (13, 'SN-T480-NEW', 4, 2018, NULL);
INSERT INTO public.device OVERRIDING SYSTEM VALUE VALUES (14, NULL, 6, 2020, 'Планшет без серийного номера');
INSERT INTO public.device OVERRIDING SYSTEM VALUE VALUES (15, 'SN-IP14-DEMO-01', 9, 2023, 'Новый iPhone 14, поступил с треснувшим дисплеем');
INSERT INTO public.device OVERRIDING SYSTEM VALUE VALUES (16, 'SN-S23-DEMO-01', 10, 2023, 'Galaxy S23, повреждён разъём зарядки');


--
-- Data for Name: employee; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.employee OVERRIDING SYSTEM VALUE VALUES (1, 'T-001', 'Соколова', 'Ирина', 'менеджер по приёмке', '+79161110001', '2019-03-04', true);
INSERT INTO public.employee OVERRIDING SYSTEM VALUE VALUES (2, 'T-002', 'Громов', 'Павел', 'менеджер по приёмке', '+79161110002', '2021-08-16', true);
INSERT INTO public.employee OVERRIDING SYSTEM VALUE VALUES (3, 'T-003', 'Фёдоров', 'Артём', 'инженер по смартфонам', '+79161110003', '2018-06-01', true);
INSERT INTO public.employee OVERRIDING SYSTEM VALUE VALUES (4, 'T-011', 'Лапин', 'Сергей', 'инженер по ноутбукам', NULL, '2015-10-12', false);
INSERT INTO public.employee OVERRIDING SYSTEM VALUE VALUES (5, 'T-004', 'Ким', 'Даниил', 'инженер-электронщик', '+79161110005', '2022-02-07', true);
INSERT INTO public.employee OVERRIDING SYSTEM VALUE VALUES (6, 'T-005', 'Орлова', 'Анна', NULL, '+79161110006', '2023-09-01', true);
INSERT INTO public.employee OVERRIDING SYSTEM VALUE VALUES (7, 'T-006', 'Белов', 'Иван', 'инженер по планшетам', '+79161110007', '2024-01-10', true);
INSERT INTO public.employee OVERRIDING SYSTEM VALUE VALUES (8, 'T-007', 'Чернова', 'Елена', 'инженер по смартфонам', '+79161110008', '2024-05-20', true);


--
-- Data for Name: part; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.part OVERRIDING SYSTEM VALUE VALUES (2, 'BAT-GS22', 'Аккумулятор Galaxy S22', 2200.00, 0, '2026-09-01', 60);
INSERT INTO public.part OVERRIDING SYSTEM VALUE VALUES (3, 'BAT-IP13', 'Аккумулятор iPhone 13', 3100.00, 4, '2026-09-01', 60);
INSERT INTO public.part OVERRIDING SYSTEM VALUE VALUES (4, 'KEY-T480-RU', 'Клавиатура ThinkPad T480, русская раскладка', 2800.00, 1, '2026-08-15', 30);
INSERT INTO public.part OVERRIDING SYSTEM VALUE VALUES (5, 'FLEX-ANPP2-L', 'Шлейф разъёма зарядки AirPods Pro 2 (левый)', 900.00, 3, NULL, 0);
INSERT INTO public.part OVERRIDING SYSTEM VALUE VALUES (6, 'SCR-IPA4', 'Стекло экрана iPad Air 4', 4200.00, 2, '2026-09-01', 90);
INSERT INTO public.part OVERRIDING SYSTEM VALUE VALUES (7, 'GLS-PROT-UNI', 'Защитное стекло универсальное (в подарок к ремонту)', 0.00, 15, '2026-09-01', 0);
INSERT INTO public.part OVERRIDING SYSTEM VALUE VALUES (8, 'MB-T480-I7', 'Системная плата ThinkPad T480 (Core i7)', 15900.00, 0, NULL, 30);
INSERT INTO public.part OVERRIDING SYSTEM VALUE VALUES (9, 'BAT-APW8', 'Аккумулятор Apple Watch Series 8', 2750.00, 0, NULL, 30);
INSERT INTO public.part OVERRIDING SYSTEM VALUE VALUES (10, 'DSP-RN12', 'Дисплейный модуль Redmi Note 12', 3900.00, 0, NULL, 30);
INSERT INTO public.part OVERRIDING SYSTEM VALUE VALUES (11, 'TCH-GS22', 'Тачскрин Samsung Galaxy S22', 4500.00, 5, NULL, 30);
INSERT INTO public.part OVERRIDING SYSTEM VALUE VALUES (12, 'BIOS-TP480', 'Микросхема BIOS ThinkPad T480', 2000.00, 2, NULL, 30);
INSERT INTO public.part OVERRIDING SYSTEM VALUE VALUES (1, 'DSP-IP13-OLED', 'Дисплейный модуль iPhone 13 (OLED)', 12500.00, 2, '2026-09-01', 90);
INSERT INTO public.part OVERRIDING SYSTEM VALUE VALUES (13, 'DSP-IP14-OLED', 'Дисплейный модуль iPhone 14 (OLED)', 14500.00, 3, NULL, 90);
INSERT INTO public.part OVERRIDING SYSTEM VALUE VALUES (14, 'BAT-IP14', 'Аккумулятор iPhone 14', 3500.00, 5, NULL, 60);
INSERT INTO public.part OVERRIDING SYSTEM VALUE VALUES (15, 'TCH-RN12', 'Тачскрин Redmi Note 12', 3200.00, 4, NULL, 30);
INSERT INTO public.part OVERRIDING SYSTEM VALUE VALUES (16, 'BAT-RN12', 'Аккумулятор Redmi Note 12', 2400.00, 6, NULL, 60);
INSERT INTO public.part OVERRIDING SYSTEM VALUE VALUES (17, 'CAM-GS23', 'Модуль камеры Galaxy S23', 5200.00, 2, NULL, 90);
INSERT INTO public.part OVERRIDING SYSTEM VALUE VALUES (18, 'DSP-GS23', 'Дисплейный модуль Galaxy S23 (OLED)', 13500.00, 1, NULL, 90);
INSERT INTO public.part OVERRIDING SYSTEM VALUE VALUES (19, 'BAT-S23', 'Аккумулятор Galaxy S23', 2800.00, 5, NULL, 60);
INSERT INTO public.part OVERRIDING SYSTEM VALUE VALUES (20, 'FLEX-IP13-CH', 'Шлейф зарядки iPhone 13', 1200.00, 4, NULL, 30);
INSERT INTO public.part OVERRIDING SYSTEM VALUE VALUES (21, 'SPEAKER-IP13', 'Динамик iPhone 13', 1800.00, 2, NULL, 30);
INSERT INTO public.part OVERRIDING SYSTEM VALUE VALUES (22, 'GLASS-IP14', 'Защитное стекло iPhone 14', 900.00, 10, NULL, 0);
INSERT INTO public.part OVERRIDING SYSTEM VALUE VALUES (23, 'KEY-T480-US', 'Клавиатура ThinkPad T480, US', 2800.00, 2, NULL, 30);
INSERT INTO public.part OVERRIDING SYSTEM VALUE VALUES (24, 'BAT-T480', 'Аккумулятор ThinkPad T480', 4200.00, 3, NULL, 60);
INSERT INTO public.part OVERRIDING SYSTEM VALUE VALUES (25, 'SSD-512', 'SSD 512 ГБ SATA', 4500.00, 4, NULL, 90);
INSERT INTO public.part OVERRIDING SYSTEM VALUE VALUES (26, 'FAN-T480', 'Кулер ThinkPad T480', 2200.00, 3, NULL, 30);
INSERT INTO public.part OVERRIDING SYSTEM VALUE VALUES (27, 'LCD-T480', 'Матрица ThinkPad T480 14"', 8900.00, 1, NULL, 90);
INSERT INTO public.part OVERRIDING SYSTEM VALUE VALUES (28, 'MB-T480-I5', 'Системная плата ThinkPad T480 (Core i5)', 12000.00, 1, NULL, 30);
INSERT INTO public.part OVERRIDING SYSTEM VALUE VALUES (29, 'CHG-T480', 'Разъём питания ThinkPad T480', 2500.00, 3, NULL, 30);
INSERT INTO public.part OVERRIDING SYSTEM VALUE VALUES (30, 'KEY-X1C', 'Клавиатура ThinkPad X1 Carbon', 4200.00, 2, NULL, 30);
INSERT INTO public.part OVERRIDING SYSTEM VALUE VALUES (31, 'DSP-IPA4', 'Дисплейный модуль iPad Air 4', 7900.00, 2, NULL, 90);
INSERT INTO public.part OVERRIDING SYSTEM VALUE VALUES (32, 'BAT-IPA4', 'Аккумулятор iPad Air 4', 3300.00, 3, NULL, 60);
INSERT INTO public.part OVERRIDING SYSTEM VALUE VALUES (33, 'TCH-IPA4', 'Тачскрин iPad Air 4', 6200.00, 2, NULL, 90);
INSERT INTO public.part OVERRIDING SYSTEM VALUE VALUES (34, 'GLASS-IPA4', 'Защитное стекло iPad Air 4', 1400.00, 8, NULL, 0);
INSERT INTO public.part OVERRIDING SYSTEM VALUE VALUES (35, 'DSP-APW8', 'Дисплейный модуль Apple Watch Series 8', 5200.00, 2, NULL, 90);
INSERT INTO public.part OVERRIDING SYSTEM VALUE VALUES (36, 'STRAP-APW8', 'Ремешок Apple Watch Series 8', 1900.00, 6, NULL, 0);
INSERT INTO public.part OVERRIDING SYSTEM VALUE VALUES (37, 'GLASS-APW8', 'Защитное стекло Apple Watch Series 8', 1200.00, 5, NULL, 30);
INSERT INTO public.part OVERRIDING SYSTEM VALUE VALUES (38, 'CASE-APP2', 'Зарядный кейс AirPods Pro 2', 2900.00, 4, NULL, 30);
INSERT INTO public.part OVERRIDING SYSTEM VALUE VALUES (39, 'BAT-APP2-L', 'Аккумулятор AirPods Pro 2 (левый)', 1100.00, 5, NULL, 30);
INSERT INTO public.part OVERRIDING SYSTEM VALUE VALUES (40, 'BAT-APP2-R', 'Аккумулятор AirPods Pro 2 (правый)', 1100.00, 5, NULL, 30);
INSERT INTO public.part OVERRIDING SYSTEM VALUE VALUES (41, 'EARTIP-APP2', 'Амбушюры AirPods Pro 2 (комплект)', 500.00, 10, NULL, 0);
INSERT INTO public.part OVERRIDING SYSTEM VALUE VALUES (42, 'CLEAN-KIT', 'Комплект для чистки техники', 300.00, 20, NULL, 0);


--
-- Data for Name: request_status; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.request_status OVERRIDING SYSTEM VALUE VALUES (1, 'Принята');
INSERT INTO public.request_status OVERRIDING SYSTEM VALUE VALUES (2, 'На диагностике');
INSERT INTO public.request_status OVERRIDING SYSTEM VALUE VALUES (3, 'В ремонте');
INSERT INTO public.request_status OVERRIDING SYSTEM VALUE VALUES (4, 'Готова к выдаче');
INSERT INTO public.request_status OVERRIDING SYSTEM VALUE VALUES (5, 'Выдана');
INSERT INTO public.request_status OVERRIDING SYSTEM VALUE VALUES (6, 'Отменена');


--
-- Data for Name: repair_order; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.repair_order OVERRIDING SYSTEM VALUE VALUES (2, 2, 2, 5, 2, 3, NULL, '2026-07-15 13:40:00+04', 'онлайн', 'Быстро разряжается, хватает на полдня', 'Следов вскрытия нет', 'Износ аккумулятора 62 %, требуется замена', '2026-07-16', '2026-07-16 15:00:00+04');
INSERT INTO public.repair_order OVERRIDING SYSTEM VALUE VALUES (3, 3, 5, 5, 1, 4, NULL, '2026-06-10 10:30:00+04', 'в пункте', 'Не работают клавиши, залипает пробел', 'Потёртости корпуса, зарядное устройство в комплекте', 'Механический износ клавиатуры', '2026-06-12', '2026-06-11 19:20:00+04');
INSERT INTO public.repair_order OVERRIDING SYSTEM VALUE VALUES (4, 4, 7, 5, 2, 5, NULL, '2026-08-03 12:00:00+04', 'курьер', 'Треснуло стекло, изображение есть', 'Трещина от угла экрана, сенсор откликается', 'Требуется замена стекла дисплейного модуля', '2026-08-05', '2026-08-05 17:45:00+04');
INSERT INTO public.repair_order OVERRIDING SYSTEM VALUE VALUES (6, 6, 3, 3, 2, 3, NULL, '2026-09-21 11:05:00+04', 'онлайн', 'Не заряжается, кабель не фиксируется', 'Сколы на задней крышке', 'Выгорел разъём питания, требуется восстановление', '2026-09-25', NULL);
INSERT INTO public.repair_order OVERRIDING SYSTEM VALUE VALUES (7, 7, 4, 2, 1, NULL, NULL, '2026-09-22 14:45:00+04', 'в пункте', 'Перегревается и самопроизвольно перезагружается', 'Корпус без повреждений', NULL, '2026-09-24', NULL);
INSERT INTO public.repair_order OVERRIDING SYSTEM VALUE VALUES (10, 2, 10, 5, 1, 5, NULL, '2026-08-14 11:05:00+04', 'в пункте', 'Ноутбук не включается, вчера залили кофе', 'Следы жидкости на клавиатуре', 'Залитие: окислены контакты, клавиатура под замену', '2026-08-14', '2026-08-14 19:40:00+04');
INSERT INTO public.repair_order OVERRIDING SYSTEM VALUE VALUES (11, 3, 6, 5, 2, 4, NULL, '2026-06-25 12:30:00+04', 'в пункте', 'Не читает дискету, артефакты на экране', 'Ретро-ноутбук, принят как коллекционный экземпляр', 'Окислены контакты привода, требуется чистка и настройка ПО', '2026-07-10', '2026-07-08 16:00:00+04');
INSERT INTO public.repair_order OVERRIDING SYSTEM VALUE VALUES (13, 4, 7, 2, 2, NULL, NULL, '2026-09-22 19:05:00+04', 'курьер', 'Планшет не принимает заряд после замены стекла', 'Доставлен курьером, исполнитель ещё не назначен', NULL, '2026-09-26', NULL);
INSERT INTO public.repair_order OVERRIDING SYSTEM VALUE VALUES (14, 3, 6, 1, 2, NULL, 11, '2026-11-18 15:31:53.807215+04', 'онлайн', 'После ремонта не загружается установленная DOS-среда (гарантийное обращение)', NULL, NULL, '2026-11-20', NULL);
INSERT INTO public.repair_order OVERRIDING SYSTEM VALUE VALUES (16, 9, 12, 5, 1, 3, NULL, '2026-10-10 12:00:00+04', 'в пункте', 'Не реагирует на касания в нижней части экрана, требуется замена тачскрина', 'Следов вскрытия нет, комплект полный', 'Требуется замена тачскрина', '2026-10-12', '2026-10-12 17:00:00+04');
INSERT INTO public.repair_order OVERRIDING SYSTEM VALUE VALUES (18, 1, 12, 5, 1, 8, NULL, '2026-11-01 15:00:00+04', 'в пункте', 'После падения на асфальт разбилось защитное стекло и не работает сенсор', 'Разбит экран, корпус цел', 'Замена дисплейного модуля', '2026-11-03', '2026-11-03 19:00:00+04');
INSERT INTO public.repair_order OVERRIDING SYSTEM VALUE VALUES (19, 2, 2, 5, 2, 3, NULL, '2026-11-05 11:15:00+04', 'онлайн', 'Устройство быстро разряжается и выключается при нагрузке, нужна замена АКБ', 'Состояние хорошее', 'Износ аккумулятора', '2026-11-06', '2026-11-06 16:00:00+04');
INSERT INTO public.repair_order OVERRIDING SYSTEM VALUE VALUES (20, 10, 14, 1, 1, NULL, NULL, '2026-11-10 13:00:00+04', 'курьер', 'Планшет не включается после обновления операционной системы, завис на логотипе', 'Доставлен курьером', NULL, '2026-11-15', NULL);
INSERT INTO public.repair_order OVERRIDING SYSTEM VALUE VALUES (21, 9, 13, 2, 2, 7, NULL, '2026-11-12 17:45:00+04', 'в пункте', 'Ноутбук сильно греется и самопроизвольно выключается во время работы', 'Следы пыли в решетках радиатора', 'Засорение системы охлаждения', '2026-11-14', NULL);
INSERT INTO public.repair_order OVERRIDING SYSTEM VALUE VALUES (5, 5, 8, 4, 1, 6, NULL, '2026-09-19 16:20:00+04', 'в пункте', 'Часы не держат заряд сутки, разряжаются за три часа', 'Царапины на стекле, ремешок клиента', 'Износ аккумулятора, требуется замена', '2026-09-24', NULL);
INSERT INTO public.repair_order OVERRIDING SYSTEM VALUE VALUES (8, 8, 9, 6, 2, 5, NULL, '2026-08-20 18:10:00+04', 'онлайн', 'Не заряжается кейс наушников, индикатор зарядки не горит', 'Кейс с трещиной на петле', 'Кейс неремонтопригоден, клиент отказался от замены', '2026-08-22', NULL);
INSERT INTO public.repair_order OVERRIDING SYSTEM VALUE VALUES (15, 1, 11, 1, 2, NULL, NULL, '2026-11-18 15:31:53.807215+04', 'онлайн', 'Не работает кнопка питания, включается только от зарядки', NULL, NULL, '2026-11-21', NULL);
INSERT INTO public.repair_order OVERRIDING SYSTEM VALUE VALUES (12, 8, 9, 5, 1, 6, NULL, '2026-11-18 09:10:00+04', 'в пункте', 'Не заряжается кейс наушников, согласована замена разъёма', 'Повторное обращение после отменённой заявки', 'Неисправен разъём питания кейса, восстановим', '2026-11-19', '2026-11-18 11:55:00+04');
INSERT INTO public.repair_order OVERRIDING SYSTEM VALUE VALUES (17, 10, 13, 3, 2, 7, NULL, '2026-10-20 10:30:00+04', 'онлайн', 'Ноутбук не включается, черный экран, подозрение на проблему с BIOS или матрицей', 'Потёртости на крышке', 'Диагностика в процессе', '2026-10-25', NULL);
INSERT INTO public.repair_order OVERRIDING SYSTEM VALUE VALUES (9, 1, 1, 3, 1, 3, 1, '2026-08-30 13:00:00+04', 'в пункте', 'После замены экрана не работает датчик приближения (гарантийный случай)', 'Устройство принято по гарантийному обращению', 'Брак установленного дисплейного модуля, гарантийная замена', '2026-09-02', NULL);
INSERT INTO public.repair_order OVERRIDING SYSTEM VALUE VALUES (1, 1, 1, 3, 1, 3, NULL, '2026-07-02 11:15:00+04', 'в пункте', 'Не включается, разбит экран, трещины по всей площади стекла', 'Сколы на стекле, корпус без трещин', 'Неисправен дисплейный модуль, аккумулятор в норме', '2026-07-04', '2026-07-04 18:30:00+04');
INSERT INTO public.repair_order OVERRIDING SYSTEM VALUE VALUES (44, 14, 16, 2, 2, NULL, NULL, '2026-11-19 11:00:00+04', 'в пункте', 'Быстро разряжается аккумулятор, нагрев при зарядке', 'Потертости на рамке, комплект: кабель', NULL, '2026-11-22', NULL);
INSERT INTO public.repair_order OVERRIDING SYSTEM VALUE VALUES (46, 1, 1, 4, 5, NULL, NULL, '2026-11-21 11:00:00+04', 'онлайн', 'Не заряжается, разъём питания расшатан', 'Пыль в разъёме, комплект полный', NULL, '2026-11-24', NULL);
INSERT INTO public.repair_order OVERRIDING SYSTEM VALUE VALUES (48, 3, 5, 2, 7, NULL, NULL, '2026-11-23 11:00:00+04', 'курьер', 'Ноутбук не запускается, зависает на логотипе BIOS', 'Корпус цел, блок питания в комплекте', NULL, '2026-11-26', NULL);
INSERT INTO public.repair_order OVERRIDING SYSTEM VALUE VALUES (49, 4, 7, 4, 8, NULL, NULL, '2026-11-24 11:00:00+04', 'онлайн', 'Планшет не реагирует на касания после падения', 'Трещина на стекле, комплект: чехол', NULL, '2026-11-27', NULL);
INSERT INTO public.repair_order OVERRIDING SYSTEM VALUE VALUES (51, 6, 9, 2, 2, NULL, NULL, '2026-11-26 11:00:00+04', 'курьер', 'Не заряжается кейс наушников, индикатор не горит', 'Комплект: кейс, амбушюры', NULL, '2026-11-29', NULL);
INSERT INTO public.repair_order OVERRIDING SYSTEM VALUE VALUES (53, 8, 11, 4, 5, NULL, NULL, '2026-11-28 11:00:00+04', 'в пункте', 'Тихий динамик при звонках, после обновления ПО', 'Корпус цел, комплект полный', NULL, '2026-12-01', NULL);
INSERT INTO public.repair_order OVERRIDING SYSTEM VALUE VALUES (55, 10, 13, 1, 7, NULL, NULL, '2026-11-30 11:00:00+04', 'онлайн', 'Ноутбук медленно работает, требуется установка SSD', 'Корпус цел, блок питания в комплекте', NULL, '2026-12-03', NULL);
INSERT INTO public.repair_order OVERRIDING SYSTEM VALUE VALUES (56, 11, 14, 2, 8, NULL, NULL, '2026-12-01 11:00:00+04', 'в пункте', 'Планшет быстро разряжается, аккумулятор изношен', 'Потертости на корпусе, комплект: кабель', NULL, '2026-12-04', NULL);
INSERT INTO public.repair_order OVERRIDING SYSTEM VALUE VALUES (58, 14, 6, 1, 2, NULL, NULL, '2026-11-15 11:00:00+04', 'онлайн', 'Старый ноутбук, требуется установка SSD и настройка', 'Корпус потёрт, блок питания в комплекте', NULL, '2026-11-18', NULL);
INSERT INTO public.repair_order OVERRIDING SYSTEM VALUE VALUES (59, 15, 4, 2, 3, NULL, NULL, '2026-11-16 11:00:00+04', 'в пункте', 'Не работает сенсор после замены защитного стекла', 'Следы клея на рамке, комплект полный', NULL, '2026-11-19', NULL);
INSERT INTO public.repair_order OVERRIDING SYSTEM VALUE VALUES (60, 1, 15, 4, 5, NULL, NULL, '2026-11-17 11:00:00+04', 'курьер', 'Телефон быстро разряжается, аккумулятор требует замены', 'Корпус цел, комплект: кабель', NULL, '2026-11-20', NULL);
INSERT INTO public.repair_order OVERRIDING SYSTEM VALUE VALUES (62, 3, 5, 2, 7, NULL, NULL, '2026-11-19 11:00:00+04', 'курьер', 'Шумит кулер ноутбука, система перегревается', 'Следы пыли, комплект: блок питания', NULL, '2026-11-22', NULL);
INSERT INTO public.repair_order OVERRIDING SYSTEM VALUE VALUES (43, 13, 15, 3, 1, 1, NULL, '2026-11-18 11:00:00+04', 'онлайн', 'Треснул дисплей после падения, сенсор работает частично', 'Скол на углу корпуса, комплект полный', NULL, '2026-11-21', NULL);
INSERT INTO public.repair_order OVERRIDING SYSTEM VALUE VALUES (45, 15, 3, 3, 3, 3, NULL, '2026-11-20 11:00:00+04', 'курьер', 'Не держит заряд, выключается при нагрузке', 'Царапины на крышке, без чехла', NULL, '2026-11-23', NULL);
INSERT INTO public.repair_order OVERRIDING SYSTEM VALUE VALUES (47, 2, 2, 3, 6, 6, NULL, '2026-11-22 11:00:00+04', 'в пункте', 'Разбит экран, не работает сенсор в нижней части', 'Трещины по всей площади, комплект полный', NULL, '2026-11-25', NULL);
INSERT INTO public.repair_order OVERRIDING SYSTEM VALUE VALUES (50, 5, 8, 3, 1, 1, NULL, '2026-11-25 11:00:00+04', 'в пункте', 'Часы не показывают изображение, повреждён дисплей', 'Царапины на корпусе, ремешок в комплекте', NULL, '2026-11-28', NULL);
INSERT INTO public.repair_order OVERRIDING SYSTEM VALUE VALUES (52, 7, 10, 3, 3, 3, NULL, '2026-11-27 11:00:00+04', 'онлайн', 'Не работают несколько клавиш клавиатуры после залития', 'Следы жидкости, комплект: блок питания', NULL, '2026-11-30', NULL);
INSERT INTO public.repair_order OVERRIDING SYSTEM VALUE VALUES (54, 9, 12, 3, 6, 6, NULL, '2026-11-29 11:00:00+04', 'курьер', 'Разбит экран, не работает часть сенсора после падения', 'Сколы на корпусе, комплект полный', NULL, '2026-12-02', NULL);
INSERT INTO public.repair_order OVERRIDING SYSTEM VALUE VALUES (57, 13, 1, 3, 1, 1, NULL, '2026-12-01 11:00:00+04', 'курьер', 'Телефон выключается при нагрузке, аккумулятор изношен', 'Трещины на стекле, комплект полный', NULL, '2026-12-04', NULL);
INSERT INTO public.repair_order OVERRIDING SYSTEM VALUE VALUES (61, 2, 16, 3, 6, 6, NULL, '2026-11-18 11:00:00+04', 'онлайн', 'Не работает основная камера, повреждён модуль', 'Трещина на задней крышке, комплект полный', NULL, '2026-11-21', NULL);


--
-- Data for Name: installed_part; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.installed_part VALUES (3, 4, 1, 2800.00, '2026-06-11', 30, '2026-07-11');
INSERT INTO public.installed_part VALUES (1, 1, 1, 12500.00, '2026-07-03', 90, '2026-10-01');
INSERT INTO public.installed_part VALUES (1, 7, 1, 0.00, '2026-07-03', 0, '2026-07-03');
INSERT INTO public.installed_part VALUES (2, 2, 1, 2200.00, '2026-07-16', 60, '2026-09-14');
INSERT INTO public.installed_part VALUES (2, 7, 1, 0.00, '2026-07-16', 0, '2026-07-16');
INSERT INTO public.installed_part VALUES (4, 6, 1, 4200.00, '2026-08-04', 90, '2026-11-02');
INSERT INTO public.installed_part VALUES (4, 7, 1, 0.00, '2026-08-04', 0, '2026-08-04');
INSERT INTO public.installed_part VALUES (10, 4, 1, 2800.00, '2026-08-14', 30, '2026-09-13');
INSERT INTO public.installed_part VALUES (9, 1, 1, 0.00, '2026-09-21', 90, '2026-12-20');
INSERT INTO public.installed_part VALUES (5, 9, 1, 2750.00, '2026-09-22', 30, '2026-10-22');
INSERT INTO public.installed_part VALUES (12, 5, 1, 900.00, '2026-11-18', 0, '2026-11-18');
INSERT INTO public.installed_part VALUES (16, 11, 1, 4500.00, '2026-10-11', 30, '2026-11-10');
INSERT INTO public.installed_part VALUES (18, 1, 1, 12500.00, '2026-11-02', 90, '2027-01-31');
INSERT INTO public.installed_part VALUES (19, 3, 1, 3100.00, '2026-11-06', 60, '2027-01-05');
INSERT INTO public.installed_part VALUES (9, 2, 1, 2200.00, '2026-12-01', 60, '2027-01-30');
INSERT INTO public.installed_part VALUES (43, 13, 1, 14500.00, '2026-11-18', 90, '2027-02-16');
INSERT INTO public.installed_part VALUES (44, 19, 1, 2800.00, '2026-11-19', 60, '2027-01-18');
INSERT INTO public.installed_part VALUES (45, 16, 1, 2400.00, '2026-11-20', 60, '2027-01-19');
INSERT INTO public.installed_part VALUES (46, 20, 1, 1200.00, '2026-11-21', 30, '2026-12-21');
INSERT INTO public.installed_part VALUES (47, 11, 1, 4500.00, '2026-11-22', 30, '2026-12-22');
INSERT INTO public.installed_part VALUES (48, 12, 1, 2000.00, '2026-11-23', 30, '2026-12-23');
INSERT INTO public.installed_part VALUES (49, 33, 1, 6200.00, '2026-11-24', 90, '2027-02-22');
INSERT INTO public.installed_part VALUES (50, 35, 1, 5200.00, '2026-11-25', 90, '2027-02-23');
INSERT INTO public.installed_part VALUES (51, 38, 1, 2900.00, '2026-11-26', 30, '2026-12-26');
INSERT INTO public.installed_part VALUES (52, 23, 1, 2800.00, '2026-11-27', 30, '2026-12-27');
INSERT INTO public.installed_part VALUES (53, 21, 1, 1800.00, '2026-11-28', 30, '2026-12-28');
INSERT INTO public.installed_part VALUES (54, 1, 1, 12500.00, '2026-11-29', 90, '2027-02-27');
INSERT INTO public.installed_part VALUES (55, 25, 1, 4500.00, '2026-11-30', 90, '2027-02-28');
INSERT INTO public.installed_part VALUES (56, 32, 1, 3300.00, '2026-12-01', 60, '2027-01-30');
INSERT INTO public.installed_part VALUES (57, 3, 1, 3100.00, '2026-12-01', 60, '2027-01-30');
INSERT INTO public.installed_part VALUES (58, 25, 1, 4500.00, '2026-11-15', 90, '2027-02-13');
INSERT INTO public.installed_part VALUES (59, 15, 1, 3200.00, '2026-11-16', 30, '2026-12-16');
INSERT INTO public.installed_part VALUES (60, 14, 1, 3500.00, '2026-11-17', 60, '2027-01-16');
INSERT INTO public.installed_part VALUES (61, 17, 1, 5200.00, '2026-11-18', 90, '2027-02-16');
INSERT INTO public.installed_part VALUES (62, 26, 1, 2200.00, '2026-11-19', 30, '2026-12-19');


--
-- Data for Name: payment; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.payment OVERRIDING SYSTEM VALUE VALUES (1, 3, 1, '2026-06-11 19:25:00+04', 5800.00, 'наличные', 'окончательный расчёт');
INSERT INTO public.payment OVERRIDING SYSTEM VALUE VALUES (2, 1, 1, '2026-07-04 18:35:00+04', 17500.00, 'карта', 'окончательный расчёт');
INSERT INTO public.payment OVERRIDING SYSTEM VALUE VALUES (3, 11, 2, '2026-07-08 16:05:00+04', 1500.00, 'перевод', 'окончательный расчёт');
INSERT INTO public.payment OVERRIDING SYSTEM VALUE VALUES (4, 2, 2, '2026-07-15 14:00:00+04', 2000.00, 'перевод', 'предоплата');
INSERT INTO public.payment OVERRIDING SYSTEM VALUE VALUES (5, 2, 2, '2026-07-16 15:05:00+04', 2200.00, 'карта', 'окончательный расчёт');
INSERT INTO public.payment OVERRIDING SYSTEM VALUE VALUES (6, 4, 2, '2026-08-05 17:50:00+04', 9200.00, 'перевод', 'окончательный расчёт');
INSERT INTO public.payment OVERRIDING SYSTEM VALUE VALUES (7, 10, 1, '2026-08-14 19:45:00+04', 6300.00, 'наличные', 'окончательный расчёт');
INSERT INTO public.payment OVERRIDING SYSTEM VALUE VALUES (8, 8, 2, '2026-08-20 19:00:00+04', 500.00, 'карта', 'окончательный расчёт');
INSERT INTO public.payment OVERRIDING SYSTEM VALUE VALUES (9, 5, 1, '2026-09-19 16:30:00+04', 1000.00, 'карта', 'предоплата');
INSERT INTO public.payment OVERRIDING SYSTEM VALUE VALUES (10, 6, 2, '2026-11-18 15:31:53.807215+04', 2000.00, 'перевод', 'предоплата');
INSERT INTO public.payment OVERRIDING SYSTEM VALUE VALUES (11, 12, 1, '2026-11-18 15:31:53.807215+04', 4900.00, 'карта', 'окончательный расчёт');
INSERT INTO public.payment OVERRIDING SYSTEM VALUE VALUES (12, 16, 1, '2026-10-12 17:10:00+04', 4000.00, 'карта', 'окончательный расчёт');
INSERT INTO public.payment OVERRIDING SYSTEM VALUE VALUES (13, 18, 1, '2026-11-03 19:10:00+04', 17000.00, 'наличные', 'окончательный расчёт');
INSERT INTO public.payment OVERRIDING SYSTEM VALUE VALUES (14, 19, 2, '2026-11-06 16:10:00+04', 2000.00, 'перевод', 'окончательный расчёт');
INSERT INTO public.payment OVERRIDING SYSTEM VALUE VALUES (15, 17, 2, '2026-10-20 10:40:00+04', 1000.00, 'карта', 'предоплата');
INSERT INTO public.payment OVERRIDING SYSTEM VALUE VALUES (39, 43, 1, '2026-12-02 14:13:44.358206+04', 3000.00, 'карта', 'предоплата');
INSERT INTO public.payment OVERRIDING SYSTEM VALUE VALUES (40, 44, 2, '2026-12-02 14:13:44.474597+04', 700.00, 'наличные', 'предоплата');
INSERT INTO public.payment OVERRIDING SYSTEM VALUE VALUES (41, 45, 3, '2026-12-02 14:13:44.587908+04', 900.00, 'перевод', 'предоплата');
INSERT INTO public.payment OVERRIDING SYSTEM VALUE VALUES (42, 46, 5, '2026-12-02 14:13:44.703526+04', 1100.00, 'карта', 'предоплата');
INSERT INTO public.payment OVERRIDING SYSTEM VALUE VALUES (43, 47, 6, '2026-12-02 14:13:44.820071+04', 1300.00, 'наличные', 'предоплата');
INSERT INTO public.payment OVERRIDING SYSTEM VALUE VALUES (44, 48, 7, '2026-12-02 14:13:44.940644+04', 1500.00, 'перевод', 'предоплата');
INSERT INTO public.payment OVERRIDING SYSTEM VALUE VALUES (45, 49, 8, '2026-12-02 14:13:45.09427+04', 1700.00, 'карта', 'предоплата');
INSERT INTO public.payment OVERRIDING SYSTEM VALUE VALUES (46, 50, 1, '2026-12-02 14:13:45.208231+04', 1900.00, 'наличные', 'предоплата');
INSERT INTO public.payment OVERRIDING SYSTEM VALUE VALUES (47, 51, 2, '2026-12-02 14:13:45.325367+04', 2100.00, 'перевод', 'предоплата');
INSERT INTO public.payment OVERRIDING SYSTEM VALUE VALUES (48, 52, 3, '2026-12-02 14:13:45.441264+04', 2300.00, 'карта', 'предоплата');
INSERT INTO public.payment OVERRIDING SYSTEM VALUE VALUES (49, 53, 5, '2026-12-02 14:13:45.552035+04', 2500.00, 'наличные', 'предоплата');
INSERT INTO public.payment OVERRIDING SYSTEM VALUE VALUES (50, 54, 6, '2026-12-02 14:13:45.667576+04', 2700.00, 'перевод', 'предоплата');
INSERT INTO public.payment OVERRIDING SYSTEM VALUE VALUES (51, 55, 7, '2026-12-02 14:13:45.783922+04', 2900.00, 'карта', 'предоплата');
INSERT INTO public.payment OVERRIDING SYSTEM VALUE VALUES (52, 56, 8, '2026-12-02 14:13:45.897934+04', 3100.00, 'наличные', 'предоплата');
INSERT INTO public.payment OVERRIDING SYSTEM VALUE VALUES (53, 57, 1, '2026-12-02 14:13:46.012461+04', 3300.00, 'перевод', 'предоплата');
INSERT INTO public.payment OVERRIDING SYSTEM VALUE VALUES (54, 58, 2, '2026-12-02 14:13:46.127727+04', 3500.00, 'карта', 'предоплата');
INSERT INTO public.payment OVERRIDING SYSTEM VALUE VALUES (55, 59, 3, '2026-12-02 14:13:46.244803+04', 3700.00, 'наличные', 'предоплата');
INSERT INTO public.payment OVERRIDING SYSTEM VALUE VALUES (56, 60, 5, '2026-12-02 14:13:46.395333+04', 3900.00, 'перевод', 'предоплата');
INSERT INTO public.payment OVERRIDING SYSTEM VALUE VALUES (57, 61, 6, '2026-12-02 14:13:46.510463+04', 4100.00, 'карта', 'предоплата');
INSERT INTO public.payment OVERRIDING SYSTEM VALUE VALUES (58, 62, 7, '2026-12-02 14:13:46.624718+04', 4300.00, 'перевод', 'предоплата');


--
-- Data for Name: work_type; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.work_type OVERRIDING SYSTEM VALUE VALUES (1, 'Диагностика', 0.50, 500.00, 0);
INSERT INTO public.work_type OVERRIDING SYSTEM VALUE VALUES (3, 'Замена аккумулятора', 1.00, 1500.00, 60);
INSERT INTO public.work_type OVERRIDING SYSTEM VALUE VALUES (4, 'Чистка после залития', 3.00, 3000.00, 0);
INSERT INTO public.work_type OVERRIDING SYSTEM VALUE VALUES (5, 'Замена клавиатуры ноутбука', 1.50, 2500.00, 90);
INSERT INTO public.work_type OVERRIDING SYSTEM VALUE VALUES (6, 'Гарантийное обслуживание', 1.00, 0.00, 0);
INSERT INTO public.work_type OVERRIDING SYSTEM VALUE VALUES (7, 'Замена материнской платы ноутбука', 4.00, 8000.00, 90);
INSERT INTO public.work_type OVERRIDING SYSTEM VALUE VALUES (8, 'Восстановление разъёма питания', 2.50, 3500.00, 90);
INSERT INTO public.work_type OVERRIDING SYSTEM VALUE VALUES (9, 'Обновление ПО и настройка', 1.00, 1000.00, 90);
INSERT INTO public.work_type OVERRIDING SYSTEM VALUE VALUES (10, 'Замена тачскрина', 1.50, 3500.00, 90);
INSERT INTO public.work_type OVERRIDING SYSTEM VALUE VALUES (11, 'Прошивка BIOS', 1.00, 1500.00, 90);
INSERT INTO public.work_type OVERRIDING SYSTEM VALUE VALUES (2, 'Замена дисплейного модуля', 2.00, 4500.00, 90);
INSERT INTO public.work_type OVERRIDING SYSTEM VALUE VALUES (12, 'Замена камеры', 1.00, 3000.00, 90);
INSERT INTO public.work_type OVERRIDING SYSTEM VALUE VALUES (13, 'Замена динамика', 1.00, 1800.00, 90);
INSERT INTO public.work_type OVERRIDING SYSTEM VALUE VALUES (14, 'Замена кулера', 1.00, 2200.00, 30);
INSERT INTO public.work_type OVERRIDING SYSTEM VALUE VALUES (15, 'Установка SSD и перенос данных', 1.00, 2000.00, 90);


--
-- Data for Name: performed_work; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.performed_work VALUES (3, 1, '2026-06-10', 0.50, 500.00, NULL, 0, '2026-06-10');
INSERT INTO public.performed_work VALUES (3, 5, '2026-06-11', 1.50, 2500.00, 'Клавиатура русской раскладки с подсветкой', 90, '2026-09-09');
INSERT INTO public.performed_work VALUES (11, 1, '2026-06-25', 1.00, 500.00, 'Ретро-техника: повышенная трудоёмкость диагностики', 0, '2026-06-25');
INSERT INTO public.performed_work VALUES (11, 9, '2026-06-27', 2.00, 1000.00, 'Восстановлена загрузочная дискета, настроена DOS-среда', 90, '2026-09-25');
INSERT INTO public.performed_work VALUES (1, 1, '2026-07-02', 0.50, 500.00, NULL, 0, '2026-07-02');
INSERT INTO public.performed_work VALUES (1, 2, '2026-07-03', 2.00, 4500.00, 'Установлен оригинальный дисплейный модуль', 90, '2026-10-01');
INSERT INTO public.performed_work VALUES (2, 1, '2026-07-15', 0.50, 500.00, NULL, 0, '2026-07-15');
INSERT INTO public.performed_work VALUES (2, 3, '2026-07-16', 1.00, 1500.00, NULL, 60, '2026-09-14');
INSERT INTO public.performed_work VALUES (4, 1, '2026-08-03', 0.50, 500.00, NULL, 0, '2026-08-03');
INSERT INTO public.performed_work VALUES (4, 2, '2026-08-04', 2.50, 4500.00, 'Замена стекла выполняется в составе дисплейного модуля', 90, '2026-11-02');
INSERT INTO public.performed_work VALUES (10, 1, '2026-08-14', 0.50, 500.00, NULL, 0, '2026-08-14');
INSERT INTO public.performed_work VALUES (10, 4, '2026-08-14', 3.00, 3000.00, 'Залитие кофе, гарантия на работу не предоставляется', 0, '2026-08-14');
INSERT INTO public.performed_work VALUES (8, 1, '2026-08-20', 0.50, 500.00, 'Кейс неремонтопригоден, ремонт отменён', 0, '2026-08-20');
INSERT INTO public.performed_work VALUES (9, 6, '2026-08-30', 0.50, 0.00, 'Гарантийное обслуживание, клиенту не начисляется', 0, '2026-08-30');
INSERT INTO public.performed_work VALUES (9, 2, '2026-09-21', NULL, 0.00, 'Повторная замена модуля по гарантии, работа не завершена', 90, '2026-12-20');
INSERT INTO public.performed_work VALUES (5, 1, '2026-09-19', 0.50, 500.00, NULL, 0, '2026-09-19');
INSERT INTO public.performed_work VALUES (5, 3, '2026-09-22', 1.00, 1500.00, NULL, 60, '2026-11-21');
INSERT INTO public.performed_work VALUES (6, 1, '2026-09-21', 0.50, 500.00, NULL, 0, '2026-09-21');
INSERT INTO public.performed_work VALUES (6, 8, '2026-09-22', NULL, 3500.00, 'Работа не завершена, фактическое время не фиксировалось', 90, '2026-12-21');
INSERT INTO public.performed_work VALUES (12, 1, '2026-11-18', 0.50, 500.00, NULL, 0, '2026-11-18');
INSERT INTO public.performed_work VALUES (12, 8, '2026-11-18', 2.50, 3500.00, 'Замена разъёма зарядного кейса', 90, '2027-02-16');
INSERT INTO public.performed_work VALUES (16, 1, '2026-10-10', 0.50, 500.00, NULL, 0, '2026-10-10');
INSERT INTO public.performed_work VALUES (16, 10, '2026-10-11', 1.50, 3500.00, 'Установка нового тачскрина', 90, '2027-01-09');
INSERT INTO public.performed_work VALUES (17, 1, '2026-10-21', 1.00, 500.00, NULL, 0, '2026-10-21');
INSERT INTO public.performed_work VALUES (17, 5, '2026-10-22', 1.50, 2500.00, 'Замена клавиатуры', 90, '2027-01-20');
INSERT INTO public.performed_work VALUES (18, 1, '2026-11-01', 0.50, 500.00, NULL, 0, '2026-11-01');
INSERT INTO public.performed_work VALUES (18, 2, '2026-11-02', 2.00, 4500.00, 'Замена дисплейного модуля', 90, '2027-01-31');
INSERT INTO public.performed_work VALUES (19, 1, '2026-11-05', 0.50, 500.00, NULL, 0, '2026-11-05');
INSERT INTO public.performed_work VALUES (19, 3, '2026-11-06', 1.00, 1500.00, 'Замена аккумулятора', 60, '2027-01-05');
INSERT INTO public.performed_work VALUES (21, 1, '2026-11-13', 0.50, 500.00, NULL, 0, '2026-11-13');
INSERT INTO public.performed_work VALUES (43, 1, '2026-11-18', 0.50, 500.00, NULL, 0, '2026-11-18');
INSERT INTO public.performed_work VALUES (43, 2, '2026-11-18', 2.00, 4500.00, NULL, 90, '2027-02-16');
INSERT INTO public.performed_work VALUES (44, 1, '2026-11-19', 0.50, 500.00, NULL, 0, '2026-11-19');
INSERT INTO public.performed_work VALUES (44, 3, '2026-11-19', 1.00, 1500.00, NULL, 60, '2027-01-18');
INSERT INTO public.performed_work VALUES (45, 1, '2026-11-20', 0.50, 500.00, NULL, 0, '2026-11-20');
INSERT INTO public.performed_work VALUES (45, 3, '2026-11-20', 1.00, 1500.00, NULL, 60, '2027-01-19');
INSERT INTO public.performed_work VALUES (46, 1, '2026-11-21', 0.50, 500.00, NULL, 0, '2026-11-21');
INSERT INTO public.performed_work VALUES (46, 8, '2026-11-21', 2.50, 3500.00, NULL, 90, '2027-02-19');
INSERT INTO public.performed_work VALUES (47, 1, '2026-11-22', 0.50, 500.00, NULL, 0, '2026-11-22');
INSERT INTO public.performed_work VALUES (47, 10, '2026-11-22', 1.50, 3500.00, NULL, 90, '2027-02-20');
INSERT INTO public.performed_work VALUES (48, 1, '2026-11-23', 0.50, 500.00, NULL, 0, '2026-11-23');
INSERT INTO public.performed_work VALUES (48, 11, '2026-11-23', 1.00, 1500.00, NULL, 90, '2027-02-21');
INSERT INTO public.performed_work VALUES (49, 1, '2026-11-24', 0.50, 500.00, NULL, 0, '2026-11-24');
INSERT INTO public.performed_work VALUES (49, 10, '2026-11-24', 1.50, 3500.00, NULL, 90, '2027-02-22');
INSERT INTO public.performed_work VALUES (50, 1, '2026-11-25', 0.50, 500.00, NULL, 0, '2026-11-25');
INSERT INTO public.performed_work VALUES (50, 2, '2026-11-25', 2.00, 4500.00, NULL, 90, '2027-02-23');
INSERT INTO public.performed_work VALUES (51, 1, '2026-11-26', 0.50, 500.00, NULL, 0, '2026-11-26');
INSERT INTO public.performed_work VALUES (51, 8, '2026-11-26', 2.50, 3500.00, NULL, 90, '2027-02-24');
INSERT INTO public.performed_work VALUES (52, 1, '2026-11-27', 0.50, 500.00, NULL, 0, '2026-11-27');
INSERT INTO public.performed_work VALUES (52, 5, '2026-11-27', 1.50, 2500.00, NULL, 90, '2027-02-25');
INSERT INTO public.performed_work VALUES (53, 1, '2026-11-28', 0.50, 500.00, NULL, 0, '2026-11-28');
INSERT INTO public.performed_work VALUES (53, 13, '2026-11-28', 1.00, 1800.00, NULL, 90, '2027-02-26');
INSERT INTO public.performed_work VALUES (54, 1, '2026-11-29', 0.50, 500.00, NULL, 0, '2026-11-29');
INSERT INTO public.performed_work VALUES (54, 2, '2026-11-29', 2.00, 4500.00, NULL, 90, '2027-02-27');
INSERT INTO public.performed_work VALUES (55, 1, '2026-11-30', 0.50, 500.00, NULL, 0, '2026-11-30');
INSERT INTO public.performed_work VALUES (55, 15, '2026-11-30', 1.00, 2000.00, NULL, 90, '2027-02-28');
INSERT INTO public.performed_work VALUES (56, 1, '2026-12-01', 0.50, 500.00, NULL, 0, '2026-12-01');
INSERT INTO public.performed_work VALUES (56, 3, '2026-12-01', 1.00, 1500.00, NULL, 60, '2027-01-30');
INSERT INTO public.performed_work VALUES (57, 1, '2026-12-01', 0.50, 500.00, NULL, 0, '2026-12-01');
INSERT INTO public.performed_work VALUES (57, 3, '2026-12-01', 1.00, 1500.00, NULL, 60, '2027-01-30');
INSERT INTO public.performed_work VALUES (58, 1, '2026-11-15', 0.50, 500.00, NULL, 0, '2026-11-15');
INSERT INTO public.performed_work VALUES (58, 15, '2026-11-15', 1.00, 2000.00, NULL, 90, '2027-02-13');
INSERT INTO public.performed_work VALUES (59, 1, '2026-11-16', 0.50, 500.00, NULL, 0, '2026-11-16');
INSERT INTO public.performed_work VALUES (59, 10, '2026-11-16', 1.50, 3500.00, NULL, 90, '2027-02-14');
INSERT INTO public.performed_work VALUES (60, 1, '2026-11-17', 0.50, 500.00, NULL, 0, '2026-11-17');
INSERT INTO public.performed_work VALUES (60, 3, '2026-11-17', 1.00, 1500.00, NULL, 60, '2027-01-16');
INSERT INTO public.performed_work VALUES (61, 1, '2026-11-18', 0.50, 500.00, NULL, 0, '2026-11-18');
INSERT INTO public.performed_work VALUES (61, 12, '2026-11-18', 1.00, 3000.00, NULL, 90, '2027-02-16');
INSERT INTO public.performed_work VALUES (62, 1, '2026-11-19', 0.50, 500.00, NULL, 0, '2026-11-19');
INSERT INTO public.performed_work VALUES (62, 14, '2026-11-19', 1.00, 2200.00, NULL, 30, '2026-12-19');


--
-- Name: client_client_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.client_client_id_seq', 15, true);


--
-- Name: device_device_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.device_device_id_seq', 16, true);


--
-- Name: device_model_device_model_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.device_model_device_model_id_seq', 110, true);


--
-- Name: device_type_device_type_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.device_type_device_type_id_seq', 5, true);


--
-- Name: employee_employee_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.employee_employee_id_seq', 8, true);


--
-- Name: part_part_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.part_part_id_seq', 42, true);


--
-- Name: payment_payment_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.payment_payment_id_seq', 58, true);


--
-- Name: repair_order_repair_order_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.repair_order_repair_order_id_seq', 63, true);


--
-- Name: request_status_request_status_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.request_status_request_status_id_seq', 6, true);


--
-- Name: work_type_work_type_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.work_type_work_type_id_seq', 15, true);


--
-- PostgreSQL database dump complete
--


SET session_replication_role = origin;

COMMIT;

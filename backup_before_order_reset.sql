--
-- PostgreSQL database dump
--

\restrict CHB9Es38Z3BG2uIYFVU7ZSxVKdlYR6cHJ59TFtzhEVndSTYXtcKtOPAg58INDrk

-- Dumped from database version 15.20
-- Dumped by pg_dump version 15.20

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: pgcrypto; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA public;


--
-- Name: EXTENSION pgcrypto; Type: COMMENT; Schema: -; Owner: 
--

COMMENT ON EXTENSION pgcrypto IS 'cryptographic functions';


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: admin_users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.admin_users (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    email character varying(255) NOT NULL,
    password_hash character varying(255) NOT NULL,
    role character varying(20) DEFAULT 'admin'::character varying NOT NULL,
    full_name character varying(100),
    is_active boolean DEFAULT true,
    last_login_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


ALTER TABLE public.admin_users OWNER TO postgres;

--
-- Name: company_details; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.company_details (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    company_gstn character varying(15) NOT NULL,
    company_name character varying(200) NOT NULL,
    company_address text NOT NULL,
    company_email character varying(200),
    company_phone character varying(20),
    bank_name character varying(100),
    bank_ifsc character varying(20),
    bank_account_no character varying(50),
    support_email character varying(200),
    support_phone character varying(20),
    terms_conditions text,
    is_active boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


ALTER TABLE public.company_details OWNER TO postgres;

--
-- Name: contacts; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.contacts (
    reference_id character varying(50) NOT NULL,
    name character varying(100) NOT NULL,
    email character varying(255) NOT NULL,
    topic character varying(50) NOT NULL,
    message text NOT NULL,
    created_at timestamp with time zone DEFAULT now()
);


ALTER TABLE public.contacts OWNER TO postgres;

--
-- Name: invoices; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.invoices (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    order_id uuid,
    invoice_number character varying(50) NOT NULL,
    invoice_date timestamp with time zone DEFAULT now(),
    pdf_url text,
    company_gstn character varying(15) NOT NULL,
    generated_at timestamp with time zone DEFAULT now()
);


ALTER TABLE public.invoices OWNER TO postgres;

--
-- Name: order_items; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.order_items (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    order_id uuid,
    product_id uuid,
    variant character varying(50) NOT NULL,
    name character varying(150) NOT NULL,
    pack_option character varying(50) NOT NULL,
    pack_size integer NOT NULL,
    volume_value character varying(20) NOT NULL,
    volume_label character varying(20),
    volume_multiplier numeric(4,2) NOT NULL,
    quantity integer NOT NULL,
    unit_price integer NOT NULL,
    total_price integer NOT NULL,
    created_at timestamp with time zone DEFAULT now()
);


ALTER TABLE public.order_items OWNER TO postgres;

--
-- Name: orders; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.orders (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    order_number character varying(50) NOT NULL,
    customer_name character varying(100) NOT NULL,
    customer_email character varying(255) NOT NULL,
    customer_phone character varying(20) NOT NULL,
    status character varying(30) DEFAULT 'pending'::character varying,
    payment_status character varying(30) DEFAULT 'unpaid'::character varying,
    razorpay_order_id character varying(100),
    razorpay_payment_id character varying(100),
    razorpay_signature character varying(255),
    subtotal integer NOT NULL,
    discount integer DEFAULT 0,
    delivery_fee integer DEFAULT 0,
    taxable_amount integer NOT NULL,
    cgst_amount integer DEFAULT 0,
    sgst_amount integer DEFAULT 0,
    igst_amount integer DEFAULT 0,
    round_off integer DEFAULT 0,
    total integer NOT NULL,
    billing_address jsonb NOT NULL,
    shipping_address jsonb NOT NULL,
    place_of_supply character varying(30),
    customer_gstn character varying(15),
    notes text,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    estimated_delivery character varying(50)
);


ALTER TABLE public.orders OWNER TO postgres;

--
-- Name: pack_options; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.pack_options (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name character varying(50) NOT NULL,
    size integer NOT NULL,
    discount_pct integer DEFAULT 0,
    badge character varying(20),
    is_active boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT now()
);


ALTER TABLE public.pack_options OWNER TO postgres;

--
-- Name: payments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.payments (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    order_id uuid,
    razorpay_payment_id character varying(100),
    razorpay_order_id character varying(100),
    status character varying(30) NOT NULL,
    amount integer NOT NULL,
    created_at timestamp with time zone DEFAULT now()
);


ALTER TABLE public.payments OWNER TO postgres;

--
-- Name: pincode_zones; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.pincode_zones (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    pincode_prefix character varying(6) NOT NULL,
    zone character varying(30) NOT NULL,
    region_label character varying(100),
    delivery_fee integer DEFAULT 0,
    estimated_delivery character varying(50),
    is_active boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT now()
);


ALTER TABLE public.pincode_zones OWNER TO postgres;

--
-- Name: pr_applications; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.pr_applications (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    reference_id character varying(50) NOT NULL,
    creator_name character varying(100) NOT NULL,
    creator_email character varying(255) NOT NULL,
    creator_phone character varying(20),
    social_media_handles jsonb DEFAULT '{}'::jsonb NOT NULL,
    follower_count integer,
    category character varying(50),
    message text,
    status character varying(20) DEFAULT 'pending'::character varying NOT NULL,
    reviewed_by uuid,
    review_notes text,
    reviewed_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


ALTER TABLE public.pr_applications OWNER TO postgres;

--
-- Name: product_images; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.product_images (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    product_id uuid,
    image_url text NOT NULL,
    role character varying(20) DEFAULT 'cover'::character varying NOT NULL,
    alt_text character varying(200),
    sort_order integer DEFAULT 0,
    created_at timestamp with time zone DEFAULT now()
);


ALTER TABLE public.product_images OWNER TO postgres;

--
-- Name: products; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.products (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    variant character varying(50) NOT NULL,
    name character varying(150) NOT NULL,
    subtitle character varying(200),
    price integer NOT NULL,
    original_price integer NOT NULL,
    rating integer DEFAULT 5,
    default_volume character varying(20) NOT NULL,
    volume_options jsonb DEFAULT '[]'::jsonb NOT NULL,
    abv_or_style character varying(100),
    description text,
    ingredients text[],
    hsn_code character varying(20),
    gst_rate numeric(4,2) DEFAULT 5.00 NOT NULL,
    stock integer DEFAULT 0,
    is_active boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT products_rating_check CHECK (((rating >= 1) AND (rating <= 5)))
);


ALTER TABLE public.products OWNER TO postgres;

--
-- Name: reviews; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.reviews (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    product_id uuid,
    variant character varying(50) NOT NULL,
    reviewer_name character varying(100) NOT NULL,
    rating integer NOT NULL,
    comment text NOT NULL,
    is_verified boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT reviews_rating_check CHECK (((rating >= 1) AND (rating <= 5)))
);


ALTER TABLE public.reviews OWNER TO postgres;

--
-- Data for Name: admin_users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.admin_users (id, email, password_hash, role, full_name, is_active, last_login_at, created_at, updated_at) FROM stdin;
22d585fe-122d-4c56-8c2b-3d7730a588b6	admin@bloomonade.in	$2a$10$K9Q3X7p2R5m8N1vL4j6W9Oe2Y7tR8uI3oP6sA9dF1cH2bN4mL5kJ	admin	Admin User	t	\N	2026-12-28 19:14:59.893854+00	2026-12-28 19:14:59.893854+00
\.


--
-- Data for Name: company_details; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.company_details (id, company_gstn, company_name, company_address, company_email, company_phone, bank_name, bank_ifsc, bank_account_no, support_email, support_phone, terms_conditions, is_active, created_at, updated_at) FROM stdin;
5b899448-9966-47d8-a7e0-da267401bc99	24ABECA7383E1ZQ	AQVITAL BEVERAGES PRIVATE LIMITED	54, Radhekrishna Industrial Estate 1, Opp. Adarsh Silver Ind Est, Ahmedabad, Gujarat, 382430	aqvitalcare@gmail.com	9974737390	Indusind Bank	INDB0000666	259974737390	aqvitalcare@gmail.com	+91 99747 37390	All prices are inclusive of applicable taxes. Pack discounts and seasonal promotions apply automatically at checkout. Orders are dispatched within 24-48 business hours.	t	2026-12-30 06:37:49.53587+00	2026-12-30 06:37:49.53587+00
\.


--
-- Data for Name: contacts; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.contacts (reference_id, name, email, topic, message, created_at) FROM stdin;
BLM-MSG-C50656	Test User	test@example.com	Order & Delivery Support	This is a test message for the contact form.	2026-12-29 07:14:52.238482+00
\.


--
-- Data for Name: invoices; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.invoices (id, order_id, invoice_number, invoice_date, pdf_url, company_gstn, generated_at) FROM stdin;
\.


--
-- Data for Name: order_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.order_items (id, order_id, product_id, variant, name, pack_option, pack_size, volume_value, volume_label, volume_multiplier, quantity, unit_price, total_price, created_at) FROM stdin;
6d03fe74-db83-49e9-80d4-7b0379875ffa	c8dd8231-221a-4268-b13f-ca4b20e2dc56	57acde3a-3167-4276-bb37-e505d91e6412	marigold	Marigold Sunset	4-pack	4	330ml	330ml	1.00	1	14155	14155	2026-12-30 06:40:12.504233+00
07c91d30-5958-4e24-a1bd-8bd7f3d41138	165712ec-5ce6-484e-a0cb-1f77a3be255f	f9e5bb47-1d7f-4070-861a-379a3830b4ab	chamomile	Sunny Chamomile	single	1	330ml	330ml	1.00	1	14900	14900	2026-12-30 07:32:49.694423+00
f970baa8-60fe-4249-8da2-5809b6ee7480	35ea8eb0-c53b-4260-b99e-c560ca00e1d7	f9e5bb47-1d7f-4070-861a-379a3830b4ab	chamomile	Sunny Chamomile	single	1	330ml	330ml	1.00	1	14900	14900	2026-12-30 08:25:58.239625+00
76be7033-2f50-4369-806d-0f10ac3113b2	d7e9a1b0-5644-427b-a316-9405a646e561	75457be0-1278-40c7-b557-a955d10dc138	lavender	Lavender Calm	single	1	330ml	330ml	1.00	1	17900	17900	2026-12-30 08:37:25.352635+00
99738e39-8d07-4a7e-8642-7f4eb77ab9c7	c19073e0-ac18-419b-a74f-9abbe7bfc57a	f9e5bb47-1d7f-4070-861a-379a3830b4ab	chamomile	Sunny Chamomile	single	1	330ml	330ml	1.00	1	14900	14900	2026-12-30 08:48:50.810634+00
92e119fa-0d83-4580-95d1-8133927e4d4a	0e6644a3-451c-4a2d-a599-c1c999afa2e7	75457be0-1278-40c7-b557-a955d10dc138	lavender	Lavender Calm	single	1	330ml	330ml	1.00	1	17900	17900	2026-12-30 19:58:03.953277+00
ca9b98c2-7aa2-4ddb-99b2-7fc9268ce19f	e778e910-ea46-4b53-a6af-af30168f8e6f	75457be0-1278-40c7-b557-a955d10dc138	lavender	Lavender Calm	single	1	330ml	330ml	1.00	1	17900	17900	2026-12-30 20:08:01.157241+00
ca1f7f35-a725-4569-8173-4267648d0c8e	37f2336f-4b62-4dc2-8872-95c4903d2bb9	f9e5bb47-1d7f-4070-861a-379a3830b4ab	chamomile	Sunny Chamomile	single	1	330ml	330ml	1.00	1	14900	14900	2026-12-30 20:19:01.882427+00
fd6206bc-7038-4e76-b467-509881ef3688	8911691c-656a-4115-b304-fda832a174dd	75457be0-1278-40c7-b557-a955d10dc138	lavender	Lavender Calm	single	1	330ml	330ml	1.00	1	17900	17900	2026-12-31 04:56:47.507661+00
b920bc6a-1cbf-4f9a-a1fb-83d8602e9bde	ea262695-da11-4108-8c2b-6b70735b229b	75457be0-1278-40c7-b557-a955d10dc138	lavender	Lavender Calm	single	1	330ml	330ml	1.00	2	17900	35800	2026-12-31 05:06:49.30316+00
\.


--
-- Data for Name: orders; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.orders (id, order_number, customer_name, customer_email, customer_phone, status, payment_status, razorpay_order_id, razorpay_payment_id, razorpay_signature, subtotal, discount, delivery_fee, taxable_amount, cgst_amount, sgst_amount, igst_amount, round_off, total, billing_address, shipping_address, place_of_supply, customer_gstn, notes, created_at, updated_at, estimated_delivery) FROM stdin;
c8dd8231-221a-4268-b13f-ca4b20e2dc56	BLO-FCC16	Shubham shinde	shubham.a.shinde09@gmail.com	7030750901	pending	unpaid	order_UIA8Q6ZEILdQXT	\N	\N	14155	2980	7900	14155	0	0	708	0	22763	{"area": "Pune", "city": "Pune", "state": "Maharashtra", "street": "Hadapsar pune", "pincode": "411028", "fullName": "Shubham shinde"}	{"area": "Pune", "city": "Pune", "state": "Maharashtra", "street": "Hadapsar pune", "pincode": "411028", "fullName": "Shubham shinde"}	\N	\N	\N	2026-12-30 06:40:12.504233+00	2026-12-30 06:40:12.933727+00	1–2 business days
165712ec-5ce6-484e-a0cb-1f77a3be255f	BLO-91B06	Shubham shinde	shubham.a.shinde09@gmail.com	7030750901	pending	unpaid	order_UIB20GLEaRd3AL	\N	\N	14900	0	7900	14900	0	0	745	0	23545	{"area": "", "city": "Pune", "state": "Maharashtra", "street": "Hadapsar pune", "pincode": "411028", "fullName": "Shubham shinde"}	{"area": "", "city": "Pune", "state": "Maharashtra", "street": "Hadapsar pune", "pincode": "411028", "fullName": "Shubham shinde"}	\N	\N	\N	2026-12-30 07:32:49.694423+00	2026-12-30 07:32:49.944984+00	1–2 business days
35ea8eb0-c53b-4260-b99e-c560ca00e1d7	BLO-A7236	Shubham shinde	shubham.a.shinde09@gmail.com	7030750901	pending	unpaid	order_UIBw94T2UW2uIv	\N	\N	14900	0	7900	14900	0	0	745	0	23545	{"area": "", "city": "Pune", "state": "Maharashtra", "street": "Hadapsar pune", "pincode": "411028", "fullName": "Shubham shinde"}	{"area": "", "city": "Pune", "state": "Maharashtra", "street": "Hadapsar pune", "pincode": "411028", "fullName": "Shubham shinde"}	\N	\N	\N	2026-12-30 08:25:58.239625+00	2026-12-30 08:25:58.840019+00	1–2 business days
d7e9a1b0-5644-427b-a316-9405a646e561	BLO-6FFF2	Shubham shinde	shubham.a.shinde09@gmail.com	7030750901	pending	unpaid	order_UIC8EkBelNM9c2	\N	\N	17900	0	7900	17900	0	0	895	0	26695	{"area": "", "city": "Pune", "state": "Maharashtra", "street": "Hadapsar pune", "pincode": "411028", "fullName": "Shubham shinde"}	{"area": "", "city": "Pune", "state": "Maharashtra", "street": "Hadapsar pune", "pincode": "411028", "fullName": "Shubham shinde"}	\N	\N	\N	2026-12-30 08:37:25.352635+00	2026-12-30 08:37:25.533318+00	1–2 business days
c19073e0-ac18-419b-a74f-9abbe7bfc57a	BLO-39B0B	Shubham shinde	shubham.a.shinde09@gmail.com	7030750901	pending	unpaid	order_UICKIzKnVF5ZY2	\N	\N	14900	0	7900	14900	0	0	745	0	23545	{"area": "", "city": "Pune", "state": "Maharashtra", "street": "Hadapsar pune", "pincode": "411028", "fullName": "Shubham shinde"}	{"area": "", "city": "Pune", "state": "Maharashtra", "street": "Hadapsar pune", "pincode": "411028", "fullName": "Shubham shinde"}	\N	\N	\N	2026-12-30 08:48:50.810634+00	2026-12-30 08:48:51.006316+00	1–2 business days
0e6644a3-451c-4a2d-a599-c1c999afa2e7	BLO-44D55	Shubham shinde	shubham.a.shinde09@gmail.com	7030750901	pending	unpaid	order_UINjEqQNCIzS6B	\N	\N	17900	0	7900	17900	0	0	895	0	26695	{"area": "", "city": "Pune", "state": "Maharashtra", "street": "Hadapsar pune", "pincode": "411028", "fullName": "Shubham shinde"}	{"area": "", "city": "Pune", "state": "Maharashtra", "street": "Hadapsar pune", "pincode": "411028", "fullName": "Shubham shinde"}	\N	\N	\N	2026-12-30 19:58:03.953277+00	2026-12-30 19:58:04.280686+00	1–2 business days
e778e910-ea46-4b53-a6af-af30168f8e6f	BLO-A2431	Shubham shinde	shubham.a.shinde09@gmail.com	7030750901	pending	unpaid	order_UINtkdBLyEi49F	\N	\N	17900	0	7900	17900	0	0	895	0	26695	{"area": "", "city": "Pune", "state": "Maharashtra", "street": "Hadapsar pune", "pincode": "411028", "fullName": "Shubham shinde"}	{"area": "", "city": "Pune", "state": "Maharashtra", "street": "Hadapsar pune", "pincode": "411028", "fullName": "Shubham shinde"}	\N	\N	\N	2026-12-30 20:08:01.157241+00	2026-12-30 20:08:01.331578+00	1–2 business days
37f2336f-4b62-4dc2-8872-95c4903d2bb9	BLO-3939A	Shubham shinde	shubham.a.shinde09@gmail.com	7030750901	pending	unpaid	order_UIO5NrAPQaa12u	\N	\N	14900	0	7900	14900	0	0	745	0	23545	{"area": "", "city": "Pune", "state": "Maharashtra", "street": "Hadapsar pune", "pincode": "411028", "fullName": "Shubham shinde"}	{"area": "", "city": "Pune", "state": "Maharashtra", "street": "Hadapsar pune", "pincode": "411028", "fullName": "Shubham shinde"}	\N	\N	\N	2026-12-30 20:19:01.882427+00	2026-12-30 20:19:02.053203+00	1–2 business days
ea262695-da11-4108-8c2b-6b70735b229b	BLO-0E633	Shubham shinde	shubham.a.shinde09@gmail.com	7030750901	paid	paid	order_UIX4tlsCkqs8qR	pay_UIX55hn2mwHNvH	\N	35800	0	7900	35800	0	0	1790	0	45490	{"area": "", "city": "Pune", "state": "Maharashtra", "street": "Hadapsar pune", "pincode": "411028", "fullName": "Shubham shinde"}	{"area": "", "city": "Pune", "state": "Maharashtra", "street": "Hadapsar pune", "pincode": "411028", "fullName": "Shubham shinde"}	\N	\N	\N	2026-12-31 05:06:49.30316+00	2026-12-31 05:07:07.375215+00	1–2 business days
8911691c-656a-4115-b304-fda832a174dd	BLO-2D0B3	Shubham shinde	shubham.a.shinde09@gmail.com	7030750901	paid	paid	order_UIWuJ0HdiUwEIU	pay_UIWurAofefWfH8	\N	17900	0	7900	17900	0	0	895	0	26695	{"area": "", "city": "Pune", "state": "Maharashtra", "street": "Hadapsar pune", "pincode": "411028", "fullName": "Shubham shinde"}	{"area": "", "city": "Pune", "state": "Maharashtra", "street": "Hadapsar pune", "pincode": "411028", "fullName": "Shubham shinde"}	\N	\N	\N	2026-12-31 04:56:47.507661+00	2026-12-31 05:08:12.730107+00	1–2 business days
\.


--
-- Data for Name: pack_options; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.pack_options (id, name, size, discount_pct, badge, is_active, created_at) FROM stdin;
0cc3f7a6-61b7-463d-8168-086971847df4	single	1	0	\N	t	2026-12-30 06:37:49.560719+00
0a514ff0-2329-4b79-8fb6-6706b2f2624d	4-pack	4	5	Save 5%	t	2026-12-30 06:37:49.560719+00
f57f548e-7d87-4942-bfb9-edaac267412e	12-pack	12	10	Save 10%	t	2026-12-30 06:37:49.560719+00
\.


--
-- Data for Name: payments; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.payments (id, order_id, razorpay_payment_id, razorpay_order_id, status, amount, created_at) FROM stdin;
c92a608c-8b34-4c43-83b4-cf4e32b69b98	c8dd8231-221a-4268-b13f-ca4b20e2dc56	\N	order_UIA8Q6ZEILdQXT	created	22763	2026-12-30 06:40:12.938839+00
33ffe589-2b82-4f41-abe1-15ad6ca91529	165712ec-5ce6-484e-a0cb-1f77a3be255f	\N	order_UIB20GLEaRd3AL	created	23545	2026-12-30 07:32:49.949816+00
90a84f98-635e-431d-8a80-66c2add248f9	35ea8eb0-c53b-4260-b99e-c560ca00e1d7	\N	order_UIBw94T2UW2uIv	created	23545	2026-12-30 08:25:58.845134+00
30bbbf12-a172-4bed-b409-662a995c458c	d7e9a1b0-5644-427b-a316-9405a646e561	\N	order_UIC8EkBelNM9c2	created	26695	2026-12-30 08:37:25.538287+00
0fb81fd0-a523-420f-927f-56cd81347ea5	c19073e0-ac18-419b-a74f-9abbe7bfc57a	\N	order_UICKIzKnVF5ZY2	created	23545	2026-12-30 08:48:51.010272+00
d86b4189-3309-4882-ab51-e3ba42edfb7f	0e6644a3-451c-4a2d-a599-c1c999afa2e7	\N	order_UINjEqQNCIzS6B	created	26695	2026-12-30 19:58:04.286733+00
68ee6f58-c7de-4d96-bd2a-e7f4314d8ae0	e778e910-ea46-4b53-a6af-af30168f8e6f	\N	order_UINtkdBLyEi49F	created	26695	2026-12-30 20:08:01.335919+00
58c20231-4e12-4e60-aba4-07618db19286	37f2336f-4b62-4dc2-8872-95c4903d2bb9	\N	order_UIO5NrAPQaa12u	created	23545	2026-12-30 20:19:02.059395+00
1371a241-11b5-4bbe-bc91-997472fcb527	8911691c-656a-4115-b304-fda832a174dd	\N	order_UIWuJ0HdiUwEIU	created	26695	2026-12-31 04:56:47.97728+00
e11bbe04-a555-49a8-b319-b3dd7a1c90b9	ea262695-da11-4108-8c2b-6b70735b229b	\N	order_UIX4tlsCkqs8qR	created	45490	2026-12-31 05:06:49.641556+00
17584ca8-c846-40f3-9b58-f2c1f2e90596	ea262695-da11-4108-8c2b-6b70735b229b	pay_UIX55hn2mwHNvH	order_UIX4tlsCkqs8qR	paid	45490	2026-12-31 05:07:07.375215+00
9eb44bf8-b51e-4f33-809c-a23a023fcc0d	8911691c-656a-4115-b304-fda832a174dd	pay_UIWurAofefWfH8	order_UIWuJ0HdiUwEIU	paid	26695	2026-12-31 05:08:12.730107+00
\.


--
-- Data for Name: pincode_zones; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.pincode_zones (id, pincode_prefix, zone, region_label, delivery_fee, estimated_delivery, is_active, created_at) FROM stdin;
22255e9b-f284-48c9-bdd0-3f9a52ce89c5	400	metro	Mumbai & Pune Metro	0	1–2 business days	t	2026-12-30 06:37:49.564882+00
7c2ab16e-b349-4349-a0fa-fd4e2e23738a	401	metro	Mumbai & Pune Metro	0	1–2 business days	t	2026-12-30 06:37:49.564882+00
89e986f7-e942-4972-9be4-9df96295f37c	411	metro	Mumbai & Pune Metro	0	1–2 business days	t	2026-12-30 06:37:49.564882+00
820111f3-74d7-49e6-954e-404b7546810e	110	metro	Delhi NCR	0	2–3 business days	t	2026-12-30 06:37:49.564882+00
21383131-bb8d-44af-a08e-ec344c87d2e3	122	metro	Delhi NCR	0	2–3 business days	t	2026-12-30 06:37:49.564882+00
cd2a21fc-ab9f-4a7e-8e87-c250a761276b	201	metro	Delhi NCR	0	2–3 business days	t	2026-12-30 06:37:49.564882+00
f47ab33a-3092-4fa0-a75d-2fa3841e81f2	560	metro	Bengaluru, Hyderabad & Chennai	0	2–3 business days	t	2026-12-30 06:37:49.564882+00
ae68579f-672c-4f8a-b7bb-8661cdfe6c7b	500	metro	Bengaluru, Hyderabad & Chennai	0	2–3 business days	t	2026-12-30 06:37:49.564882+00
ae34bf7d-4eb2-47d1-849e-f65cf8c45956	600	metro	Bengaluru, Hyderabad & Chennai	0	2–3 business days	t	2026-12-30 06:37:49.564882+00
0fe1200c-56a3-40c4-8062-1c3016f47734	700	metro	Metro & Tier-1 Hub	0	2–4 business days	t	2026-12-30 06:37:49.564882+00
4e6366f1-8fea-49c6-9aee-678dd40c1370	380	metro	Metro & Tier-1 Hub	0	2–4 business days	t	2026-12-30 06:37:49.564882+00
65df801a-dee6-4671-b097-48e6aac1d24b	302	metro	Metro & Tier-1 Hub	0	2–4 business days	t	2026-12-30 06:37:49.564882+00
88735282-9858-4e13-a8aa-84a995879e5d	160	metro	Metro & Tier-1 Hub	0	2–4 business days	t	2026-12-30 06:37:49.564882+00
6406dc75-2691-4d02-a0b7-4d37479b8b0f	682	metro	Metro & Tier-1 Hub	0	2–4 business days	t	2026-12-30 06:37:49.564882+00
781dcd67-5120-4c97-a995-8976dc1ddfd7	403	metro	Metro & Tier-1 Hub	0	2–4 business days	t	2026-12-30 06:37:49.564882+00
\.


--
-- Data for Name: pr_applications; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.pr_applications (id, reference_id, creator_name, creator_email, creator_phone, social_media_handles, follower_count, category, message, status, reviewed_by, review_notes, reviewed_at, created_at, updated_at) FROM stdin;
d52edd7c-f08a-4267-bf7e-bc11de890491	BLM-PR-052A41	Test Creator	creator@example.com	+91 98765 43210	{"Instagram": "@testcreator"}	25000	Surprise Trio (Our Pick)	I would love to feature Bloomonade on my channel.	pending	\N	\N	\N	2026-12-29 07:20:58.55314+00	2026-12-29 07:20:58.55314+00
\.


--
-- Data for Name: product_images; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.product_images (id, product_id, image_url, role, alt_text, sort_order, created_at) FROM stdin;
5844f43c-9f87-48d8-a1fe-f907d45e3c44	f9e5bb47-1d7f-4070-861a-379a3830b4ab	https://ik.imagekit.io/bloomonade/f9e5bb47-1d7f-4070-861a-379a3830b4ab-cover.jpg	cover	Sunny Chamomile cover image	0	2026-12-30 06:37:49.612236+00
6be05d1a-5752-4c94-8536-cff08ec55099	75457be0-1278-40c7-b557-a955d10dc138	https://ik.imagekit.io/bloomonade/75457be0-1278-40c7-b557-a955d10dc138-cover.jpg	cover	Lavender Calm cover image	0	2026-12-30 06:37:49.612236+00
2b84147e-4b2f-4d1c-8841-31197698cb1a	57acde3a-3167-4276-bb37-e505d91e6412	https://ik.imagekit.io/bloomonade/57acde3a-3167-4276-bb37-e505d91e6412-cover.jpg	cover	Marigold Sunset cover image	0	2026-12-30 06:37:49.612236+00
1c1d8a62-6571-40d7-9985-10343af52efe	098fe48a-d691-454a-b9b4-e71b58e06aae	https://ik.imagekit.io/bloomonade/098fe48a-d691-454a-b9b4-e71b58e06aae-cover.jpg	cover	Jasmine Mist cover image	0	2026-12-30 06:37:49.612236+00
feb70fb6-4f78-41b2-bd2d-adea9f7883ba	88330d9d-3169-4657-a89b-8408fe94172c	https://ik.imagekit.io/bloomonade/88330d9d-3169-4657-a89b-8408fe94172c-cover.jpg	cover	Rose Meadow cover image	0	2026-12-30 06:37:49.612236+00
0f68f48b-1bbb-45f9-a1d1-17ba23f02bcf	8f77ab62-6eb0-400a-8ef3-d11c39c9b15c	https://ik.imagekit.io/bloomonade/8f77ab62-6eb0-400a-8ef3-d11c39c9b15c-cover.jpg	cover	Crimson Hibiscus cover image	0	2026-12-30 06:37:49.612236+00
15e7b587-7570-4c47-8dd3-e10fb113394e	dc93c275-cca8-4df5-b228-91a6dc032712	https://ik.imagekit.io/bloomonade/dc93c275-cca8-4df5-b228-91a6dc032712-cover.jpg	cover	Elderflower Dew cover image	0	2026-12-30 06:37:49.612236+00
96f419c7-4abc-4450-9d6b-97ab9f2cb3d7	c1f1fb6f-2ba8-4549-9b9d-f42437160163	https://ik.imagekit.io/bloomonade/c1f1fb6f-2ba8-4549-9b9d-f42437160163-cover.jpg	cover	Saffron Bloom cover image	0	2026-12-30 06:37:49.612236+00
cf3affac-25b3-465f-9309-21c089d4d7f0	6f59a87c-9592-4dbc-9ea5-4e47bb027251	https://ik.imagekit.io/bloomonade/6f59a87c-9592-4dbc-9ea5-4e47bb027251-cover.jpg	cover	Lotus Breeze cover image	0	2026-12-30 06:37:49.612236+00
64a7add3-9bf3-4559-827a-1e660565f081	62d99f7d-d796-4dcf-baa3-ffc785027fdc	https://ik.imagekit.io/bloomonade/62d99f7d-d796-4dcf-baa3-ffc785027fdc-cover.jpg	cover	Twilight Pea cover image	0	2026-12-30 06:37:49.612236+00
01854a22-0999-4398-92c7-b69f6989c361	7d35587e-17c2-4315-a830-d50b26db17bd	https://ik.imagekit.io/bloomonade/7d35587e-17c2-4315-a830-d50b26db17bd-cover.jpg	cover	Lemon & Lavender Lemonade cover image	0	2026-12-30 06:37:49.612236+00
5287811b-4e96-4a0d-a60a-f7556b310715	9fff9f90-68f6-4f06-b707-d3d47ada32b0	https://ik.imagekit.io/bloomonade/9fff9f90-68f6-4f06-b707-d3d47ada32b0-cover.jpg	cover	Hibiscus & Rose Lemonade cover image	0	2026-12-30 06:37:49.612236+00
\.


--
-- Data for Name: products; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.products (id, variant, name, subtitle, price, original_price, rating, default_volume, volume_options, abv_or_style, description, ingredients, hsn_code, gst_rate, stock, is_active, created_at, updated_at) FROM stdin;
098fe48a-d691-454a-b9b4-e71b58e06aae	jasmine	Jasmine Mist	JASMINE & GARDEN MINT	16900	21900	5	330ml	[{"label": "330ml", "value": "330ml", "priceMultiplier": 1}, {"label": "500ml", "value": "500ml", "priceMultiplier": 1.5}, {"label": "1L", "value": "1L", "priceMultiplier": 2.5}]	No Carbonated · No Caffeine	Night-blooming mogra jasmine infused into crisp green lemonade with cool crushed mint leaves—pure floral serenity.	{"Mogra Jasmine Flowers","Garden Mint","Pressed Lemon","Spring Water"}	21069099	5.00	100	t	2026-12-30 06:37:49.585411+00	2026-12-30 06:37:49.585411+00
88330d9d-3169-4657-a89b-8408fe94172c	rose	Rose Meadow	DAMASK ROSE & LYCHEE	16900	21900	5	330ml	[{"label": "330ml", "value": "330ml", "priceMultiplier": 1}, {"label": "500ml", "value": "500ml", "priceMultiplier": 1.5}, {"label": "1L", "value": "1L", "priceMultiplier": 2.5}]	No Carbonated · No Caffeine	Fragrant pink damask rose petals lifted with delicate Muzaffarpur lychee and bright citrus for an unhurried still pour.	{"Damask Rose Petals","Orchard Lychee","Fresh Lemon","Spring Water"}	21069099	5.00	100	t	2026-12-30 06:37:49.58805+00	2026-12-30 06:37:49.58805+00
8f77ab62-6eb0-400a-8ef3-d11c39c9b15c	hibiscus	Crimson Hibiscus	HIBISCUS & POMEGRANATE	17900	22900	5	330ml	[{"label": "330ml", "value": "330ml", "priceMultiplier": 1}, {"label": "500ml", "value": "500ml", "priceMultiplier": 1.5}, {"label": "1L", "value": "1L", "priceMultiplier": 2.5}]	No Carbonated · No Caffeine	Tart ruby hibiscus steeped with pressed pomegranate arils and zesty lemon—rich in colour, gentle and still on the palate.	{"Hibiscus Flowers","Pressed Pomegranate","Fresh Lemon","Spring Water"}	21069099	5.00	100	t	2026-12-30 06:37:49.591011+00	2026-12-30 06:37:49.591011+00
dc93c275-cca8-4df5-b228-91a6dc032712	elderflower	Elderflower Dew	ELDERFLOWER & LIME	15900	20900	5	330ml	[{"label": "330ml", "value": "330ml", "priceMultiplier": 1}, {"label": "500ml", "value": "500ml", "priceMultiplier": 1.5}, {"label": "1L", "value": "1L", "priceMultiplier": 2.5}]	No Carbonated · No Caffeine	Delicate honeyed elderflower cordial blended with cold-pressed kagzi lime and cucumber essence without a drop of carbonation.	{"Elderflower Blossom","Kagzi Lime","Cool Cucumber","Spring Water"}	21069099	5.00	100	t	2026-12-30 06:37:49.593767+00	2026-12-30 06:37:49.593767+00
c1f1fb6f-2ba8-4549-9b9d-f42437160163	saffron	Saffron Bloom	KASHMIRI SAFFRON & KOKUM	19900	24900	5	330ml	[{"label": "330ml", "value": "330ml", "priceMultiplier": 1}, {"label": "500ml", "value": "500ml", "priceMultiplier": 1.5}, {"label": "1L", "value": "1L", "priceMultiplier": 2.5}]	No Carbonated · No Caffeine	Hand-harvested Pampore saffron strands and coastal kokum folded into bright lemon juice for an unmistakably Indian floral tonic.	{"Pampore Saffron","Coastal Kokum","Pressed Lemon","Spring Water"}	21069099	5.00	100	t	2026-12-30 06:37:49.596448+00	2026-12-30 06:37:49.596448+00
6f59a87c-9592-4dbc-9ea5-4e47bb027251	lotus	Lotus Breeze	SACRED LOTUS & WHITE PEACH	16900	21900	5	330ml	[{"label": "330ml", "value": "330ml", "priceMultiplier": 1}, {"label": "500ml", "value": "500ml", "priceMultiplier": 1.5}, {"label": "1L", "value": "1L", "priceMultiplier": 2.5}]	No Carbonated · No Caffeine	Soft pink lotus petals and juicy white peach nectar steeped with tangy citrus—designed for calm, caffeine-free focus.	{"Lotus Petal Infusion","White Peach","Fresh Lemon","Spring Water"}	21069099	5.00	100	t	2026-12-30 06:37:49.598604+00	2026-12-30 06:37:49.598604+00
62d99f7d-d796-4dcf-baa3-ffc785027fdc	bluepea	Twilight Pea	BLUE PEA & LEMONGRASS	17900	22900	5	330ml	[{"label": "330ml", "value": "330ml", "priceMultiplier": 1}, {"label": "500ml", "value": "500ml", "priceMultiplier": 1.5}, {"label": "1L", "value": "1L", "priceMultiplier": 2.5}]	No Carbonated · No Caffeine	Vibrant violet-blue butterfly pea blooms paired with fragrant lemongrass stalks and bright Indian lime.	{"Blue Pea Blossoms","Fresh Lemongrass","Pressed Lime","Spring Water"}	21069099	5.00	100	t	2026-12-30 06:37:49.601331+00	2026-12-30 06:37:49.601331+00
7d35587e-17c2-4315-a830-d50b26db17bd	lemonLavender	Lemon & Lavender Lemonade	Calm. Floral. Still.	16900	21900	5	330ml	[{"label": "330ml", "value": "330ml", "priceMultiplier": 1}, {"label": "500ml", "value": "500ml", "priceMultiplier": 1.5}, {"label": "1L", "value": "1L", "priceMultiplier": 2.5}]	No Carbonated · No Caffeine	Sun-ripened Indian lemons steeped gently with whole Kashmiri lavender buds for a silky, non-carbonated lemonade crafted for quiet afternoons.	{"Pressed Indian Lemon","Kashmiri Lavender Buds","Raw Forest Honey","Spring Water"}	21069099	5.00	100	t	2026-12-30 06:37:49.604586+00	2026-12-30 06:37:49.604586+00
9fff9f90-68f6-4f06-b707-d3d47ada32b0	hibiscusRose	Hibiscus & Rose Lemonade	Crisp. Petal-Steeped. Pure.	17900	22900	5	330ml	[{"label": "330ml", "value": "330ml", "priceMultiplier": 1}, {"label": "500ml", "value": "500ml", "priceMultiplier": 1.5}, {"label": "1L", "value": "1L", "priceMultiplier": 2.5}]	No Carbonated · No Caffeine	Ruby hibiscus calyxes and fragrant Kannauj damask rose petals folded into cold-pressed citrus—100% caffeine-free and gently still.	{"Crimson Hibiscus","Kannauj Damask Rose","Fresh Lime Juice","Spring Water"}	21069099	5.00	100	t	2026-12-30 06:37:49.608797+00	2026-12-30 06:37:49.608797+00
75457be0-1278-40c7-b557-a955d10dc138	lavender	Lavender Calm	LAVENDER & BUTTERFLY PEA	17900	22900	5	330ml	[{"label": "330ml", "value": "330ml", "priceMultiplier": 1}, {"label": "500ml", "value": "500ml", "priceMultiplier": 1.5}, {"label": "1L", "value": "1L", "priceMultiplier": 2.5}]	No Carbonated · No Caffeine	Velvety lavender petals and vivid aparajita butterfly pea flowers balanced by crisp sweet lime—zero fizz, zero caffeine.	{"Lavender Blossoms","Butterfly Pea Flower","Sweet Lime","Spring Water"}	21069099	5.00	94	t	2026-12-30 06:37:49.580295+00	2026-12-30 06:37:49.580295+00
f9e5bb47-1d7f-4070-861a-379a3830b4ab	chamomile	Sunny Chamomile	CHAMOMILE & LEMON	14900	19900	5	330ml	[{"label": "330ml", "value": "330ml", "priceMultiplier": 1}, {"label": "500ml", "value": "500ml", "priceMultiplier": 1.5}, {"label": "1L", "value": "1L", "priceMultiplier": 2.5}]	No Carbonated · No Caffeine	Golden chamomile blossoms steeped overnight with bright Gondhoraj lemon zest for a tranquil, non-carbonated citrus pour.	{"Whole Chamomile Flowers","Gondhoraj Lemon","Cane Nectar","Spring Water"}	21069099	5.00	96	t	2026-12-30 06:37:49.571472+00	2026-12-30 06:37:49.571472+00
57acde3a-3167-4276-bb37-e505d91e6412	marigold	Marigold Sunset	MARIGOLD & TANGERINE	14900	19900	5	330ml	[{"label": "330ml", "value": "330ml", "priceMultiplier": 1}, {"label": "500ml", "value": "500ml", "priceMultiplier": 1.5}, {"label": "1L", "value": "1L", "priceMultiplier": 2.5}]	No Carbonated · No Caffeine	Edible Indian marigold petals paired with juicy Nagpur tangerine and fresh lemon juice for a sunlit, grounded refreshment.	{"Marigold Petals","Nagpur Tangerine","Pressed Lemon","Spring Water"}	21069099	5.00	99	t	2026-12-30 06:37:49.582835+00	2026-12-30 06:37:49.582835+00
\.


--
-- Data for Name: reviews; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.reviews (id, product_id, variant, reviewer_name, rating, comment, is_verified, created_at, updated_at) FROM stdin;
\.


--
-- Name: admin_users admin_users_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.admin_users
    ADD CONSTRAINT admin_users_email_key UNIQUE (email);


--
-- Name: admin_users admin_users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.admin_users
    ADD CONSTRAINT admin_users_pkey PRIMARY KEY (id);


--
-- Name: company_details company_details_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.company_details
    ADD CONSTRAINT company_details_pkey PRIMARY KEY (id);


--
-- Name: contacts contacts_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.contacts
    ADD CONSTRAINT contacts_pkey PRIMARY KEY (reference_id);


--
-- Name: invoices invoices_invoice_number_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.invoices
    ADD CONSTRAINT invoices_invoice_number_key UNIQUE (invoice_number);


--
-- Name: invoices invoices_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.invoices
    ADD CONSTRAINT invoices_pkey PRIMARY KEY (id);


--
-- Name: order_items order_items_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_pkey PRIMARY KEY (id);


--
-- Name: orders orders_order_number_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_order_number_key UNIQUE (order_number);


--
-- Name: orders orders_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_pkey PRIMARY KEY (id);


--
-- Name: pack_options pack_options_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pack_options
    ADD CONSTRAINT pack_options_pkey PRIMARY KEY (id);


--
-- Name: payments payments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_pkey PRIMARY KEY (id);


--
-- Name: pincode_zones pincode_zones_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pincode_zones
    ADD CONSTRAINT pincode_zones_pkey PRIMARY KEY (id);


--
-- Name: pr_applications pr_applications_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pr_applications
    ADD CONSTRAINT pr_applications_pkey PRIMARY KEY (id);


--
-- Name: pr_applications pr_applications_reference_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pr_applications
    ADD CONSTRAINT pr_applications_reference_id_key UNIQUE (reference_id);


--
-- Name: product_images product_images_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_images
    ADD CONSTRAINT product_images_pkey PRIMARY KEY (id);


--
-- Name: products products_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_pkey PRIMARY KEY (id);


--
-- Name: products products_variant_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_variant_key UNIQUE (variant);


--
-- Name: reviews reviews_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.reviews
    ADD CONSTRAINT reviews_pkey PRIMARY KEY (id);


--
-- Name: pack_options uq_pack_option_name; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pack_options
    ADD CONSTRAINT uq_pack_option_name UNIQUE (name);


--
-- Name: pincode_zones uq_pincode_prefix; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pincode_zones
    ADD CONSTRAINT uq_pincode_prefix UNIQUE (pincode_prefix);


--
-- Name: idx_contacts_reference_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_contacts_reference_id ON public.contacts USING btree (reference_id);


--
-- Name: idx_invoices_order_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_invoices_order_id ON public.invoices USING btree (order_id);


--
-- Name: idx_one_cover_per_product; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX idx_one_cover_per_product ON public.product_images USING btree (product_id) WHERE ((role)::text = 'cover'::text);


--
-- Name: idx_order_items_order_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_order_items_order_id ON public.order_items USING btree (order_id);


--
-- Name: idx_orders_created_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_orders_created_at ON public.orders USING btree (created_at);


--
-- Name: idx_orders_order_number; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_orders_order_number ON public.orders USING btree (order_number);


--
-- Name: idx_orders_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_orders_status ON public.orders USING btree (status);


--
-- Name: idx_pincode_zones_prefix; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_pincode_zones_prefix ON public.pincode_zones USING btree (pincode_prefix);


--
-- Name: idx_pr_applications_reference_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_pr_applications_reference_id ON public.pr_applications USING btree (reference_id);


--
-- Name: idx_pr_applications_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_pr_applications_status ON public.pr_applications USING btree (status);


--
-- Name: idx_product_images_product_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_product_images_product_id ON public.product_images USING btree (product_id);


--
-- Name: idx_products_variant; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_products_variant ON public.products USING btree (variant);


--
-- Name: idx_reviews_created_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_reviews_created_at ON public.reviews USING btree (created_at);


--
-- Name: idx_reviews_product_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_reviews_product_id ON public.reviews USING btree (product_id);


--
-- Name: idx_reviews_rating; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_reviews_rating ON public.reviews USING btree (rating);


--
-- Name: invoices invoices_order_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.invoices
    ADD CONSTRAINT invoices_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE CASCADE;


--
-- Name: order_items order_items_order_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE CASCADE;


--
-- Name: order_items order_items_product_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id);


--
-- Name: payments payments_order_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.orders(id);


--
-- Name: pr_applications pr_applications_reviewed_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pr_applications
    ADD CONSTRAINT pr_applications_reviewed_by_fkey FOREIGN KEY (reviewed_by) REFERENCES public.admin_users(id);


--
-- Name: product_images product_images_product_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.product_images
    ADD CONSTRAINT product_images_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE CASCADE;


--
-- Name: reviews reviews_product_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.reviews
    ADD CONSTRAINT reviews_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

\unrestrict CHB9Es38Z3BG2uIYFVU7ZSxVKdlYR6cHJ59TFtzhEVndSTYXtcKtOPAg58INDrk


--
-- PostgreSQL database dump
--

\restrict Aw0YU7R9zF6DQAzCyRT1lLfogK9UJrVk96hZonVGqp4IfhUYT7Vwx61zMSyiujT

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
01b1b7e6-10f1-4f2d-b11d-3682b5bcf59a	24ABECA7383E1ZQ	AQVITAL BEVERAGES PRIVATE LIMITED	54, Radhekrishna Industrial Estate 1, Opp. Adarsh Silver Ind Est, Ahmedabad, Gujarat, 382430	aqvitalcare@gmail.com	9974737390	Indusind Bank	INDB0000666	259974737390	aqvitalcare@gmail.com	+91 99747 37390	All prices are inclusive of applicable taxes. Pack discounts and seasonal promotions apply automatically at checkout. Orders are dispatched within 24-48 business hours.	t	2026-12-28 19:14:59.89057+00	2026-12-28 19:14:59.89057+00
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
ce97ed3c-b0a0-4fac-97b2-4c448431f83e	1a839019-fa66-45ff-add2-593d8b9405ba	BLO-81AD5	2026-12-29 08:42:11.562233+00	/invoices/bloomonade-BLO-81AD5.pdf	24ABECA7383E1ZQ	2026-12-29 08:42:11.562233+00
\.


--
-- Data for Name: order_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.order_items (id, order_id, product_id, variant, name, pack_option, pack_size, volume_value, volume_label, volume_multiplier, quantity, unit_price, total_price, created_at) FROM stdin;
1b6cddf4-3570-4761-9f74-fb2886da21a3	74ec99a1-64cf-4ea6-b36e-f76b6e22c3df	525cb5c2-ec37-42d6-9b40-ede17f47229b	chamomile	Chamomile Lemonade	single	1	330ml	330 ml	1.00	2	14900	29800	2026-12-28 20:03:39.243666+00
1beb018e-8ef3-4a97-8a26-b86a0972713f	1a839019-fa66-45ff-add2-593d8b9405ba	525cb5c2-ec37-42d6-9b40-ede17f47229b	chamomile	Chamomile Lemonade	single	1	500ml	500 ml	1.50	3	22350	67050	2026-12-28 20:10:16.997218+00
888d02fa-9cae-4c5a-9fcd-16745223cfb7	8d4bbf24-f7d1-4f33-80bc-712801afc8bd	525cb5c2-ec37-42d6-9b40-ede17f47229b	chamomile	Chamomile Lemonade	4-pack	4	330 ml	330 ml	1.00	1	14155	14155	2026-12-29 20:41:25.488514+00
9fc8ebcf-71db-45e2-af70-fd602e75ab88	1297c702-5838-43d5-8fc7-01f6b6ee0fa3	525cb5c2-ec37-42d6-9b40-ede17f47229b	chamomile	Chamomile Lemonade	4-pack	4	330 ml	330 ml	1.00	1	14155	14155	2026-12-29 20:47:10.691507+00
\.


--
-- Data for Name: orders; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.orders (id, order_number, customer_name, customer_email, customer_phone, status, payment_status, razorpay_order_id, razorpay_payment_id, razorpay_signature, subtotal, discount, delivery_fee, taxable_amount, cgst_amount, sgst_amount, igst_amount, round_off, total, billing_address, shipping_address, place_of_supply, customer_gstn, notes, created_at, updated_at, estimated_delivery) FROM stdin;
74ec99a1-64cf-4ea6-b36e-f76b6e22c3df	TWX-006B05168	Test User	test@example.com	9999999999	pending	unpaid	\N	\N	\N	29800	0	7900	29800	0	0	1490	0	39190	{"area": "Andheri", "city": "Mumbai", "state": "Maharashtra", "street": "123 Main St", "pincode": "400001", "fullName": "Test User"}	{"area": "Andheri", "city": "Mumbai", "state": "Maharashtra", "street": "123 Main St", "pincode": "400001", "fullName": "Test User"}	\N	\N	\N	2026-12-28 20:03:39.243666+00	2026-12-28 20:03:39.243666+00	\N
1a839019-fa66-45ff-add2-593d8b9405ba	BLO-81AD5	Test User	test@example.com	9999999999	paid	paid	order_test_webhook_001	pay_test_webhook_001	\N	67050	0	7900	67050	0	0	3353	0	78303	{"area": "Andheri", "city": "Mumbai", "state": "Maharashtra", "street": "456 Main Street", "pincode": "400001", "fullName": "Test User"}	{"area": "Andheri", "city": "Mumbai", "state": "Maharashtra", "street": "456 Main Street", "pincode": "400001", "fullName": "Test User"}	\N	\N	\N	2026-12-28 20:10:16.997218+00	2026-12-29 08:39:55.086608+00	\N
8d4bbf24-f7d1-4f33-80bc-712801afc8bd	BLO-EC1AB	Shubham shinde	shubham.a.shinde09@gmail.com	7030750901	pending	unpaid	\N	\N	\N	14155	2980	7900	14155	0	0	708	0	22763	{"area": "Pune", "city": "Pune", "state": "Maharashtra", "street": "Hadapsar pune", "pincode": "411028", "fullName": "Shubham shinde"}	{"area": "Pune", "city": "Pune", "state": "Maharashtra", "street": "Hadapsar pune", "pincode": "411028", "fullName": "Shubham shinde"}	\N	\N	\N	2026-12-29 20:41:25.488514+00	2026-12-29 20:41:25.488514+00	1–2 business days
1297c702-5838-43d5-8fc7-01f6b6ee0fa3	BLO-E5092	Shubham shinde	shubham.a.shinde09@gmail.com	7030750901	pending	unpaid	order_UI01zrdxtN2xUo	\N	\N	14155	2980	7900	14155	0	0	708	0	22763	{"area": "Pune", "city": "Pune", "state": "Maharashtra", "street": "Hadapsar pune", "pincode": "400001", "fullName": "Shubham shinde"}	{"area": "Pune", "city": "Pune", "state": "Maharashtra", "street": "Hadapsar pune", "pincode": "400001", "fullName": "Shubham shinde"}	\N	\N	\N	2026-12-29 20:47:10.691507+00	2026-12-29 20:47:11.059115+00	1–2 business days
\.


--
-- Data for Name: pack_options; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.pack_options (id, name, size, discount_pct, badge, is_active, created_at) FROM stdin;
3eb5a91c-39c0-411c-896e-3b56545e8926	single	1	0	\N	t	2026-12-29 19:47:18.291636+00
79d577b8-df60-48c0-9079-4d553b8d6c64	4-pack	4	5	Save 5%	t	2026-12-29 19:47:18.291636+00
3f5ae907-084c-4ad4-9a37-eef5d565ac98	12-pack	12	10	Save 10%	t	2026-12-29 19:47:18.291636+00
\.


--
-- Data for Name: payments; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.payments (id, order_id, razorpay_payment_id, razorpay_order_id, status, amount, created_at) FROM stdin;
9b0a4a71-b162-4b8b-801e-614019ad4ef9	1a839019-fa66-45ff-add2-593d8b9405ba	pay_test_webhook_001	order_test_webhook_001	paid	14900	2026-12-29 08:39:55.086608+00
34ec994c-fcbe-4d8c-8618-4434ae40ee7a	1297c702-5838-43d5-8fc7-01f6b6ee0fa3	\N	order_UI01zrdxtN2xUo	created	22763	2026-12-29 20:47:11.066447+00
\.


--
-- Data for Name: pincode_zones; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.pincode_zones (id, pincode_prefix, zone, region_label, delivery_fee, estimated_delivery, is_active, created_at) FROM stdin;
86d6c237-3c5b-4c26-943a-8cefaa2a015b	400	metro	Mumbai & Pune Metro	0	1–2 business days	t	2026-12-29 19:43:22.720885+00
dc688644-6c37-4bc1-9142-cc05c3fdd962	401	metro	Mumbai & Pune Metro	0	1–2 business days	t	2026-12-29 19:43:22.720885+00
3e44828d-c710-4c02-81ac-9da05501c9c7	411	metro	Mumbai & Pune Metro	0	1–2 business days	t	2026-12-29 19:43:22.720885+00
b139988d-815c-4583-bbfd-32edd87a7f77	110	metro	Delhi NCR	0	2–3 business days	t	2026-12-29 19:43:22.720885+00
bd6a9c7d-2e3a-4fa9-b2d8-dc11cd40f138	122	metro	Delhi NCR	0	2–3 business days	t	2026-12-29 19:43:22.720885+00
d7d7e63c-cc9e-4d3f-872d-501b222b0ec8	201	metro	Delhi NCR	0	2–3 business days	t	2026-12-29 19:43:22.720885+00
56c02d20-4fd9-4bbd-9f28-496665822570	560	metro	Bengaluru, Hyderabad & Chennai	0	2–3 business days	t	2026-12-29 19:43:22.720885+00
6b82ab39-3f63-4e35-bf57-0def7846891f	500	metro	Bengaluru, Hyderabad & Chennai	0	2–3 business days	t	2026-12-29 19:43:22.720885+00
fb7ae56a-7b26-4060-921a-3983ab76cae6	600	metro	Bengaluru, Hyderabad & Chennai	0	2–3 business days	t	2026-12-29 19:43:22.720885+00
f413abd7-2e42-4a38-8159-66272ec14dc1	700	metro	Metro & Tier-1 Hub	0	2–4 business days	t	2026-12-29 19:43:22.720885+00
e857a930-51c2-4842-b513-6ade8d87d333	380	metro	Metro & Tier-1 Hub	0	2–4 business days	t	2026-12-29 19:43:22.720885+00
7b8601c9-0902-448b-820e-b04e0850a65f	302	metro	Metro & Tier-1 Hub	0	2–4 business days	t	2026-12-29 19:43:22.720885+00
94c41384-d805-476c-a81b-89987adf8180	160	metro	Metro & Tier-1 Hub	0	2–4 business days	t	2026-12-29 19:43:22.720885+00
4cb71051-777f-4486-8559-4cb3f9e4c2b8	682	metro	Metro & Tier-1 Hub	0	2–4 business days	t	2026-12-29 19:43:22.720885+00
60b56650-08dd-482d-9775-f407d947dbdb	403	metro	Metro & Tier-1 Hub	0	2–4 business days	t	2026-12-29 19:43:22.720885+00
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
2d0473f6-65ab-4eea-813b-4b07915b2cfc	525cb5c2-ec37-42d6-9b40-ede17f47229b	https://ik.imagekit.io/bloomonade/chamomile-cover.jpg	cover	Chamomile Lemonade cover image	0	2026-12-28 19:14:59.899332+00
30a064d5-04f2-4606-bd9e-16f57a85cfba	97abe8fa-7ffa-4890-9db5-c73962a885d7	https://ik.imagekit.io/bloomonade/97abe8fa-7ffa-4890-9db5-c73962a885d7-cover.jpg	cover	Lavender Calm cover image	0	2026-12-29 19:23:16.407232+00
e7c01cfc-51c9-4aa9-8cc6-46047ad066ba	19ce85b4-bc70-42fc-8815-0de752f78ffa	https://ik.imagekit.io/bloomonade/19ce85b4-bc70-42fc-8815-0de752f78ffa-cover.jpg	cover	Marigold Sunset cover image	0	2026-12-29 19:23:16.407232+00
ad119ebb-defd-4402-b879-243823f3251f	7723156d-9ea6-44f8-a810-9142e4bc96c3	https://ik.imagekit.io/bloomonade/7723156d-9ea6-44f8-a810-9142e4bc96c3-cover.jpg	cover	Jasmine Mist cover image	0	2026-12-29 19:23:16.407232+00
eb634033-8542-4d34-b7db-d1c9461a0e5b	712db9b9-84f9-4498-aa17-084bad9af2a6	https://ik.imagekit.io/bloomonade/712db9b9-84f9-4498-aa17-084bad9af2a6-cover.jpg	cover	Rose Meadow cover image	0	2026-12-29 19:23:16.407232+00
6a4671c5-f964-4783-b59d-ef90555177ec	8025c101-7579-42a8-91f6-9e5ad027ff24	https://ik.imagekit.io/bloomonade/8025c101-7579-42a8-91f6-9e5ad027ff24-cover.jpg	cover	Crimson Hibiscus cover image	0	2026-12-29 19:23:16.407232+00
75ccf12e-a5d0-4e59-ade3-d4e81cc87b3f	843af976-d7b1-4ad0-9ab9-2816b176e343	https://ik.imagekit.io/bloomonade/843af976-d7b1-4ad0-9ab9-2816b176e343-cover.jpg	cover	Elderflower Dew cover image	0	2026-12-29 19:23:16.407232+00
b283ea34-c9d7-424c-9099-76ea4817f7fb	3a9067c0-50bc-478d-b821-fa2457de8783	https://ik.imagekit.io/bloomonade/3a9067c0-50bc-478d-b821-fa2457de8783-cover.jpg	cover	Saffron Bloom cover image	0	2026-12-29 19:23:16.407232+00
1c05cf9a-7b45-46ae-ac35-f932c4a4368b	9af82d61-b09f-46ca-bb24-2e497cd1b219	https://ik.imagekit.io/bloomonade/9af82d61-b09f-46ca-bb24-2e497cd1b219-cover.jpg	cover	Lotus Breeze cover image	0	2026-12-29 19:23:16.407232+00
be6b076d-f435-494b-82bd-cb408e559b87	d4f3187f-303a-4a3e-9d37-4d07d11f9a86	https://ik.imagekit.io/bloomonade/d4f3187f-303a-4a3e-9d37-4d07d11f9a86-cover.jpg	cover	Twilight Pea cover image	0	2026-12-29 19:23:16.407232+00
cca21043-174d-4d7c-8df3-6c635e97112b	661b9491-dd12-46e2-9ab8-a0bca665f18e	https://ik.imagekit.io/bloomonade/661b9491-dd12-46e2-9ab8-a0bca665f18e-cover.jpg	cover	Lemon & Lavender Lemonade cover image	0	2026-12-29 19:23:16.407232+00
8458bc6b-8c85-4cb8-947e-15724504142c	ba943f59-528f-4260-8a47-7d16d77110ab	https://ik.imagekit.io/bloomonade/ba943f59-528f-4260-8a47-7d16d77110ab-cover.jpg	cover	Hibiscus & Rose Lemonade cover image	0	2026-12-29 19:23:16.407232+00
\.


--
-- Data for Name: products; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.products (id, variant, name, subtitle, price, original_price, rating, default_volume, volume_options, abv_or_style, description, ingredients, hsn_code, gst_rate, stock, is_active, created_at, updated_at) FROM stdin;
525cb5c2-ec37-42d6-9b40-ede17f47229b	chamomile	Chamomile Lemonade	Soothing floral lemonade with real chamomile extract	14900	19900	5	330ml	[{"label": "330 ml", "value": "330 ml", "priceMultiplier": 1}, {"label": "500 ml", "value": "500 ml", "priceMultiplier": 1.5}, {"label": "1 L", "value": "1 L", "priceMultiplier": 2.5}]	No Carbonated · No Caffeine	A refreshing blend of chamomile and lemonade, perfect for a calming drink.	{Water,"Lemon Juice","Chamomile Extract",Sugar,"Natural Flavors"}	21069099	5.00	93	t	2026-12-28 19:14:59.896304+00	2026-12-28 19:14:59.896304+00
97abe8fa-7ffa-4890-9db5-c73962a885d7	lavender	Lavender Calm	LAVENDER & BUTTERFLY PEA	17900	22900	5	330ml	[{"label": "330 ml", "value": "330 ml", "priceMultiplier": 1}, {"label": "500 ml", "value": "500 ml", "priceMultiplier": 1.5}, {"label": "1 L", "value": "1 L", "priceMultiplier": 2.5}]	No Carbonated · No Caffeine	Velvety lavender petals and vivid aparajita butterfly pea flowers balanced by crisp sweet lime—zero fizz, zero caffeine.	{"Lavender Blossoms","Butterfly Pea Flower","Sweet Lime","Spring Water"}	21069099	5.00	100	t	2026-12-29 19:23:16.377726+00	2026-12-29 19:23:16.377726+00
19ce85b4-bc70-42fc-8815-0de752f78ffa	marigold	Marigold Sunset	MARIGOLD & TANGERINE	14900	19900	5	330ml	[{"label": "330 ml", "value": "330 ml", "priceMultiplier": 1}, {"label": "500 ml", "value": "500 ml", "priceMultiplier": 1.5}, {"label": "1 L", "value": "1 L", "priceMultiplier": 2.5}]	No Carbonated · No Caffeine	Edible Indian marigold petals paired with juicy Nagpur tangerine and fresh lemon juice for a sunlit, grounded refreshment.	{"Marigold Petals","Nagpur Tangerine","Pressed Lemon","Spring Water"}	21069099	5.00	100	t	2026-12-29 19:23:16.381684+00	2026-12-29 19:23:16.381684+00
7723156d-9ea6-44f8-a810-9142e4bc96c3	jasmine	Jasmine Mist	JASMINE & GARDEN MINT	16900	21900	5	330ml	[{"label": "330 ml", "value": "330 ml", "priceMultiplier": 1}, {"label": "500 ml", "value": "500 ml", "priceMultiplier": 1.5}, {"label": "1 L", "value": "1 L", "priceMultiplier": 2.5}]	No Carbonated · No Caffeine	Night-blooming mogra jasmine infused into crisp green lemonade with cool crushed mint leaves—pure floral serenity.	{"Mogra Jasmine Flowers","Garden Mint","Pressed Lemon","Spring Water"}	21069099	5.00	100	t	2026-12-29 19:23:16.385571+00	2026-12-29 19:23:16.385571+00
712db9b9-84f9-4498-aa17-084bad9af2a6	rose	Rose Meadow	DAMASK ROSE & LYCHEE	16900	21900	5	330ml	[{"label": "330 ml", "value": "330 ml", "priceMultiplier": 1}, {"label": "500 ml", "value": "500 ml", "priceMultiplier": 1.5}, {"label": "1 L", "value": "1 L", "priceMultiplier": 2.5}]	No Carbonated · No Caffeine	Fragrant pink damask rose petals lifted with delicate Muzaffarpur lychee and bright citrus for an unhurried still pour.	{"Damask Rose Petals","Orchard Lychee","Fresh Lemon","Spring Water"}	21069099	5.00	100	t	2026-12-29 19:23:16.388649+00	2026-12-29 19:23:16.388649+00
8025c101-7579-42a8-91f6-9e5ad027ff24	hibiscus	Crimson Hibiscus	HIBISCUS & POMEGRANATE	17900	22900	5	330ml	[{"label": "330 ml", "value": "330 ml", "priceMultiplier": 1}, {"label": "500 ml", "value": "500 ml", "priceMultiplier": 1.5}, {"label": "1 L", "value": "1 L", "priceMultiplier": 2.5}]	No Carbonated · No Caffeine	Tart ruby hibiscus steeped with pressed pomegranate arils and zesty lemon—rich in colour, gentle and still on the palate.	{"Hibiscus Flowers","Pressed Pomegranate","Fresh Lemon","Spring Water"}	21069099	5.00	100	t	2026-12-29 19:23:16.3908+00	2026-12-29 19:23:16.3908+00
843af976-d7b1-4ad0-9ab9-2816b176e343	elderflower	Elderflower Dew	ELDERFLOWER & LIME	15900	20900	5	330ml	[{"label": "330 ml", "value": "330 ml", "priceMultiplier": 1}, {"label": "500 ml", "value": "500 ml", "priceMultiplier": 1.5}, {"label": "1 L", "value": "1 L", "priceMultiplier": 2.5}]	No Carbonated · No Caffeine	Delicate honeyed elderflower cordial blended with cold-pressed kagzi lime and cucumber essence without a drop of carbonation.	{"Elderflower Blossom","Kagzi Lime","Cool Cucumber","Spring Water"}	21069099	5.00	100	t	2026-12-29 19:23:16.392687+00	2026-12-29 19:23:16.392687+00
3a9067c0-50bc-478d-b821-fa2457de8783	saffron	Saffron Bloom	KASHMIRI SAFFRON & KOKUM	19900	24900	5	330ml	[{"label": "330 ml", "value": "330 ml", "priceMultiplier": 1}, {"label": "500 ml", "value": "500 ml", "priceMultiplier": 1.5}, {"label": "1 L", "value": "1 L", "priceMultiplier": 2.5}]	No Carbonated · No Caffeine	Hand-harvested Pampore saffron strands and coastal kokum folded into bright lemon juice for an unmistakably Indian floral tonic.	{"Pampore Saffron","Coastal Kokum","Pressed Lemon","Spring Water"}	21069099	5.00	100	t	2026-12-29 19:23:16.394788+00	2026-12-29 19:23:16.394788+00
9af82d61-b09f-46ca-bb24-2e497cd1b219	lotus	Lotus Breeze	SACRED LOTUS & WHITE PEACH	16900	21900	5	330ml	[{"label": "330 ml", "value": "330 ml", "priceMultiplier": 1}, {"label": "500 ml", "value": "500 ml", "priceMultiplier": 1.5}, {"label": "1 L", "value": "1 L", "priceMultiplier": 2.5}]	No Carbonated · No Caffeine	Soft pink lotus petals and juicy white peach nectar steeped with tangy citrus—designed for calm, caffeine-free focus.	{"Lotus Petal Infusion","White Peach","Fresh Lemon","Spring Water"}	21069099	5.00	100	t	2026-12-29 19:23:16.396955+00	2026-12-29 19:23:16.396955+00
d4f3187f-303a-4a3e-9d37-4d07d11f9a86	bluepea	Twilight Pea	BLUE PEA & LEMONGRASS	17900	22900	5	330ml	[{"label": "330 ml", "value": "330 ml", "priceMultiplier": 1}, {"label": "500 ml", "value": "500 ml", "priceMultiplier": 1.5}, {"label": "1 L", "value": "1 L", "priceMultiplier": 2.5}]	No Carbonated · No Caffeine	Vibrant violet-blue butterfly pea blooms paired with fragrant lemongrass stalks and bright Indian lime.	{"Blue Pea Blossoms","Fresh Lemongrass","Pressed Lime","Spring Water"}	21069099	5.00	100	t	2026-12-29 19:23:16.399891+00	2026-12-29 19:23:16.399891+00
661b9491-dd12-46e2-9ab8-a0bca665f18e	lemonLavender	Lemon & Lavender Lemonade	Calm. Floral. Still.	16900	21900	5	330ml	[{"label": "330 ml", "value": "330 ml", "priceMultiplier": 1}, {"label": "500 ml", "value": "500 ml", "priceMultiplier": 1.5}, {"label": "1 L", "value": "1 L", "priceMultiplier": 2.5}]	No Carbonated · No Caffeine	Sun-ripened Indian lemons steeped gently with whole Kashmiri lavender buds for a silky, non-carbonated lemonade crafted for quiet afternoons.	{"Pressed Indian Lemon","Kashmiri Lavender Buds","Raw Forest Honey","Spring Water"}	21069099	5.00	100	t	2026-12-29 19:23:16.402137+00	2026-12-29 19:23:16.402137+00
ba943f59-528f-4260-8a47-7d16d77110ab	hibiscusRose	Hibiscus & Rose Lemonade	Crisp. Petal-Steeped. Pure.	17900	22900	5	330ml	[{"label": "330 ml", "value": "330 ml", "priceMultiplier": 1}, {"label": "500 ml", "value": "500 ml", "priceMultiplier": 1.5}, {"label": "1 L", "value": "1 L", "priceMultiplier": 2.5}]	No Carbonated · No Caffeine	Ruby hibiscus calyxes and fragrant Kannauj damask rose petals folded into cold-pressed citrus—100% caffeine-free and gently still.	{"Crimson Hibiscus","Kannauj Damask Rose","Fresh Lime Juice","Spring Water"}	21069099	5.00	100	t	2026-12-29 19:23:16.404649+00	2026-12-29 19:23:16.404649+00
\.


--
-- Data for Name: reviews; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.reviews (id, product_id, variant, reviewer_name, rating, comment, is_verified, created_at, updated_at) FROM stdin;
070185f5-272c-485f-9576-3f2fb0dc4508	525cb5c2-ec37-42d6-9b40-ede17f47229b	chamomile	Integration Tester	5	Wonderful chamomile pour, very calming.	t	2026-12-29 07:31:27.739925+00	2026-12-29 07:31:27.739925+00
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

\unrestrict Aw0YU7R9zF6DQAzCyRT1lLfogK9UJrVk96hZonVGqp4IfhUYT7Vwx61zMSyiujT


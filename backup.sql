--
-- PostgreSQL database dump
--


-- Dumped from database version 16.10
-- Dumped by pg_dump version 16.10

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

ALTER TABLE IF EXISTS ONLY public.sales DROP CONSTRAINT IF EXISTS sales_user_id_users_id_fk;
ALTER TABLE IF EXISTS ONLY public.sales DROP CONSTRAINT IF EXISTS sales_flock_id_flocks_id_fk;
ALTER TABLE IF EXISTS ONLY public.raw_materials DROP CONSTRAINT IF EXISTS raw_materials_user_id_users_id_fk;
ALTER TABLE IF EXISTS ONLY public.raw_material_usage DROP CONSTRAINT IF EXISTS raw_material_usage_user_id_users_id_fk;
ALTER TABLE IF EXISTS ONLY public.raw_material_usage DROP CONSTRAINT IF EXISTS raw_material_usage_raw_material_id_raw_materials_id_fk;
ALTER TABLE IF EXISTS ONLY public.raw_material_purchases DROP CONSTRAINT IF EXISTS raw_material_purchases_user_id_users_id_fk;
ALTER TABLE IF EXISTS ONLY public.raw_material_purchases DROP CONSTRAINT IF EXISTS raw_material_purchases_raw_material_id_raw_materials_id_fk;
ALTER TABLE IF EXISTS ONLY public.messages DROP CONSTRAINT IF EXISTS messages_conversation_id_conversations_id_fk;
ALTER TABLE IF EXISTS ONLY public.incomes DROP CONSTRAINT IF EXISTS incomes_user_id_users_id_fk;
ALTER TABLE IF EXISTS ONLY public.flocks DROP CONSTRAINT IF EXISTS flocks_user_id_users_id_fk;
ALTER TABLE IF EXISTS ONLY public.flocks DROP CONSTRAINT IF EXISTS flocks_farm_id_farms_id_fk;
ALTER TABLE IF EXISTS ONLY public.flocks DROP CONSTRAINT IF EXISTS flocks_approved_by_users_id_fk;
ALTER TABLE IF EXISTS ONLY public.feed_types DROP CONSTRAINT IF EXISTS feed_types_user_id_users_id_fk;
ALTER TABLE IF EXISTS ONLY public.feed_purchases DROP CONSTRAINT IF EXISTS feed_purchases_user_id_users_id_fk;
ALTER TABLE IF EXISTS ONLY public.feed_purchases DROP CONSTRAINT IF EXISTS feed_purchases_feed_type_id_feed_types_id_fk;
ALTER TABLE IF EXISTS ONLY public.feed_purchases DROP CONSTRAINT IF EXISTS feed_purchases_approved_by_users_id_fk;
ALTER TABLE IF EXISTS ONLY public.feed_consumption DROP CONSTRAINT IF EXISTS feed_consumption_user_id_users_id_fk;
ALTER TABLE IF EXISTS ONLY public.feed_consumption DROP CONSTRAINT IF EXISTS feed_consumption_flock_id_flocks_id_fk;
ALTER TABLE IF EXISTS ONLY public.feed_consumption DROP CONSTRAINT IF EXISTS feed_consumption_feed_type_id_feed_types_id_fk;
ALTER TABLE IF EXISTS ONLY public.farms DROP CONSTRAINT IF EXISTS farms_user_id_users_id_fk;
ALTER TABLE IF EXISTS ONLY public.expenses DROP CONSTRAINT IF EXISTS expenses_user_id_users_id_fk;
ALTER TABLE IF EXISTS ONLY public.expenses DROP CONSTRAINT IF EXISTS expenses_farm_id_farms_id_fk;
ALTER TABLE IF EXISTS ONLY public.egg_production DROP CONSTRAINT IF EXISTS egg_production_user_id_users_id_fk;
ALTER TABLE IF EXISTS ONLY public.egg_production DROP CONSTRAINT IF EXISTS egg_production_flock_id_flocks_id_fk;
ALTER TABLE IF EXISTS ONLY public.alerts DROP CONSTRAINT IF EXISTS alerts_user_id_users_id_fk;
ALTER TABLE IF EXISTS ONLY public.users DROP CONSTRAINT IF EXISTS users_username_unique;
ALTER TABLE IF EXISTS ONLY public.users DROP CONSTRAINT IF EXISTS users_pkey;
ALTER TABLE IF EXISTS ONLY public.sales DROP CONSTRAINT IF EXISTS sales_pkey;
ALTER TABLE IF EXISTS ONLY public.raw_materials DROP CONSTRAINT IF EXISTS raw_materials_pkey;
ALTER TABLE IF EXISTS ONLY public.raw_material_usage DROP CONSTRAINT IF EXISTS raw_material_usage_pkey;
ALTER TABLE IF EXISTS ONLY public.raw_material_purchases DROP CONSTRAINT IF EXISTS raw_material_purchases_pkey;
ALTER TABLE IF EXISTS ONLY public.messages DROP CONSTRAINT IF EXISTS messages_pkey;
ALTER TABLE IF EXISTS ONLY public.incomes DROP CONSTRAINT IF EXISTS incomes_pkey;
ALTER TABLE IF EXISTS ONLY public.flocks DROP CONSTRAINT IF EXISTS flocks_pkey;
ALTER TABLE IF EXISTS ONLY public.feed_types DROP CONSTRAINT IF EXISTS feed_types_pkey;
ALTER TABLE IF EXISTS ONLY public.feed_purchases DROP CONSTRAINT IF EXISTS feed_purchases_pkey;
ALTER TABLE IF EXISTS ONLY public.feed_consumption DROP CONSTRAINT IF EXISTS feed_consumption_pkey;
ALTER TABLE IF EXISTS ONLY public.farms DROP CONSTRAINT IF EXISTS farms_pkey;
ALTER TABLE IF EXISTS ONLY public.expenses DROP CONSTRAINT IF EXISTS expenses_pkey;
ALTER TABLE IF EXISTS ONLY public.egg_production DROP CONSTRAINT IF EXISTS egg_production_pkey;
ALTER TABLE IF EXISTS ONLY public.conversations DROP CONSTRAINT IF EXISTS conversations_pkey;
ALTER TABLE IF EXISTS ONLY public.alerts DROP CONSTRAINT IF EXISTS alerts_pkey;
ALTER TABLE IF EXISTS public.users ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.sales ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.raw_materials ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.raw_material_usage ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.raw_material_purchases ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.messages ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.incomes ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.flocks ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.feed_types ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.feed_purchases ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.feed_consumption ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.farms ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.expenses ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.egg_production ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.conversations ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.alerts ALTER COLUMN id DROP DEFAULT;
DROP SEQUENCE IF EXISTS public.users_id_seq;
DROP TABLE IF EXISTS public.users;
DROP SEQUENCE IF EXISTS public.sales_id_seq;
DROP TABLE IF EXISTS public.sales;
DROP SEQUENCE IF EXISTS public.raw_materials_id_seq;
DROP TABLE IF EXISTS public.raw_materials;
DROP SEQUENCE IF EXISTS public.raw_material_usage_id_seq;
DROP TABLE IF EXISTS public.raw_material_usage;
DROP SEQUENCE IF EXISTS public.raw_material_purchases_id_seq;
DROP TABLE IF EXISTS public.raw_material_purchases;
DROP SEQUENCE IF EXISTS public.messages_id_seq;
DROP TABLE IF EXISTS public.messages;
DROP SEQUENCE IF EXISTS public.incomes_id_seq;
DROP TABLE IF EXISTS public.incomes;
DROP SEQUENCE IF EXISTS public.flocks_id_seq;
DROP TABLE IF EXISTS public.flocks;
DROP SEQUENCE IF EXISTS public.feed_types_id_seq;
DROP TABLE IF EXISTS public.feed_types;
DROP SEQUENCE IF EXISTS public.feed_purchases_id_seq;
DROP TABLE IF EXISTS public.feed_purchases;
DROP SEQUENCE IF EXISTS public.feed_consumption_id_seq;
DROP TABLE IF EXISTS public.feed_consumption;
DROP SEQUENCE IF EXISTS public.farms_id_seq;
DROP TABLE IF EXISTS public.farms;
DROP SEQUENCE IF EXISTS public.expenses_id_seq;
DROP TABLE IF EXISTS public.expenses;
DROP SEQUENCE IF EXISTS public.egg_production_id_seq;
DROP TABLE IF EXISTS public.egg_production;
DROP SEQUENCE IF EXISTS public.conversations_id_seq;
DROP TABLE IF EXISTS public.conversations;
DROP SEQUENCE IF EXISTS public.alerts_id_seq;
DROP TABLE IF EXISTS public.alerts;
SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: alerts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.alerts (
    id integer NOT NULL,
    type text NOT NULL,
    message text NOT NULL,
    severity text DEFAULT 'medium'::text,
    is_read boolean DEFAULT false,
    created_at timestamp without time zone DEFAULT now(),
    user_id integer
);


--
-- Name: alerts_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.alerts_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: alerts_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.alerts_id_seq OWNED BY public.alerts.id;


--
-- Name: conversations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.conversations (
    id integer NOT NULL,
    title text NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: conversations_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.conversations_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: conversations_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.conversations_id_seq OWNED BY public.conversations.id;


--
-- Name: egg_production; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.egg_production (
    id integer NOT NULL,
    flock_id integer NOT NULL,
    date date NOT NULL,
    quantity integer NOT NULL,
    damaged integer DEFAULT 0,
    user_id integer
);


--
-- Name: egg_production_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.egg_production_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: egg_production_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.egg_production_id_seq OWNED BY public.egg_production.id;


--
-- Name: expenses; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.expenses (
    id integer NOT NULL,
    date date NOT NULL,
    category text NOT NULL,
    amount numeric NOT NULL,
    notes text,
    farm_id integer,
    user_id integer
);


--
-- Name: expenses_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.expenses_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: expenses_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.expenses_id_seq OWNED BY public.expenses.id;


--
-- Name: farms; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.farms (
    id integer NOT NULL,
    name text NOT NULL,
    location text,
    user_id integer
);


--
-- Name: farms_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.farms_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: farms_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.farms_id_seq OWNED BY public.farms.id;


--
-- Name: feed_consumption; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.feed_consumption (
    id integer NOT NULL,
    flock_id integer NOT NULL,
    feed_type_id integer NOT NULL,
    quantity integer NOT NULL,
    date date NOT NULL,
    user_id integer
);


--
-- Name: feed_consumption_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.feed_consumption_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: feed_consumption_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.feed_consumption_id_seq OWNED BY public.feed_consumption.id;


--
-- Name: feed_purchases; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.feed_purchases (
    id integer NOT NULL,
    feed_type_id integer NOT NULL,
    feed_name text,
    quantity numeric NOT NULL,
    unit_price numeric NOT NULL,
    total_cost numeric NOT NULL,
    supplier text,
    date date NOT NULL,
    batch_no text,
    expiry_date date,
    storage_location text,
    status text DEFAULT 'pending'::text NOT NULL,
    approved_by integer,
    feed_type text,
    user_id integer
);


--
-- Name: feed_purchases_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.feed_purchases_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: feed_purchases_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.feed_purchases_id_seq OWNED BY public.feed_purchases.id;


--
-- Name: feed_types; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.feed_types (
    id integer NOT NULL,
    name text NOT NULL,
    unit text DEFAULT 'kg'::text NOT NULL,
    reorder_point integer DEFAULT 100 NOT NULL,
    minimum_stock_level integer DEFAULT 50 NOT NULL,
    cost_per_unit numeric DEFAULT '0'::numeric NOT NULL,
    lead_time_days integer DEFAULT 3,
    category text,
    user_id integer
);


--
-- Name: feed_types_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.feed_types_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: feed_types_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.feed_types_id_seq OWNED BY public.feed_types.id;


--
-- Name: flocks; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.flocks (
    id integer NOT NULL,
    farm_id integer NOT NULL,
    name text NOT NULL,
    bird_count integer DEFAULT 0 NOT NULL,
    breed text,
    start_date date,
    status text DEFAULT 'pending'::text NOT NULL,
    approved_by integer,
    user_id integer
);


--
-- Name: flocks_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.flocks_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: flocks_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.flocks_id_seq OWNED BY public.flocks.id;


--
-- Name: incomes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.incomes (
    id integer NOT NULL,
    source text NOT NULL,
    amount numeric NOT NULL,
    date date NOT NULL,
    description text,
    category text NOT NULL,
    status text DEFAULT 'Paid'::text NOT NULL,
    user_id integer
);


--
-- Name: incomes_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.incomes_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: incomes_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.incomes_id_seq OWNED BY public.incomes.id;


--
-- Name: messages; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.messages (
    id integer NOT NULL,
    conversation_id integer NOT NULL,
    role text NOT NULL,
    content text NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: messages_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.messages_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: messages_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.messages_id_seq OWNED BY public.messages.id;


--
-- Name: raw_material_purchases; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.raw_material_purchases (
    id integer NOT NULL,
    raw_material_id integer NOT NULL,
    material_name text NOT NULL,
    quantity numeric NOT NULL,
    unit_price numeric NOT NULL,
    total_cost numeric NOT NULL,
    supplier text,
    date date NOT NULL,
    user_id integer
);


--
-- Name: raw_material_purchases_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.raw_material_purchases_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: raw_material_purchases_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.raw_material_purchases_id_seq OWNED BY public.raw_material_purchases.id;


--
-- Name: raw_material_usage; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.raw_material_usage (
    id integer NOT NULL,
    raw_material_id integer NOT NULL,
    material_name text NOT NULL,
    quantity_used numeric NOT NULL,
    production_batch text,
    date date NOT NULL,
    user_id integer
);


--
-- Name: raw_material_usage_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.raw_material_usage_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: raw_material_usage_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.raw_material_usage_id_seq OWNED BY public.raw_material_usage.id;


--
-- Name: raw_materials; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.raw_materials (
    id integer NOT NULL,
    material_name text NOT NULL,
    unit text DEFAULT 'kg'::text NOT NULL,
    current_stock numeric DEFAULT '0'::numeric NOT NULL,
    user_id integer
);


--
-- Name: raw_materials_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.raw_materials_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: raw_materials_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.raw_materials_id_seq OWNED BY public.raw_materials.id;


--
-- Name: sales; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.sales (
    id integer NOT NULL,
    date date NOT NULL,
    flock_id integer,
    quantity integer NOT NULL,
    price_per_unit numeric NOT NULL,
    total_amount numeric NOT NULL,
    buyer text,
    type text DEFAULT 'eggs'::text,
    user_id integer
);


--
-- Name: sales_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.sales_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: sales_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.sales_id_seq OWNED BY public.sales.id;


--
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    id integer NOT NULL,
    username text NOT NULL,
    password text NOT NULL,
    role text DEFAULT 'viewer'::text NOT NULL,
    name text,
    status text DEFAULT 'pending'::text NOT NULL,
    account_expires_at timestamp without time zone
);


--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: alerts id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.alerts ALTER COLUMN id SET DEFAULT nextval('public.alerts_id_seq'::regclass);


--
-- Name: conversations id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.conversations ALTER COLUMN id SET DEFAULT nextval('public.conversations_id_seq'::regclass);


--
-- Name: egg_production id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.egg_production ALTER COLUMN id SET DEFAULT nextval('public.egg_production_id_seq'::regclass);


--
-- Name: expenses id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.expenses ALTER COLUMN id SET DEFAULT nextval('public.expenses_id_seq'::regclass);


--
-- Name: farms id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.farms ALTER COLUMN id SET DEFAULT nextval('public.farms_id_seq'::regclass);


--
-- Name: feed_consumption id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.feed_consumption ALTER COLUMN id SET DEFAULT nextval('public.feed_consumption_id_seq'::regclass);


--
-- Name: feed_purchases id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.feed_purchases ALTER COLUMN id SET DEFAULT nextval('public.feed_purchases_id_seq'::regclass);


--
-- Name: feed_types id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.feed_types ALTER COLUMN id SET DEFAULT nextval('public.feed_types_id_seq'::regclass);


--
-- Name: flocks id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.flocks ALTER COLUMN id SET DEFAULT nextval('public.flocks_id_seq'::regclass);


--
-- Name: incomes id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.incomes ALTER COLUMN id SET DEFAULT nextval('public.incomes_id_seq'::regclass);


--
-- Name: messages id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.messages ALTER COLUMN id SET DEFAULT nextval('public.messages_id_seq'::regclass);


--
-- Name: raw_material_purchases id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.raw_material_purchases ALTER COLUMN id SET DEFAULT nextval('public.raw_material_purchases_id_seq'::regclass);


--
-- Name: raw_material_usage id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.raw_material_usage ALTER COLUMN id SET DEFAULT nextval('public.raw_material_usage_id_seq'::regclass);


--
-- Name: raw_materials id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.raw_materials ALTER COLUMN id SET DEFAULT nextval('public.raw_materials_id_seq'::regclass);


--
-- Name: sales id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sales ALTER COLUMN id SET DEFAULT nextval('public.sales_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Data for Name: alerts; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.alerts (id, type, message, severity, is_read, created_at, user_id) FROM stdin;
2	low_feed	CRITICAL: Layer Mash Phase 2 is at minimum stock level — only 0kg remaining!	high	t	2026-03-28 20:28:06.312545	1
4	low_feed	CRITICAL: Layer Mash Phase 2 is at minimum stock level — only 0kg remaining!	high	t	2026-03-28 21:25:52.67191	1
3	low_feed	CRITICAL: Layer Mash Phase 1 is at minimum stock level — only 0kg remaining!	high	t	2026-03-28 20:28:06.325321	1
5	low_feed	CRITICAL: Layer Mash Phase 2 is at minimum stock level — only 0kg remaining!	high	f	2026-03-30 21:57:41.422443	1
6	low_feed	CRITICAL: Layer Mash Phase 1 is at minimum stock level — only 0kg remaining!	high	f	2026-03-30 21:57:41.436439	1
7	low_feed	CRITICAL: Layer mash phase 3 is at minimum stock level — only 0kg remaining!	high	f	2026-03-30 21:57:41.444201	1
\.


--
-- Data for Name: conversations; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.conversations (id, title, created_at) FROM stdin;
\.


--
-- Data for Name: egg_production; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.egg_production (id, flock_id, date, quantity, damaged, user_id) FROM stdin;
75	1	2025-09-28	1	0	1
76	1	2025-10-07	12	0	1
77	1	2025-10-08	21	1	1
78	1	2025-10-09	32	0	1
79	1	2025-10-10	48	5	1
80	1	2025-10-11	62	1	1
81	1	2025-10-12	73	2	1
82	1	2025-10-13	94	3	1
83	1	2025-10-14	112	1	1
84	1	2025-10-15	132	7	1
85	1	2025-10-16	148	5	1
86	1	2025-10-17	201	8	1
87	1	2025-10-18	225	3	1
88	1	2025-10-19	257	8	1
89	1	2025-10-20	269	4	1
90	1	2025-10-21	298	5	1
91	1	2025-10-22	335	10	1
92	1	2025-10-23	332	9	1
93	1	2025-10-24	347	10	1
94	1	2025-10-25	367	17	1
96	1	2025-10-27	375	9	1
97	1	2025-10-28	400	5	1
98	1	2025-10-29	395	17	1
99	1	2025-10-30	410	6	1
100	1	2025-10-31	380	15	1
101	1	2025-11-01	427	10	1
102	1	2025-11-02	424	6	1
103	1	2025-11-03	454	4	1
105	1	2025-11-04	436	5	1
106	1	2025-11-05	426	8	1
107	1	2025-11-06	425	10	1
108	1	2025-11-07	436	8	1
109	1	2025-11-08	436	3	1
110	1	2025-11-09	439	7	1
111	1	2025-11-10	437	4	1
183	1	2026-01-20	385	10	1
112	1	2025-11-11	437	3	1
113	1	2025-11-12	432	4	1
114	1	2025-11-13	439	5	1
184	1	2026-01-21	399	1	1
115	1	2025-11-14	432	5	1
185	1	2026-01-22	405	4	1
116	1	2025-11-15	427	0	1
117	1	2025-11-16	432	4	1
118	1	2025-11-17	430	2	1
119	1	2025-11-18	426	5	1
120	1	2025-11-19	431	6	1
121	1	2025-11-20	434	3	1
122	1	2025-11-21	420	2	1
123	1	2025-11-22	420	3	1
124	1	2025-11-23	420	0	1
125	1	2025-11-24	420	2	1
126	1	2025-11-25	422	3	1
127	1	2025-11-26	411	8	1
128	1	2025-11-27	398	7	1
129	1	2025-11-28	398	7	1
130	1	2025-11-29	397	4	1
131	1	2025-11-30	390	8	1
132	1	2025-12-01	404	7	1
133	1	2025-12-02	411	3	1
134	1	2025-12-03	413	3	1
135	1	2025-12-04	415	4	1
136	1	2025-12-05	415	9	1
137	1	2025-12-06	415	7	1
138	1	2025-12-07	395	6	1
139	1	2025-12-08	411	10	1
140	1	2025-12-09	398	7	1
141	1	2025-12-10	402	18	1
142	1	2025-12-11	405	6	1
143	1	2025-12-12	404	5	1
144	1	2025-12-13	416	4	1
145	1	2025-12-14	422	2	1
146	1	2025-12-15	424	2	1
147	1	2025-12-16	409	5	1
148	1	2025-12-17	424	3	1
149	1	2025-12-18	411	5	1
150	1	2025-12-19	414	8	1
151	1	2025-12-20	410	7	1
152	1	2025-12-21	414	6	1
153	1	2025-12-22	413	6	1
154	1	2025-12-23	416	5	1
155	1	2025-12-24	416	4	1
156	1	2025-12-25	416	6	1
157	1	2025-12-26	410	12	1
158	1	2025-12-27	413	7	1
159	1	2025-12-28	407	5	1
160	1	2025-12-29	408	6	1
161	1	2025-12-30	435	4	1
162	1	2025-12-31	408	7	1
163	1	2026-01-01	405	5	1
164	1	2026-01-02	400	15	1
165	1	2026-01-03	390	14	1
166	1	2026-01-04	390	14	1
167	1	2026-01-05	410	6	1
168	1	2026-01-06	391	4	1
169	1	2026-01-07	415	6	1
170	1	2026-01-08	405	8	1
171	1	2026-01-09	390	9	1
172	1	2026-01-09	369	5	1
173	1	2026-01-10	356	4	1
174	1	2026-01-11	359	6	1
175	1	2026-01-12	343	5	1
176	1	2026-01-13	362	3	1
177	1	2026-01-14	352	6	1
178	1	2026-01-15	373	2	1
179	1	2026-01-16	373	2	1
181	1	2026-01-18	373	5	1
182	1	2026-01-19	380	1	1
180	1	2026-01-17	373	5	1
95	1	2025-10-26	379	10	1
186	1	2026-01-23	405	4	1
187	1	2026-01-24	480	6	1
188	1	2026-01-25	411	4	1
189	1	2026-01-26	425	7	1
190	1	2026-01-27	421	6	1
191	1	2026-01-28	424	4	1
192	1	2026-01-29	423	3	1
193	1	2026-01-30	412	10	1
194	1	2026-01-31	416	3	1
195	1	2026-02-01	419	4	1
196	1	2026-02-02	420	3	1
197	1	2026-02-03	410	10	1
198	1	2026-02-04	405	7	1
199	1	2026-02-05	428	4	1
200	1	2026-02-06	422	5	1
201	1	2026-02-07	422	4	1
202	1	2026-02-08	434	3	1
203	1	2026-02-09	423	4	1
204	1	2026-02-10	412	2	1
205	1	2026-02-11	431	5	1
206	1	2026-02-12	422	4	1
207	1	2026-02-13	425	5	1
208	1	2026-02-14	420	7	1
209	1	2026-02-15	405	2	1
210	1	2026-02-16	419	8	1
211	1	2026-02-17	412	6	1
212	1	2026-02-18	420	1	1
213	1	2026-02-19	419	2	1
214	1	2026-02-20	420	0	1
215	1	2026-02-21	415	5	1
216	1	2026-02-22	424	3	1
217	1	2026-02-23	410	7	1
219	1	2026-02-25	415	5	1
220	1	2026-02-26	422	4	1
221	1	2026-02-27	402	3	1
222	1	2026-02-28	416	3	1
223	1	2026-03-01	422	5	1
224	1	2026-03-02	432	4	1
225	1	2026-03-03	414	8	1
226	1	2026-03-04	423	7	1
227	1	2026-03-05	431	6	1
228	1	2026-03-06	421	4	1
229	1	2026-03-07	416	5	1
230	1	2026-03-08	430	4	1
231	1	2026-03-09	430	10	1
232	1	2026-03-10	434	3	1
218	1	2026-03-11	432	4	1
233	1	2026-03-12	434	2	1
234	1	2026-03-13	434	3	1
235	1	2026-03-14	434	4	1
236	1	2026-03-15	423	1	1
237	1	2026-03-16	399	5	1
238	1	2026-03-17	405	3	1
239	1	2026-03-18	397	4	1
240	1	2026-03-19	389	2	1
241	1	2026-03-20	389	2	1
242	1	2026-03-21	390	0	1
243	1	2026-03-22	390	0	1
245	1	2026-03-24	386	5	1
246	1	2026-03-25	387	7	1
247	1	2026-03-26	394	5	1
248	1	2026-03-27	412	2	1
249	1	2026-03-28	410	4	1
250	1	2026-03-29	418	5	1
251	1	2026-03-30	427	3	1
252	69	2026-03-31	300	5	36
253	70	2026-03-31	120	1	38
254	1	2026-03-31	425	6	1
244	1	2026-03-23	399	13	1
255	1	2026-04-01	436	12	1
256	69	2026-04-02	1000	1	36
257	71	2026-04-02	600	5	39
\.


--
-- Data for Name: expenses; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.expenses (id, date, category, amount, notes, farm_id, user_id) FROM stdin;
6	2025-05-28	medicine	2500	chick  start	\N	1
7	2025-05-28	medicine	7000	amino total	\N	1
8	2025-05-28	utility	12000	thermometre	\N	1
9	2025-05-27	utility	1500	ibase	\N	1
10	2025-05-29	other	16000	matera	\N	1
11	2025-05-29	medicine	2000	umuti  bakandagiramo	\N	1
12	2025-05-29	utility	23000	amakara	\N	1
13	2025-05-31	utility	22000	amakara	\N	1
14	2025-05-31	utility	18000	ihema rinini	\N	1
15	2025-05-31	utility	6000	ihema rito	\N	1
16	2025-06-04	medicine	6000	urukingo	\N	1
17	2025-06-06	medicine	14000	anti-biotique	\N	1
18	2025-06-06	utility	22000	amakara	\N	1
19	2025-06-06	medicine	3000	amprorium	\N	1
20	2025-06-10	medicine	7000	amino total	\N	1
21	2025-06-11	medicine	6000	urukingo	\N	1
23	2025-05-14	medicine	22000	amakara	\N	1
22	2025-06-13	medicine	10000	limoxin	\N	1
24	2025-05-18	medicine	4000	urukingo	\N	1
25	2025-06-18	utility	22000	amakara	\N	1
26	2025-06-18	utility	22000	amakara	\N	1
27	2025-06-21	medicine	7000	amino total	\N	1
28	2025-06-22	utility	6000	urukingo	\N	1
29	2025-06-28	medicine	5000	vitamin introvit	\N	1
30	2025-06-29	medicine	5000	vitamin 	\N	1
31	2025-07-02	medicine	4000	urukingo	\N	1
32	2025-07-03	utility	1500	ibarizo	\N	1
33	2025-07-03	other	400	transport	\N	1
34	2025-07-07	medicine	7000	sulfadimidin	\N	1
35	2025-07-15	medicine	17000	urukingo rwo mu ibaba	\N	1
36	2025-07-15	medicine	20000	verterinair	\N	1
37	2025-07-15	other	1500	transport	\N	1
38	2025-07-15	medicine	28000	vitamin 	\N	1
39	2025-07-16	other	3000	transport	\N	1
40	2025-07-18	medicine	8500	doxin	\N	1
41	2025-07-20	utility	40000	feeder	\N	1
42	2025-07-23	medicine	6000	urukingo	\N	1
43	2025-07-25	utility	7000	ibarizo	\N	1
44	2025-08-13	medicine	3500	amprorium	\N	1
45	2025-08-06	medicine	9000	urukingo	\N	1
46	2025-08-07	medicine	9000	urukingo	\N	1
47	2025-08-30	utility	29000	drinker	\N	1
48	2025-09-10	utility	6000	lever	\N	1
49	2025-09-25	utility	14000	ibarizo	\N	1
50	2025-10-05	medicine	4000	calcium	\N	1
51	2025-10-05	medicine	20000	vitamin 	\N	1
52	2025-11-30	utility	8000	ibarizo	\N	1
53	2025-11-14	medicine	30000	vitamin introvit	\N	1
54	2025-10-28	medicine	6000	lever	\N	1
56	2025-12-27	medicine	30000	introvit	\N	1
55	2026-03-21	medicine	5000	leva	\N	1
57	2025-11-14	medicine	30000	introvit	\N	1
59	2025-12-01	medicine	6000	leva	\N	1
60	2026-02-19	medicine	25000	Meganutri	\N	1
61	2026-03-30	medicine	45000	amino layer extra eggs sept,dec , january	\N	1
62	2026-03-30	utility	6000	ibarizo	\N	1
63	2025-04-06	chicks_purchase	1075000	isa brown, loharman brown 500*2150	\N	1
58	2025-11-01	medicine	6000	leva	\N	1
64	2026-04-01	utility	16000	ibarizo	\N	1
65	2026-04-01	labor	4000	guhemba  mishima (ibarizo)	\N	1
\.


--
-- Data for Name: farms; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.farms (id, name, location, user_id) FROM stdin;
1	Sunny Poultry Farm	Replit Valley	1
37	Jeannine's Farm		36
39	Pawla's Farm		38
40	Olivier SHEJA's Farm		39
41	computer's Farm		40
\.


--
-- Data for Name: feed_consumption; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.feed_consumption (id, flock_id, feed_type_id, quantity, date, user_id) FROM stdin;
35	1	39	60	2026-04-02	1
\.


--
-- Data for Name: feed_purchases; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.feed_purchases (id, feed_type_id, feed_name, quantity, unit_price, total_cost, supplier, date, batch_no, expiry_date, storage_location, status, approved_by, feed_type, user_id) FROM stdin;
38	39	layer feed	250	730	182500.00	Gorilla	2026-04-02	21 mar2026	2026-04-30	Stock 1	pending	\N	Layer	1
\.


--
-- Data for Name: feed_types; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.feed_types (id, name, unit, reorder_point, minimum_stock_level, cost_per_unit, lead_time_days, category, user_id) FROM stdin;
38	Layer Mash Phase 2	kg	100	0	0	3	Grower	1
1	Layer Mash Phase 1	kg	150	0	450	2	\N	1
39	Layer mash phase 3	kg	100	0	0	3	Layer	1
\.


--
-- Data for Name: flocks; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.flocks (id, farm_id, name, bird_count, breed, start_date, status, approved_by, user_id) FROM stdin;
1	1	Layer House A	520	ISA BROWN	2025-05-28	approved	1	1
69	37	1253214	300	ISA BROWN	2025-09-24	pending	\N	36
70	39	LAYER HAUSE A	400	ISA BROWN	2026-03-05	pending	\N	38
71	40	A	1000	Inyarwanda	2026-03-01	approved	39	39
\.


--
-- Data for Name: incomes; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.incomes (id, source, amount, date, description, category, status, user_id) FROM stdin;
\.


--
-- Data for Name: messages; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.messages (id, conversation_id, role, content, created_at) FROM stdin;
\.


--
-- Data for Name: raw_material_purchases; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.raw_material_purchases (id, raw_material_id, material_name, quantity, unit_price, total_cost, supplier, date, user_id) FROM stdin;
\.


--
-- Data for Name: raw_material_usage; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.raw_material_usage (id, raw_material_id, material_name, quantity_used, production_batch, date, user_id) FROM stdin;
\.


--
-- Data for Name: raw_materials; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.raw_materials (id, material_name, unit, current_stock, user_id) FROM stdin;
\.


--
-- Data for Name: sales; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.sales (id, date, flock_id, quantity, price_per_unit, total_amount, buyer, type, user_id) FROM stdin;
40	2026-03-29	1	6	6500	39000.00	Fidele karambo  0786344505	manure	1
41	2026-03-19	1	8	6500	52000.00	Maurice	manure	1
42	2026-03-13	1	6	6500	39000.00	maurice	manure	1
43	2025-12-06	1	10	6500	65000.00	maurice	manure	1
44	2025-11-06	1	6	6500	39000.00	Maurice	manure	1
45	2025-08-31	1	13	6500	84500.00	Maurice	manure	1
46	2025-11-20	1	14	6500	91000.00	Maurice	manure	1
47	2025-10-23	1	60	156	9360.00	zunguzai	eggs	1
48	2025-10-23	1	30	160	4800.00	boutique	eggs	1
51	2025-10-31	1	2	156	312.00	boutique	eggs	1
116	2026-03-31	1	14	4600	64400.00	claire	eggs	1
50	2025-10-30	1	120	3800	456000.00	benda	eggs	1
49	2025-10-20	1	30	4500	135000.00	moise	eggs	1
52	2025-11-01	1	1	4700	4700.00	zunguzai	eggs	1
53	2025-11-03	1	1	4700	4700.00	boutique	eggs	1
54	2025-11-05	1	1	4200	4200.00	boutique	eggs	1
55	2025-11-06	1	100	4000	400000.00	benda	eggs	1
56	2025-11-13	1	105	3800	399000.00		eggs	1
57	2025-11-13	1	10	4400	44000.00	claire	eggs	1
58	2025-11-15	1	20	4400	88000.00	claire	eggs	1
59	2025-11-18	1	20	4400	88000.00	claire	eggs	1
60	2025-11-19	1	25	4400	110000.00	claire	eggs	1
61	2025-11-27	1	70	3800	266000.00	benda	eggs	1
62	2025-12-18	1	65	4000	260000.00	benda	eggs	1
63	2025-12-19	1	10	4300	43000.00	claire	eggs	1
64	2025-11-22	1	1	4500	4500.00	boutique	eggs	1
65	2025-12-28	1	15	4600	69000.00	claire	eggs	1
66	2025-12-26	1	65	4400	286000.00	benda	eggs	1
67	2025-12-29	1	13	4600	59800.00	claire	eggs	1
68	2025-12-30	1	11	4600	50600.00	claire	eggs	1
69	2025-12-31	1	4	4600	18400.00	mukecuru	eggs	1
70	2026-01-02	1	17	4600	78200.00	claire	eggs	1
71	2026-01-03	1	11	4600	50600.00	claire	eggs	1
72	2026-01-04	1	15	4600	69000.00	claire	eggs	1
73	2026-01-05	1	13	4600	59800.00	claire	eggs	1
74	2026-01-06	1	12	4600	55200.00	claire	eggs	1
75	2026-01-07	1	12	4600	55200.00	claire	eggs	1
76	2026-01-08	1	14	4600	64400.00	claire	eggs	1
77	2026-01-09	1	12	4600	55200.00	claire	eggs	1
78	2026-01-12	1	35	4600	161000.00	claire	eggs	1
79	2026-01-14	1	11	4600	50600.00	claire	eggs	1
80	2026-01-15	1	13	4600	59800.00	claire	eggs	1
81	2026-01-16	1	12	4600	55200.00	claire	eggs	1
82	2026-01-17	1	10	4600	46000.00	claire	eggs	1
83	2026-01-20	1	10	4600	46000.00	claire	eggs	1
84	2026-01-22	1	50	4700	235000.00	claire	eggs	1
85	2026-01-24	1	10	4700	47000.00	claire	eggs	1
86	2026-01-27	1	20	4700	94000.00	claire	eggs	1
88	2026-01-29	1	18	4700	84600.00	claire	eggs	1
89	2026-01-31	1	25	4700	117500.00	claire	eggs	1
90	2026-02-02	1	11	4700	51700.00	claire	eggs	1
91	2026-02-03	1	22	4700	103400.00	claire	eggs	1
92	2026-02-04	1	28	4700	131600.00	claire	eggs	1
93	2026-02-10	1	15	4600	69000.00	claire	eggs	1
94	2026-02-11	1	4	4700	18800.00	claire	eggs	1
95	2026-02-15	1	20	4600	92000.00	claire	eggs	1
96	2026-02-17	1	41	4600	188600.00	claire	eggs	1
97	2026-02-20	1	14	4600	64400.00	claire	eggs	1
98	2026-02-24	1	50	4600	230000.00	claire	eggs	1
99	2026-03-05	1	31	4600	142600.00	claire	eggs	1
100	2026-03-06	1	39	4600	179400.00	claire	eggs	1
101	2026-03-07	1	15	4600	69000.00	claire	eggs	1
102	2026-03-08	1	12	4600	55200.00	claire	eggs	1
103	2026-03-10	1	30	4600	138000.00	claire	eggs	1
104	2026-03-12	1	14	4600	64400.00	claire	eggs	1
105	2026-03-14	1	11	4600	50600.00	claire	eggs	1
106	2026-03-16	1	13	4600	59800.00	claire	eggs	1
107	2026-03-17	1	14	4600	64400.00	claire	eggs	1
108	2026-03-18	1	13	4600	59800.00	claire	eggs	1
109	2026-03-23	1	13	4600	59800.00	claire	eggs	1
110	2026-03-24	1	13	4600	59800.00	claire	eggs	1
111	2026-03-26	1	13	4600	59800.00	claire	eggs	1
112	2026-03-27	1	13	4600	59800.00	claire	eggs	1
113	2026-03-28	1	14	4600	64400.00	claire	eggs	1
114	2026-03-29	1	14	4600	64400.00	claire	eggs	1
115	2026-03-30	1	14	4600	64400.00	claire	eggs	1
117	2026-04-01	1	14	4600	64400.00	claire	eggs	1
87	2026-01-28	1	17	4700	79900.00	claire	eggs	1
118	2026-04-02	1	14	4600	64400.00	claire	eggs	1
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.users (id, username, password, role, name, status, account_expires_at) FROM stdin;
1	admin	9a5a702edc6a782df284935243e2e0068da02648b6aabcb672d2ac1e9bcc60afb38501f39d41f18b5cb43ee5db3cc86a45ca7bca21d92a890ec78a123377e4cb.d6633625f351ded461f2705bec0e2361	admin	Farm Admin	active	\N
36	Jeannine	85b3a1f1617ec05fcfc152f6ad24922ee629b6e700c83c08c069d0e9af973fe270a346431fe8b495b1ab81543ea3b4fcd347a51e836a4bf8b4ed21b40f5fe06b.6b519c719fc402249ada9572500fb1f6	manager	Jeannine	active	\N
38	Pawla	2fc21f06a50745c8fe978708f7a2d8cb4bc508e32e7592a79f72702f4fd39951abb28ee5979c185a4ce17044df3c07016bb3cc12e19f82a57ee33b933fd1e605.db06f725bfb2e13a4cdac835fb419fb7	viewer	Pawla	active	\N
39	sheja_olivier	097355aba859f88863a2e3d061de48d9d5318d4dae1ee197ebc4fb49160bf738f65eb4ce476dee1b9562821c34ce36b362c8bb71d02c4bb5dc913d3fb5b107cb.e7035e1bae7a90ddcb39cdcc63e18412	manager	Olivier SHEJA	active	\N
40	computer	13dd4a7841ecf37415c61ca4fe7ec11e686a9ea8af255c48602d0926a9b51b907fa2a5df706499bfb30ebb4a1142e0d11f99e96bbd920c03412c97f98df99d5c.3d395ba169d43f45088d43e871905f24	manager	computer	active	\N
\.


--
-- Name: alerts_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.alerts_id_seq', 7, true);


--
-- Name: conversations_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.conversations_id_seq', 1, false);


--
-- Name: egg_production_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.egg_production_id_seq', 257, true);


--
-- Name: expenses_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.expenses_id_seq', 65, true);


--
-- Name: farms_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.farms_id_seq', 41, true);


--
-- Name: feed_consumption_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.feed_consumption_id_seq', 35, true);


--
-- Name: feed_purchases_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.feed_purchases_id_seq', 38, true);


--
-- Name: feed_types_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.feed_types_id_seq', 39, true);


--
-- Name: flocks_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.flocks_id_seq', 71, true);


--
-- Name: incomes_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.incomes_id_seq', 1, true);


--
-- Name: messages_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.messages_id_seq', 1, false);


--
-- Name: raw_material_purchases_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.raw_material_purchases_id_seq', 1, true);


--
-- Name: raw_material_usage_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.raw_material_usage_id_seq', 1, true);


--
-- Name: raw_materials_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.raw_materials_id_seq', 1, true);


--
-- Name: sales_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.sales_id_seq', 118, true);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.users_id_seq', 40, true);


--
-- Name: alerts alerts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.alerts
    ADD CONSTRAINT alerts_pkey PRIMARY KEY (id);


--
-- Name: conversations conversations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.conversations
    ADD CONSTRAINT conversations_pkey PRIMARY KEY (id);


--
-- Name: egg_production egg_production_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.egg_production
    ADD CONSTRAINT egg_production_pkey PRIMARY KEY (id);


--
-- Name: expenses expenses_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.expenses
    ADD CONSTRAINT expenses_pkey PRIMARY KEY (id);


--
-- Name: farms farms_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.farms
    ADD CONSTRAINT farms_pkey PRIMARY KEY (id);


--
-- Name: feed_consumption feed_consumption_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.feed_consumption
    ADD CONSTRAINT feed_consumption_pkey PRIMARY KEY (id);


--
-- Name: feed_purchases feed_purchases_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.feed_purchases
    ADD CONSTRAINT feed_purchases_pkey PRIMARY KEY (id);


--
-- Name: feed_types feed_types_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.feed_types
    ADD CONSTRAINT feed_types_pkey PRIMARY KEY (id);


--
-- Name: flocks flocks_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.flocks
    ADD CONSTRAINT flocks_pkey PRIMARY KEY (id);


--
-- Name: incomes incomes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.incomes
    ADD CONSTRAINT incomes_pkey PRIMARY KEY (id);


--
-- Name: messages messages_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.messages
    ADD CONSTRAINT messages_pkey PRIMARY KEY (id);


--
-- Name: raw_material_purchases raw_material_purchases_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.raw_material_purchases
    ADD CONSTRAINT raw_material_purchases_pkey PRIMARY KEY (id);


--
-- Name: raw_material_usage raw_material_usage_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.raw_material_usage
    ADD CONSTRAINT raw_material_usage_pkey PRIMARY KEY (id);


--
-- Name: raw_materials raw_materials_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.raw_materials
    ADD CONSTRAINT raw_materials_pkey PRIMARY KEY (id);


--
-- Name: sales sales_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sales
    ADD CONSTRAINT sales_pkey PRIMARY KEY (id);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: users users_username_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_username_unique UNIQUE (username);


--
-- Name: alerts alerts_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.alerts
    ADD CONSTRAINT alerts_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: egg_production egg_production_flock_id_flocks_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.egg_production
    ADD CONSTRAINT egg_production_flock_id_flocks_id_fk FOREIGN KEY (flock_id) REFERENCES public.flocks(id);


--
-- Name: egg_production egg_production_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.egg_production
    ADD CONSTRAINT egg_production_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: expenses expenses_farm_id_farms_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.expenses
    ADD CONSTRAINT expenses_farm_id_farms_id_fk FOREIGN KEY (farm_id) REFERENCES public.farms(id);


--
-- Name: expenses expenses_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.expenses
    ADD CONSTRAINT expenses_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: farms farms_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.farms
    ADD CONSTRAINT farms_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: feed_consumption feed_consumption_feed_type_id_feed_types_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.feed_consumption
    ADD CONSTRAINT feed_consumption_feed_type_id_feed_types_id_fk FOREIGN KEY (feed_type_id) REFERENCES public.feed_types(id);


--
-- Name: feed_consumption feed_consumption_flock_id_flocks_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.feed_consumption
    ADD CONSTRAINT feed_consumption_flock_id_flocks_id_fk FOREIGN KEY (flock_id) REFERENCES public.flocks(id);


--
-- Name: feed_consumption feed_consumption_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.feed_consumption
    ADD CONSTRAINT feed_consumption_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: feed_purchases feed_purchases_approved_by_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.feed_purchases
    ADD CONSTRAINT feed_purchases_approved_by_users_id_fk FOREIGN KEY (approved_by) REFERENCES public.users(id);


--
-- Name: feed_purchases feed_purchases_feed_type_id_feed_types_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.feed_purchases
    ADD CONSTRAINT feed_purchases_feed_type_id_feed_types_id_fk FOREIGN KEY (feed_type_id) REFERENCES public.feed_types(id);


--
-- Name: feed_purchases feed_purchases_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.feed_purchases
    ADD CONSTRAINT feed_purchases_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: feed_types feed_types_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.feed_types
    ADD CONSTRAINT feed_types_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: flocks flocks_approved_by_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.flocks
    ADD CONSTRAINT flocks_approved_by_users_id_fk FOREIGN KEY (approved_by) REFERENCES public.users(id);


--
-- Name: flocks flocks_farm_id_farms_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.flocks
    ADD CONSTRAINT flocks_farm_id_farms_id_fk FOREIGN KEY (farm_id) REFERENCES public.farms(id);


--
-- Name: flocks flocks_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.flocks
    ADD CONSTRAINT flocks_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: incomes incomes_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.incomes
    ADD CONSTRAINT incomes_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: messages messages_conversation_id_conversations_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.messages
    ADD CONSTRAINT messages_conversation_id_conversations_id_fk FOREIGN KEY (conversation_id) REFERENCES public.conversations(id) ON DELETE CASCADE;


--
-- Name: raw_material_purchases raw_material_purchases_raw_material_id_raw_materials_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.raw_material_purchases
    ADD CONSTRAINT raw_material_purchases_raw_material_id_raw_materials_id_fk FOREIGN KEY (raw_material_id) REFERENCES public.raw_materials(id);


--
-- Name: raw_material_purchases raw_material_purchases_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.raw_material_purchases
    ADD CONSTRAINT raw_material_purchases_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: raw_material_usage raw_material_usage_raw_material_id_raw_materials_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.raw_material_usage
    ADD CONSTRAINT raw_material_usage_raw_material_id_raw_materials_id_fk FOREIGN KEY (raw_material_id) REFERENCES public.raw_materials(id);


--
-- Name: raw_material_usage raw_material_usage_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.raw_material_usage
    ADD CONSTRAINT raw_material_usage_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: raw_materials raw_materials_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.raw_materials
    ADD CONSTRAINT raw_materials_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: sales sales_flock_id_flocks_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sales
    ADD CONSTRAINT sales_flock_id_flocks_id_fk FOREIGN KEY (flock_id) REFERENCES public.flocks(id);


--
-- Name: sales sales_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sales
    ADD CONSTRAINT sales_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- PostgreSQL database dump complete
--

\unrestrict CmNeIu4Fw5BF2WEUD07HHp1XE6PFbdFfhZ9sSvjTYgZ0NuNydpuwjrukZrWQISN


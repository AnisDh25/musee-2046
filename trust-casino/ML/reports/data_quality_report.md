# Data quality report

Generated: 2026-12-03T20:22:32.198798+00:00
Python 3.11.9 | pandas 3.1.1 | chunk size 50000

## File inventory

| Dataset | File | Bytes | Rows | Columns | Duplicate keys/rows |
|---|---|---:|---:|---:|---:|
| olist | olist_customers_dataset.csv | 9,033,957 | 99,441 | 5 | 0 |
| olist | olist_geolocation_dataset.csv | 61,273,883 | 1,000,163 | 5 | 261,831 |
| olist | olist_order_items_dataset.csv | 15,438,671 | 112,650 | 7 | 0 |
| olist | olist_order_payments_dataset.csv | 5,777,138 | 103,886 | 5 | 0 |
| olist | olist_order_reviews_dataset.csv | 14,451,670 | 99,224 | 7 | 814 |
| olist | olist_orders_dataset.csv | 17,654,914 | 99,441 | 8 | 0 |
| olist | olist_products_dataset.csv | 2,379,446 | 32,951 | 9 | 0 |
| olist | olist_sellers_dataset.csv | 174,703 | 3,095 | 4 | 0 |
| olist | product_category_name_translation.csv | 2,613 | 71 | 2 | 0 |
| ieee_cis | sample_submission.csv | 6,080,314 | 506,691 | 2 | 0 |
| ieee_cis | test_identity.csv | 25,797,161 | 141,907 | 41 | 0 |
| ieee_cis | test_transaction.csv | 613,194,934 | 506,691 | 393 | 0 |
| ieee_cis | train_identity.csv | 26,529,680 | 144,233 | 41 | 0 |
| ieee_cis | train_transaction.csv | 683,351,067 | 590,540 | 394 | 0 |

## olist: column details

### olist_customers_dataset.csv

Columns: customer_id, customer_unique_id, customer_zip_code_prefix, customer_city, customer_state

Observed dtypes: {"customer_id": ["str"], "customer_unique_id": ["str"], "customer_zip_code_prefix": ["int64"], "customer_city": ["str"], "customer_state": ["str"]}

Key columns: customer_id

| Column | Missing | Percent |
|---|---:|---:|
| customer_id | 0 | 0.000% |
| customer_unique_id | 0 | 0.000% |
| customer_zip_code_prefix | 0 | 0.000% |
| customer_city | 0 | 0.000% |
| customer_state | 0 | 0.000% |

Numeric summaries:

| Column | Count | Mean | Min | Max |
|---|---:|---:|---:|---:|
| customer_zip_code_prefix | 99,441 | 35137.5 | 1003 | 99990 |

Representative frequent values (per-chunk top values):

- customer_id: {"06b8999e2fba1a1fbc88172c00ba8bc7": 1, "18955e83d337fd6b2def6b18a428ac77": 1, "4e7b3e00288586ebd08712fdd0374a03": 1, "b2b6027bc5c5109e529d4dc6358b12c3": 1, "4f2d8ab171c80ec8364f7c12e35b23ad": 1, "879864dab9bc3047522c92c82e1212b8": 1, "fd826e7cf63160e536e0908c76c3f441": 1, "5e274e7a0c3809e14aba7ad5aae0d407": 1, "5adf08e34b2e993982a47070956c5c65": 1, "4b7139f34592b3a31687243a302fa75b": 1}
- customer_unique_id: {"8d50f5eadf50201ccdcedfb9e2ac8455": 17, "3e43e6105506432c953e165fb2acf44c": 9, "de34b16117594161a6a89c50b289d35a": 5, "63cfc61cee11cbe306bff5857d00bfe4": 5, "4e65032f1f574189fb793bac5a867bbc": 4, "74cb1ad7e6d5674325c1f99b5ea30d82": 4, "1b6c7548a2a1f9037c1fd3ddfed95f33": 4, "b39dde6dd619943190a8cc9aa6db38a4": 4, "dc813062e0fc23409cd255f7f53c7074": 4, "56c8638e7c058b98aae6d74d2dd6ea23": 4}
- customer_city: {"sao paulo": 15540, "rio de janeiro": 6882, "belo horizonte": 2773, "brasilia": 2131, "curitiba": 1521, "campinas": 1444, "porto alegre": 1379, "salvador": 1245, "guarulhos": 1189, "sao bernardo do campo": 938}
- customer_state: {"SP": 41746, "RJ": 12852, "MG": 11635, "RS": 5466, "PR": 5045, "SC": 3637, "BA": 3380, "DF": 2140, "ES": 2033, "GO": 2020}

### olist_geolocation_dataset.csv

Columns: geolocation_zip_code_prefix, geolocation_lat, geolocation_lng, geolocation_city, geolocation_state

Observed dtypes: {"geolocation_zip_code_prefix": ["int64"], "geolocation_lat": ["float64"], "geolocation_lng": ["float64"], "geolocation_city": ["str"], "geolocation_state": ["str"]}

Key columns: none; full-row hashes used

| Column | Missing | Percent |
|---|---:|---:|
| geolocation_zip_code_prefix | 0 | 0.000% |
| geolocation_lat | 0 | 0.000% |
| geolocation_lng | 0 | 0.000% |
| geolocation_city | 0 | 0.000% |
| geolocation_state | 0 | 0.000% |

Numeric summaries:

| Column | Count | Mean | Min | Max |
|---|---:|---:|---:|---:|
| geolocation_zip_code_prefix | 1,000,163 | 36574.2 | 1001 | 99990 |
| geolocation_lat | 1,000,163 | -21.1762 | -36.6054 | 45.0659 |
| geolocation_lng | 1,000,163 | -46.3905 | -101.467 | 121.105 |

Representative frequent values (per-chunk top values):

- geolocation_city: {"sao paulo": 135800, "rio de janeiro": 62150, "belo horizonte": 27805, "são paulo": 23337, "curitiba": 16593, "porto alegre": 13521, "salvador": 11865, "guarulhos": 11340, "brasilia": 10470, "sao bernardo do campo": 8112}
- geolocation_state: {"SP": 404268, "MG": 126336, "RJ": 121169, "RS": 61851, "PR": 57859, "SC": 38328, "BA": 36045, "GO": 20139, "ES": 16748, "PE": 16432}

### olist_order_items_dataset.csv

Columns: order_id, order_item_id, product_id, seller_id, shipping_limit_date, price, freight_value

Observed dtypes: {"order_id": ["str"], "order_item_id": ["int64"], "product_id": ["str"], "seller_id": ["str"], "shipping_limit_date": ["str"], "price": ["float64"], "freight_value": ["float64"]}

Key columns: order_id, order_item_id

| Column | Missing | Percent |
|---|---:|---:|
| order_id | 0 | 0.000% |
| order_item_id | 0 | 0.000% |
| product_id | 0 | 0.000% |
| seller_id | 0 | 0.000% |
| shipping_limit_date | 0 | 0.000% |
| price | 0 | 0.000% |
| freight_value | 0 | 0.000% |

Numeric summaries:

| Column | Count | Mean | Min | Max |
|---|---:|---:|---:|---:|
| order_item_id | 112,650 | 1.19783 | 1 | 21 |
| price | 112,650 | 120.654 | 0.85 | 6735 |
| freight_value | 112,650 | 19.9903 | 0 | 409.68 |

Representative frequent values (per-chunk top values):

- order_id: {"8272b63d03f5f79c56e9e4120aec44ef": 21, "1b15974a0141d54e36626dca3fdc731a": 20, "ab14fdcfbe524636d65ee38360e22ce8": 20, "428a2f660dc84138d969ccd69a0ab6d5": 15, "9ef13efd6949e4573a18964dd1bbe7f5": 15, "73c8ab38f07dc94389065f7eba4f297a": 14, "9bdc4d4c71aa1de4606060929dee888c": 14, "37ee401157a3a0b28c9c6d0ed8c3b24b": 13, "2c2a19b5703863c908512d135aa6accc": 12, "3a213fcdfe7d98be74ea0dc05a8b31ae": 12}
- product_id: {"aca2eb7d00ea1a7b8ebd4e68314663af": 527, "99a4788cb24856965c36a24e339b6058": 488, "422879e10f46682990de24d770e7f83d": 484, "389d119b48cf3043d311335e499d9c6b": 392, "368c6c730842d78016ad823897a372db": 388, "53759a2ecddad2bb87a079a1f1519f73": 373, "d1c427060a0f73f6b889a5c7c61f2ac4": 343, "53b36df67ebb7c41585e8d54d6772e08": 323, "3dd2a17168ec895c781a9191c1e95ad7": 247, "154e7e31ebfa092203795c972e5804a6": 135}
- seller_id: {"6560211a19b47992c3666cc44a7e94c0": 2033, "4a3ca9315b744ce9f8e9374361493884": 1987, "1f50f920176fa81dab994f9023523100": 1931, "cc419e0650a3c5ba77189a1882b7556a": 1775, "da8622b14eb17ae2831f4ac5b9dab84a": 1551, "955fee9216a65b617aa5c0531780ce60": 1499, "1025f0e2d44d7041d6cf58b6550e0bfa": 1428, "7c67e1448b00f6e969d365cea6b010ab": 1364, "ea8482cd71df3c1969d7b9473ff13abc": 1203, "3d871de0142ce09b7081e2b9d1733cb1": 679}
- shipping_limit_date: {"2017-07-21 18:25:23": 21, "2018-03-01 02:50:48": 20, "2017-08-30 14:30:23": 20, "2017-11-30 10:30:51": 15, "2017-02-03 21:44:49": 15, "2017-12-21 02:30:41": 14, "2018-02-28 11:48:12": 14, "2018-04-19 02:30:52": 13, "2018-06-13 17:30:35": 13, "2018-04-25 22:11:43": 13}

### olist_order_payments_dataset.csv

Columns: order_id, payment_sequential, payment_type, payment_installments, payment_value

Observed dtypes: {"order_id": ["str"], "payment_sequential": ["int64"], "payment_type": ["str"], "payment_installments": ["int64"], "payment_value": ["float64"]}

Key columns: order_id, payment_sequential

| Column | Missing | Percent |
|---|---:|---:|
| order_id | 0 | 0.000% |
| payment_sequential | 0 | 0.000% |
| payment_type | 0 | 0.000% |
| payment_installments | 0 | 0.000% |
| payment_value | 0 | 0.000% |

Numeric summaries:

| Column | Count | Mean | Min | Max |
|---|---:|---:|---:|---:|
| payment_sequential | 103,886 | 1.09268 | 1 | 29 |
| payment_installments | 103,886 | 2.85335 | 0 | 24 |
| payment_value | 103,886 | 154.1 | 0 | 13664.1 |

Representative frequent values (per-chunk top values):

- order_id: {"fa65dad1b0e818e3ccc5cb0e39231352": 28, "ccf804e764ed5650cd8759557269dc13": 26, "285c2e15bebd4ac83635ccc563dc71f4": 22, "ee9ca989fc93ba09a6eddc250ce01742": 19, "895ab968e7bb0d5659d16cd74cd1650c": 14, "fedcd9f7ccdc8cba3a18defedd1a5547": 13, "68986e4324f6a21481df4e6e89abcf01": 9, "21577126c19bf11a0b91592e5844ba78": 9, "67d83bd36ec2c7fb557742fb58837659": 9, "654da57158d96035814657b5143bb11b": 8}
- payment_type: {"credit_card": 76795, "boleto": 19784, "voucher": 5775, "debit_card": 1529, "not_defined": 3}

### olist_order_reviews_dataset.csv

Columns: review_id, order_id, review_score, review_comment_title, review_comment_message, review_creation_date, review_answer_timestamp

Observed dtypes: {"review_id": ["str"], "order_id": ["str"], "review_score": ["int64"], "review_comment_title": ["str"], "review_comment_message": ["str"], "review_creation_date": ["str"], "review_answer_timestamp": ["str"]}

Key columns: review_id

| Column | Missing | Percent |
|---|---:|---:|
| review_id | 0 | 0.000% |
| order_id | 0 | 0.000% |
| review_score | 0 | 0.000% |
| review_comment_title | 87,656 | 88.342% |
| review_comment_message | 58,247 | 58.703% |
| review_creation_date | 0 | 0.000% |
| review_answer_timestamp | 0 | 0.000% |

Numeric summaries:

| Column | Count | Mean | Min | Max |
|---|---:|---:|---:|---:|
| review_score | 99,224 | 4.08642 | 1 | 5 |

Representative frequent values (per-chunk top values):

- review_id: {"ddc52555ca27b0fe67d5255147682d2d": 3, "1fb4ddc969e6bea80e38deec00393a6f": 3, "39b4603793c1c7f5f36d809b4a218664": 3, "abbfacb2964f74f6487c9c10ac46daa6": 3, "4548534449b1f572e357211b90724f1b": 3, "a0a641414ff718ca079b3967ef5c2495": 2, "6b1de94de0f4bd84dfc4136818242faa": 2, "957011305e7a4b6c8a266eeeb8e0316d": 2, "d433c252647c51309432ca0b763f969b": 2, "5f35bbde2b32b8617aab15b7a9a0ae24": 2}
- order_id: {"cf73e2cb1f4a9480ed70c154da3d954a": 2, "1c308eca3f339414a92e518e2a2e5ee9": 2, "5040757d4e06a4be96d3827b860b4e7c": 2, "45390ff93f092f0de1524d486a172c33": 2, "98c977c116f7779360e9fecffd3860b6": 2, "0715dfcf2383aa72c181d8b47f6cb589": 2, "f0fbc60d51bb40c156688d9ce008237f": 2, "2acfdc5131ff2cf4433e668454c9784c": 2, "1544b91291000836c72384f035436fbf": 2, "f63a31c3349b87273468ff7e66852056": 2}
- review_comment_title: {"Recomendo": 423, "recomendo": 345, "Bom": 293, "super recomendo": 270, "Excelente": 248, "Muito bom": 247, "Ótimo": 240, "Super recomendo": 217, "Ótimo ": 207, "Otimo": 93}
- review_comment_message: {"Muito bom": 230, "Bom": 189, "muito bom": 122, "bom": 107, "Recomendo": 100, "Otimo": 99, "otimo": 96, "Ótimo ": 43, "Ótimo": 41, "Ok": 41}
- review_creation_date: {"2017-12-19 00:00:00": 463, "2018-08-28 00:00:00": 452, "2017-12-20 00:00:00": 440, "2018-05-19 00:00:00": 434, "2018-05-15 00:00:00": 425, "2018-08-14 00:00:00": 228, "2018-05-04 00:00:00": 219, "2018-03-29 00:00:00": 214, "2018-05-22 00:00:00": 213, "2018-08-01 00:00:00": 212}
- review_answer_timestamp: {"2017-06-15 23:21:05": 4, "2017-08-12 14:35:03": 3, "2017-08-12 14:35:35": 3, "2017-09-02 12:13:03": 3, "2018-08-19 22:35:54": 3, "2018-08-19 00:39:54": 3, "2017-12-09 15:34:19": 3, "2018-03-06 20:12:53": 2, "2018-02-19 19:04:21": 2, "2018-03-10 23:35:51": 2}

### olist_orders_dataset.csv

Columns: order_id, customer_id, order_status, order_purchase_timestamp, order_approved_at, order_delivered_carrier_date, order_delivered_customer_date, order_estimated_delivery_date

Observed dtypes: {"order_id": ["str"], "customer_id": ["str"], "order_status": ["str"], "order_purchase_timestamp": ["str"], "order_approved_at": ["str"], "order_delivered_carrier_date": ["str"], "order_delivered_customer_date": ["str"], "order_estimated_delivery_date": ["str"]}

Key columns: order_id

| Column | Missing | Percent |
|---|---:|---:|
| order_id | 0 | 0.000% |
| customer_id | 0 | 0.000% |
| order_status | 0 | 0.000% |
| order_purchase_timestamp | 0 | 0.000% |
| order_approved_at | 160 | 0.161% |
| order_delivered_carrier_date | 1,783 | 1.793% |
| order_delivered_customer_date | 2,965 | 2.982% |
| order_estimated_delivery_date | 0 | 0.000% |

Representative frequent values (per-chunk top values):

- order_id: {"e481f51cbdc54678b7cc49136f2d6af7": 1, "53cdb2fc8bc7dce0b6741e2150273451": 1, "47770eb9100c2d0c44946d9cf07ec65d": 1, "949d5b44dbf5de918fe9c16f97b45f8a": 1, "ad21c59c0840e6cb83a9ceb5573f8159": 1, "a4591c265e18cb1dcee52889e2d8acc3": 1, "136cce7faa42fdb2cefd53fdc79a6098": 1, "6514b8ad8028c9f2cc2374ded245783f": 1, "76c6e866289321a7c93b82b54852dc33": 1, "e69bfb5eb88e0ed6a785585b27e16dbf": 1}
- customer_id: {"9ef432eb6251297304e76186b10a928d": 1, "b0830fb4747a6c6d20dea0b8c802d7ef": 1, "41ce2a54c0b03bf3443c3d931a367089": 1, "f88197465ea7920adcdbec7375364d82": 1, "8ab97904e6daea8866dbdbc4fb7aad2c": 1, "503740e9ca751ccdda7ba28e9ab8f608": 1, "ed0271e0b7da060a393796590e7b737a": 1, "9bdf08b4b3b52b5526ff42d37d47f222": 1, "f54a9f0e6b351c431402b8461ea51999": 1, "31ad1d1b63eb9962463f764d4e6e0c9d": 1}
- order_status: {"delivered": 96478, "shipped": 1107, "canceled": 625, "unavailable": 609, "invoiced": 314, "processing": 301, "created": 5, "approved": 2}
- order_purchase_timestamp: {"2018-08-02 12:06:07": 3, "2018-06-01 13:39:44": 3, "2017-08-10 11:58:33": 2, "2018-05-17 16:59:11": 2, "2018-04-15 19:42:06": 2, "2018-02-12 17:33:54": 2, "2018-01-14 22:48:28": 2, "2017-07-28 09:35:08": 2, "2017-10-15 17:27:14": 2, "2018-04-05 22:08:31": 2}
- order_approved_at: {"2017-11-07 07:30:38": 6, "2018-02-27 04:31:01": 6, "2017-12-01 11:31:59": 5, "2018-07-24 10:31:39": 5, "2017-11-01 14:31:32": 5, "2018-01-10 10:32:22": 5, "2017-11-07 07:30:33": 5, "2018-02-27 04:31:10": 5, "2018-07-24 08:31:38": 5, "2018-03-27 04:08:34": 5}
- order_delivered_carrier_date: {"2018-05-09 15:48:00": 47, "2018-05-10 18:29:00": 32, "2018-05-07 12:31:00": 21, "2018-05-02 15:15:00": 13, "2018-05-17 15:06:00": 11, "2018-07-24 16:07:00": 11, "2018-05-15 15:39:00": 11, "2018-05-12 08:18:00": 10, "2018-05-14 13:57:00": 9, "2018-05-16 13:44:00": 9}
- order_delivered_customer_date: {"2017-12-02 00:26:45": 3, "2018-03-21 22:03:54": 2, "2017-07-12 20:17:57": 2, "2017-03-01 14:09:10": 2, "2018-07-11 22:52:20": 2, "2018-07-07 14:41:18": 2, "2017-12-21 21:17:03": 2, "2018-05-17 21:52:12": 2, "2018-05-18 22:46:45": 2, "2018-04-25 13:33:24": 2}
- order_estimated_delivery_date: {"2017-12-20 00:00:00": 522, "2018-03-12 00:00:00": 516, "2018-03-13 00:00:00": 513, "2018-02-14 00:00:00": 507, "2018-05-29 00:00:00": 278, "2018-05-30 00:00:00": 261, "2018-02-06 00:00:00": 259, "2018-03-22 00:00:00": 258, "2018-03-06 00:00:00": 257, "2018-04-12 00:00:00": 256}

### olist_products_dataset.csv

Columns: product_id, product_category_name, product_name_lenght, product_description_lenght, product_photos_qty, product_weight_g, product_length_cm, product_height_cm, product_width_cm

Observed dtypes: {"product_id": ["str"], "product_category_name": ["str"], "product_name_lenght": ["float64"], "product_description_lenght": ["float64"], "product_photos_qty": ["float64"], "product_weight_g": ["float64"], "product_length_cm": ["float64"], "product_height_cm": ["float64"], "product_width_cm": ["float64"]}

Key columns: product_id

| Column | Missing | Percent |
|---|---:|---:|
| product_id | 0 | 0.000% |
| product_category_name | 610 | 1.851% |
| product_name_lenght | 610 | 1.851% |
| product_description_lenght | 610 | 1.851% |
| product_photos_qty | 610 | 1.851% |
| product_weight_g | 2 | 0.006% |
| product_length_cm | 2 | 0.006% |
| product_height_cm | 2 | 0.006% |
| product_width_cm | 2 | 0.006% |

Numeric summaries:

| Column | Count | Mean | Min | Max |
|---|---:|---:|---:|---:|
| product_name_lenght | 32,341 | 48.4769 | 5 | 76 |
| product_description_lenght | 32,341 | 771.495 | 4 | 3992 |
| product_photos_qty | 32,341 | 2.18899 | 1 | 20 |
| product_weight_g | 32,949 | 2276.47 | 0 | 40425 |
| product_length_cm | 32,949 | 30.8151 | 7 | 105 |
| product_height_cm | 32,949 | 16.9377 | 2 | 105 |
| product_width_cm | 32,949 | 23.1967 | 6 | 118 |

Representative frequent values (per-chunk top values):

- product_id: {"1e9e8ef04dbcff4541ed26657ea517e5": 1, "3aa071139cb16b67ca9e5dea641aaa2f": 1, "96bd76ec8810374ed1b65e291975717f": 1, "cef67bcfe19066a932b7673e239eb23d": 1, "9dc1a7de274444849c219cff195d0b71": 1, "41d3672d4792049fa1779bb35283ed13": 1, "732bd381ad09e530fe0a5f457d81becb": 1, "2548af3e6e77a690cf3eb6368e9ab61e": 1, "37cc742be07708b53a98702e77a21a02": 1, "8c92109888e8cdf9d66dc7e463025574": 1}
- product_category_name: {"cama_mesa_banho": 3029, "esporte_lazer": 2867, "moveis_decoracao": 2657, "beleza_saude": 2444, "utilidades_domesticas": 2335, "automotivo": 1900, "informatica_acessorios": 1639, "brinquedos": 1411, "relogios_presentes": 1329, "telefonia": 1134}

### olist_sellers_dataset.csv

Columns: seller_id, seller_zip_code_prefix, seller_city, seller_state

Observed dtypes: {"seller_id": ["str"], "seller_zip_code_prefix": ["int64"], "seller_city": ["str"], "seller_state": ["str"]}

Key columns: seller_id

| Column | Missing | Percent |
|---|---:|---:|
| seller_id | 0 | 0.000% |
| seller_zip_code_prefix | 0 | 0.000% |
| seller_city | 0 | 0.000% |
| seller_state | 0 | 0.000% |

Numeric summaries:

| Column | Count | Mean | Min | Max |
|---|---:|---:|---:|---:|
| seller_zip_code_prefix | 3,095 | 32291.1 | 1001 | 99730 |

Representative frequent values (per-chunk top values):

- seller_id: {"3442f8959a84dea7ee197c632cb2df15": 1, "d1b65fc7debc3361ea86b5f14c68d2e2": 1, "ce3ad9de960102d0677a81f5d0bb7b2d": 1, "c0f3eea2e14555b6faeea3dd58c1b1c3": 1, "51a04a8a6bdcb23deccc82b0b80742cf": 1, "c240c4061717ac1806ae6ee72be3533b": 1, "e49c26c3edfa46d227d5121a6b6e4d37": 1, "1b938a7ec6ac5061a66a3766e0e75f90": 1, "768a86e36ad6aae3d03ee3c6433d61df": 1, "ccc4bbb5f32a6ab2b7066a4130f114e3": 1}
- seller_city: {"sao paulo": 694, "curitiba": 127, "rio de janeiro": 96, "belo horizonte": 68, "ribeirao preto": 52, "guarulhos": 50, "ibitinga": 49, "santo andre": 45, "campinas": 41, "maringa": 40}
- seller_state: {"SP": 1849, "PR": 349, "MG": 244, "SC": 190, "RJ": 171, "RS": 129, "GO": 40, "DF": 30, "ES": 23, "BA": 19}

### product_category_name_translation.csv

Columns: product_category_name, product_category_name_english

Observed dtypes: {"product_category_name": ["str"], "product_category_name_english": ["str"]}

Key columns: product_category_name

| Column | Missing | Percent |
|---|---:|---:|
| product_category_name | 0 | 0.000% |
| product_category_name_english | 0 | 0.000% |

Representative frequent values (per-chunk top values):

- product_category_name: {"beleza_saude": 1, "informatica_acessorios": 1, "automotivo": 1, "cama_mesa_banho": 1, "moveis_decoracao": 1, "esporte_lazer": 1, "perfumaria": 1, "utilidades_domesticas": 1, "telefonia": 1, "relogios_presentes": 1}
- product_category_name_english: {"health_beauty": 1, "computers_accessories": 1, "auto": 1, "bed_bath_table": 1, "furniture_decor": 1, "sports_leisure": 1, "perfumery": 1, "housewares": 1, "telephony": 1, "watches_gifts": 1}


## ieee_cis: column details

### sample_submission.csv

Columns: TransactionID, isFraud

Observed dtypes: {"TransactionID": ["int64"], "isFraud": ["float64"]}

Key columns: TransactionID

| Column | Missing | Percent |
|---|---:|---:|
| TransactionID | 0 | 0.000% |
| isFraud | 0 | 0.000% |

Numeric summaries:

| Column | Count | Mean | Min | Max |
|---|---:|---:|---:|---:|
| TransactionID | 506,691 | 3.91689e+06 | 3.66355e+06 | 4.17024e+06 |
| isFraud | 506,691 | 0.5 | 0.5 | 0.5 |

### test_identity.csv

Columns: TransactionID, id-01, id-02, id-03, id-04, id-05, id-06, id-07, id-08, id-09, id-10, id-11, id-12, id-13, id-14, id-15, id-16, id-17, id-18, id-19, id-20, id-21, id-22, id-23, id-24, id-25, id-26, id-27, id-28, id-29, id-30, id-31, id-32, id-33, id-34, id-35, id-36, id-37, id-38, DeviceType, DeviceInfo

Observed dtypes: {"TransactionID": ["int64"], "id-01": ["float64"], "id-02": ["float64"], "id-03": ["float64"], "id-04": ["float64"], "id-05": ["float64"], "id-06": ["float64"], "id-07": ["float64"], "id-08": ["float64"], "id-09": ["float64"], "id-10": ["float64"], "id-11": ["float64"], "id-12": ["str"], "id-13": ["float64"], "id-14": ["float64"], "id-15": ["str"], "id-16": ["str"], "id-17": ["float64"], "id-18": ["float64"], "id-19": ["float64"], "id-20": ["float64"], "id-21": ["float64"], "id-22": ["float64"], "id-23": ["str"], "id-24": ["float64"], "id-25": ["float64"], "id-26": ["float64"], "id-27": ["str"], "id-28": ["str"], "id-29": ["str"], "id-30": ["str"], "id-31": ["str"], "id-32": ["float64"], "id-33": ["str"], "id-34": ["str"], "id-35": ["str"], "id-36": ["str"], "id-37": ["str"], "id-38": ["str"], "DeviceType": ["str"], "DeviceInfo": ["str"]}

Key columns: TransactionID

| Column | Missing | Percent |
|---|---:|---:|
| TransactionID | 0 | 0.000% |
| id-01 | 0 | 0.000% |
| id-02 | 4,931 | 3.475% |
| id-03 | 75,426 | 53.152% |
| id-04 | 75,426 | 53.152% |
| id-05 | 7,157 | 5.043% |
| id-06 | 7,157 | 5.043% |
| id-07 | 136,848 | 96.435% |
| id-08 | 136,848 | 96.435% |
| id-09 | 67,569 | 47.615% |
| id-10 | 67,569 | 47.615% |
| id-11 | 5,129 | 3.614% |
| id-12 | 0 | 0.000% |
| id-13 | 11,621 | 8.189% |
| id-14 | 70,550 | 49.716% |
| id-15 | 4,930 | 3.474% |
| id-16 | 16,160 | 11.388% |
| id-17 | 5,941 | 4.187% |
| id-18 | 91,032 | 64.149% |
| id-19 | 6,001 | 4.229% |
| id-20 | 6,274 | 4.421% |
| id-21 | 136,848 | 96.435% |
| id-22 | 136,845 | 96.433% |
| id-23 | 136,845 | 96.433% |
| id-24 | 137,167 | 96.660% |
| id-25 | 136,868 | 96.449% |
| id-26 | 136,860 | 96.443% |
| id-27 | 136,845 | 96.433% |
| id-28 | 5,129 | 3.614% |
| id-29 | 5,129 | 3.614% |
| id-30 | 71,248 | 50.208% |
| id-31 | 5,282 | 3.722% |
| id-32 | 71,236 | 50.199% |
| id-33 | 71,236 | 50.199% |
| id-34 | 69,732 | 49.139% |
| id-35 | 4,930 | 3.474% |
| id-36 | 4,930 | 3.474% |
| id-37 | 4,930 | 3.474% |
| id-38 | 4,930 | 3.474% |
| DeviceType | 4,976 | 3.507% |
| DeviceInfo | 26,850 | 18.921% |

Numeric summaries:

| Column | Count | Mean | Min | Max |
|---|---:|---:|---:|---:|
| TransactionID | 141,907 | 3.97217e+06 | 3.66359e+06 | 4.17024e+06 |
| id-01 | 141,907 | -11.3257 | -100 | 0 |
| id-02 | 136,976 | 192659 | 2 | 999869 |
| id-03 | 66,481 | 0.0530076 | -12 | 11 |
| id-04 | 66,481 | -0.0874536 | -19 | 0 |
| id-05 | 134,750 | 1.24603 | -81 | 52 |
| id-06 | 134,750 | -6.80383 | -100 | 0 |
| id-07 | 5,059 | 12.4932 | -41 | 59 |
| id-08 | 5,059 | -36.5778 | -100 | 0 |
| id-09 | 74,338 | 0.0762194 | -32 | 16 |
| id-10 | 74,338 | -0.245877 | -100 | 0 |
| id-11 | 136,778 | 99.7509 | 90 | 100 |
| id-13 | 130,286 | 36.9057 | 11 | 63 |
| id-14 | 71,357 | -344.483 | -720 | 720 |
| id-17 | 135,966 | 191.07 | 100 | 228 |
| id-18 | 50,875 | 14.7957 | 11 | 29 |
| id-19 | 135,906 | 350.123 | 100 | 670 |
| id-20 | 135,633 | 408.886 | 100 | 660 |
| id-21 | 5,059 | 507.727 | 100 | 854 |
| id-22 | 5,062 | 15.3368 | 11 | 44 |
| id-24 | 4,740 | 13.1667 | 10 | 26 |
| id-25 | 5,039 | 332.043 | 100 | 549 |
| id-26 | 5,047 | 152.753 | 100 | 216 |
| id-32 | 70,671 | 26.2179 | 8 | 48 |

Representative frequent values (per-chunk top values):

- id-12: {"NotFound": 120895, "Found": 21012}
- id-15: {"Found": 67962, "New": 57785, "Unknown": 11230}
- id-16: {"Found": 66481, "NotFound": 59266}
- id-23: {"IP_PROXY:TRANSPARENT": 3714, "IP_PROXY:ANONYMOUS": 939, "IP_PROXY:HIDDEN": 409}
- id-27: {"Found": 5059, "NotFound": 3}
- id-28: {"Found": 75581, "New": 61197}
- id-29: {"Found": 74338, "NotFound": 62440}
- id-30: {"Windows 10": 21015, "Windows 7": 10368, "iOS 12.1.0": 6343, "Mac OS X 10_13_6": 3254, "iOS 11.4.1": 3082, "Android 8.0.0": 2455, "iOS 12.0.1": 1688, "iOS 11.4.0": 1216, "iOS 12.1.2": 1208, "Mac OS X 10_11_6": 985}
- id-31: {"chrome 70.0": 16046, "mobile safari 12.0": 12485, "mobile safari 11.0": 10232, "chrome 71.0": 9011, "chrome 69.0": 8119, "chrome 70.0 for android": 7622, "chrome 68.0": 6087, "chrome 69.0 for android": 5801, "chrome 67.0": 5723, "ie 11.0 for desktop": 5173}
- id-33: {"1920x1080": 16868, "1366x768": 6441, "1334x750": 5103, "2208x1242": 4213, "1440x900": 3743, "1600x900": 3093, "2048x1536": 3074, "2436x1125": 2746, "2560x1600": 1778, "2880x1800": 1384}
- id-34: {"match_status:2": 72174, "match_status:1": 1}
- id-35: {"T": 71650, "F": 65327}
- id-36: {"F": 133287, "T": 3690}
- id-37: {"T": 104697, "F": 32280}
- id-38: {"F": 95058, "T": 41919}
- DeviceType: {"desktop": 74403, "mobile": 62528}
- DeviceInfo: {"Windows": 44988, "iOS Device": 18720, "MacOS": 11149, "Trident/7.0": 4890, "rv:11.0": 638, "SM-G532M Build/MMB29T": 549, "rv:63.0": 474, "rv:61.0": 368, "ANE-LX3": 315, "rv:64.0": 308}

### test_transaction.csv

Columns: TransactionID, TransactionDT, TransactionAmt, ProductCD, card1, card2, card3, card4, card5, card6, addr1, addr2, dist1, dist2, P_emaildomain, R_emaildomain, C1, C2, C3, C4, C5, C6, C7, C8, C9, C10, C11, C12, C13, C14, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, D14, D15, M1, M2, M3, M4, M5, M6, M7, M8, M9, V1, V2, V3, V4, V5, V6, V7, V8, V9, V10, V11, V12, V13, V14, V15, V16, V17, V18, V19, V20, V21, V22, V23, V24, V25, V26, V27, V28, V29, V30, V31, V32, V33, V34, V35, V36, V37, V38, V39, V40, V41, V42, V43, V44, V45, V46, V47, V48, V49, V50, V51, V52, V53, V54, V55, V56, V57, V58, V59, V60, V61, V62, V63, V64, V65, V66, V67, V68, V69, V70, V71, V72, V73, V74, V75, V76, V77, V78, V79, V80, V81, V82, V83, V84, V85, V86, V87, V88, V89, V90, V91, V92, V93, V94, V95, V96, V97, V98, V99, V100, V101, V102, V103, V104, V105, V106, V107, V108, V109, V110, V111, V112, V113, V114, V115, V116, V117, V118, V119, V120, V121, V122, V123, V124, V125, V126, V127, V128, V129, V130, V131, V132, V133, V134, V135, V136, V137, V138, V139, V140, V141, V142, V143, V144, V145, V146, V147, V148, V149, V150, V151, V152, V153, V154, V155, V156, V157, V158, V159, V160, V161, V162, V163, V164, V165, V166, V167, V168, V169, V170, V171, V172, V173, V174, V175, V176, V177, V178, V179, V180, V181, V182, V183, V184, V185, V186, V187, V188, V189, V190, V191, V192, V193, V194, V195, V196, V197, V198, V199, V200, V201, V202, V203, V204, V205, V206, V207, V208, V209, V210, V211, V212, V213, V214, V215, V216, V217, V218, V219, V220, V221, V222, V223, V224, V225, V226, V227, V228, V229, V230, V231, V232, V233, V234, V235, V236, V237, V238, V239, V240, V241, V242, V243, V244, V245, V246, V247, V248, V249, V250, V251, V252, V253, V254, V255, V256, V257, V258, V259, V260, V261, V262, V263, V264, V265, V266, V267, V268, V269, V270, V271, V272, V273, V274, V275, V276, V277, V278, V279, V280, V281, V282, V283, V284, V285, V286, V287, V288, V289, V290, V291, V292, V293, V294, V295, V296, V297, V298, V299, V300, V301, V302, V303, V304, V305, V306, V307, V308, V309, V310, V311, V312, V313, V314, V315, V316, V317, V318, V319, V320, V321, V322, V323, V324, V325, V326, V327, V328, V329, V330, V331, V332, V333, V334, V335, V336, V337, V338, V339

Observed dtypes: {"TransactionID": ["int64"], "TransactionDT": ["int64"], "TransactionAmt": ["float64"], "ProductCD": ["str"], "card1": ["int64"], "card2": ["float64"], "card3": ["float64"], "card4": ["str"], "card5": ["float64"], "card6": ["str"], "addr1": ["float64"], "addr2": ["float64"], "dist1": ["float64"], "dist2": ["float64"], "P_emaildomain": ["str"], "R_emaildomain": ["str"], "C1": ["float64"], "C2": ["float64"], "C3": ["float64"], "C4": ["float64"], "C5": ["float64"], "C6": ["float64"], "C7": ["float64"], "C8": ["float64"], "C9": ["float64"], "C10": ["float64"], "C11": ["float64"], "C12": ["float64"], "C13": ["float64"], "C14": ["float64"], "D1": ["float64"], "D2": ["float64"], "D3": ["float64"], "D4": ["float64"], "D5": ["float64"], "D6": ["float64"], "D7": ["float64"], "D8": ["float64"], "D9": ["float64"], "D10": ["float64"], "D11": ["float64"], "D12": ["float64"], "D13": ["float64"], "D14": ["float64"], "D15": ["float64"], "M1": ["str"], "M2": ["str"], "M3": ["str"], "M4": ["str"], "M5": ["str"], "M6": ["str"], "M7": ["str"], "M8": ["str"], "M9": ["str"], "V1": ["float64"], "V2": ["float64"], "V3": ["float64"], "V4": ["float64"], "V5": ["float64"], "V6": ["float64"], "V7": ["float64"], "V8": ["float64"], "V9": ["float64"], "V10": ["float64"], "V11": ["float64"], "V12": ["float64"], "V13": ["float64"], "V14": ["float64"], "V15": ["float64"], "V16": ["float64"], "V17": ["float64"], "V18": ["float64"], "V19": ["float64"], "V20": ["float64"], "V21": ["float64"], "V22": ["float64"], "V23": ["float64"], "V24": ["float64"], "V25": ["float64"], "V26": ["float64"], "V27": ["float64"], "V28": ["float64"], "V29": ["float64"], "V30": ["float64"], "V31": ["float64"], "V32": ["float64"], "V33": ["float64"], "V34": ["float64"], "V35": ["float64"], "V36": ["float64"], "V37": ["float64"], "V38": ["float64"], "V39": ["float64"], "V40": ["float64"], "V41": ["float64"], "V42": ["float64"], "V43": ["float64"], "V44": ["float64"], "V45": ["float64"], "V46": ["float64"], "V47": ["float64"], "V48": ["float64"], "V49": ["float64"], "V50": ["float64"], "V51": ["float64"], "V52": ["float64"], "V53": ["float64"], "V54": ["float64"], "V55": ["float64"], "V56": ["float64"], "V57": ["float64"], "V58": ["float64"], "V59": ["float64"], "V60": ["float64"], "V61": ["float64"], "V62": ["float64"], "V63": ["float64"], "V64": ["float64"], "V65": ["float64"], "V66": ["float64"], "V67": ["float64"], "V68": ["float64"], "V69": ["float64"], "V70": ["float64"], "V71": ["float64"], "V72": ["float64"], "V73": ["float64"], "V74": ["float64"], "V75": ["float64"], "V76": ["float64"], "V77": ["float64"], "V78": ["float64"], "V79": ["float64"], "V80": ["float64"], "V81": ["float64"], "V82": ["float64"], "V83": ["float64"], "V84": ["float64"], "V85": ["float64"], "V86": ["float64"], "V87": ["float64"], "V88": ["float64"], "V89": ["float64"], "V90": ["float64"], "V91": ["float64"], "V92": ["float64"], "V93": ["float64"], "V94": ["float64"], "V95": ["float64"], "V96": ["float64"], "V97": ["float64"], "V98": ["float64"], "V99": ["float64"], "V100": ["float64"], "V101": ["float64"], "V102": ["float64"], "V103": ["float64"], "V104": ["float64"], "V105": ["float64"], "V106": ["float64"], "V107": ["float64"], "V108": ["float64"], "V109": ["float64"], "V110": ["float64"], "V111": ["float64"], "V112": ["float64"], "V113": ["float64"], "V114": ["float64"], "V115": ["float64"], "V116": ["float64"], "V117": ["float64"], "V118": ["float64"], "V119": ["float64"], "V120": ["float64"], "V121": ["float64"], "V122": ["float64"], "V123": ["float64"], "V124": ["float64"], "V125": ["float64"], "V126": ["float64"], "V127": ["float64"], "V128": ["float64"], "V129": ["float64"], "V130": ["float64"], "V131": ["float64"], "V132": ["float64"], "V133": ["float64"], "V134": ["float64"], "V135": ["float64"], "V136": ["float64"], "V137": ["float64"], "V138": ["float64"], "V139": ["float64"], "V140": ["float64"], "V141": ["float64"], "V142": ["float64"], "V143": ["float64"], "V144": ["float64"], "V145": ["float64"], "V146": ["float64"], "V147": ["float64"], "V148": ["float64"], "V149": ["float64"], "V150": ["float64"], "V151": ["float64"], "V152": ["float64"], "V153": ["float64"], "V154": ["float64"], "V155": ["float64"], "V156": ["float64"], "V157": ["float64"], "V158": ["float64"], "V159": ["float64"], "V160": ["float64"], "V161": ["float64"], "V162": ["float64"], "V163": ["float64"], "V164": ["float64"], "V165": ["float64"], "V166": ["float64"], "V167": ["float64"], "V168": ["float64"], "V169": ["float64"], "V170": ["float64"], "V171": ["float64"], "V172": ["float64"], "V173": ["float64"], "V174": ["float64"], "V175": ["float64"], "V176": ["float64"], "V177": ["float64"], "V178": ["float64"], "V179": ["float64"], "V180": ["float64"], "V181": ["float64"], "V182": ["float64"], "V183": ["float64"], "V184": ["float64"], "V185": ["float64"], "V186": ["float64"], "V187": ["float64"], "V188": ["float64"], "V189": ["float64"], "V190": ["float64"], "V191": ["float64"], "V192": ["float64"], "V193": ["float64"], "V194": ["float64"], "V195": ["float64"], "V196": ["float64"], "V197": ["float64"], "V198": ["float64"], "V199": ["float64"], "V200": ["float64"], "V201": ["float64"], "V202": ["float64"], "V203": ["float64"], "V204": ["float64"], "V205": ["float64"], "V206": ["float64"], "V207": ["float64"], "V208": ["float64"], "V209": ["float64"], "V210": ["float64"], "V211": ["float64"], "V212": ["float64"], "V213": ["float64"], "V214": ["float64"], "V215": ["float64"], "V216": ["float64"], "V217": ["float64"], "V218": ["float64"], "V219": ["float64"], "V220": ["float64"], "V221": ["float64"], "V222": ["float64"], "V223": ["float64"], "V224": ["float64"], "V225": ["float64"], "V226": ["float64"], "V227": ["float64"], "V228": ["float64"], "V229": ["float64"], "V230": ["float64"], "V231": ["float64"], "V232": ["float64"], "V233": ["float64"], "V234": ["float64"], "V235": ["float64"], "V236": ["float64"], "V237": ["float64"], "V238": ["float64"], "V239": ["float64"], "V240": ["float64"], "V241": ["float64"], "V242": ["float64"], "V243": ["float64"], "V244": ["float64"], "V245": ["float64"], "V246": ["float64"], "V247": ["float64"], "V248": ["float64"], "V249": ["float64"], "V250": ["float64"], "V251": ["float64"], "V252": ["float64"], "V253": ["float64"], "V254": ["float64"], "V255": ["float64"], "V256": ["float64"], "V257": ["float64"], "V258": ["float64"], "V259": ["float64"], "V260": ["float64"], "V261": ["float64"], "V262": ["float64"], "V263": ["float64"], "V264": ["float64"], "V265": ["float64"], "V266": ["float64"], "V267": ["float64"], "V268": ["float64"], "V269": ["float64"], "V270": ["float64"], "V271": ["float64"], "V272": ["float64"], "V273": ["float64"], "V274": ["float64"], "V275": ["float64"], "V276": ["float64"], "V277": ["float64"], "V278": ["float64"], "V279": ["float64"], "V280": ["float64"], "V281": ["float64"], "V282": ["float64"], "V283": ["float64"], "V284": ["float64"], "V285": ["float64"], "V286": ["float64"], "V287": ["float64"], "V288": ["float64"], "V289": ["float64"], "V290": ["float64"], "V291": ["float64"], "V292": ["float64"], "V293": ["float64"], "V294": ["float64"], "V295": ["float64"], "V296": ["float64"], "V297": ["float64"], "V298": ["float64"], "V299": ["float64"], "V300": ["float64"], "V301": ["float64"], "V302": ["float64"], "V303": ["float64"], "V304": ["float64"], "V305": ["float64"], "V306": ["float64"], "V307": ["float64"], "V308": ["float64"], "V309": ["float64"], "V310": ["float64"], "V311": ["float64"], "V312": ["float64"], "V313": ["float64"], "V314": ["float64"], "V315": ["float64"], "V316": ["float64"], "V317": ["float64"], "V318": ["float64"], "V319": ["float64"], "V320": ["float64"], "V321": ["float64"], "V322": ["float64"], "V323": ["float64"], "V324": ["float64"], "V325": ["float64"], "V326": ["float64"], "V327": ["float64"], "V328": ["float64"], "V329": ["float64"], "V330": ["float64"], "V331": ["float64"], "V332": ["float64"], "V333": ["float64"], "V334": ["float64"], "V335": ["float64"], "V336": ["float64"], "V337": ["float64"], "V338": ["float64"], "V339": ["float64"]}

Key columns: TransactionID

| Column | Missing | Percent |
|---|---:|---:|
| TransactionID | 0 | 0.000% |
| TransactionDT | 0 | 0.000% |
| TransactionAmt | 0 | 0.000% |
| ProductCD | 0 | 0.000% |
| card1 | 0 | 0.000% |
| card2 | 8,654 | 1.708% |
| card3 | 3,002 | 0.592% |
| card4 | 3,086 | 0.609% |
| card5 | 4,547 | 0.897% |
| card6 | 3,007 | 0.593% |
| addr1 | 65,609 | 12.949% |
| addr2 | 65,609 | 12.949% |
| dist1 | 291,217 | 57.474% |
| dist2 | 470,255 | 92.809% |
| P_emaildomain | 69,192 | 13.656% |
| R_emaildomain | 370,821 | 73.185% |
| C1 | 3 | 0.001% |
| C2 | 3 | 0.001% |
| C3 | 3 | 0.001% |
| C4 | 3 | 0.001% |
| C5 | 3 | 0.001% |
| C6 | 3 | 0.001% |
| C7 | 3 | 0.001% |
| C8 | 3 | 0.001% |
| C9 | 3 | 0.001% |
| C10 | 3 | 0.001% |
| C11 | 3 | 0.001% |
| C12 | 3 | 0.001% |
| C13 | 4,748 | 0.937% |
| C14 | 3 | 0.001% |
| D1 | 6,031 | 1.190% |
| D2 | 234,769 | 46.334% |
| D3 | 203,142 | 40.092% |
| D4 | 76,851 | 15.167% |
| D5 | 224,375 | 44.282% |
| D6 | 381,908 | 75.373% |
| D7 | 446,558 | 88.132% |
| D8 | 432,353 | 85.329% |
| D9 | 432,353 | 85.329% |
| D10 | 12,545 | 2.476% |
| D11 | 176,518 | 34.837% |
| D12 | 437,437 | 86.332% |
| D13 | 383,307 | 75.649% |
| D14 | 391,497 | 77.265% |
| D15 | 12,069 | 2.382% |
| M1 | 176,639 | 34.861% |
| M2 | 176,639 | 34.861% |
| M3 | 176,639 | 34.861% |
| M4 | 237,745 | 46.921% |
| M5 | 309,632 | 61.109% |
| M6 | 158,939 | 31.368% |
| M7 | 235,018 | 46.383% |
| M8 | 235,004 | 46.380% |
| M9 | 235,004 | 46.380% |
| V1 | 176,518 | 34.837% |
| V2 | 176,518 | 34.837% |
| V3 | 176,518 | 34.837% |
| V4 | 176,518 | 34.837% |
| V5 | 176,518 | 34.837% |
| V6 | 176,518 | 34.837% |
| V7 | 176,518 | 34.837% |
| V8 | 176,518 | 34.837% |
| V9 | 176,518 | 34.837% |
| V10 | 176,518 | 34.837% |
| V11 | 176,518 | 34.837% |
| V12 | 12,589 | 2.485% |
| V13 | 12,589 | 2.485% |
| V14 | 12,589 | 2.485% |
| V15 | 12,589 | 2.485% |
| V16 | 12,589 | 2.485% |
| V17 | 12,589 | 2.485% |
| V18 | 12,589 | 2.485% |
| V19 | 12,589 | 2.485% |
| V20 | 12,589 | 2.485% |
| V21 | 12,589 | 2.485% |
| V22 | 12,589 | 2.485% |
| V23 | 12,589 | 2.485% |
| V24 | 12,589 | 2.485% |
| V25 | 12,589 | 2.485% |
| V26 | 12,589 | 2.485% |
| V27 | 12,589 | 2.485% |
| V28 | 12,589 | 2.485% |
| V29 | 12,589 | 2.485% |
| V30 | 12,589 | 2.485% |
| V31 | 12,589 | 2.485% |
| V32 | 12,589 | 2.485% |
| V33 | 12,589 | 2.485% |
| V34 | 12,589 | 2.485% |
| V35 | 76,854 | 15.168% |
| V36 | 76,854 | 15.168% |
| V37 | 76,854 | 15.168% |
| V38 | 76,854 | 15.168% |
| V39 | 76,854 | 15.168% |
| V40 | 76,854 | 15.168% |
| V41 | 76,854 | 15.168% |
| V42 | 76,854 | 15.168% |
| V43 | 76,854 | 15.168% |
| V44 | 76,854 | 15.168% |
| V45 | 76,854 | 15.168% |
| V46 | 76,854 | 15.168% |
| V47 | 76,854 | 15.168% |
| V48 | 76,854 | 15.168% |
| V49 | 76,854 | 15.168% |
| V50 | 76,854 | 15.168% |
| V51 | 76,854 | 15.168% |
| V52 | 76,854 | 15.168% |
| V53 | 12,899 | 2.546% |
| V54 | 12,899 | 2.546% |
| V55 | 12,899 | 2.546% |
| V56 | 12,899 | 2.546% |
| V57 | 12,899 | 2.546% |
| V58 | 12,899 | 2.546% |
| V59 | 12,899 | 2.546% |
| V60 | 12,899 | 2.546% |
| V61 | 12,899 | 2.546% |
| V62 | 12,899 | 2.546% |
| V63 | 12,899 | 2.546% |
| V64 | 12,899 | 2.546% |
| V65 | 12,899 | 2.546% |
| V66 | 12,899 | 2.546% |
| V67 | 12,899 | 2.546% |
| V68 | 12,899 | 2.546% |
| V69 | 12,899 | 2.546% |
| V70 | 12,899 | 2.546% |
| V71 | 12,899 | 2.546% |
| V72 | 12,899 | 2.546% |
| V73 | 12,899 | 2.546% |
| V74 | 12,899 | 2.546% |
| V75 | 12,081 | 2.384% |
| V76 | 12,081 | 2.384% |
| V77 | 12,081 | 2.384% |
| V78 | 12,081 | 2.384% |
| V79 | 12,081 | 2.384% |
| V80 | 12,081 | 2.384% |
| V81 | 12,081 | 2.384% |
| V82 | 12,081 | 2.384% |
| V83 | 12,081 | 2.384% |
| V84 | 12,081 | 2.384% |
| V85 | 12,081 | 2.384% |
| V86 | 12,081 | 2.384% |
| V87 | 12,081 | 2.384% |
| V88 | 12,081 | 2.384% |
| V89 | 12,081 | 2.384% |
| V90 | 12,081 | 2.384% |
| V91 | 12,081 | 2.384% |
| V92 | 12,081 | 2.384% |
| V93 | 12,081 | 2.384% |
| V94 | 12,081 | 2.384% |
| V95 | 0 | 0.000% |
| V96 | 0 | 0.000% |
| V97 | 0 | 0.000% |
| V98 | 0 | 0.000% |
| V99 | 0 | 0.000% |
| V100 | 0 | 0.000% |
| V101 | 0 | 0.000% |
| V102 | 0 | 0.000% |
| V103 | 0 | 0.000% |
| V104 | 0 | 0.000% |
| V105 | 0 | 0.000% |
| V106 | 0 | 0.000% |
| V107 | 0 | 0.000% |
| V108 | 0 | 0.000% |
| V109 | 0 | 0.000% |
| V110 | 0 | 0.000% |
| V111 | 0 | 0.000% |
| V112 | 0 | 0.000% |
| V113 | 0 | 0.000% |
| V114 | 0 | 0.000% |
| V115 | 0 | 0.000% |
| V116 | 0 | 0.000% |
| V117 | 0 | 0.000% |
| V118 | 0 | 0.000% |
| V119 | 0 | 0.000% |
| V120 | 0 | 0.000% |
| V121 | 0 | 0.000% |
| V122 | 0 | 0.000% |
| V123 | 0 | 0.000% |
| V124 | 0 | 0.000% |
| V125 | 0 | 0.000% |
| V126 | 0 | 0.000% |
| V127 | 0 | 0.000% |
| V128 | 0 | 0.000% |
| V129 | 0 | 0.000% |
| V130 | 0 | 0.000% |
| V131 | 0 | 0.000% |
| V132 | 0 | 0.000% |
| V133 | 0 | 0.000% |
| V134 | 0 | 0.000% |
| V135 | 0 | 0.000% |
| V136 | 0 | 0.000% |
| V137 | 0 | 0.000% |
| V138 | 430,906 | 85.043% |
| V139 | 430,906 | 85.043% |
| V140 | 430,906 | 85.043% |
| V141 | 430,906 | 85.043% |
| V142 | 430,906 | 85.043% |
| V143 | 430,636 | 84.990% |
| V144 | 430,636 | 84.990% |
| V145 | 430,636 | 84.990% |
| V146 | 430,906 | 85.043% |
| V147 | 430,906 | 85.043% |
| V148 | 430,906 | 85.043% |
| V149 | 430,906 | 85.043% |
| V150 | 430,636 | 84.990% |
| V151 | 430,636 | 84.990% |
| V152 | 430,636 | 84.990% |
| V153 | 430,906 | 85.043% |
| V154 | 430,906 | 85.043% |
| V155 | 430,906 | 85.043% |
| V156 | 430,906 | 85.043% |
| V157 | 430,906 | 85.043% |
| V158 | 430,906 | 85.043% |
| V159 | 430,636 | 84.990% |
| V160 | 430,636 | 84.990% |
| V161 | 430,906 | 85.043% |
| V162 | 430,906 | 85.043% |
| V163 | 430,906 | 85.043% |
| V164 | 430,636 | 84.990% |
| V165 | 430,636 | 84.990% |
| V166 | 430,636 | 84.990% |
| V167 | 369,957 | 73.014% |
| V168 | 369,957 | 73.014% |
| V169 | 370,316 | 73.085% |
| V170 | 370,316 | 73.085% |
| V171 | 370,316 | 73.085% |
| V172 | 369,957 | 73.014% |
| V173 | 369,957 | 73.014% |
| V174 | 370,316 | 73.085% |
| V175 | 370,316 | 73.085% |
| V176 | 369,957 | 73.014% |
| V177 | 369,957 | 73.014% |
| V178 | 369,957 | 73.014% |
| V179 | 369,957 | 73.014% |
| V180 | 370,316 | 73.085% |
| V181 | 369,957 | 73.014% |
| V182 | 369,957 | 73.014% |
| V183 | 369,957 | 73.014% |
| V184 | 370,316 | 73.085% |
| V185 | 370,316 | 73.085% |
| V186 | 369,957 | 73.014% |
| V187 | 369,957 | 73.014% |
| V188 | 370,316 | 73.085% |
| V189 | 370,316 | 73.085% |
| V190 | 369,957 | 73.014% |
| V191 | 369,957 | 73.014% |
| V192 | 369,957 | 73.014% |
| V193 | 369,957 | 73.014% |
| V194 | 370,316 | 73.085% |
| V195 | 370,316 | 73.085% |
| V196 | 369,957 | 73.014% |
| V197 | 370,316 | 73.085% |
| V198 | 370,316 | 73.085% |
| V199 | 369,957 | 73.014% |
| V200 | 370,316 | 73.085% |
| V201 | 370,316 | 73.085% |
| V202 | 369,957 | 73.014% |
| V203 | 369,957 | 73.014% |
| V204 | 369,957 | 73.014% |
| V205 | 369,957 | 73.014% |
| V206 | 369,957 | 73.014% |
| V207 | 369,957 | 73.014% |
| V208 | 370,316 | 73.085% |
| V209 | 370,316 | 73.085% |
| V210 | 370,316 | 73.085% |
| V211 | 369,957 | 73.014% |
| V212 | 369,957 | 73.014% |
| V213 | 369,957 | 73.014% |
| V214 | 369,957 | 73.014% |
| V215 | 369,957 | 73.014% |
| V216 | 369,957 | 73.014% |
| V217 | 379,963 | 74.989% |
| V218 | 379,963 | 74.989% |
| V219 | 379,963 | 74.989% |
| V220 | 369,375 | 72.899% |
| V221 | 369,375 | 72.899% |
| V222 | 369,375 | 72.899% |
| V223 | 379,963 | 74.989% |
| V224 | 379,963 | 74.989% |
| V225 | 379,963 | 74.989% |
| V226 | 379,963 | 74.989% |
| V227 | 369,375 | 72.899% |
| V228 | 379,963 | 74.989% |
| V229 | 379,963 | 74.989% |
| V230 | 379,963 | 74.989% |
| V231 | 379,963 | 74.989% |
| V232 | 379,963 | 74.989% |
| V233 | 379,963 | 74.989% |
| V234 | 369,375 | 72.899% |
| V235 | 379,963 | 74.989% |
| V236 | 379,963 | 74.989% |
| V237 | 379,963 | 74.989% |
| V238 | 369,375 | 72.899% |
| V239 | 369,375 | 72.899% |
| V240 | 379,963 | 74.989% |
| V241 | 379,963 | 74.989% |
| V242 | 379,963 | 74.989% |
| V243 | 379,963 | 74.989% |
| V244 | 379,963 | 74.989% |
| V245 | 369,375 | 72.899% |
| V246 | 379,963 | 74.989% |
| V247 | 379,963 | 74.989% |
| V248 | 379,963 | 74.989% |
| V249 | 379,963 | 74.989% |
| V250 | 369,375 | 72.899% |
| V251 | 369,375 | 72.899% |
| V252 | 379,963 | 74.989% |
| V253 | 379,963 | 74.989% |
| V254 | 379,963 | 74.989% |
| V255 | 369,375 | 72.899% |
| V256 | 369,375 | 72.899% |
| V257 | 379,963 | 74.989% |
| V258 | 379,963 | 74.989% |
| V259 | 369,375 | 72.899% |
| V260 | 379,963 | 74.989% |
| V261 | 379,963 | 74.989% |
| V262 | 379,963 | 74.989% |
| V263 | 379,963 | 74.989% |
| V264 | 379,963 | 74.989% |
| V265 | 379,963 | 74.989% |
| V266 | 379,963 | 74.989% |
| V267 | 379,963 | 74.989% |
| V268 | 379,963 | 74.989% |
| V269 | 379,963 | 74.989% |
| V270 | 369,375 | 72.899% |
| V271 | 369,375 | 72.899% |
| V272 | 369,375 | 72.899% |
| V273 | 379,963 | 74.989% |
| V274 | 379,963 | 74.989% |
| V275 | 379,963 | 74.989% |
| V276 | 379,963 | 74.989% |
| V277 | 379,963 | 74.989% |
| V278 | 379,963 | 74.989% |
| V279 | 3 | 0.001% |
| V280 | 3 | 0.001% |
| V281 | 6,031 | 1.190% |
| V282 | 6,031 | 1.190% |
| V283 | 6,031 | 1.190% |
| V284 | 3 | 0.001% |
| V285 | 3 | 0.001% |
| V286 | 3 | 0.001% |
| V287 | 3 | 0.001% |
| V288 | 6,031 | 1.190% |
| V289 | 6,031 | 1.190% |
| V290 | 3 | 0.001% |
| V291 | 3 | 0.001% |
| V292 | 3 | 0.001% |
| V293 | 3 | 0.001% |
| V294 | 3 | 0.001% |
| V295 | 3 | 0.001% |
| V296 | 6,031 | 1.190% |
| V297 | 3 | 0.001% |
| V298 | 3 | 0.001% |
| V299 | 3 | 0.001% |
| V300 | 6,031 | 1.190% |
| V301 | 6,031 | 1.190% |
| V302 | 3 | 0.001% |
| V303 | 3 | 0.001% |
| V304 | 3 | 0.001% |
| V305 | 3 | 0.001% |
| V306 | 3 | 0.001% |
| V307 | 3 | 0.001% |
| V308 | 3 | 0.001% |
| V309 | 3 | 0.001% |
| V310 | 3 | 0.001% |
| V311 | 3 | 0.001% |
| V312 | 3 | 0.001% |
| V313 | 6,031 | 1.190% |
| V314 | 6,031 | 1.190% |
| V315 | 6,031 | 1.190% |
| V316 | 3 | 0.001% |
| V317 | 3 | 0.001% |
| V318 | 3 | 0.001% |
| V319 | 3 | 0.001% |
| V320 | 3 | 0.001% |
| V321 | 3 | 0.001% |
| V322 | 430,260 | 84.916% |
| V323 | 430,260 | 84.916% |
| V324 | 430,260 | 84.916% |
| V325 | 430,260 | 84.916% |
| V326 | 430,260 | 84.916% |
| V327 | 430,260 | 84.916% |
| V328 | 430,260 | 84.916% |
| V329 | 430,260 | 84.916% |
| V330 | 430,260 | 84.916% |
| V331 | 430,260 | 84.916% |
| V332 | 430,260 | 84.916% |
| V333 | 430,260 | 84.916% |
| V334 | 430,260 | 84.916% |
| V335 | 430,260 | 84.916% |
| V336 | 430,260 | 84.916% |
| V337 | 430,260 | 84.916% |
| V338 | 430,260 | 84.916% |
| V339 | 430,260 | 84.916% |

Numeric summaries:

| Column | Count | Mean | Min | Max |
|---|---:|---:|---:|---:|
| TransactionID | 506,691 | 3.91689e+06 | 3.66355e+06 | 4.17024e+06 |
| TransactionDT | 506,691 | 2.69299e+07 | 1.84032e+07 | 3.42143e+07 |
| TransactionAmt | 506,691 | 134.726 | 0.018 | 10270 |
| card1 | 506,691 | 9957.22 | 1001 | 18397 |
| card2 | 498,037 | 363.735 | 100 | 600 |
| card3 | 503,689 | 153.543 | 100 | 232 |
| card5 | 502,144 | 200.163 | 100 | 237 |
| addr1 | 441,082 | 291.847 | 100 | 540 |
| addr2 | 441,082 | 86.7234 | 10 | 102 |
| dist1 | 215,474 | 87.0653 | 0 | 8081 |
| dist2 | 36,436 | 237.175 | 0 | 9213 |
| C1 | 506,688 | 10.0932 | 0 | 2950 |
| C2 | 506,688 | 10.7146 | 0 | 3275 |
| C3 | 506,688 | 0.0274035 | 0 | 31 |
| C4 | 506,688 | 2.38587 | 0 | 1601 |
| C5 | 506,688 | 4.9627 | 0 | 376 |
| C6 | 506,688 | 6.85499 | 0 | 1601 |
| C7 | 506,688 | 1.67817 | 0 | 1621 |
| C8 | 506,688 | 1.89399 | 0 | 1005 |
| C9 | 506,688 | 4.61194 | 0 | 572 |
| C10 | 506,688 | 1.81015 | 0 | 881 |
| C11 | 506,688 | 7.48459 | 0 | 2234 |
| C12 | 506,688 | 2.64949 | 0 | 2234 |
| C13 | 501,943 | 27.816 | 0 | 1562 |
| C14 | 506,688 | 6.08389 | 0 | 797 |
| D1 | 500,660 | 108.208 | 0 | 641 |
| D2 | 271,922 | 188.667 | 0 | 641 |
| D3 | 303,549 | 33.3947 | 0 | 1076 |
| D4 | 429,840 | 175.061 | 0 | 1091 |
| D5 | 282,316 | 50.9778 | 0 | 1088 |
| D6 | 124,783 | 82.4431 | 0 | 1091 |
| D7 | 60,133 | 61.8156 | 0 | 1088 |
| D8 | 74,338 | 160.834 | 0 | 2029.58 |
| D9 | 74,338 | 0.553981 | 0 | 0.958333 |
| D10 | 494,146 | 159.811 | 0 | 1091 |
| D11 | 330,173 | 218.415 | 0 | 883 |
| D12 | 69,254 | 77.4042 | 0 | 879 |
| D13 | 123,384 | 18.226 | 0 | 1066 |
| D14 | 115,194 | 58.1632 | 0 | 1085 |
| D15 | 494,622 | 206.854 | 0 | 1091 |
| V1 | 330,173 | 0.999997 | 0 | 1 |
| V2 | 330,173 | 1.04664 | 0 | 11 |
| V3 | 330,173 | 1.08744 | 0 | 11 |
| V4 | 330,173 | 0.850563 | 0 | 10 |
| V5 | 330,173 | 0.884697 | 0 | 10 |
| V6 | 330,173 | 1.04594 | 0 | 13 |
| V7 | 330,173 | 1.07921 | 0 | 13 |
| V8 | 330,173 | 1.02278 | 0 | 11 |
| V9 | 330,173 | 1.03988 | 0 | 11 |
| V10 | 330,173 | 0.456621 | 0 | 5 |
| V11 | 330,173 | 0.473873 | 0 | 7 |
| V12 | 494,102 | 0.569816 | 0 | 4 |
| V13 | 494,102 | 0.600435 | 0 | 6 |
| V14 | 494,102 | 0.999846 | 0 | 1 |
| V15 | 494,102 | 0.140963 | 0 | 13 |
| V16 | 494,102 | 0.142317 | 0 | 25 |
| V17 | 494,102 | 0.259778 | 0 | 10 |
| V18 | 494,102 | 0.261657 | 0 | 10 |
| V19 | 494,102 | 0.86149 | 0 | 13 |
| V20 | 494,102 | 0.885503 | 0 | 25 |
| V21 | 494,102 | 0.249799 | 0 | 5 |
| V22 | 494,102 | 0.254431 | 0 | 7 |
| V23 | 494,102 | 1.04549 | 0 | 15 |
| V24 | 494,102 | 1.06941 | 0 | 29 |
| V25 | 494,102 | 1.00469 | 0 | 13 |
| V26 | 494,102 | 1.01296 | 0 | 25 |
| V27 | 494,102 | 0.0226492 | 0 | 7 |
| V28 | 494,102 | 0.0227382 | 0 | 7 |
| V29 | 494,102 | 0.337185 | 0 | 4 |
| V30 | 494,102 | 0.352083 | 0 | 7 |
| V31 | 494,102 | 0.255544 | 0 | 13 |
| V32 | 494,102 | 0.258289 | 0 | 25 |
| V33 | 494,102 | 0.154984 | 0 | 13 |
| V34 | 494,102 | 0.170068 | 0 | 25 |
| V35 | 429,837 | 0.544134 | 0 | 4 |
| V36 | 429,837 | 0.572833 | 0 | 6 |
| V37 | 429,837 | 1.13797 | 0 | 49 |
| V38 | 429,837 | 1.20917 | 0 | 52 |
| V39 | 429,837 | 0.29293 | 0 | 30 |
| V40 | 429,837 | 0.311323 | 0 | 31 |
| V41 | 429,837 | 0.999881 | 0 | 1 |
| V42 | 429,837 | 0.276451 | 0 | 8 |
| V43 | 429,837 | 0.298071 | 0 | 11 |
| V44 | 429,837 | 1.10337 | 0 | 47 |
| V45 | 429,837 | 1.14653 | 0 | 69 |
| V46 | 429,837 | 1.02221 | 0 | 8 |
| V47 | 429,837 | 1.03788 | 0 | 11 |
| V48 | 429,837 | 0.327571 | 0 | 4 |
| V49 | 429,837 | 0.339706 | 0 | 7 |
| V50 | 429,837 | 0.271961 | 0 | 7 |
| V51 | 429,837 | 0.185977 | 0 | 8 |
| V52 | 429,837 | 0.205466 | 0 | 10 |
| V53 | 493,792 | 0.604609 | 0 | 5 |
| V54 | 493,792 | 0.634457 | 0 | 7 |
| V55 | 493,792 | 1.09265 | 0 | 49 |
| V56 | 493,792 | 1.15599 | 0 | 51 |
| V57 | 493,792 | 0.145733 | 0 | 6 |
| V58 | 493,792 | 0.150683 | 0 | 10 |
| V59 | 493,792 | 0.266398 | 0 | 12 |
| V60 | 493,792 | 0.280408 | 0 | 17 |
| V61 | 493,792 | 0.87998 | 0 | 6 |
| V62 | 493,792 | 0.912862 | 0 | 10 |
| V63 | 493,792 | 0.2568 | 0 | 8 |
| V64 | 493,792 | 0.279527 | 0 | 10 |
| V65 | 493,792 | 0.999907 | 0 | 1 |
| V66 | 493,792 | 1.01544 | 0 | 8 |
| V67 | 493,792 | 1.03171 | 0 | 10 |
| V68 | 493,792 | 0.0231697 | 0 | 7 |
| V69 | 493,792 | 0.339386 | 0 | 4 |
| V70 | 493,792 | 0.353799 | 0 | 8 |
| V71 | 493,792 | 0.258738 | 0 | 6 |
| V72 | 493,792 | 0.264749 | 0 | 10 |
| V73 | 493,792 | 0.162216 | 0 | 8 |
| V74 | 493,792 | 0.186044 | 0 | 10 |
| V75 | 494,610 | 0.538879 | 0 | 5 |
| V76 | 494,610 | 0.573796 | 0 | 7 |
| V77 | 494,610 | 1.12398 | 0 | 80 |
| V78 | 494,610 | 1.19144 | 0 | 80 |
| V79 | 494,610 | 0.15082 | 0 | 7 |
| V80 | 494,610 | 0.270427 | 0 | 18 |
| V81 | 494,610 | 0.285409 | 0 | 18 |
| V82 | 494,610 | 0.864429 | 0 | 5 |
| V83 | 494,610 | 0.896656 | 0 | 7 |
| V84 | 494,610 | 0.258139 | 0 | 10 |
| V85 | 494,610 | 0.279501 | 0 | 10 |
| V86 | 494,610 | 1.09246 | 0 | 80 |
| V87 | 494,610 | 1.13173 | 0 | 80 |
| V88 | 494,610 | 0.99983 | 0 | 1 |
| V89 | 494,610 | 0.0227715 | 0 | 7 |
| V90 | 494,610 | 0.340953 | 0 | 4 |
| V91 | 494,610 | 0.35681 | 0 | 8 |
| V92 | 494,610 | 0.259865 | 0 | 6 |
| V93 | 494,610 | 0.266691 | 0 | 7 |
| V94 | 494,610 | 0.152702 | 0 | 2 |
| V95 | 506,691 | 0.231695 | 0 | 60 |
| V96 | 506,691 | 1.37655 | 0 | 103 |
| V97 | 506,691 | 0.531728 | 0 | 82 |
| V98 | 506,691 | 0.0575321 | 0 | 8 |
| V99 | 506,691 | 0.939983 | 0 | 62 |
| V100 | 506,691 | 0.270194 | 0 | 30 |
| V101 | 506,691 | 0.09132 | 0 | 18 |
| V102 | 506,691 | 0.246503 | 0 | 68 |
| V103 | 506,691 | 0.145142 | 0 | 29 |
| V104 | 506,691 | 0.0814974 | 0 | 59 |
| V105 | 506,691 | 0.188436 | 0 | 99 |
| V106 | 506,691 | 0.114971 | 0 | 80 |
| V107 | 506,691 | 1 | 1 | 1 |
| V108 | 506,691 | 1.00697 | 0 | 8 |
| V109 | 506,691 | 1.02076 | 0 | 8 |
| V110 | 506,691 | 1.01074 | 0 | 8 |
| V111 | 506,691 | 1.00419 | 0 | 8 |
| V112 | 506,691 | 1.00786 | 0 | 8 |
| V113 | 506,691 | 1.0052 | 0 | 8 |
| V114 | 506,691 | 1.01361 | 0 | 9 |
| V115 | 506,691 | 1.04313 | 0 | 9 |
| V116 | 506,691 | 1.02145 | 0 | 9 |
| V117 | 506,691 | 1.00094 | 0 | 2 |
| V118 | 506,691 | 1.0023 | 0 | 3 |
| V119 | 506,691 | 1.00145 | 0 | 2 |
| V120 | 506,691 | 1.0018 | 0 | 4 |
| V121 | 506,691 | 1.00644 | 0 | 4 |
| V122 | 506,691 | 1.00299 | 0 | 4 |
| V123 | 506,691 | 1.03761 | 0 | 12 |
| V124 | 506,691 | 1.10611 | 0 | 13 |
| V125 | 506,691 | 1.05603 | 0 | 12 |
| V126 | 506,691 | 65.6121 | 0 | 519038 |
| V127 | 506,691 | 205.845 | 0 | 544500 |
| V128 | 506,691 | 106.361 | 0 | 519038 |
| V129 | 506,691 | 10.6588 | 0 | 64800 |
| V130 | 506,691 | 107.367 | 0 | 167200 |
| V131 | 506,691 | 35.4424 | 0 | 167200 |
| V132 | 506,691 | 30.2738 | 0 | 519038 |
| V133 | 506,691 | 56.926 | 0 | 519038 |
| V134 | 506,691 | 39.334 | 0 | 519038 |
| V135 | 506,691 | 24.233 | 0 | 302500 |
| V136 | 506,691 | 41.0528 | 0 | 302500 |
| V137 | 506,691 | 31.1266 | 0 | 302500 |
| V138 | 75,785 | 0.0382793 | 0 | 20 |
| V139 | 75,785 | 1.04325 | 0 | 28 |
| V140 | 75,785 | 1.1263 | 0 | 59 |
| V141 | 75,785 | 0.0436762 | 0 | 6 |
| V142 | 75,785 | 0.062862 | 0 | 11 |
| V143 | 76,055 | 1.77961 | 0 | 56 |
| V144 | 76,055 | 2.80957 | 0 | 85 |
| V145 | 76,055 | 17.1006 | 0 | 279 |
| V146 | 75,785 | 0.141611 | 0 | 12 |
| V147 | 75,785 | 0.162987 | 0 | 22 |
| V148 | 75,785 | 0.754331 | 0 | 11 |
| V149 | 75,785 | 0.760718 | 0 | 11 |
| V150 | 76,055 | 135.082 | 1 | 2277 |
| V151 | 76,055 | 5.4424 | 1 | 58 |
| V152 | 76,055 | 8.33322 | 1 | 67 |
| V153 | 75,785 | 0.748737 | 0 | 8 |
| V154 | 75,785 | 0.753144 | 0 | 9 |
| V155 | 75,785 | 0.756284 | 0 | 11 |
| V156 | 75,785 | 0.763014 | 0 | 11 |
| V157 | 75,785 | 0.80124 | 0 | 13 |
| V158 | 75,785 | 0.814515 | 0 | 13 |
| V159 | 76,055 | 6209.12 | 0 | 284130 |
| V160 | 76,055 | 98066 | 0 | 3.86787e+06 |
| V161 | 75,785 | 4.99383 | 0 | 2000 |
| V162 | 75,785 | 8.26284 | 0 | 4000 |
| V163 | 75,785 | 6.14645 | 0 | 4000 |
| V164 | 76,055 | 1037.89 | 0 | 928882 |
| V165 | 76,055 | 5444.92 | 0 | 928882 |
| V166 | 76,055 | 1387.65 | 0 | 453750 |
| V167 | 136,734 | 0.969773 | 0 | 238 |
| V168 | 136,734 | 1.42215 | 0 | 257 |
| V169 | 136,375 | 0.202684 | 0 | 39 |
| V170 | 136,375 | 1.48749 | 0 | 63 |
| V171 | 136,375 | 1.73502 | 0 | 68 |
| V172 | 136,734 | 0.128929 | 0 | 37 |
| V173 | 136,734 | 0.0603508 | 0 | 9 |
| V174 | 136,375 | 0.146434 | 0 | 6 |
| V175 | 136,375 | 0.198885 | 0 | 22 |
| V176 | 136,734 | 1.63676 | 1 | 239 |
| V177 | 136,734 | 0.642525 | 0 | 238 |
| V178 | 136,734 | 1.084 | 0 | 257 |
| V179 | 136,734 | 0.822985 | 0 | 257 |
| V180 | 136,375 | 0.465687 | 0 | 179 |
| V181 | 136,734 | 0.183173 | 0 | 85 |
| V182 | 136,734 | 0.407667 | 0 | 125 |
| V183 | 136,734 | 0.265311 | 0 | 106 |
| V184 | 136,375 | 0.133588 | 0 | 12 |
| V185 | 136,375 | 0.155234 | 0 | 12 |
| V186 | 136,734 | 1.13663 | 0 | 39 |
| V187 | 136,734 | 1.45158 | 0 | 158 |
| V188 | 136,375 | 0.994823 | 0 | 44 |
| V189 | 136,375 | 1.06872 | 0 | 44 |
| V190 | 136,734 | 1.41213 | 0 | 224 |
| V191 | 136,734 | 1.04474 | 0 | 20 |
| V192 | 136,734 | 1.13323 | 0 | 37 |
| V193 | 136,734 | 1.09293 | 0 | 32 |
| V194 | 136,375 | 0.932898 | 0 | 7 |
| V195 | 136,375 | 0.969679 | 0 | 18 |
| V196 | 136,734 | 1.06254 | 0 | 41 |
| V197 | 136,375 | 0.934027 | 0 | 11 |
| V198 | 136,375 | 0.988972 | 0 | 29 |
| V199 | 136,734 | 1.46678 | 0 | 224 |
| V200 | 136,375 | 1.10022 | 0 | 47 |
| V201 | 136,375 | 1.20925 | 0 | 47 |
| V202 | 136,734 | 227.692 | 0 | 1.0655e+06 |
| V203 | 136,734 | 456.646 | 0 | 1.0655e+06 |
| V204 | 136,734 | 315.324 | 0 | 1.0655e+06 |
| V205 | 136,734 | 21.5134 | 0 | 64800 |
| V206 | 136,734 | 9.21351 | 0 | 64800 |
| V207 | 136,734 | 46.9367 | 0 | 167200 |
| V208 | 136,375 | 9.03115 | 0 | 4000 |
| V209 | 136,375 | 28.002 | 0 | 10000 |
| V210 | 136,375 | 14.8915 | 0 | 4000 |
| V211 | 136,734 | 138.294 | 0 | 928882 |
| V212 | 136,734 | 237.507 | 0 | 958320 |
| V213 | 136,734 | 165.117 | 0 | 928882 |
| V214 | 136,734 | 63.8593 | 0 | 453750 |
| V215 | 136,734 | 137.667 | 0 | 756250 |
| V216 | 136,734 | 98.2277 | 0 | 756250 |
| V217 | 126,728 | 0.987217 | 0 | 238 |
| V218 | 126,728 | 1.6329 | 0 | 290 |
| V219 | 126,728 | 1.30881 | 0 | 290 |
| V220 | 137,316 | 0.20372 | 0 | 47 |
| V221 | 137,316 | 1.28608 | 0 | 140 |
| V222 | 137,316 | 1.75899 | 0 | 291 |
| V223 | 126,728 | 0.095922 | 0 | 11 |
| V224 | 126,728 | 0.307067 | 0 | 91 |
| V225 | 126,728 | 0.16462 | 0 | 58 |
| V226 | 126,728 | 0.267052 | 0 | 870 |
| V227 | 137,316 | 0.143246 | 0 | 131 |
| V228 | 126,728 | 1.64977 | 1 | 239 |
| V229 | 126,728 | 2.06151 | 1 | 262 |
| V230 | 126,728 | 1.87849 | 1 | 262 |
| V231 | 126,728 | 0.71932 | 0 | 238 |
| V232 | 126,728 | 1.08093 | 0 | 290 |
| V233 | 126,728 | 0.944046 | 0 | 290 |
| V234 | 137,316 | 3.11295 | 0 | 322 |
| V235 | 126,728 | 0.156887 | 0 | 18 |
| V236 | 126,728 | 0.226351 | 0 | 57 |
| V237 | 126,728 | 0.18363 | 0 | 31 |
| V238 | 137,316 | 0.127319 | 0 | 12 |
| V239 | 137,316 | 0.137275 | 0 | 12 |
| V240 | 126,728 | 1.00116 | 1 | 6 |
| V241 | 126,728 | 1.0004 | 1 | 3 |
| V242 | 126,728 | 1.11505 | 0 | 27 |
| V243 | 126,728 | 1.18128 | 0 | 54 |
| V244 | 126,728 | 1.11908 | 0 | 33 |
| V245 | 137,316 | 0.830253 | 0 | 124 |
| V246 | 126,728 | 1.41438 | 0 | 224 |
| V247 | 126,728 | 1.01777 | 0 | 11 |
| V248 | 126,728 | 1.05823 | 0 | 29 |
| V249 | 126,728 | 1.03685 | 0 | 19 |
| V250 | 137,316 | 0.758746 | 0 | 8 |
| V251 | 137,316 | 0.774433 | 0 | 12 |
| V252 | 126,728 | 1.02149 | 0 | 21 |
| V253 | 126,728 | 1.11749 | 0 | 96 |
| V254 | 126,728 | 1.05276 | 0 | 39 |
| V255 | 137,316 | 0.768104 | 0 | 53 |
| V256 | 137,316 | 0.79108 | 0 | 53 |
| V257 | 126,728 | 1.48486 | 0 | 224 |
| V258 | 126,728 | 1.66782 | 0 | 269 |
| V259 | 137,316 | 0.931006 | 0 | 131 |
| V260 | 126,728 | 0.965643 | 0 | 14 |
| V261 | 126,728 | 1.11569 | 0 | 89 |
| V262 | 126,728 | 1.0209 | 0 | 34 |
| V263 | 126,728 | 263.072 | 0 | 1.0655e+06 |
| V264 | 126,728 | 390.742 | 0 | 1.0655e+06 |
| V265 | 126,728 | 327.871 | 0 | 1.0655e+06 |
| V266 | 126,728 | 18.5017 | 0 | 64800 |
| V267 | 126,728 | 37.741 | 0 | 64800 |
| V268 | 126,728 | 25.5213 | 0 | 64800 |
| V269 | 126,728 | 14.804 | 0 | 64800 |
| V270 | 137,316 | 7.20885 | 0 | 10791.6 |
| V271 | 137,316 | 12.6724 | 0 | 10791.6 |
| V272 | 137,316 | 8.06081 | 0 | 10791.6 |
| V273 | 126,728 | 169.88 | 0 | 928882 |
| V274 | 126,728 | 231.561 | 0 | 928882 |
| V275 | 126,728 | 197.489 | 0 | 928882 |
| V276 | 126,728 | 69.709 | 0 | 453750 |
| V277 | 126,728 | 115.53 | 0 | 756250 |
| V278 | 126,728 | 99.5196 | 0 | 756250 |
| V279 | 506,688 | 0.338571 | 0 | 86 |
| V280 | 506,688 | 0.744304 | 0 | 108 |
| V281 | 500,660 | 0.0924919 | 0 | 30 |
| V282 | 500,660 | 0.82547 | 0 | 63 |
| V283 | 500,660 | 1.00761 | 0 | 68 |
| V284 | 506,688 | 0.0871029 | 0 | 8 |
| V285 | 506,688 | 1.15091 | 0 | 90 |
| V286 | 506,688 | 0.0306283 | 0 | 6 |
| V287 | 506,688 | 0.353792 | 0 | 31 |
| V288 | 500,660 | 0.187273 | 0 | 6 |
| V289 | 500,660 | 0.240742 | 0 | 11 |
| V290 | 506,688 | 1.11997 | 1 | 49 |
| V291 | 506,688 | 1.4051 | 1 | 250 |
| V292 | 506,688 | 1.21153 | 1 | 75 |
| V293 | 506,688 | 0.156935 | 0 | 62 |
| V294 | 506,688 | 0.456154 | 0 | 246 |
| V295 | 506,688 | 0.258579 | 0 | 78 |
| V296 | 500,660 | 0.242122 | 0 | 179 |
| V297 | 506,688 | 0.0906218 | 0 | 85 |
| V298 | 506,688 | 0.201655 | 0 | 125 |
| V299 | 506,688 | 0.127406 | 0 | 106 |
| V300 | 500,660 | 0.0566852 | 0 | 14 |
| V301 | 500,660 | 0.065931 | 0 | 14 |
| V302 | 506,688 | 0.286762 | 0 | 13 |
| V303 | 506,688 | 0.321849 | 0 | 17 |
| V304 | 506,688 | 0.301547 | 0 | 17 |
| V305 | 506,688 | 1 | 1 | 2 |
| V306 | 506,688 | 83.7831 | 0 | 718740 |
| V307 | 506,688 | 259.372 | 0 | 958320 |
| V308 | 506,688 | 136.949 | 0 | 718740 |
| V309 | 506,688 | 12.8389 | 0 | 64800 |
| V310 | 506,688 | 127.199 | 0 | 167200 |
| V311 | 506,688 | 5.15378 | 0 | 64800 |
| V312 | 506,688 | 42.7331 | 0 | 167200 |
| V313 | 500,660 | 21.2381 | 0 | 4727.96 |
| V314 | 500,660 | 43.2695 | 0 | 7539.75 |
| V315 | 500,660 | 26.7304 | 0 | 4727.96 |
| V316 | 506,688 | 42.0779 | 0 | 718740 |
| V317 | 506,688 | 83.8083 | 0 | 958320 |
| V318 | 506,688 | 56.0908 | 0 | 718740 |
| V319 | 506,688 | 27.6202 | 0 | 453750 |
| V320 | 506,688 | 46.8356 | 0 | 605000 |
| V321 | 506,688 | 36.7725 | 0 | 605000 |
| V322 | 76,431 | 0.436681 | 0 | 86 |
| V323 | 76,431 | 1.21618 | 0 | 128 |
| V324 | 76,431 | 0.693514 | 0 | 108 |
| V325 | 76,431 | 0.0479256 | 0 | 8 |
| V326 | 76,431 | 0.482658 | 0 | 44 |
| V327 | 76,431 | 0.163271 | 0 | 31 |
| V328 | 76,431 | 0.220486 | 0 | 85 |
| V329 | 76,431 | 0.460572 | 0 | 125 |
| V330 | 76,431 | 0.3099 | 0 | 106 |
| V331 | 76,431 | 315.129 | 0 | 1.04066e+06 |
| V332 | 76,431 | 440.464 | 0 | 1.04066e+06 |
| V333 | 76,431 | 381.102 | 0 | 1.04066e+06 |
| V334 | 76,431 | 24.708 | 0 | 64800 |
| V335 | 76,431 | 58.3395 | 0 | 64800 |
| V336 | 76,431 | 35.4856 | 0 | 64800 |
| V337 | 76,431 | 99.0588 | 0 | 375000 |
| V338 | 76,431 | 155.578 | 0 | 612500 |
| V339 | 76,431 | 139.815 | 0 | 612500 |

Representative frequent values (per-chunk top values):

- ProductCD: {"W": 360987, "C": 69266, "R": 35647, "H": 29373, "S": 11418}
- card4: {"visa": 334882, "mastercard": 158169, "american express": 7681, "discover": 2873}
- card6: {"debit": 385021, "credit": 118662, "charge card": 1}
- P_emaildomain: {"gmail.com": 207448, "yahoo.com": 81850, "hotmail.com": 40399, "anonymous.com": 34064, "aol.com": 24048, "comcast.net": 6586, "icloud.com": 6049, "outlook.com": 4838, "att.net": 3263, "msn.com": 3078}
- R_emaildomain: {"gmail.com": 61738, "hotmail.com": 25657, "anonymous.com": 19115, "yahoo.com": 9563, "aol.com": 3538, "outlook.com": 2504, "comcast.net": 1701, "icloud.com": 1422, "yahoo.com.mx": 1203, "msn.com": 516}
- M1: {"T": 330021, "F": 31}
- M2: {"T": 302855, "F": 27197}
- M3: {"T": 266513, "F": 63539}
- M4: {"M0": 161384, "M2": 63082, "M1": 44480}
- M5: {"F": 107664, "T": 89395}
- M6: {"F": 191577, "T": 156175}
- M7: {"F": 233230, "T": 38443}
- M8: {"F": 168399, "T": 103288}
- M9: {"T": 236279, "F": 35408}

### train_identity.csv

Columns: TransactionID, id_01, id_02, id_03, id_04, id_05, id_06, id_07, id_08, id_09, id_10, id_11, id_12, id_13, id_14, id_15, id_16, id_17, id_18, id_19, id_20, id_21, id_22, id_23, id_24, id_25, id_26, id_27, id_28, id_29, id_30, id_31, id_32, id_33, id_34, id_35, id_36, id_37, id_38, DeviceType, DeviceInfo

Observed dtypes: {"TransactionID": ["int64"], "id_01": ["float64"], "id_02": ["float64"], "id_03": ["float64"], "id_04": ["float64"], "id_05": ["float64"], "id_06": ["float64"], "id_07": ["float64"], "id_08": ["float64"], "id_09": ["float64"], "id_10": ["float64"], "id_11": ["float64"], "id_12": ["str"], "id_13": ["float64"], "id_14": ["float64"], "id_15": ["str"], "id_16": ["str"], "id_17": ["float64"], "id_18": ["float64"], "id_19": ["float64"], "id_20": ["float64"], "id_21": ["float64"], "id_22": ["float64"], "id_23": ["str"], "id_24": ["float64"], "id_25": ["float64"], "id_26": ["float64"], "id_27": ["str"], "id_28": ["str"], "id_29": ["str"], "id_30": ["str"], "id_31": ["str"], "id_32": ["float64"], "id_33": ["str"], "id_34": ["str"], "id_35": ["str"], "id_36": ["str"], "id_37": ["str"], "id_38": ["str"], "DeviceType": ["str"], "DeviceInfo": ["str"]}

Key columns: TransactionID

| Column | Missing | Percent |
|---|---:|---:|
| TransactionID | 0 | 0.000% |
| id_01 | 0 | 0.000% |
| id_02 | 3,361 | 2.330% |
| id_03 | 77,909 | 54.016% |
| id_04 | 77,909 | 54.016% |
| id_05 | 7,368 | 5.108% |
| id_06 | 7,368 | 5.108% |
| id_07 | 139,078 | 96.426% |
| id_08 | 139,078 | 96.426% |
| id_09 | 69,307 | 48.052% |
| id_10 | 69,307 | 48.052% |
| id_11 | 3,255 | 2.257% |
| id_12 | 0 | 0.000% |
| id_13 | 16,913 | 11.726% |
| id_14 | 64,189 | 44.504% |
| id_15 | 3,248 | 2.252% |
| id_16 | 14,893 | 10.326% |
| id_17 | 4,864 | 3.372% |
| id_18 | 99,120 | 68.722% |
| id_19 | 4,915 | 3.408% |
| id_20 | 4,972 | 3.447% |
| id_21 | 139,074 | 96.423% |
| id_22 | 139,064 | 96.416% |
| id_23 | 139,064 | 96.416% |
| id_24 | 139,486 | 96.709% |
| id_25 | 139,101 | 96.442% |
| id_26 | 139,070 | 96.420% |
| id_27 | 139,064 | 96.416% |
| id_28 | 3,255 | 2.257% |
| id_29 | 3,255 | 2.257% |
| id_30 | 66,668 | 46.222% |
| id_31 | 3,951 | 2.739% |
| id_32 | 66,647 | 46.208% |
| id_33 | 70,944 | 49.187% |
| id_34 | 66,428 | 46.056% |
| id_35 | 3,248 | 2.252% |
| id_36 | 3,248 | 2.252% |
| id_37 | 3,248 | 2.252% |
| id_38 | 3,248 | 2.252% |
| DeviceType | 3,423 | 2.373% |
| DeviceInfo | 25,567 | 17.726% |

Numeric summaries:

| Column | Count | Mean | Min | Max |
|---|---:|---:|---:|---:|
| TransactionID | 144,233 | 3.23633e+06 | 2.987e+06 | 3.57753e+06 |
| id_01 | 144,233 | -10.1705 | -100 | 0 |
| id_02 | 140,872 | 174717 | 1 | 999595 |
| id_03 | 66,324 | 0.0601894 | -13 | 10 |
| id_04 | 66,324 | -0.0589379 | -28 | 0 |
| id_05 | 136,865 | 1.61558 | -72 | 52 |
| id_06 | 136,865 | -6.69871 | -100 | 0 |
| id_07 | 5,155 | 13.2854 | -46 | 61 |
| id_08 | 5,155 | -38.6004 | -100 | 0 |
| id_09 | 74,926 | 0.0910231 | -36 | 25 |
| id_10 | 74,926 | -0.301124 | -100 | 0 |
| id_11 | 140,978 | 99.7453 | 90 | 100 |
| id_13 | 127,320 | 48.0531 | 10 | 64 |
| id_14 | 80,044 | -344.507 | -660 | 720 |
| id_17 | 139,369 | 189.451 | 100 | 229 |
| id_18 | 45,113 | 14.2373 | 10 | 29 |
| id_19 | 139,318 | 353.128 | 100 | 671 |
| id_20 | 139,261 | 403.883 | 100 | 661 |
| id_21 | 5,159 | 368.27 | 100 | 854 |
| id_22 | 5,169 | 16.0027 | 10 | 44 |
| id_24 | 4,747 | 12.8009 | 11 | 26 |
| id_25 | 5,132 | 329.609 | 100 | 548 |
| id_26 | 5,163 | 149.07 | 100 | 216 |
| id_32 | 77,586 | 26.5086 | 0 | 32 |

Representative frequent values (per-chunk top values):

- id_12: {"NotFound": 123025, "Found": 21208}
- id_15: {"Found": 67728, "New": 61612, "Unknown": 11645}
- id_16: {"Found": 66324, "NotFound": 63016}
- id_23: {"IP_PROXY:TRANSPARENT": 3489, "IP_PROXY:ANONYMOUS": 1071, "IP_PROXY:HIDDEN": 609}
- id_27: {"Found": 5155, "NotFound": 14}
- id_28: {"Found": 76232, "New": 64746}
- id_29: {"Found": 74926, "NotFound": 66052}
- id_30: {"Windows 10": 21155, "Windows 7": 13110, "iOS 11.1.2": 3630, "iOS 11.2.1": 3621, "Android 7.0": 2871, "Mac OS X 10_12_6": 2559, "Mac OS X 10_11_6": 2348, "iOS 11.3.0": 2003, "iOS 11.2.6": 1187, "Windows 8.1": 995}
- id_31: {"chrome 63.0": 21757, "mobile safari 11.0": 13423, "mobile safari generic": 11474, "ie 11.0 for desktop": 9030, "chrome 65.0": 6871, "safari generic": 6795, "chrome 64.0": 6711, "chrome 62.0": 6628, "chrome 63.0 for android": 5560, "chrome generic": 4335}
- id_33: {"1920x1080": 16874, "1366x768": 8605, "1334x750": 6447, "2208x1242": 4900, "1440x900": 4384, "1600x900": 3510, "2048x1536": 3482, "2560x1600": 2093, "1280x800": 1698, "2560x1440": 1379}
- id_34: {"match_status:2": 60011, "match_status:1": 17376, "match_status:0": 415, "match_status:-1": 3}
- id_35: {"T": 77814, "F": 63171}
- id_36: {"F": 134066, "T": 6919}
- id_37: {"T": 110452, "F": 30533}
- id_38: {"F": 73922, "T": 67063}
- DeviceType: {"desktop": 85165, "mobile": 55645}
- DeviceInfo: {"Windows": 47722, "iOS Device": 19782, "MacOS": 12573, "Trident/7.0": 7440, "rv:11.0": 1901, "rv:57.0": 938, "SM-J700M Build/MMB29K": 448, "SM-G610M Build/MMB29K": 405, "rv:59.0": 360, "rv:58.0": 221}

### train_transaction.csv

Columns: TransactionID, isFraud, TransactionDT, TransactionAmt, ProductCD, card1, card2, card3, card4, card5, card6, addr1, addr2, dist1, dist2, P_emaildomain, R_emaildomain, C1, C2, C3, C4, C5, C6, C7, C8, C9, C10, C11, C12, C13, C14, D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D13, D14, D15, M1, M2, M3, M4, M5, M6, M7, M8, M9, V1, V2, V3, V4, V5, V6, V7, V8, V9, V10, V11, V12, V13, V14, V15, V16, V17, V18, V19, V20, V21, V22, V23, V24, V25, V26, V27, V28, V29, V30, V31, V32, V33, V34, V35, V36, V37, V38, V39, V40, V41, V42, V43, V44, V45, V46, V47, V48, V49, V50, V51, V52, V53, V54, V55, V56, V57, V58, V59, V60, V61, V62, V63, V64, V65, V66, V67, V68, V69, V70, V71, V72, V73, V74, V75, V76, V77, V78, V79, V80, V81, V82, V83, V84, V85, V86, V87, V88, V89, V90, V91, V92, V93, V94, V95, V96, V97, V98, V99, V100, V101, V102, V103, V104, V105, V106, V107, V108, V109, V110, V111, V112, V113, V114, V115, V116, V117, V118, V119, V120, V121, V122, V123, V124, V125, V126, V127, V128, V129, V130, V131, V132, V133, V134, V135, V136, V137, V138, V139, V140, V141, V142, V143, V144, V145, V146, V147, V148, V149, V150, V151, V152, V153, V154, V155, V156, V157, V158, V159, V160, V161, V162, V163, V164, V165, V166, V167, V168, V169, V170, V171, V172, V173, V174, V175, V176, V177, V178, V179, V180, V181, V182, V183, V184, V185, V186, V187, V188, V189, V190, V191, V192, V193, V194, V195, V196, V197, V198, V199, V200, V201, V202, V203, V204, V205, V206, V207, V208, V209, V210, V211, V212, V213, V214, V215, V216, V217, V218, V219, V220, V221, V222, V223, V224, V225, V226, V227, V228, V229, V230, V231, V232, V233, V234, V235, V236, V237, V238, V239, V240, V241, V242, V243, V244, V245, V246, V247, V248, V249, V250, V251, V252, V253, V254, V255, V256, V257, V258, V259, V260, V261, V262, V263, V264, V265, V266, V267, V268, V269, V270, V271, V272, V273, V274, V275, V276, V277, V278, V279, V280, V281, V282, V283, V284, V285, V286, V287, V288, V289, V290, V291, V292, V293, V294, V295, V296, V297, V298, V299, V300, V301, V302, V303, V304, V305, V306, V307, V308, V309, V310, V311, V312, V313, V314, V315, V316, V317, V318, V319, V320, V321, V322, V323, V324, V325, V326, V327, V328, V329, V330, V331, V332, V333, V334, V335, V336, V337, V338, V339

Observed dtypes: {"TransactionID": ["int64"], "isFraud": ["int64"], "TransactionDT": ["int64"], "TransactionAmt": ["float64"], "ProductCD": ["str"], "card1": ["int64"], "card2": ["float64"], "card3": ["float64"], "card4": ["str"], "card5": ["float64"], "card6": ["str"], "addr1": ["float64"], "addr2": ["float64"], "dist1": ["float64"], "dist2": ["float64"], "P_emaildomain": ["str"], "R_emaildomain": ["str"], "C1": ["float64"], "C2": ["float64"], "C3": ["float64"], "C4": ["float64"], "C5": ["float64"], "C6": ["float64"], "C7": ["float64"], "C8": ["float64"], "C9": ["float64"], "C10": ["float64"], "C11": ["float64"], "C12": ["float64"], "C13": ["float64"], "C14": ["float64"], "D1": ["float64"], "D2": ["float64"], "D3": ["float64"], "D4": ["float64"], "D5": ["float64"], "D6": ["float64"], "D7": ["float64"], "D8": ["float64"], "D9": ["float64"], "D10": ["float64"], "D11": ["float64"], "D12": ["float64"], "D13": ["float64"], "D14": ["float64"], "D15": ["float64"], "M1": ["str"], "M2": ["str"], "M3": ["str"], "M4": ["str"], "M5": ["str"], "M6": ["str"], "M7": ["str"], "M8": ["str"], "M9": ["str"], "V1": ["float64"], "V2": ["float64"], "V3": ["float64"], "V4": ["float64"], "V5": ["float64"], "V6": ["float64"], "V7": ["float64"], "V8": ["float64"], "V9": ["float64"], "V10": ["float64"], "V11": ["float64"], "V12": ["float64"], "V13": ["float64"], "V14": ["float64"], "V15": ["float64"], "V16": ["float64"], "V17": ["float64"], "V18": ["float64"], "V19": ["float64"], "V20": ["float64"], "V21": ["float64"], "V22": ["float64"], "V23": ["float64"], "V24": ["float64"], "V25": ["float64"], "V26": ["float64"], "V27": ["float64"], "V28": ["float64"], "V29": ["float64"], "V30": ["float64"], "V31": ["float64"], "V32": ["float64"], "V33": ["float64"], "V34": ["float64"], "V35": ["float64"], "V36": ["float64"], "V37": ["float64"], "V38": ["float64"], "V39": ["float64"], "V40": ["float64"], "V41": ["float64"], "V42": ["float64"], "V43": ["float64"], "V44": ["float64"], "V45": ["float64"], "V46": ["float64"], "V47": ["float64"], "V48": ["float64"], "V49": ["float64"], "V50": ["float64"], "V51": ["float64"], "V52": ["float64"], "V53": ["float64"], "V54": ["float64"], "V55": ["float64"], "V56": ["float64"], "V57": ["float64"], "V58": ["float64"], "V59": ["float64"], "V60": ["float64"], "V61": ["float64"], "V62": ["float64"], "V63": ["float64"], "V64": ["float64"], "V65": ["float64"], "V66": ["float64"], "V67": ["float64"], "V68": ["float64"], "V69": ["float64"], "V70": ["float64"], "V71": ["float64"], "V72": ["float64"], "V73": ["float64"], "V74": ["float64"], "V75": ["float64"], "V76": ["float64"], "V77": ["float64"], "V78": ["float64"], "V79": ["float64"], "V80": ["float64"], "V81": ["float64"], "V82": ["float64"], "V83": ["float64"], "V84": ["float64"], "V85": ["float64"], "V86": ["float64"], "V87": ["float64"], "V88": ["float64"], "V89": ["float64"], "V90": ["float64"], "V91": ["float64"], "V92": ["float64"], "V93": ["float64"], "V94": ["float64"], "V95": ["float64"], "V96": ["float64"], "V97": ["float64"], "V98": ["float64"], "V99": ["float64"], "V100": ["float64"], "V101": ["float64"], "V102": ["float64"], "V103": ["float64"], "V104": ["float64"], "V105": ["float64"], "V106": ["float64"], "V107": ["float64"], "V108": ["float64"], "V109": ["float64"], "V110": ["float64"], "V111": ["float64"], "V112": ["float64"], "V113": ["float64"], "V114": ["float64"], "V115": ["float64"], "V116": ["float64"], "V117": ["float64"], "V118": ["float64"], "V119": ["float64"], "V120": ["float64"], "V121": ["float64"], "V122": ["float64"], "V123": ["float64"], "V124": ["float64"], "V125": ["float64"], "V126": ["float64"], "V127": ["float64"], "V128": ["float64"], "V129": ["float64"], "V130": ["float64"], "V131": ["float64"], "V132": ["float64"], "V133": ["float64"], "V134": ["float64"], "V135": ["float64"], "V136": ["float64"], "V137": ["float64"], "V138": ["float64"], "V139": ["float64"], "V140": ["float64"], "V141": ["float64"], "V142": ["float64"], "V143": ["float64"], "V144": ["float64"], "V145": ["float64"], "V146": ["float64"], "V147": ["float64"], "V148": ["float64"], "V149": ["float64"], "V150": ["float64"], "V151": ["float64"], "V152": ["float64"], "V153": ["float64"], "V154": ["float64"], "V155": ["float64"], "V156": ["float64"], "V157": ["float64"], "V158": ["float64"], "V159": ["float64"], "V160": ["float64"], "V161": ["float64"], "V162": ["float64"], "V163": ["float64"], "V164": ["float64"], "V165": ["float64"], "V166": ["float64"], "V167": ["float64"], "V168": ["float64"], "V169": ["float64"], "V170": ["float64"], "V171": ["float64"], "V172": ["float64"], "V173": ["float64"], "V174": ["float64"], "V175": ["float64"], "V176": ["float64"], "V177": ["float64"], "V178": ["float64"], "V179": ["float64"], "V180": ["float64"], "V181": ["float64"], "V182": ["float64"], "V183": ["float64"], "V184": ["float64"], "V185": ["float64"], "V186": ["float64"], "V187": ["float64"], "V188": ["float64"], "V189": ["float64"], "V190": ["float64"], "V191": ["float64"], "V192": ["float64"], "V193": ["float64"], "V194": ["float64"], "V195": ["float64"], "V196": ["float64"], "V197": ["float64"], "V198": ["float64"], "V199": ["float64"], "V200": ["float64"], "V201": ["float64"], "V202": ["float64"], "V203": ["float64"], "V204": ["float64"], "V205": ["float64"], "V206": ["float64"], "V207": ["float64"], "V208": ["float64"], "V209": ["float64"], "V210": ["float64"], "V211": ["float64"], "V212": ["float64"], "V213": ["float64"], "V214": ["float64"], "V215": ["float64"], "V216": ["float64"], "V217": ["float64"], "V218": ["float64"], "V219": ["float64"], "V220": ["float64"], "V221": ["float64"], "V222": ["float64"], "V223": ["float64"], "V224": ["float64"], "V225": ["float64"], "V226": ["float64"], "V227": ["float64"], "V228": ["float64"], "V229": ["float64"], "V230": ["float64"], "V231": ["float64"], "V232": ["float64"], "V233": ["float64"], "V234": ["float64"], "V235": ["float64"], "V236": ["float64"], "V237": ["float64"], "V238": ["float64"], "V239": ["float64"], "V240": ["float64"], "V241": ["float64"], "V242": ["float64"], "V243": ["float64"], "V244": ["float64"], "V245": ["float64"], "V246": ["float64"], "V247": ["float64"], "V248": ["float64"], "V249": ["float64"], "V250": ["float64"], "V251": ["float64"], "V252": ["float64"], "V253": ["float64"], "V254": ["float64"], "V255": ["float64"], "V256": ["float64"], "V257": ["float64"], "V258": ["float64"], "V259": ["float64"], "V260": ["float64"], "V261": ["float64"], "V262": ["float64"], "V263": ["float64"], "V264": ["float64"], "V265": ["float64"], "V266": ["float64"], "V267": ["float64"], "V268": ["float64"], "V269": ["float64"], "V270": ["float64"], "V271": ["float64"], "V272": ["float64"], "V273": ["float64"], "V274": ["float64"], "V275": ["float64"], "V276": ["float64"], "V277": ["float64"], "V278": ["float64"], "V279": ["float64"], "V280": ["float64"], "V281": ["float64"], "V282": ["float64"], "V283": ["float64"], "V284": ["float64"], "V285": ["float64"], "V286": ["float64"], "V287": ["float64"], "V288": ["float64"], "V289": ["float64"], "V290": ["float64"], "V291": ["float64"], "V292": ["float64"], "V293": ["float64"], "V294": ["float64"], "V295": ["float64"], "V296": ["float64"], "V297": ["float64"], "V298": ["float64"], "V299": ["float64"], "V300": ["float64"], "V301": ["float64"], "V302": ["float64"], "V303": ["float64"], "V304": ["float64"], "V305": ["float64"], "V306": ["float64"], "V307": ["float64"], "V308": ["float64"], "V309": ["float64"], "V310": ["float64"], "V311": ["float64"], "V312": ["float64"], "V313": ["float64"], "V314": ["float64"], "V315": ["float64"], "V316": ["float64"], "V317": ["float64"], "V318": ["float64"], "V319": ["float64"], "V320": ["float64"], "V321": ["float64"], "V322": ["float64"], "V323": ["float64"], "V324": ["float64"], "V325": ["float64"], "V326": ["float64"], "V327": ["float64"], "V328": ["float64"], "V329": ["float64"], "V330": ["float64"], "V331": ["float64"], "V332": ["float64"], "V333": ["float64"], "V334": ["float64"], "V335": ["float64"], "V336": ["float64"], "V337": ["float64"], "V338": ["float64"], "V339": ["float64"]}

Key columns: TransactionID

| Column | Missing | Percent |
|---|---:|---:|
| TransactionID | 0 | 0.000% |
| isFraud | 0 | 0.000% |
| TransactionDT | 0 | 0.000% |
| TransactionAmt | 0 | 0.000% |
| ProductCD | 0 | 0.000% |
| card1 | 0 | 0.000% |
| card2 | 8,933 | 1.513% |
| card3 | 1,565 | 0.265% |
| card4 | 1,577 | 0.267% |
| card5 | 4,259 | 0.721% |
| card6 | 1,571 | 0.266% |
| addr1 | 65,706 | 11.126% |
| addr2 | 65,706 | 11.126% |
| dist1 | 352,271 | 59.652% |
| dist2 | 552,913 | 93.628% |
| P_emaildomain | 94,456 | 15.995% |
| R_emaildomain | 453,249 | 76.752% |
| C1 | 0 | 0.000% |
| C2 | 0 | 0.000% |
| C3 | 0 | 0.000% |
| C4 | 0 | 0.000% |
| C5 | 0 | 0.000% |
| C6 | 0 | 0.000% |
| C7 | 0 | 0.000% |
| C8 | 0 | 0.000% |
| C9 | 0 | 0.000% |
| C10 | 0 | 0.000% |
| C11 | 0 | 0.000% |
| C12 | 0 | 0.000% |
| C13 | 0 | 0.000% |
| C14 | 0 | 0.000% |
| D1 | 1,269 | 0.215% |
| D2 | 280,797 | 47.549% |
| D3 | 262,878 | 44.515% |
| D4 | 168,922 | 28.605% |
| D5 | 309,841 | 52.467% |
| D6 | 517,353 | 87.607% |
| D7 | 551,623 | 93.410% |
| D8 | 515,614 | 87.312% |
| D9 | 515,614 | 87.312% |
| D10 | 76,022 | 12.873% |
| D11 | 279,287 | 47.293% |
| D12 | 525,823 | 89.041% |
| D13 | 528,588 | 89.509% |
| D14 | 528,353 | 89.469% |
| D15 | 89,113 | 15.090% |
| M1 | 271,100 | 45.907% |
| M2 | 271,100 | 45.907% |
| M3 | 271,100 | 45.907% |
| M4 | 281,444 | 47.659% |
| M5 | 350,482 | 59.349% |
| M6 | 169,360 | 28.679% |
| M7 | 346,265 | 58.635% |
| M8 | 346,252 | 58.633% |
| M9 | 346,252 | 58.633% |
| V1 | 279,287 | 47.293% |
| V2 | 279,287 | 47.293% |
| V3 | 279,287 | 47.293% |
| V4 | 279,287 | 47.293% |
| V5 | 279,287 | 47.293% |
| V6 | 279,287 | 47.293% |
| V7 | 279,287 | 47.293% |
| V8 | 279,287 | 47.293% |
| V9 | 279,287 | 47.293% |
| V10 | 279,287 | 47.293% |
| V11 | 279,287 | 47.293% |
| V12 | 76,073 | 12.882% |
| V13 | 76,073 | 12.882% |
| V14 | 76,073 | 12.882% |
| V15 | 76,073 | 12.882% |
| V16 | 76,073 | 12.882% |
| V17 | 76,073 | 12.882% |
| V18 | 76,073 | 12.882% |
| V19 | 76,073 | 12.882% |
| V20 | 76,073 | 12.882% |
| V21 | 76,073 | 12.882% |
| V22 | 76,073 | 12.882% |
| V23 | 76,073 | 12.882% |
| V24 | 76,073 | 12.882% |
| V25 | 76,073 | 12.882% |
| V26 | 76,073 | 12.882% |
| V27 | 76,073 | 12.882% |
| V28 | 76,073 | 12.882% |
| V29 | 76,073 | 12.882% |
| V30 | 76,073 | 12.882% |
| V31 | 76,073 | 12.882% |
| V32 | 76,073 | 12.882% |
| V33 | 76,073 | 12.882% |
| V34 | 76,073 | 12.882% |
| V35 | 168,969 | 28.613% |
| V36 | 168,969 | 28.613% |
| V37 | 168,969 | 28.613% |
| V38 | 168,969 | 28.613% |
| V39 | 168,969 | 28.613% |
| V40 | 168,969 | 28.613% |
| V41 | 168,969 | 28.613% |
| V42 | 168,969 | 28.613% |
| V43 | 168,969 | 28.613% |
| V44 | 168,969 | 28.613% |
| V45 | 168,969 | 28.613% |
| V46 | 168,969 | 28.613% |
| V47 | 168,969 | 28.613% |
| V48 | 168,969 | 28.613% |
| V49 | 168,969 | 28.613% |
| V50 | 168,969 | 28.613% |
| V51 | 168,969 | 28.613% |
| V52 | 168,969 | 28.613% |
| V53 | 77,096 | 13.055% |
| V54 | 77,096 | 13.055% |
| V55 | 77,096 | 13.055% |
| V56 | 77,096 | 13.055% |
| V57 | 77,096 | 13.055% |
| V58 | 77,096 | 13.055% |
| V59 | 77,096 | 13.055% |
| V60 | 77,096 | 13.055% |
| V61 | 77,096 | 13.055% |
| V62 | 77,096 | 13.055% |
| V63 | 77,096 | 13.055% |
| V64 | 77,096 | 13.055% |
| V65 | 77,096 | 13.055% |
| V66 | 77,096 | 13.055% |
| V67 | 77,096 | 13.055% |
| V68 | 77,096 | 13.055% |
| V69 | 77,096 | 13.055% |
| V70 | 77,096 | 13.055% |
| V71 | 77,096 | 13.055% |
| V72 | 77,096 | 13.055% |
| V73 | 77,096 | 13.055% |
| V74 | 77,096 | 13.055% |
| V75 | 89,164 | 15.099% |
| V76 | 89,164 | 15.099% |
| V77 | 89,164 | 15.099% |
| V78 | 89,164 | 15.099% |
| V79 | 89,164 | 15.099% |
| V80 | 89,164 | 15.099% |
| V81 | 89,164 | 15.099% |
| V82 | 89,164 | 15.099% |
| V83 | 89,164 | 15.099% |
| V84 | 89,164 | 15.099% |
| V85 | 89,164 | 15.099% |
| V86 | 89,164 | 15.099% |
| V87 | 89,164 | 15.099% |
| V88 | 89,164 | 15.099% |
| V89 | 89,164 | 15.099% |
| V90 | 89,164 | 15.099% |
| V91 | 89,164 | 15.099% |
| V92 | 89,164 | 15.099% |
| V93 | 89,164 | 15.099% |
| V94 | 89,164 | 15.099% |
| V95 | 314 | 0.053% |
| V96 | 314 | 0.053% |
| V97 | 314 | 0.053% |
| V98 | 314 | 0.053% |
| V99 | 314 | 0.053% |
| V100 | 314 | 0.053% |
| V101 | 314 | 0.053% |
| V102 | 314 | 0.053% |
| V103 | 314 | 0.053% |
| V104 | 314 | 0.053% |
| V105 | 314 | 0.053% |
| V106 | 314 | 0.053% |
| V107 | 314 | 0.053% |
| V108 | 314 | 0.053% |
| V109 | 314 | 0.053% |
| V110 | 314 | 0.053% |
| V111 | 314 | 0.053% |
| V112 | 314 | 0.053% |
| V113 | 314 | 0.053% |
| V114 | 314 | 0.053% |
| V115 | 314 | 0.053% |
| V116 | 314 | 0.053% |
| V117 | 314 | 0.053% |
| V118 | 314 | 0.053% |
| V119 | 314 | 0.053% |
| V120 | 314 | 0.053% |
| V121 | 314 | 0.053% |
| V122 | 314 | 0.053% |
| V123 | 314 | 0.053% |
| V124 | 314 | 0.053% |
| V125 | 314 | 0.053% |
| V126 | 314 | 0.053% |
| V127 | 314 | 0.053% |
| V128 | 314 | 0.053% |
| V129 | 314 | 0.053% |
| V130 | 314 | 0.053% |
| V131 | 314 | 0.053% |
| V132 | 314 | 0.053% |
| V133 | 314 | 0.053% |
| V134 | 314 | 0.053% |
| V135 | 314 | 0.053% |
| V136 | 314 | 0.053% |
| V137 | 314 | 0.053% |
| V138 | 508,595 | 86.124% |
| V139 | 508,595 | 86.124% |
| V140 | 508,595 | 86.124% |
| V141 | 508,595 | 86.124% |
| V142 | 508,595 | 86.124% |
| V143 | 508,589 | 86.123% |
| V144 | 508,589 | 86.123% |
| V145 | 508,589 | 86.123% |
| V146 | 508,595 | 86.124% |
| V147 | 508,595 | 86.124% |
| V148 | 508,595 | 86.124% |
| V149 | 508,595 | 86.124% |
| V150 | 508,589 | 86.123% |
| V151 | 508,589 | 86.123% |
| V152 | 508,589 | 86.123% |
| V153 | 508,595 | 86.124% |
| V154 | 508,595 | 86.124% |
| V155 | 508,595 | 86.124% |
| V156 | 508,595 | 86.124% |
| V157 | 508,595 | 86.124% |
| V158 | 508,595 | 86.124% |
| V159 | 508,589 | 86.123% |
| V160 | 508,589 | 86.123% |
| V161 | 508,595 | 86.124% |
| V162 | 508,595 | 86.124% |
| V163 | 508,595 | 86.124% |
| V164 | 508,589 | 86.123% |
| V165 | 508,589 | 86.123% |
| V166 | 508,589 | 86.123% |
| V167 | 450,909 | 76.355% |
| V168 | 450,909 | 76.355% |
| V169 | 450,721 | 76.324% |
| V170 | 450,721 | 76.324% |
| V171 | 450,721 | 76.324% |
| V172 | 450,909 | 76.355% |
| V173 | 450,909 | 76.355% |
| V174 | 450,721 | 76.324% |
| V175 | 450,721 | 76.324% |
| V176 | 450,909 | 76.355% |
| V177 | 450,909 | 76.355% |
| V178 | 450,909 | 76.355% |
| V179 | 450,909 | 76.355% |
| V180 | 450,721 | 76.324% |
| V181 | 450,909 | 76.355% |
| V182 | 450,909 | 76.355% |
| V183 | 450,909 | 76.355% |
| V184 | 450,721 | 76.324% |
| V185 | 450,721 | 76.324% |
| V186 | 450,909 | 76.355% |
| V187 | 450,909 | 76.355% |
| V188 | 450,721 | 76.324% |
| V189 | 450,721 | 76.324% |
| V190 | 450,909 | 76.355% |
| V191 | 450,909 | 76.355% |
| V192 | 450,909 | 76.355% |
| V193 | 450,909 | 76.355% |
| V194 | 450,721 | 76.324% |
| V195 | 450,721 | 76.324% |
| V196 | 450,909 | 76.355% |
| V197 | 450,721 | 76.324% |
| V198 | 450,721 | 76.324% |
| V199 | 450,909 | 76.355% |
| V200 | 450,721 | 76.324% |
| V201 | 450,721 | 76.324% |
| V202 | 450,909 | 76.355% |
| V203 | 450,909 | 76.355% |
| V204 | 450,909 | 76.355% |
| V205 | 450,909 | 76.355% |
| V206 | 450,909 | 76.355% |
| V207 | 450,909 | 76.355% |
| V208 | 450,721 | 76.324% |
| V209 | 450,721 | 76.324% |
| V210 | 450,721 | 76.324% |
| V211 | 450,909 | 76.355% |
| V212 | 450,909 | 76.355% |
| V213 | 450,909 | 76.355% |
| V214 | 450,909 | 76.355% |
| V215 | 450,909 | 76.355% |
| V216 | 450,909 | 76.355% |
| V217 | 460,110 | 77.913% |
| V218 | 460,110 | 77.913% |
| V219 | 460,110 | 77.913% |
| V220 | 449,124 | 76.053% |
| V221 | 449,124 | 76.053% |
| V222 | 449,124 | 76.053% |
| V223 | 460,110 | 77.913% |
| V224 | 460,110 | 77.913% |
| V225 | 460,110 | 77.913% |
| V226 | 460,110 | 77.913% |
| V227 | 449,124 | 76.053% |
| V228 | 460,110 | 77.913% |
| V229 | 460,110 | 77.913% |
| V230 | 460,110 | 77.913% |
| V231 | 460,110 | 77.913% |
| V232 | 460,110 | 77.913% |
| V233 | 460,110 | 77.913% |
| V234 | 449,124 | 76.053% |
| V235 | 460,110 | 77.913% |
| V236 | 460,110 | 77.913% |
| V237 | 460,110 | 77.913% |
| V238 | 449,124 | 76.053% |
| V239 | 449,124 | 76.053% |
| V240 | 460,110 | 77.913% |
| V241 | 460,110 | 77.913% |
| V242 | 460,110 | 77.913% |
| V243 | 460,110 | 77.913% |
| V244 | 460,110 | 77.913% |
| V245 | 449,124 | 76.053% |
| V246 | 460,110 | 77.913% |
| V247 | 460,110 | 77.913% |
| V248 | 460,110 | 77.913% |
| V249 | 460,110 | 77.913% |
| V250 | 449,124 | 76.053% |
| V251 | 449,124 | 76.053% |
| V252 | 460,110 | 77.913% |
| V253 | 460,110 | 77.913% |
| V254 | 460,110 | 77.913% |
| V255 | 449,124 | 76.053% |
| V256 | 449,124 | 76.053% |
| V257 | 460,110 | 77.913% |
| V258 | 460,110 | 77.913% |
| V259 | 449,124 | 76.053% |
| V260 | 460,110 | 77.913% |
| V261 | 460,110 | 77.913% |
| V262 | 460,110 | 77.913% |
| V263 | 460,110 | 77.913% |
| V264 | 460,110 | 77.913% |
| V265 | 460,110 | 77.913% |
| V266 | 460,110 | 77.913% |
| V267 | 460,110 | 77.913% |
| V268 | 460,110 | 77.913% |
| V269 | 460,110 | 77.913% |
| V270 | 449,124 | 76.053% |
| V271 | 449,124 | 76.053% |
| V272 | 449,124 | 76.053% |
| V273 | 460,110 | 77.913% |
| V274 | 460,110 | 77.913% |
| V275 | 460,110 | 77.913% |
| V276 | 460,110 | 77.913% |
| V277 | 460,110 | 77.913% |
| V278 | 460,110 | 77.913% |
| V279 | 12 | 0.002% |
| V280 | 12 | 0.002% |
| V281 | 1,269 | 0.215% |
| V282 | 1,269 | 0.215% |
| V283 | 1,269 | 0.215% |
| V284 | 12 | 0.002% |
| V285 | 12 | 0.002% |
| V286 | 12 | 0.002% |
| V287 | 12 | 0.002% |
| V288 | 1,269 | 0.215% |
| V289 | 1,269 | 0.215% |
| V290 | 12 | 0.002% |
| V291 | 12 | 0.002% |
| V292 | 12 | 0.002% |
| V293 | 12 | 0.002% |
| V294 | 12 | 0.002% |
| V295 | 12 | 0.002% |
| V296 | 1,269 | 0.215% |
| V297 | 12 | 0.002% |
| V298 | 12 | 0.002% |
| V299 | 12 | 0.002% |
| V300 | 1,269 | 0.215% |
| V301 | 1,269 | 0.215% |
| V302 | 12 | 0.002% |
| V303 | 12 | 0.002% |
| V304 | 12 | 0.002% |
| V305 | 12 | 0.002% |
| V306 | 12 | 0.002% |
| V307 | 12 | 0.002% |
| V308 | 12 | 0.002% |
| V309 | 12 | 0.002% |
| V310 | 12 | 0.002% |
| V311 | 12 | 0.002% |
| V312 | 12 | 0.002% |
| V313 | 1,269 | 0.215% |
| V314 | 1,269 | 0.215% |
| V315 | 1,269 | 0.215% |
| V316 | 12 | 0.002% |
| V317 | 12 | 0.002% |
| V318 | 12 | 0.002% |
| V319 | 12 | 0.002% |
| V320 | 12 | 0.002% |
| V321 | 12 | 0.002% |
| V322 | 508,189 | 86.055% |
| V323 | 508,189 | 86.055% |
| V324 | 508,189 | 86.055% |
| V325 | 508,189 | 86.055% |
| V326 | 508,189 | 86.055% |
| V327 | 508,189 | 86.055% |
| V328 | 508,189 | 86.055% |
| V329 | 508,189 | 86.055% |
| V330 | 508,189 | 86.055% |
| V331 | 508,189 | 86.055% |
| V332 | 508,189 | 86.055% |
| V333 | 508,189 | 86.055% |
| V334 | 508,189 | 86.055% |
| V335 | 508,189 | 86.055% |
| V336 | 508,189 | 86.055% |
| V337 | 508,189 | 86.055% |
| V338 | 508,189 | 86.055% |
| V339 | 508,189 | 86.055% |

Numeric summaries:

| Column | Count | Mean | Min | Max |
|---|---:|---:|---:|---:|
| TransactionID | 590,540 | 3.28227e+06 | 2.987e+06 | 3.57754e+06 |
| isFraud | 590,540 | 0.03499 | 0 | 1 |
| TransactionDT | 590,540 | 7.37231e+06 | 86400 | 1.58111e+07 |
| TransactionAmt | 590,540 | 135.027 | 0.251 | 31937.4 |
| card1 | 590,540 | 9898.73 | 1000 | 18396 |
| card2 | 581,607 | 362.555 | 100 | 600 |
| card3 | 588,975 | 153.195 | 100 | 231 |
| card5 | 586,281 | 199.279 | 100 | 237 |
| addr1 | 524,834 | 290.734 | 100 | 540 |
| addr2 | 524,834 | 86.8006 | 10 | 102 |
| dist1 | 238,269 | 118.502 | 0 | 10286 |
| dist2 | 37,627 | 231.855 | 0 | 11623 |
| C1 | 590,540 | 14.0925 | 0 | 4685 |
| C2 | 590,540 | 15.2697 | 0 | 5691 |
| C3 | 590,540 | 0.00564399 | 0 | 26 |
| C4 | 590,540 | 4.09219 | 0 | 2253 |
| C5 | 590,540 | 5.57153 | 0 | 349 |
| C6 | 590,540 | 9.07108 | 0 | 2253 |
| C7 | 590,540 | 2.84848 | 0 | 2255 |
| C8 | 590,540 | 5.14457 | 0 | 3331 |
| C9 | 590,540 | 4.48024 | 0 | 210 |
| C10 | 590,540 | 5.24034 | 0 | 3257 |
| C11 | 590,540 | 10.2415 | 0 | 3188 |
| C12 | 590,540 | 4.07623 | 0 | 3188 |
| C13 | 590,540 | 32.5399 | 0 | 2918 |
| C14 | 590,540 | 8.29521 | 0 | 1429 |
| D1 | 589,271 | 94.3476 | 0 | 640 |
| D2 | 309,743 | 169.563 | 0 | 640 |
| D3 | 327,662 | 28.3433 | 0 | 819 |
| D4 | 421,618 | 140.002 | -122 | 869 |
| D5 | 280,699 | 42.336 | 0 | 819 |
| D6 | 73,187 | 69.8057 | -83 | 873 |
| D7 | 38,917 | 41.6389 | 0 | 843 |
| D8 | 74,926 | 146.058 | 0 | 1707.79 |
| D9 | 74,926 | 0.561057 | 0 | 0.958333 |
| D10 | 514,518 | 123.982 | 0 | 876 |
| D11 | 311,253 | 146.621 | -53 | 670 |
| D12 | 64,717 | 54.0375 | -83 | 648 |
| D13 | 61,952 | 17.9013 | 0 | 847 |
| D14 | 62,187 | 57.7244 | -193 | 878 |
| D15 | 501,427 | 163.745 | -83 | 879 |
| V1 | 311,253 | 0.999945 | 0 | 1 |
| V2 | 311,253 | 1.0452 | 0 | 8 |
| V3 | 311,253 | 1.07807 | 0 | 9 |
| V4 | 311,253 | 0.846456 | 0 | 6 |
| V5 | 311,253 | 0.876991 | 0 | 6 |
| V6 | 311,253 | 1.04569 | 0 | 9 |
| V7 | 311,253 | 1.07287 | 0 | 9 |
| V8 | 311,253 | 1.0277 | 0 | 8 |
| V9 | 311,253 | 1.04153 | 0 | 8 |
| V10 | 311,253 | 0.463915 | 0 | 4 |
| V11 | 311,253 | 0.478987 | 0 | 5 |
| V12 | 514,467 | 0.559711 | 0 | 3 |
| V13 | 514,467 | 0.599166 | 0 | 6 |
| V14 | 514,467 | 0.9995 | 0 | 1 |
| V15 | 514,467 | 0.122342 | 0 | 7 |
| V16 | 514,467 | 0.12346 | 0 | 15 |
| V17 | 514,467 | 0.13404 | 0 | 15 |
| V18 | 514,467 | 0.135363 | 0 | 15 |
| V19 | 514,467 | 0.816371 | 0 | 7 |
| V20 | 514,467 | 0.847843 | 0 | 15 |
| V21 | 514,467 | 0.129684 | 0 | 5 |
| V22 | 514,467 | 0.132292 | 0 | 8 |
| V23 | 514,467 | 1.03479 | 0 | 13 |
| V24 | 514,467 | 1.0581 | 0 | 13 |
| V25 | 514,467 | 0.97766 | 0 | 7 |
| V26 | 514,467 | 0.98804 | 0 | 13 |
| V27 | 514,467 | 0.00077556 | 0 | 4 |
| V28 | 514,467 | 0.000829985 | 0 | 4 |
| V29 | 514,467 | 0.38784 | 0 | 5 |
| V30 | 514,467 | 0.406436 | 0 | 9 |
| V31 | 514,467 | 0.140761 | 0 | 7 |
| V32 | 514,467 | 0.142417 | 0 | 15 |
| V33 | 514,467 | 0.130693 | 0 | 7 |
| V34 | 514,467 | 0.139154 | 0 | 13 |
| V35 | 421,571 | 0.542594 | 0 | 3 |
| V36 | 421,571 | 0.579198 | 0 | 5 |
| V37 | 421,571 | 1.10806 | 0 | 54 |
| V38 | 421,571 | 1.1624 | 0 | 54 |
| V39 | 421,571 | 0.166076 | 0 | 15 |
| V40 | 421,571 | 0.177145 | 0 | 24 |
| V41 | 421,571 | 0.999269 | 0 | 1 |
| V42 | 421,571 | 0.156118 | 0 | 8 |
| V43 | 421,571 | 0.168942 | 0 | 8 |
| V44 | 421,571 | 1.08389 | 0 | 48 |
| V45 | 421,571 | 1.12078 | 0 | 48 |
| V46 | 421,571 | 1.02229 | 0 | 6 |
| V47 | 421,571 | 1.03852 | 0 | 12 |
| V48 | 421,571 | 0.383174 | 0 | 5 |
| V49 | 421,571 | 0.397724 | 0 | 5 |
| V50 | 421,571 | 0.164746 | 0 | 5 |
| V51 | 421,571 | 0.170579 | 0 | 6 |
| V52 | 421,571 | 0.182695 | 0 | 12 |
| V53 | 513,444 | 0.577586 | 0 | 5 |
| V54 | 513,444 | 0.619982 | 0 | 6 |
| V55 | 513,444 | 1.06767 | 0 | 17 |
| V56 | 513,444 | 1.12098 | 0 | 51 |
| V57 | 513,444 | 0.128312 | 0 | 6 |
| V58 | 513,444 | 0.132453 | 0 | 10 |
| V59 | 513,444 | 0.134433 | 0 | 16 |
| V60 | 513,444 | 0.142537 | 0 | 16 |
| V61 | 513,444 | 0.829785 | 0 | 6 |
| V62 | 513,444 | 0.867563 | 0 | 10 |
| V63 | 513,444 | 0.130743 | 0 | 7 |
| V64 | 513,444 | 0.141825 | 0 | 7 |
| V65 | 513,444 | 0.999663 | 0 | 1 |
| V66 | 513,444 | 0.981038 | 0 | 7 |
| V67 | 513,444 | 0.998121 | 0 | 8 |
| V68 | 513,444 | 0.000533651 | 0 | 2 |
| V69 | 513,444 | 0.3902 | 0 | 5 |
| V70 | 513,444 | 0.407924 | 0 | 6 |
| V71 | 513,444 | 0.140639 | 0 | 6 |
| V72 | 513,444 | 0.145124 | 0 | 10 |
| V73 | 513,444 | 0.139982 | 0 | 7 |
| V74 | 513,444 | 0.152147 | 0 | 8 |
| V75 | 501,376 | 0.544278 | 0 | 4 |
| V76 | 501,376 | 0.587557 | 0 | 6 |
| V77 | 501,376 | 1.08689 | 0 | 30 |
| V78 | 501,376 | 1.14446 | 0 | 31 |
| V79 | 501,376 | 0.136867 | 0 | 7 |
| V80 | 501,376 | 0.143954 | 0 | 19 |
| V81 | 501,376 | 0.152696 | 0 | 19 |
| V82 | 501,376 | 0.84461 | 0 | 7 |
| V83 | 501,376 | 0.881965 | 0 | 7 |
| V84 | 501,376 | 0.137145 | 0 | 7 |
| V85 | 501,376 | 0.149788 | 0 | 7 |
| V86 | 501,376 | 1.06489 | 0 | 30 |
| V87 | 501,376 | 1.09946 | 0 | 30 |
| V88 | 501,376 | 0.999246 | 0 | 1 |
| V89 | 501,376 | 0.000901519 | 0 | 2 |
| V90 | 501,376 | 0.401862 | 0 | 5 |
| V91 | 501,376 | 0.420461 | 0 | 6 |
| V92 | 501,376 | 0.150322 | 0 | 7 |
| V93 | 501,376 | 0.154812 | 0 | 7 |
| V94 | 501,376 | 0.137007 | 0 | 2 |
| V95 | 590,226 | 1.03802 | 0 | 880 |
| V96 | 590,226 | 3.00519 | 0 | 1410 |
| V97 | 590,226 | 1.71893 | 0 | 976 |
| V98 | 590,226 | 0.0619847 | 0 | 12 |
| V99 | 590,226 | 0.894986 | 0 | 88 |
| V100 | 590,226 | 0.273504 | 0 | 28 |
| V101 | 590,226 | 0.889249 | 0 | 869 |
| V102 | 590,226 | 1.82723 | 0 | 1285 |
| V103 | 590,226 | 1.27929 | 0 | 928 |
| V104 | 590,226 | 0.0854334 | 0 | 15 |
| V105 | 590,226 | 0.281145 | 0 | 99 |
| V106 | 590,226 | 0.164584 | 0 | 55 |
| V107 | 590,226 | 0.99958 | 0 | 1 |
| V108 | 590,226 | 1.00461 | 0 | 7 |
| V109 | 590,226 | 1.01482 | 0 | 7 |
| V110 | 590,226 | 1.00774 | 0 | 7 |
| V111 | 590,226 | 1.00256 | 0 | 9 |
| V112 | 590,226 | 1.00536 | 0 | 9 |
| V113 | 590,226 | 1.00338 | 0 | 9 |
| V114 | 590,226 | 1.0093 | 0 | 6 |
| V115 | 590,226 | 1.03245 | 0 | 6 |
| V116 | 590,226 | 1.01574 | 0 | 6 |
| V117 | 590,226 | 1.00039 | 0 | 3 |
| V118 | 590,226 | 1.00147 | 0 | 3 |
| V119 | 590,226 | 1.00073 | 0 | 3 |
| V120 | 590,226 | 1.00087 | 0 | 3 |
| V121 | 590,226 | 1.00428 | 0 | 3 |
| V122 | 590,226 | 1.00176 | 0 | 3 |
| V123 | 590,226 | 1.03112 | 0 | 13 |
| V124 | 590,226 | 1.09297 | 0 | 13 |
| V125 | 590,226 | 1.05041 | 0 | 13 |
| V126 | 590,226 | 129.979 | 0 | 160000 |
| V127 | 590,226 | 336.612 | 0 | 160000 |
| V128 | 590,226 | 204.094 | 0 | 160000 |
| V129 | 590,226 | 8.76894 | 0 | 55125 |
| V130 | 590,226 | 92.1658 | 0 | 55125 |
| V131 | 590,226 | 31.1333 | 0 | 55125 |
| V132 | 590,226 | 103.513 | 0 | 93736 |
| V133 | 590,226 | 204.889 | 0 | 133915 |
| V134 | 590,226 | 145.972 | 0 | 98476 |
| V135 | 590,226 | 17.2501 | 0 | 90750 |
| V136 | 590,226 | 38.8212 | 0 | 90750 |
| V137 | 590,226 | 26.3651 | 0 | 90750 |
| V138 | 81,945 | 0.0364391 | 0 | 22 |
| V139 | 81,945 | 1.07392 | 0 | 33 |
| V140 | 81,945 | 1.12527 | 0 | 33 |
| V141 | 81,945 | 0.037696 | 0 | 5 |
| V142 | 81,945 | 0.0485814 | 0 | 9 |
| V143 | 81,951 | 8.39701 | 0 | 869 |
| V144 | 81,951 | 3.70848 | 0 | 62 |
| V145 | 81,951 | 22.1129 | 0 | 297 |
| V146 | 81,945 | 0.156276 | 0 | 24 |
| V147 | 81,945 | 0.168601 | 0 | 26 |
| V148 | 81,945 | 0.765001 | 0 | 20 |
| V149 | 81,945 | 0.775313 | 0 | 20 |
| V150 | 81,951 | 277.598 | 1 | 3389 |
| V151 | 81,951 | 6.46019 | 1 | 57 |
| V152 | 81,951 | 9.43271 | 1 | 69 |
| V153 | 81,945 | 0.7532 | 0 | 18 |
| V154 | 81,945 | 0.757423 | 0 | 18 |
| V155 | 81,945 | 0.767381 | 0 | 24 |
| V156 | 81,945 | 0.777485 | 0 | 24 |
| V157 | 81,945 | 0.817573 | 0 | 24 |
| V158 | 81,945 | 0.833461 | 0 | 24 |
| V159 | 81,951 | 2719.3 | 0 | 55125 |
| V160 | 81,951 | 47453.2 | 0 | 641511 |
| V161 | 81,945 | 4.84394 | 0 | 3300 |
| V162 | 81,945 | 6.59466 | 0 | 3300 |
| V163 | 81,945 | 5.50596 | 0 | 3300 |
| V164 | 81,951 | 877.889 | 0 | 93736 |
| V165 | 81,951 | 2239.91 | 0 | 98476 |
| V166 | 81,951 | 359.469 | 0 | 104060 |
| V167 | 139,631 | 3.92951 | 0 | 872 |
| V168 | 139,631 | 5.8595 | 0 | 964 |
| V169 | 139,819 | 0.168053 | 0 | 19 |
| V170 | 139,819 | 1.43678 | 0 | 48 |
| V171 | 139,819 | 1.69091 | 0 | 61 |
| V172 | 139,631 | 0.132012 | 0 | 31 |
| V173 | 139,631 | 0.0552313 | 0 | 7 |
| V174 | 139,819 | 0.127794 | 0 | 8 |
| V175 | 139,819 | 0.212639 | 0 | 14 |
| V176 | 139,631 | 1.37698 | 0 | 48 |
| V177 | 139,631 | 3.52924 | 0 | 861 |
| V178 | 139,631 | 6.64928 | 0 | 1235 |
| V179 | 139,631 | 4.86901 | 0 | 920 |
| V180 | 139,819 | 0.924123 | 0 | 83 |
| V181 | 139,631 | 0.253332 | 0 | 24 |
| V182 | 139,631 | 0.856243 | 0 | 83 |
| V183 | 139,631 | 0.484692 | 0 | 41 |
| V184 | 139,819 | 0.132364 | 0 | 16 |
| V185 | 139,819 | 0.173903 | 0 | 31 |
| V186 | 139,631 | 1.1488 | 0 | 38 |
| V187 | 139,631 | 1.84375 | 0 | 218 |
| V188 | 139,819 | 1.01475 | 0 | 30 |
| V189 | 139,819 | 1.03831 | 0 | 30 |
| V190 | 139,631 | 1.21308 | 0 | 42 |
| V191 | 139,631 | 1.05898 | 0 | 21 |
| V192 | 139,631 | 1.23736 | 0 | 44 |
| V193 | 139,631 | 1.14984 | 0 | 37 |
| V194 | 139,819 | 0.945773 | 0 | 7 |
| V195 | 139,819 | 0.954227 | 0 | 16 |
| V196 | 139,631 | 1.08458 | 0 | 38 |
| V197 | 139,819 | 0.949385 | 0 | 14 |
| V198 | 139,819 | 0.961951 | 0 | 21 |
| V199 | 139,631 | 1.27075 | 0 | 45 |
| V200 | 139,819 | 1.11998 | 0 | 45 |
| V201 | 139,819 | 1.15911 | 0 | 55 |
| V202 | 139,631 | 444.147 | 0 | 104060 |
| V203 | 139,631 | 1078.33 | 0 | 139777 |
| V204 | 139,631 | 686.957 | 0 | 104060 |
| V205 | 139,631 | 18.0604 | 0 | 55125 |
| V206 | 139,631 | 6.18936 | 0 | 55125 |
| V207 | 139,631 | 72.2841 | 0 | 55125 |
| V208 | 139,819 | 8.88819 | 0 | 3300 |
| V209 | 139,819 | 35.0019 | 0 | 8050 |
| V210 | 139,819 | 14.3918 | 0 | 3300 |
| V211 | 139,631 | 385.137 | 0 | 92888 |
| V212 | 139,631 | 765.988 | 0 | 129006 |
| V213 | 139,631 | 536.303 | 0 | 97628 |
| V214 | 139,631 | 38.4375 | 0 | 104060 |
| V215 | 139,631 | 133.208 | 0 | 104060 |
| V216 | 139,631 | 71.1071 | 0 | 104060 |
| V217 | 130,430 | 1.05462 | 0 | 303 |
| V218 | 130,430 | 1.72578 | 0 | 400 |
| V219 | 130,430 | 1.36713 | 0 | 378 |
| V220 | 141,416 | 0.169472 | 0 | 25 |
| V221 | 141,416 | 1.27491 | 0 | 384 |
| V222 | 141,416 | 1.359 | 0 | 384 |
| V223 | 130,430 | 0.0931534 | 0 | 16 |
| V224 | 130,430 | 0.394748 | 0 | 144 |
| V225 | 130,430 | 0.191758 | 0 | 51 |
| V226 | 130,430 | 0.247612 | 0 | 242 |
| V227 | 141,416 | 0.147975 | 0 | 360 |
| V228 | 130,430 | 1.35193 | 0 | 54 |
| V229 | 130,430 | 1.63871 | 0 | 176 |
| V230 | 130,430 | 1.46548 | 0 | 65 |
| V231 | 130,430 | 0.765506 | 0 | 293 |
| V232 | 130,430 | 1.0056 | 0 | 337 |
| V233 | 130,430 | 0.908388 | 0 | 332 |
| V234 | 141,416 | 2.09285 | 0 | 121 |
| V235 | 130,430 | 0.184106 | 0 | 23 |
| V236 | 130,430 | 0.307667 | 0 | 45 |
| V237 | 130,430 | 0.2535 | 0 | 39 |
| V238 | 141,416 | 0.127956 | 0 | 23 |
| V239 | 141,416 | 0.136965 | 0 | 23 |
| V240 | 130,430 | 1.001 | 0 | 7 |
| V241 | 130,430 | 1.00024 | 0 | 5 |
| V242 | 130,430 | 1.11346 | 0 | 20 |
| V243 | 130,430 | 1.17839 | 0 | 57 |
| V244 | 130,430 | 1.11856 | 0 | 22 |
| V245 | 141,416 | 0.876619 | 0 | 262 |
| V246 | 130,430 | 1.18372 | 0 | 45 |
| V247 | 130,430 | 1.02535 | 0 | 18 |
| V248 | 130,430 | 1.06949 | 0 | 36 |
| V249 | 130,430 | 1.04285 | 0 | 22 |
| V250 | 141,416 | 0.788588 | 0 | 18 |
| V251 | 141,416 | 0.794231 | 0 | 18 |
| V252 | 130,430 | 1.03205 | 0 | 24 |
| V253 | 130,430 | 1.16216 | 0 | 163 |
| V254 | 130,430 | 1.07511 | 0 | 60 |
| V255 | 141,416 | 0.806656 | 0 | 87 |
| V256 | 141,416 | 0.81495 | 0 | 87 |
| V257 | 130,430 | 1.25099 | 0 | 48 |
| V258 | 130,430 | 1.34351 | 0 | 66 |
| V259 | 141,416 | 0.967832 | 0 | 285 |
| V260 | 130,430 | 0.964425 | 0 | 8 |
| V261 | 130,430 | 1.10716 | 0 | 49 |
| V262 | 130,430 | 1.01328 | 0 | 20 |
| V263 | 130,430 | 117.391 | 0 | 153600 |
| V264 | 130,430 | 201.658 | 0 | 153600 |
| V265 | 130,430 | 153.521 | 0 | 153600 |
| V266 | 130,430 | 9.16784 | 0 | 55125 |
| V267 | 130,430 | 36.5251 | 0 | 55125 |
| V268 | 130,430 | 18.8134 | 0 | 55125 |
| V269 | 130,430 | 5.99751 | 0 | 55125 |
| V270 | 141,416 | 7.71276 | 0 | 4000 |
| V271 | 141,416 | 9.44513 | 0 | 4000 |
| V272 | 141,416 | 8.46457 | 0 | 4000 |
| V273 | 130,430 | 73.8255 | 0 | 51200 |
| V274 | 130,430 | 107.152 | 0 | 66000 |
| V275 | 130,430 | 88.8999 | 0 | 51200 |
| V276 | 130,430 | 31.7973 | 0 | 104060 |
| V277 | 130,430 | 51.9566 | 0 | 104060 |
| V278 | 130,430 | 42.3282 | 0 | 104060 |
| V279 | 590,528 | 1.12306 | 0 | 880 |
| V280 | 590,528 | 1.96708 | 0 | 975 |
| V281 | 589,271 | 0.087783 | 0 | 22 |
| V282 | 589,271 | 0.817171 | 0 | 32 |
| V283 | 589,271 | 0.991114 | 0 | 68 |
| V284 | 590,528 | 0.0885428 | 0 | 12 |
| V285 | 590,528 | 1.16766 | 0 | 95 |
| V286 | 590,528 | 0.0314922 | 0 | 8 |
| V287 | 590,528 | 0.358579 | 0 | 31 |
| V288 | 589,271 | 0.18435 | 0 | 10 |
| V289 | 589,271 | 0.235975 | 0 | 12 |
| V290 | 590,528 | 1.10301 | 1 | 67 |
| V291 | 590,528 | 1.65981 | 1 | 1055 |
| V292 | 590,528 | 1.23992 | 1 | 323 |
| V293 | 590,528 | 0.942599 | 0 | 869 |
| V294 | 590,528 | 2.31386 | 0 | 1286 |
| V295 | 590,528 | 1.43342 | 0 | 928 |
| V296 | 589,271 | 0.328917 | 0 | 93 |
| V297 | 590,528 | 0.0890339 | 0 | 12 |
| V298 | 590,528 | 0.298829 | 0 | 93 |
| V299 | 590,528 | 0.171655 | 0 | 49 |
| V300 | 589,271 | 0.0455071 | 0 | 11 |
| V301 | 589,271 | 0.0520015 | 0 | 13 |
| V302 | 590,528 | 0.251761 | 0 | 16 |
| V303 | 590,528 | 0.28314 | 0 | 20 |
| V304 | 590,528 | 0.264208 | 0 | 16 |
| V305 | 590,528 | 1.00001 | 1 | 2 |
| V306 | 590,528 | 139.749 | 0 | 108800 |
| V307 | 590,528 | 408.682 | 0 | 145765 |
| V308 | 590,528 | 230.413 | 0 | 108800 |
| V309 | 590,528 | 10.996 | 0 | 55125 |
| V310 | 590,528 | 118.196 | 0 | 55125 |
| V311 | 590,528 | 4.20217 | 0 | 55125 |
| V312 | 590,528 | 39.1739 | 0 | 55125 |
| V313 | 589,271 | 21.3515 | 0 | 4817.47 |
| V314 | 589,271 | 43.3192 | 0 | 7519.87 |
| V315 | 589,271 | 26.807 | 0 | 4817.47 |
| V316 | 590,528 | 109.819 | 0 | 93736 |
| V317 | 590,528 | 247.607 | 0 | 134021 |
| V318 | 590,528 | 162.153 | 0 | 98476 |
| V319 | 590,528 | 18.3725 | 0 | 104060 |
| V320 | 590,528 | 42.0731 | 0 | 104060 |
| V321 | 590,528 | 28.3266 | 0 | 104060 |
| V322 | 82,351 | 6.22029 | 0 | 880 |
| V323 | 82,351 | 13.1038 | 0 | 1411 |
| V324 | 82,351 | 9.18461 | 0 | 976 |
| V325 | 82,351 | 0.0584935 | 0 | 12 |
| V326 | 82,351 | 0.85104 | 0 | 44 |
| V327 | 82,351 | 0.296633 | 0 | 18 |
| V328 | 82,351 | 0.33679 | 0 | 15 |
| V329 | 82,351 | 1.31284 | 0 | 99 |
| V330 | 82,351 | 0.775874 | 0 | 55 |
| V331 | 82,351 | 721.742 | 0 | 160000 |
| V332 | 82,351 | 1375.78 | 0 | 160000 |
| V333 | 82,351 | 1014.62 | 0 | 160000 |
| V334 | 82,351 | 9.80702 | 0 | 55125 |
| V335 | 82,351 | 59.1645 | 0 | 55125 |
| V336 | 82,351 | 28.5309 | 0 | 55125 |
| V337 | 82,351 | 55.3524 | 0 | 104060 |
| V338 | 82,351 | 151.161 | 0 | 104060 |
| V339 | 82,351 | 100.701 | 0 | 104060 |

Representative frequent values (per-chunk top values):

- ProductCD: {"W": 439670, "C": 68519, "R": 37699, "H": 33024, "S": 11628}
- card4: {"visa": 384767, "mastercard": 189217, "american express": 8328, "discover": 6651}
- card6: {"debit": 439938, "credit": 148986, "debit or credit": 30, "charge card": 15}
- P_emaildomain: {"gmail.com": 228355, "yahoo.com": 100934, "hotmail.com": 45250, "anonymous.com": 36998, "aol.com": 28289, "comcast.net": 7888, "icloud.com": 6267, "outlook.com": 5096, "msn.com": 4092, "att.net": 4033}
- R_emaildomain: {"gmail.com": 57147, "hotmail.com": 27509, "anonymous.com": 20529, "yahoo.com": 11842, "aol.com": 3701, "outlook.com": 2507, "comcast.net": 1812, "icloud.com": 1398, "yahoo.com.mx": 1343, "msn.com": 438}
- M1: {"T": 319415, "F": 25}
- M2: {"T": 285468, "F": 33972}
- M3: {"T": 251731, "F": 67709}
- M4: {"M0": 196405, "M2": 59865, "M1": 52826}
- M5: {"F": 132491, "T": 107567}
- M6: {"F": 227856, "T": 193324}
- M7: {"F": 211374, "T": 32901}
- M8: {"F": 155251, "T": 89037}
- M9: {"T": 205656, "F": 38632}

## Olist relationship and timestamp checks

Relationships: {"orders_customer_missing": 0, "items_order_missing": 0, "items_product_missing": 0, "items_seller_missing": 0, "payments_order_missing": 0, "reviews_order_missing": 0}

Timestamps: {"purchase_missing": 0, "delivery_missing": 2965, "estimate_missing": 0, "delivery_before_purchase": 0, "estimate_before_purchase": 0, "purchase_min": "2016-09-04 21:15:19", "purchase_max": "2018-10-17 17:30:18"}

## IEEE-CIS target and join checks

Training isFraud counts: {"0": 569877, "1": 20663}

Train/test identity coverage: {"train": {"transactions": 590540, "identity": 144233, "matched": 144233, "coverage_pct": 24.42391709283029, "identity_without_transaction": 0}, "test": {"transactions": 506691, "identity": 141907, "matched": 141907, "coverage_pct": 28.006615471756948, "identity_without_transaction": 0}}

Test files and sample_submission.csv were not treated as labeled training data.
No models, predictions, or evaluation metrics were generated.

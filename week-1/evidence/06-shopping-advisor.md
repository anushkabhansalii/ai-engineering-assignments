# Week 1 / 06 Shopping Advisor (Tavily): live evidence

Recorded 2026-12-17 21:16 IST against the real running server (live Gemini and Tavily). API keys were supplied as environment variables and are not shown.

### 1. 1. Price of MacBook Air -> internal lookup, INR 90,000

`POST /shopping/chat` · expected **200**, got **200** · 13.6s · **PASS** (status)

Request:
```json
{"prompt":"What is the price of the MacBook Air?"}
```

Response:
```json
{
  "response": "Our store price for the MacBook Air (16GB RAM) is ₹90,000, and it is currently in stock (3 units available)."
}
```

Server log:
```
[tool] search_product({"productName":"MacBook Air"}) -> {"found":true,"matches":[{"id":3,"name":"MacBook Air","category":"laptop","priceINR":90000,"ram":"16GB","stock":3,"inStock":true}]}
[agent] model requested search_product({"productName":"MacBook Air"})
[agent] tool search_product returned {"found":true,"matches":[{"id":3,"name":"MacBook Air","category":"laptop","priceINR":90000,"ram":"16GB","stock":3,"inStock":true}]}
[shopping] tools used: search_product; unverified links removed: 0
```

### 2. 2. Laptops <= 60000 -> Lenovo, ASUS, Dell (Dell out of stock)

`POST /shopping/chat` · expected **200**, got **200** · 13.3s · **PASS** (status)

Request:
```json
{"prompt":"Which laptops do you have under or equal to INR 60,000?"}
```

Response:
```json
{
  "response": "Store facts:\n- Lenovo IdeaPad: INR 45,000, 8GB RAM, in stock (8 available)\n- ASUS Vivobook: INR 55,000, 16GB RAM, in stock (5 available)\n- Dell Inspiron: INR 60,000, 16GB RAM, currently out of stock\n\nRecommendation:\nIf you want to buy a laptop right now within your INR 60,000 budget, the ASUS Vivobook (16GB RAM for INR 55,000) and Lenovo IdeaPad (8GB RAM for INR 45,000) are both available to purchase. The Dell Inspiron is also priced at INR 60,000, but it is currently out of stock."
}
```

Server log:
```
[tool] filter_products({"category":"laptop","maxPrice":60000}) -> {"count":3,"filters":{"category":"laptop","maxPrice":60000,"minRamGB":null},"products":[{"id":1,"name":"Lenovo IdeaPad","category":"laptop","priceINR":45000,"ram":"8GB","stock":8,"inStock":true},{"id":2,"name":"ASUS Vivobook","category":"laptop","priceINR":55000,"ram":"16GB","stock":5,"inStock":true
[agent] model requested filter_products({"maxPrice":60000,"category":"laptop"})
[agent] tool filter_products returned {"count":3,"filters":{"category":"laptop","maxPrice":60000,"minRamGB":null},"products":[{"id":1,"name":"Lenovo IdeaPad","category":"laptop","priceINR":45000,"ram":"8GB","stock":8,"inStock":true},{"id"
[shopping] tools used: filter_products; unverified links removed: 0
```

### 3. 3. Dell availability -> out of stock

`POST /shopping/chat` · expected **200**, got **200** · 2.6s · **PASS** (status)

Request:
```json
{"prompt":"Is the Dell Inspiron available?"}
```

Response:
```json
{
  "response": "The Dell Inspiron is currently out of stock in our store and cannot be bought right now."
}
```

Server log:
```
[tool] check_stock({"productName":"Dell Inspiron"}) -> {"found":true,"results":[{"name":"Dell Inspiron","stock":0,"available":false,"status":"Out of stock"}]}
[agent] model requested check_stock({"productName":"Dell Inspiron"})
[agent] tool check_stock returned {"found":true,"results":[{"name":"Dell Inspiron","stock":0,"available":false,"status":"Out of stock"}]}
[shopping] tools used: check_stock; unverified links removed: 0
```

### 4. 4. Available 16GB within 60000 -> ASUS Vivobook

`POST /shopping/chat` · expected **200**, got **200** · 11.7s · **PASS** (status)

Request:
```json
{"prompt":"I am a software engineering student looking for a laptop within 60000 with at least 16GB RAM. What should I buy from your store?"}
```

Response:
```json
{
  "response": "Store facts:\n- ASUS Vivobook: 55,000 INR, 16GB RAM, in stock.\n- Dell Inspiron: 60,000 INR, 16GB RAM, out of stock.\n\nRecommendation:\nAs a software engineering student looking for a laptop within a 60,000 INR budget with at least 16GB RAM, you should buy the ASUS Vivobook. It fits your budget at 55,000 INR, has 16GB RAM, and is currently in stock. The Dell Inspiron also matches your specs and budget, but it is currently out of stock."
}
```

Server log:
```
[tool] filter_products({"category":"laptop","maxPrice":60000,"minRamGB":16}) -> {"count":2,"filters":{"category":"laptop","maxPrice":60000,"minRamGB":16},"products":[{"id":2,"name":"ASUS Vivobook","category":"laptop","priceINR":55000,"ram":"16GB","stock":5,"inStock":true},{"id":4,"name":"Dell Inspiron","category":"laptop","priceINR":60000,"ram":"16GB","stock":0,"inStock":false}
[agent] model requested filter_products({"minRamGB":16,"category":"laptop","maxPrice":60000})
[agent] tool filter_products returned {"count":2,"filters":{"category":"laptop","maxPrice":60000,"minRamGB":16},"products":[{"id":2,"name":"ASUS Vivobook","category":"laptop","priceINR":55000,"ram":"16GB","stock":5,"inStock":true},{"id":4
[shopping] tools used: filter_products; unverified links removed: 0
```

### 5. 5. External comparison -> internal tool + Tavily, model uncertainty disclosed

`POST /shopping/chat` · expected **200**, got **200** · 14.8s · **PASS** (status)

Request:
```json
{"prompt":"Compare the ASUS Vivobook price in your store with online prices."}
```

Response:
```json
{
  "response": "**Store Facts:**\n- ASUS Vivobook: ₹55,000 (16GB RAM, in stock)\n\n**Online Findings:**\n- ASUS Vivobook online prices vary significantly by specific model, configuration, and series (such as standard Vivobook, Go, or S series), ranging anywhere from approximately ₹33,990 to over ₹1,50,000 depending on the specs. For instance, basic or entry-level models are listed online starting around ₹33,990 to ₹38,990 (Source: https://www.asus.com/in/content/eshop-everyday-laptops), while specific 16-inch or S-series variants range from ₹69,990 to ₹82,990 (Source: https://www.fonearena.com/blog/456587/asus-vivobook-s-16-s-16-oled-vivobook-s-14-price-india-features.html). \n\n**Recommendation:**\nSince online pricing spans a wide range depending on the exact model and configuration, our store price of ₹55,000 for the 16GB RAM model sits comfortably in the mid-range of Vivobook pricing. Please note that online listings may refer to different specifications or exact part numbers, so direct feature-by-feature comparisons are approximate."
}
```

Server log:
```
[tool] search_product({"productName":"ASUS Vivobook"}) -> {"found":true,"matches":[{"id":2,"name":"ASUS Vivobook","category":"laptop","priceINR":55000,"ram":"16GB","stock":5,"inStock":true}]}
[agent] model requested search_product({"productName":"ASUS Vivobook"})
[agent] model requested tavily_search({"query":"ASUS Vivobook price online India"})
[agent] tool search_product returned {"found":true,"matches":[{"id":2,"name":"ASUS Vivobook","category":"laptop","priceINR":55000,"ram":"16GB","stock":5,"inStock":true}]}
[agent] tool tavily_search returned {"query":"ASUS Vivobook price online India","follow_up_questions":null,"answer":null,"images":[],"results":[{"url":"https://www.fonearena.com/blog/456587/asus-vivobook-s-16-s-16-oled-vivobook-s-14-pri
[shopping] tools used: search_product, tavily_search; unverified links removed: 0
```

### 6. 6. Laptop and accessories within 60000 -> multiple lookups + bundle total

`POST /shopping/chat` · expected **200**, got **200** · 32.4s · **PASS** (status)

Request:
```json
{"prompt":"I need a laptop plus a mouse and keyboard, all within INR 60,000. What do you suggest?"}
```

Response:
```json
{
  "response": "Store facts:\n- Lenovo IdeaPad (Laptop, 8GB RAM): INR 45,000 (In stock)\n- ASUS Vivobook (Laptop, 16GB RAM): INR 55,000 (In stock)\n- Dell Inspiron (Laptop, 16GB RAM): INR 60,000 (Out of stock)\n- Logitech Mouse (Accessories): INR 1,500 (In stock)\n- Mechanical Keyboard (Accessories): INR 3,500 (In stock)\n\nBundle options within INR 60,000:\n1. ASUS Vivobook + Logitech Mouse + Mechanical Keyboard = INR 60,000 total (16GB RAM)\n2. Lenovo IdeaPad + Logitech Mouse + Mechanical Keyboard = INR 50,000 total (8GB RAM)\n\nRecommendation:\nIf you want the best performance within your budget, go with the ASUS Vivobook bundle for INR 60,000, giving you 16GB RAM, a mouse, and a mechanical keyboard. If you prefer to save INR 10,000, the Lenovo IdeaPad bundle is available for INR 50,000 with 8GB RAM. (Note: Dell Inspiron is currently out of stock and cannot be purchased.)"
}
```

Server log:
```
[tool] filter_products({"category":"laptop","maxPrice":60000}) -> {"count":3,"filters":{"category":"laptop","maxPrice":60000,"minRamGB":null},"products":[{"id":1,"name":"Lenovo IdeaPad","category":"laptop","priceINR":45000,"ram":"8GB","stock":8,"inStock":true},{"id":2,"name":"ASUS Vivobook","category":"laptop","priceINR":55000,"ram":"16GB","stock":5,"inStock":true
[tool] filter_products({"category":"accessories","maxPrice":60000}) -> {"count":2,"filters":{"category":"accessories","maxPrice":60000,"minRamGB":null},"products":[{"id":5,"name":"Logitech Mouse","category":"accessories","priceINR":1500,"stock":20,"inStock":true},{"id":6,"name":"Mechanical Keyboard","category":"accessories","priceINR":3500,"stock":12,"inStock":true}],"
[tool] calculate_bundle_price({"items":[{"productName":"Lenovo IdeaPad","quantity":1},{"productName":"Logitech Mouse","quantity":1},{"productName":"Mechanical Keyboard","quantity":1}],"budget":60000}) -> {"lines":[{"name":"Lenovo IdeaPad","unitPriceINR":45000,"quantity":1,"lineTotalINR":45000,"enoughStock":true},{"name":"Logitech Mouse","unitPriceINR":1500,"quantity":1,"lineTotalINR":1500,"enoughStock":true},{"name":"Mechanical Keyboard","unitPriceINR":3500,"quantity":1,"lineTotalINR":3500,"enoughSt
[tool] calculate_bundle_price({"items":[{"productName":"ASUS Vivobook","quantity":1},{"productName":"Logitech Mouse","quantity":1},{"productName":"Mechanical Keyboard","quantity":1}],"budget":60000}) -> {"lines":[{"name":"ASUS Vivobook","unitPriceINR":55000,"quantity":1,"lineTotalINR":55000,"enoughStock":true},{"name":"Logitech Mouse","unitPriceINR":1500,"quantity":1,"lineTotalINR":1500,"enoughStock":true},{"name":"Mechanical Keyboard","unitPriceINR":3500,"quantity":1,"lineTotalINR":3500,"enoughSto
[agent] model requested filter_products({"category":"laptop","maxPrice":60000})
[agent] model requested filter_products({"maxPrice":60000,"category":"accessories"})
[agent] tool filter_products returned {"count":3,"filters":{"category":"laptop","maxPrice":60000,"minRamGB":null},"products":[{"id":1,"name":"Lenovo IdeaPad","category":"laptop","priceINR":45000,"ram":"8GB","stock":8,"inStock":true},{"id"
[agent] tool filter_products returned {"count":2,"filters":{"category":"accessories","maxPrice":60000,"minRamGB":null},"products":[{"id":5,"name":"Logitech Mouse","category":"accessories","priceINR":1500,"stock":20,"inStock":true},{"id":6
[agent] model requested calculate_bundle_price({"budget":60000,"items":[{"productName":"Lenovo IdeaPad","quantity":1},{"quantity":1,"productName":"Logitech Mouse"},{"productName":"Mechanical Keyboard","quantity":1}]})
[agent] model requested calculate_bundle_price({"items":[{"quantity":1,"productName":"ASUS Vivobook"},{"productName":"Logitech Mouse","quantity":1},{"productName":"Mechanical Keyboard","quantity":1}],"budget":60000})
[agent] tool calculate_bundle_price returned {"lines":[{"name":"Lenovo IdeaPad","unitPriceINR":45000,"quantity":1,"lineTotalINR":45000,"enoughStock":true},{"name":"Logitech Mouse","unitPriceINR":1500,"quantity":1,"lineTotalINR":1500,"enoughStock
[agent] tool calculate_bundle_price returned {"lines":[{"name":"ASUS Vivobook","unitPriceINR":55000,"quantity":1,"lineTotalINR":55000,"enoughStock":true},{"name":"Logitech Mouse","unitPriceINR":1500,"quantity":1,"lineTotalINR":1500,"enoughStock"
[shopping] tools used: filter_products, filter_products, calculate_bundle_price, calculate_bundle_price; unverified links removed: 0
```

### 7. 7. General question -> direct answer, no tools

`POST /shopping/chat` · expected **200**, got **200** · 6.8s · **PASS** (status)

Request:
```json
{"prompt":"What is an operating system?"}
```

Response:
```json
{
  "response": "An operating system (OS) is the software that manages computer hardware, software resources, and provides common services for computer programs. It acts as an intermediary between users and the computer hardware."
}
```

Server log:
```
[shopping] tools used: none; unverified links removed: 0
```

### 8. 8. Empty prompt -> 400

`POST /shopping/chat` · expected **400**, got **400** · 0.0s · **PASS** (status)

Request:
```json
{"prompt":"   "}
```

Response:
```json
{
  "error": "A non-empty prompt string is required"
}
```

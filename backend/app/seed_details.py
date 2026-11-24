"""Richer details for the seed packages: route, hotels, day-by-day plans with
meals, price options, policies and destination travel information.

Everything here is editable per package in the admin package editor.

PLACEHOLDERS: hotel categories, price options and the cancellation and payment
policies are samples. The agency must confirm or replace them before launch.
The destination facts (currency, time zone, plugs, seasons) are general
knowledge; visa rules change often, so the visa lines tell travellers that the
agency confirms the current rule when they book.
"""

# ---- Policies (placeholders, to be confirmed by the agency) ------------------

INTL_CANCELLATION = [
    {"when": "30 or more days before departure", "charge": "10% of the package cost"},
    {"when": "15 to 29 days before departure", "charge": "30% of the package cost"},
    {"when": "7 to 14 days before departure", "charge": "75% of the package cost"},
    {"when": "Less than 7 days, or no-show", "charge": "100% of the package cost"},
]
INTL_PAYMENT = [
    {"when": "To confirm the booking", "charge": "25% advance"},
    {"when": "30 days before departure", "charge": "Full payment"},
    {"when": "Booking within 30 days of departure", "charge": "Full payment at booking"},
]
INTL_TERMS = [
    "Prices are per adult in Indian rupees on twin sharing, and can change until the booking is confirmed.",
    "Rooms, flights and tours are confirmed only after the advance payment; nothing is held before that.",
    "Airfares are estimates until tickets are issued; any difference at the time of booking is payable.",
    "Visas are granted only by the embassy or immigration authority. Visa fees are not refundable.",
    "Non-refundable flight tickets, hotels and visa fees are charged in full on cancellation, whatever the date.",
    "Hotels may be replaced by a similar one in the same category if the named hotel is unavailable.",
    "Early check-in, late check-out and extra stays caused by flight changes are paid by the guest.",
    "Prices are valid for Indian passport holders. GST and TCS apply as per government rules.",
]

INDIA_CANCELLATION = [
    {"when": "21 or more days before departure", "charge": "10% of the package cost"},
    {"when": "8 to 20 days before departure", "charge": "25% of the package cost"},
    {"when": "3 to 7 days before departure", "charge": "50% of the package cost"},
    {"when": "Less than 3 days, or no-show", "charge": "100% of the package cost"},
]
INDIA_PAYMENT = [
    {"when": "To confirm the booking", "charge": "25% advance"},
    {"when": "15 days before departure", "charge": "Full payment"},
]
INDIA_TERMS = [
    "Prices are per adult in Indian rupees on twin sharing, and can change until the booking is confirmed.",
    "Rooms and vehicles are confirmed only after the advance payment.",
    "Train and flight tickets are not included unless listed in the inclusions.",
    "The vehicle is for the sightseeing in the itinerary; extra kilometres or detours are charged at actuals.",
    "Hotels may be replaced by a similar one in the same category if the named hotel is unavailable.",
    "GST applies as per government rules.",
]

PILGRIM_CANCELLATION = [
    {"when": "Before the visa is applied for", "charge": "10% of the package cost"},
    {"when": "After the visa is applied for", "charge": "Visa fee plus 25% of the package cost"},
    {"when": "After tickets are issued", "charge": "Airline charges plus 50% of the package cost"},
    {"when": "Within 7 days of departure, or no-show", "charge": "100% of the package cost"},
]
PILGRIM_PAYMENT = [
    {"when": "To reserve a seat", "charge": "25% advance"},
    {"when": "Before the visa is applied for", "charge": "Full payment"},
]
PILGRIM_TERMS = [
    "Prices are per person in Indian rupees, on quad sharing unless stated otherwise.",
    "Visas are issued by the Saudi authorities; the agency cannot guarantee approval. Visa fees are not refundable.",
    "Hotel distances from the Haram are approximate and depend on the hotel allotted.",
    "Group departure dates and flights can change with airline and Saudi Ministry schedules.",
]

# ---- Destination travel information -------------------------------------------

VISA_CHECK = "Rules change often, so we confirm the current requirement when you book and handle the paperwork."

TRAVEL_INFO = {
    "Thailand": {
        "best_time": "November to February: dry, sunny and less humid. March to May is hot; June to October brings monsoon showers.",
        "weather": "Tropical: 25–35 °C most of the year. Carry light cotton clothes and a small umbrella.",
        "visa": f"Indian passport holders have recently been allowed visa-free tourist stays in Thailand. {VISA_CHECK}",
        "currency": "Thai baht (THB). Cards work in malls and hotels; carry cash for markets, street food and taxis.",
        "language": "Thai. English is understood in hotels, malls and tourist areas.",
        "time_zone": "Indochina Time (UTC+7), 1 hour 30 minutes ahead of India.",
        "power": "220 V. Sockets take two flat pins, two round pins or both, so most Indian two-pin plugs fit; carry a universal adapter for three-pin plugs.",
        "getting_around": "Use metered taxis or ride-hailing apps in Bangkok; the BTS Skytrain is quick in the city centre. Our transfers cover every leg of the itinerary.",
        "documents": [
            "Passport valid for at least 6 months from your date of arrival, with two blank pages",
            "Thailand Digital Arrival Card (TDAC), filled in online within 3 days before you land",
            "Return or onward flight ticket and hotel confirmations (printed or on your phone)",
            "Proof of funds may be asked for at immigration: carry a card and some cash",
            "Travel insurance documents",
        ],
        "packing": [
            "Light cotton clothes, a hat and sunscreen",
            "Swimwear and water shoes for the island tours",
            "One outfit covering shoulders and knees for temple visits",
            "Insect repellent and any personal medicines with their prescriptions",
        ],
        "etiquette": [
            "Dress modestly at temples and the Grand Palace: shoulders and knees covered, shoes off where asked",
            "Never speak or act disrespectfully about the Thai royal family; it is a serious offence",
            "Don't touch anyone's head or point your feet at people or Buddha images",
            "Bargain politely at markets, but not in malls or fixed-price shops",
        ],
        "health_safety": [
            "Drink bottled water, and go easy on ice from street stalls",
            "Use only licensed speedboats and wear the life jacket on island tours",
            "Keep valuables in the hotel safe and beware of 'the palace is closed today' touts",
            "Vaping and e-cigarettes are illegal in Thailand",
        ],
    },
    "United Arab Emirates": {
        "best_time": "November to March, when days are warm and evenings pleasant. June to September is very hot (above 40 °C).",
        "weather": "Desert climate: 20–30 °C in winter. Indoors is heavily air-conditioned, so carry a light layer.",
        "visa": f"Most Indian passport holders need a UAE tourist visa before travelling; some with a valid US visa or UK/EU residence can get one on arrival. {VISA_CHECK}",
        "currency": "UAE dirham (AED). Cards are accepted almost everywhere.",
        "language": "Arabic, with English spoken everywhere; Hindi and Malayalam are widely understood.",
        "time_zone": "Gulf Standard Time (UTC+4), 1 hour 30 minutes behind India.",
        "power": "230 V with UK-style three-square-pin sockets (type G). Carry an adapter.",
        "getting_around": "The Dubai Metro and taxis are clean and safe. Abu Dhabi is about 1 hour 30 minutes by road.",
        "documents": [
            "Passport valid for at least 6 months from your date of arrival",
            "UAE visa copy, return ticket and hotel confirmation",
            "Prescriptions for any medicines you carry; some common medicines are controlled in the UAE",
        ],
        "packing": [
            "Light, breathable clothes and sunglasses",
            "A scarf and clothes covering arms and legs for the Grand Mosque (women also cover their hair)",
            "Comfortable shoes for malls and the souks",
            "A light jacket for desert evenings in winter",
        ],
        "etiquette": [
            "Dress modestly in public places, malls and religious sites",
            "Public displays of affection, swearing and rude gestures can lead to fines",
            "Don't photograph people, especially women, without permission",
            "During Ramadan, don't eat, drink or smoke in public in daylight hours",
        ],
        "health_safety": [
            "Drink plenty of water; the heat dehydrates you quickly",
            "Alcohol is only allowed in licensed venues; being drunk in public is an offence",
            "Check the rules on carrying medicines before you fly",
        ],
    },
    "Singapore & Malaysia": {
        "best_time": "February to April is driest. Both are warm and humid all year, with short tropical showers.",
        "weather": "Tropical: 25–32 °C with high humidity. Carry an umbrella every day.",
        "visa": f"Indian passport holders need a Singapore visa before travelling. Malaysia has recently allowed visa-free stays for Indian tourists. {VISA_CHECK}",
        "currency": "Singapore dollar (SGD) and Malaysian ringgit (MYR). Cards work widely; carry some cash for hawker centres.",
        "language": "English is widely spoken in both. Malay, Mandarin and Tamil are also common.",
        "time_zone": "UTC+8, 2 hours 30 minutes ahead of India.",
        "power": "230–240 V with UK-style three-square-pin sockets (type G). Carry an adapter.",
        "getting_around": "Singapore's MRT is excellent; Grab is the main ride app in both countries.",
        "documents": [
            "Passport valid for at least 6 months from your date of arrival",
            "Singapore Arrival Card, filled in online within 3 days before you land (free on the official ICA site)",
            "Malaysia Digital Arrival Card (MDAC), filled in online before arrival",
            "Visa copy, return ticket and hotel confirmations",
        ],
        "packing": [
            "Light clothes and comfortable walking shoes",
            "A compact umbrella or rain jacket",
            "A warm layer for Genting Highlands (about 15–20 °C) and cold air-conditioning",
            "Modest clothes for Batu Caves and mosques",
        ],
        "etiquette": [
            "Singapore fines littering, jaywalking and eating or drinking on the MRT",
            "Chewing gum can't be brought into Singapore for sale",
            "Remove shoes before entering temples, mosques and many homes",
        ],
        "health_safety": [
            "Tap water in Singapore is safe to drink; use bottled water in Malaysia",
            "Use insect repellent; dengue occurs in the region",
            "Malaysia and Singapore have very strict drug laws",
        ],
    },
    "Indonesia": {
        "best_time": "April to October, the dry season. November to March is the wet season, with heavy afternoon rain.",
        "weather": "Tropical: 26–32 °C on the coast, cooler in Ubud and at Kintamani.",
        "visa": f"Indian passport holders can get a visa on arrival or an e-visa on arrival for Indonesia. Bali also charges every foreign visitor a tourist levy. {VISA_CHECK}",
        "currency": "Indonesian rupiah (IDR). Carry cash for small shops and temple donations; use bank ATMs.",
        "language": "Bahasa Indonesia and Balinese. English is spoken in tourist areas.",
        "time_zone": "Central Indonesia Time (UTC+8), 2 hours 30 minutes ahead of India.",
        "power": "230 V with two-round-pin sockets (types C and F). Indian two-pin plugs usually fit.",
        "getting_around": "Traffic is slow, so plan fewer stops per day. Our private car with driver covers the itinerary.",
        "documents": [
            "Passport valid for at least 6 months from your date of arrival, with two blank pages",
            "Return ticket and hotel confirmations",
            "Proof of payment of the Bali tourist levy (paid online or on arrival)",
            "Customs declaration (e-CD), filled in online before landing",
        ],
        "packing": [
            "Light clothes, swimwear and sunscreen",
            "A sarong and sash for temple visits (often available to borrow at the gate)",
            "Sturdy sandals for Nusa Penida's steep cliff paths",
            "A light jacket for early mornings at Kintamani",
        ],
        "etiquette": [
            "Wear a sarong at temples and don't step on the small daily offerings on the ground",
            "Use your right hand to give and receive things",
            "Don't climb on temple walls or shrines for photos",
        ],
        "health_safety": [
            "Drink bottled water only",
            "Keep your distance from the monkeys at the Monkey Forest and hold on to glasses and phones",
            "Swim only where lifeguards are present; currents can be strong",
            "Indonesia has very strict drug laws",
        ],
    },
    "Turkey": {
        "best_time": "April to May and September to November: mild weather and fewer crowds. Summer is hot and busy; winter is cold with snow in Cappadocia.",
        "weather": "Istanbul is mild in spring and autumn (15–25 °C). Cappadocia nights are cold even in spring and autumn.",
        "visa": f"Indian passport holders with a valid US, UK, Schengen or Irish visa or residence permit can usually get a Turkey e-visa; others apply for a visa through the consulate. {VISA_CHECK}",
        "currency": "Turkish lira (TRY). Cards are widely accepted; carry cash for bazaars and tips.",
        "language": "Turkish. English is spoken in hotels and the main tourist areas.",
        "time_zone": "Turkey Time (UTC+3), 2 hours 30 minutes behind India.",
        "power": "230 V with two-round-pin sockets (types C and F).",
        "getting_around": "Istanbul's trams and ferries are easy to use; our transfers and domestic flights cover the itinerary.",
        "documents": [
            "Passport valid for at least 6 months from your date of arrival",
            "Turkey visa or e-visa printout, plus the supporting visa or residence permit if your e-visa depends on one",
            "Return ticket and hotel confirmations",
            "Travel insurance documents",
        ],
        "packing": [
            "Layers and a warm jacket for Cappadocia's early mornings",
            "Comfortable walking shoes for cobbled streets",
            "A scarf for women and clothes covering knees and shoulders for mosques",
        ],
        "etiquette": [
            "Remove shoes before entering a mosque and avoid visiting during prayer times",
            "Bargaining is expected in the Grand Bazaar, not in shops with marked prices",
            "Tipping 5–10% in restaurants is customary",
        ],
        "health_safety": [
            "Hot-air balloon flights depend on the weather and can be cancelled at short notice",
            "Watch for pickpockets in crowded areas such as Istiklal Street and the bazaars",
            "Drink bottled water",
        ],
    },
    "Saudi Arabia": {
        "best_time": "November to February is cooler (20–30 °C). Summer in Makkah and Madinah often passes 40 °C.",
        "weather": "Hot and dry. Nights in Madinah can be cool in winter.",
        "visa": f"Pilgrims travel on an Umrah or Hajj visa (or an eligible tourist visa for Umrah). Hajj is only through the official quota. {VISA_CHECK}",
        "currency": "Saudi riyal (SAR). Cards are widely accepted; carry some cash for small shops.",
        "language": "Arabic. Hindi, Urdu and Malayalam are understood in many shops near the Haram.",
        "time_zone": "Arabia Standard Time (UTC+3), 2 hours 30 minutes behind India.",
        "power": "220–230 V with UK-style three-square-pin sockets (type G). Carry an adapter.",
        "getting_around": "Our AC buses cover the airport, the Makkah–Madinah journey and the ziyarat tours. The Haramain high-speed train links Makkah and Madinah.",
        "documents": [
            "Passport valid for at least 6 months, with two blank pages",
            "Meningitis (ACWY) vaccination certificate, required for Umrah and Hajj visas",
            "Printed visa, flight tickets and hotel vouchers",
            "Nusuk app, with your permit to visit the Rawdah in Madinah once booked",
        ],
        "packing": [
            "Two sets of ihram for men; loose, modest clothes for women",
            "Comfortable sandals, an unscented soap and a small bag for shoes",
            "A small prayer mat, a refillable water bottle and an umbrella against the sun",
            "Personal medicines with prescriptions",
        ],
        "etiquette": [
            "Follow the instructions of the Haram staff and your group coordinator, especially in crowds",
            "Photography is restricted in parts of the Haram; be mindful of other worshippers",
            "Keep your group's meeting points and your coordinator's number with you at all times",
        ],
        "health_safety": [
            "Drink plenty of water (including Zamzam) and rest in the hottest hours",
            "Wear your group ID card and wristband",
            "Elderly pilgrims can book wheelchairs at the Haram; tell us in advance",
        ],
    },
}

_INDIA_COMMON_DOCS = [
    "A government photo ID for every traveller (Aadhaar, passport, voter ID or driving licence)",
    "Hotel and transfer confirmations on your phone",
]
_INDIA = {
    "visa": "No visa needed for Indian citizens.",
    "currency": "Indian rupee. UPI and cards work almost everywhere; carry some cash for small shops.",
    "time_zone": "India Standard Time.",
    "power": "230 V with Indian sockets.",
}

TRAVEL_INFO.update(
    {
        "Kerala": {
            **_INDIA,
            "best_time": "September to March. The monsoon (June to August) is lush and quiet, with heavy rain.",
            "weather": "Warm and humid on the coast (24–33 °C); Munnar is cool (10–25 °C).",
            "language": "Malayalam. English and Hindi are understood in tourist areas.",
            "getting_around": "Hill roads are winding, so drives take longer than the distance suggests. Our car and driver cover the itinerary.",
            "documents": _INDIA_COMMON_DOCS,
            "packing": ["Light cotton clothes and a warm layer for Munnar", "An umbrella or rain jacket", "Insect repellent for the houseboat evenings", "Comfortable shoes for the plantation walk"],
            "etiquette": ["Many temples allow only Hindus inside and have a dress code", "Remove shoes before entering temples and homes"],
            "health_safety": ["Take motion-sickness tablets if winding roads bother you", "Drink bottled or filtered water"],
        },
        "Kashmir": {
            **_INDIA,
            "best_time": "April to June for gardens and pleasant days; September to October for autumn colours; December to February for snow in Gulmarg.",
            "weather": "Cool: 15–28 °C in summer and below freezing in winter. Nights are cold all year.",
            "language": "Kashmiri and Urdu; Hindi and English are widely understood.",
            "getting_around": "Local taxi unions operate in Gulmarg, Pahalgam and Sonamarg, so sightseeing there may need a local vehicle at extra cost.",
            "documents": [*_INDIA_COMMON_DOCS, "Keep your ID with you: there are security checks on the way"],
            "packing": ["Warm layers, a jacket, gloves and a cap", "Waterproof shoes, especially in winter", "Sunscreen and sunglasses for the snow", "A postpaid mobile connection: prepaid SIMs from outside Jammu & Kashmir don't work there"],
            "etiquette": ["Dress modestly, especially at shrines and in the old city", "Agree the price before pony rides or shikara rides not in the package"],
            "health_safety": ["Gondola and pony rides depend on the weather", "Roads to Sonamarg can close after heavy snow"],
        },
        "Rajasthan": {
            **_INDIA,
            "best_time": "October to March. April to June is very hot.",
            "weather": "Dry: pleasant days in winter (10–25 °C) with cold desert nights.",
            "language": "Hindi and Rajasthani; English is understood in hotels.",
            "getting_around": "Long drives between cities (5–6 hours); our car and driver cover the itinerary.",
            "documents": _INDIA_COMMON_DOCS,
            "packing": ["Cotton clothes, a hat and sunscreen", "A warm layer for winter evenings", "Comfortable shoes for the fort climbs"],
            "etiquette": ["Cover shoulders and knees at temples", "Bargain at bazaars, politely"],
            "health_safety": ["Carry water on fort visits", "Use only registered guides at monuments"],
        },
        "Goa": {
            **_INDIA,
            "best_time": "November to February. The monsoon (June to September) closes many beach shacks.",
            "weather": "Warm and humid: 22–33 °C.",
            "language": "Konkani; English and Hindi are widely spoken.",
            "getting_around": "Distances between beaches are short; our transfers cover the sightseeing days.",
            "documents": _INDIA_COMMON_DOCS,
            "packing": ["Swimwear, sunscreen and sunglasses", "Light clothes and sandals", "Modest clothes for the Old Goa churches"],
            "etiquette": ["Don't swim where red flags are up, and stay out of the sea after drinking"],
            "health_safety": ["Swim only at beaches with lifeguards", "Wear a helmet if you hire a scooter"],
        },
        "Karnataka": {
            **_INDIA,
            "best_time": "October to March; Coorg is lush (and leech-prone) in the monsoon.",
            "weather": "Coorg is cool and misty (15–28 °C); Mysore is warm.",
            "language": "Kannada; Kodava in Coorg. English and Hindi are understood.",
            "getting_around": "We drive you from Udupi and back in a private car.",
            "documents": _INDIA_COMMON_DOCS,
            "packing": ["A light jacket for Coorg evenings", "Comfortable walking shoes", "Leech socks if travelling in the monsoon"],
            "etiquette": ["Remove shoes at the Golden Temple and inside Mysore Palace"],
            "health_safety": ["Photography is not allowed inside Mysore Palace"],
        },
    }
)

# ---- Per-package details ------------------------------------------------------

B, L, D = "breakfast", "lunch", "dinner"


def _days(*rows):
    """(title, city, activities, meals, stay, description) tuples → itinerary days."""
    return [
        {"day": i, "title": t, "city": c, "activities": a, "meals": m, "stay": s, "description": d}
        for i, (t, c, a, m, s, d) in enumerate(rows, 1)
    ]


DETAILS = {
    "thailand-bangkok-and-phuket": {
        "stays": [{"city": "Bangkok", "nights": 2}, {"city": "Phuket", "nights": 3}],
        "services": ["flights", "hotel", "transfers", "sightseeing", "meals"],
        "min_travellers": 2,
        "inclusions": [
            "Return economy airfare from Mangaluru or Bengaluru, and the Bangkok–Phuket flight",
            "2 nights in Bangkok and 3 nights in Phuket with daily breakfast",
            "Chao Phraya river dinner cruise",
            "Phi Phi Islands speedboat tour with lunch and snorkelling gear",
            "Bangkok temples, floating market and Phuket city tours with an English-speaking guide",
            "All airport and hotel transfers",
        ],
        "exclusions": [
            "Thailand visa fees, if the rules require a visa on your travel dates",
            "National park fees on the Phi Phi tour, paid on the boat",
            "Meals not listed, drinks and tips",
            "Optional shows and water sports",
            "Early check-in and late check-out",
            "Travel insurance and personal expenses",
        ],
        "highlights": [
            "Grand Palace, the Emerald Buddha and Wat Pho",
            "Damnoen Saduak floating market",
            "Dinner cruise on the Chao Phraya",
            "Phi Phi Islands by speedboat, with snorkelling",
            "Big Buddha and Old Phuket Town",
        ],
        "hotels": [
            {"city": "Bangkok", "name": "4★ riverside hotel or similar", "stars": 4, "nights": 2, "room": "Deluxe room"},
            {"city": "Phuket", "name": "4★ Patong beach resort or similar", "stars": 4, "nights": 3, "room": "Superior room"},
        ],
        "price_options": [
            {"label": "Single room (per person)", "price": 61900},
            {"label": "Child 6–11 with extra bed", "price": 39900},
            {"label": "Child 2–5 without bed", "price": 27900},
            {"label": "Land only, without flights (per adult)", "price": 29900},
        ],
        "itinerary": _days(
            ("Arrive in Bangkok", "Bangkok", ["Meet our representative at Suvarnabhumi airport", "Private transfer and hotel check-in", "Evening dinner cruise on the Chao Phraya river"], [D], "Hotel in Bangkok",
             "Land in Bangkok, where our representative meets you at the airport and drives you to the hotel. Rest after the flight, then board an evening cruise on the Chao Phraya with dinner, as the temples along the river light up."),
            ("Temples and the floating market", "Bangkok", ["Morning: Damnoen Saduak floating market", "Afternoon: the Grand Palace and the Emerald Buddha", "Wat Pho and the Reclining Buddha", "Evening free for shopping at Pratunam or MBK"], [B], "Hotel in Bangkok",
             "An early start for the floating market, before the heat and the crowds. Back in the city, a guided tour of the Grand Palace and Wat Pho. Wear clothes covering shoulders and knees today."),
            ("Fly to Phuket", "Phuket", ["Check out and transfer to the airport", "Short flight to Phuket", "Transfer and check-in at your beach resort", "Free evening at Patong Beach"], [B], "Resort in Phuket",
             "A short domestic flight takes you to Phuket. The evening is yours: walk along Patong Beach or visit Bangla Road."),
            ("Phi Phi Islands by speedboat", "Phi Phi Islands", ["Pickup for the speedboat pier", "Maya Bay viewpoint and Pileh Lagoon", "Snorkelling stop at a coral reef", "Lunch on Phi Phi Don", "Khai Island before returning"], [B, L], "Resort in Phuket",
             "A full-day speedboat tour of the Phi Phi Islands with lunch and snorkelling equipment. National park fees are paid on the boat. The tour can change or be cancelled in rough weather."),
            ("Phuket at leisure", "Phuket", ["Morning: Big Buddha and Wat Chalong", "Karon viewpoint", "Old Phuket Town's Sino-Portuguese streets", "Afternoon free, or add a Fantasea show"], [B], "Resort in Phuket",
             "A half-day tour of Phuket's landmarks, then a free afternoon on the beach or at the spa."),
            ("Departure", "Phuket", ["Check out", "Private transfer to Phuket airport"], [B], "",
             "Check out after breakfast and transfer to the airport for your flight home."),
        ),
    },
    "dubai-highlights": {
        "stays": [{"city": "Dubai", "nights": 4}],
        "services": ["flights", "hotel", "visa", "transfers", "sightseeing", "meals"],
        "min_travellers": 2,
        "hotels": [{"city": "Dubai", "name": "4★ hotel in Bur Dubai or Deira, or similar", "stars": 4, "nights": 4, "room": "Standard room"}],
        "price_options": [
            {"label": "Single room (per person)", "price": 72900},
            {"label": "Child 6–11 with extra bed", "price": 44900},
            {"label": "Child 2–5 without bed", "price": 31900},
        ],
        "itinerary": _days(
            ("Arrive in Dubai", "Dubai", ["Airport pickup and hotel check-in", "Evening dhow cruise on Dubai Creek with buffet dinner"], [D], "Hotel in Dubai",
             "Our driver meets you at Dubai airport. After check-in and a rest, enjoy an evening dhow cruise along the Creek with dinner on board."),
            ("Old and new Dubai", "Dubai", ["Al Fahidi historic district and Dubai Museum area", "Abra ride across the Creek to the Gold and Spice Souks", "Jumeirah Mosque and Burj Al Arab photo stop", "Dubai Mall and the Burj Khalifa (124th floor)", "Dubai Fountain show"], [B], "Hotel in Dubai",
             "A half-day guided tour of old Dubai, then the modern city: the Burj Khalifa observation deck and the fountain show outside Dubai Mall."),
            ("Desert safari", "Dubai", ["Free morning", "Afternoon dune drive in a 4x4", "Camel ride, sandboarding and henna", "Barbecue dinner with live shows at the desert camp"], [B, D], "Hotel in Dubai",
             "Relax in the morning, then head into the desert for a dune drive and an evening at a desert camp with dinner and shows."),
            ("Abu Dhabi day trip", "Abu Dhabi", ["Sheikh Zayed Grand Mosque", "Drive along the Corniche", "Photo stop at the Emirates Palace", "Optional: Ferrari World or the Louvre Abu Dhabi"], [B], "Hotel in Dubai",
             "A full-day trip to the capital. Women need a headscarf and long sleeves for the Grand Mosque; men need long trousers."),
            ("Departure", "Dubai", ["Free time for last-minute shopping", "Transfer to Dubai airport"], [B], "",
             "Check out and transfer to the airport for your flight home."),
        ),
    },
    "singapore-and-malaysia": {
        "stays": [{"city": "Singapore", "nights": 3}, {"city": "Kuala Lumpur", "nights": 2}, {"city": "Genting Highlands", "nights": 1}],
        "services": ["flights", "hotel", "visa", "transfers", "sightseeing", "meals"],
        "min_travellers": 2,
        "hotels": [
            {"city": "Singapore", "name": "3★ hotel near Little India or similar", "stars": 3, "nights": 3, "room": "Standard room"},
            {"city": "Kuala Lumpur", "name": "4★ hotel in Bukit Bintang or similar", "stars": 4, "nights": 2, "room": "Deluxe room"},
            {"city": "Genting Highlands", "name": "First World Hotel or similar", "stars": 3, "nights": 1, "room": "Standard room"},
        ],
        "price_options": [
            {"label": "Single room (per person)", "price": 119500},
            {"label": "Child 6–11 with extra bed", "price": 74500},
            {"label": "Child 2–5 without bed", "price": 56500},
        ],
        "itinerary": _days(
            ("Arrive in Singapore", "Singapore", ["Airport pickup and hotel check-in", "Evening at Gardens by the Bay and the Supertree light show"], [], "Hotel in Singapore",
             "Welcome to Singapore. After check-in, spend the evening at Gardens by the Bay."),
            ("Sentosa Island", "Singapore", ["Universal Studios Singapore (full day)", "Wings of Time night show"], [B], "Hotel in Singapore",
             "A full day of rides and shows at Universal Studios on Sentosa, ending with the Wings of Time show by the sea."),
            ("City tour and Night Safari", "Singapore", ["Merlion Park and Marina Bay", "Chinatown and Little India", "Evening tram ride at the Night Safari"], [B], "Hotel in Singapore",
             "A half-day city tour, free afternoon, then the world's first nocturnal wildlife park."),
            ("Coach to Kuala Lumpur", "Kuala Lumpur", ["Coach across the causeway to Malaysia (about 6 hours)", "Hotel check-in", "Free evening at Bukit Bintang"], [B], "Hotel in Kuala Lumpur",
             "Travel by coach to Kuala Lumpur, with the border crossing on the way. Keep your passport handy."),
            ("Kuala Lumpur", "Kuala Lumpur", ["Petronas Twin Towers photo stop", "Batu Caves", "Merdeka Square and the King's Palace", "Optional: Petronas Skybridge"], [B], "Hotel in Kuala Lumpur",
             "A guided city tour. Climbing the 272 steps at Batu Caves needs modest clothes."),
            ("Genting Highlands", "Genting Highlands", ["Drive to the Awana Skyway cable car", "Cable car up to Genting Highlands", "Time at the theme park and malls"], [B], "Hotel in Genting Highlands",
             "Ride the cable car up to the cool hill resort of Genting and spend the day there."),
            ("Departure", "Kuala Lumpur", ["Transfer to Kuala Lumpur airport"], [B], "",
             "Drive down to Kuala Lumpur airport for your flight home."),
        ),
    },
    "bali-island-escape": {
        "stays": [{"city": "Ubud", "nights": 3}, {"city": "Kuta", "nights": 2}],
        "services": ["flights", "hotel", "visa", "transfers", "sightseeing", "meals"],
        "min_travellers": 2,
        "hotels": [
            {"city": "Ubud", "name": "Private pool villa or similar", "stars": 4, "nights": 3, "room": "One-bedroom pool villa"},
            {"city": "Kuta", "name": "4★ beach hotel or similar", "stars": 4, "nights": 2, "room": "Deluxe room"},
        ],
        "price_options": [
            {"label": "Single room (per person)", "price": 92500},
            {"label": "Child 6–11 with extra bed", "price": 49500},
        ],
        "itinerary": _days(
            ("Arrive in Bali", "Ubud", ["Airport pickup at Denpasar", "Transfer to your pool villa in Ubud (about 1 hour 30 minutes)", "Evening free"], [], "Pool villa in Ubud",
             "Our driver meets you at the airport and takes you into the green hills of Ubud."),
            ("Ubud", "Ubud", ["Tegalalang rice terraces", "Sacred Monkey Forest", "Ubud Palace and Ubud market"], [B], "Pool villa in Ubud",
             "A day of rice terraces, temples and markets around Ubud."),
            ("Kintamani volcano", "Kintamani", ["Kintamani viewpoint over Mount Batur", "Coffee plantation visit and tasting", "Tirta Empul water temple"], [B, L], "Pool villa in Ubud",
             "Drive up to Kintamani for views of the volcano and its lake, with lunch overlooking the crater."),
            ("Nusa Penida day trip", "Nusa Penida", ["Fast boat from Sanur", "Kelingking Beach viewpoint", "Broken Beach and Angel's Billabong", "Crystal Bay"], [B, L], "Pool villa in Ubud",
             "A fast boat to the island of Nusa Penida and its dramatic cliffs. The paths are steep and rough; wear sturdy sandals."),
            ("Kuta and Uluwatu", "Kuta", ["Check out and move to Kuta", "Afternoon on the beach", "Uluwatu temple at sunset", "Kecak fire dance"], [B], "Hotel in Kuta",
             "Move to the beach, then watch the sunset and the Kecak dance at Uluwatu's clifftop temple."),
            ("Departure", "Kuta", ["Transfer to Denpasar airport"], [B], "",
             "Check out and transfer to the airport."),
        ),
    },
    "istanbul-and-cappadocia": {
        "stays": [{"city": "Istanbul", "nights": 3}, {"city": "Cappadocia", "nights": 3}, {"city": "Istanbul", "nights": 1}],
        "services": ["flights", "hotel", "visa", "transfers", "sightseeing", "guide", "meals"],
        "min_travellers": 2,
        "hotels": [
            {"city": "Istanbul", "name": "4★ hotel in Sultanahmet or similar", "stars": 4, "nights": 4, "room": "Standard room"},
            {"city": "Cappadocia", "name": "Cave hotel in Göreme or similar", "stars": 4, "nights": 3, "room": "Cave room"},
        ],
        "price_options": [
            {"label": "Single room (per person)", "price": 149000},
            {"label": "Hot-air balloon ride (optional, per person)", "price": 21000},
        ],
        "itinerary": _days(
            ("Arrive in Istanbul", "Istanbul", ["Airport pickup", "Hotel check-in in the old city"], [], "Hotel in Istanbul",
             "Our driver meets you at Istanbul airport."),
            ("Old Istanbul", "Istanbul", ["Blue Mosque", "Hagia Sophia", "Topkapi Palace", "Grand Bazaar"], [B], "Hotel in Istanbul",
             "A guided walking tour of the old city's great monuments."),
            ("The Bosphorus", "Istanbul", ["Bosphorus cruise between Europe and Asia", "Spice Bazaar", "Evening free in Taksim and Istiklal Street"], [B], "Hotel in Istanbul",
             "Cruise the strait that divides two continents."),
            ("Fly to Cappadocia", "Cappadocia", ["Domestic flight to Kayseri or Nevşehir", "Transfer and check-in at your cave hotel"], [B], "Cave hotel in Cappadocia",
             "Fly into the heart of Anatolia and settle into a hotel carved into the rock."),
            ("Fairy chimneys", "Cappadocia", ["Optional sunrise hot-air balloon ride", "Göreme Open Air Museum", "Paşabağ and Devrent valleys"], [B, L], "Cave hotel in Cappadocia",
             "Balloon rides take off at dawn if the weather allows. A guided tour of the valleys follows."),
            ("Underground city", "Cappadocia", ["Derinkuyu underground city", "Pigeon Valley", "Uçhisar castle viewpoint"], [B, L], "Cave hotel in Cappadocia",
             "Explore a city dug many levels deep into the ground."),
            ("Back to Istanbul", "Istanbul", ["Flight back to Istanbul", "Free evening"], [B], "Hotel in Istanbul",
             "Return to Istanbul for a last evening in the city."),
            ("Departure", "Istanbul", ["Transfer to Istanbul airport"], [B], "",
             "Check out and transfer to the airport."),
        ),
    },
    "kerala-backwaters-and-hills": {
        "stays": [{"city": "Munnar", "nights": 2}, {"city": "Thekkady", "nights": 1}, {"city": "Alleppey", "nights": 1}, {"city": "Kochi", "nights": 1}],
        "services": ["hotel", "transfers", "sightseeing", "meals"],
        "min_travellers": 2,
        "hotels": [
            {"city": "Munnar", "name": "3★ hill resort or similar", "stars": 3, "nights": 2},
            {"city": "Thekkady", "name": "3★ plantation resort or similar", "stars": 3, "nights": 1},
            {"city": "Alleppey", "name": "Private deluxe houseboat", "nights": 1, "room": "AC bedroom"},
            {"city": "Kochi", "name": "3★ hotel in Fort Kochi or similar", "stars": 3, "nights": 1},
        ],
        "price_options": [{"label": "Single room (per person)", "price": 41500}, {"label": "Child 6–11 with extra bed", "price": 17500}],
        "itinerary": _days(
            ("Kochi to Munnar", "Munnar", ["Pickup at Kochi airport or station", "Cheeyappara and Valara waterfalls on the way", "Check in at Munnar"], [], "Resort in Munnar", "A scenic drive up into the tea hills."),
            ("Munnar", "Munnar", ["Eravikulam National Park", "Tea museum", "Mattupetty dam and Echo Point"], [B], "Resort in Munnar", "A day among tea gardens and viewpoints."),
            ("Thekkady", "Thekkady", ["Drive to Thekkady", "Spice plantation walk", "Boat ride on Periyar lake (optional)"], [B], "Resort in Thekkady", "Spices, forests and the Periyar lake."),
            ("Alleppey houseboat", "Alleppey", ["Board the houseboat at noon", "Cruise the backwaters", "Overnight on the boat"], [B, L, D], "Houseboat in Alleppey", "All meals are cooked on board."),
            ("Kochi", "Kochi", ["Fort Kochi and the Chinese fishing nets", "Mattancherry Palace and Jew Town", "Kathakali performance (optional)"], [B], "Hotel in Kochi", "The old port city's churches, markets and nets."),
            ("Departure", "Kochi", ["Drop at Kochi airport or railway station"], [B], "", "Your trip ends after breakfast."),
        ),
    },
    "goa-beach-escape": {
        "stays": [{"city": "North Goa", "nights": 3}],
        "services": ["hotel", "transfers", "sightseeing", "meals"],
        "min_travellers": 2,
        "hotels": [{"city": "North Goa", "name": "4★ beach resort in Candolim or similar", "stars": 4, "nights": 3, "room": "Garden-view room"}],
        "price_options": [{"label": "Single room (per person)", "price": 21900}],
        "itinerary": _days(
            ("Arrive in Goa", "North Goa", ["Pickup at the airport or station", "Check in and relax at the beach"], [], "Resort in North Goa", "Settle in by the sea."),
            ("North Goa", "North Goa", ["Fort Aguada", "Calangute and Baga beaches", "Anjuna flea market (Wednesdays)"], [B], "Resort in North Goa", "Forts, beaches and markets."),
            ("Old Goa and the south", "South Goa", ["Basilica of Bom Jesus and Se Cathedral", "Mangueshi temple", "Colva beach"], [B], "Resort in North Goa", "Heritage churches and the quieter south."),
            ("Departure", "North Goa", ["Drop at the airport or station"], [B], "", "Your trip ends after breakfast."),
        ),
    },
}

# Category defaults for anything not set per package.
_BY_CATEGORY = {
    "international": {"cancellation_policy": INTL_CANCELLATION, "payment_policy": INTL_PAYMENT, "terms": INTL_TERMS},
    "india": {"cancellation_policy": INDIA_CANCELLATION, "payment_policy": INDIA_PAYMENT, "terms": INDIA_TERMS, "services": ["hotel", "transfers", "sightseeing", "meals"]},
    "umrah-hajj": {"cancellation_policy": PILGRIM_CANCELLATION, "payment_policy": PILGRIM_PAYMENT, "terms": PILGRIM_TERMS, "services": ["flights", "hotel", "visa", "transfers", "guide", "meals"]},
}

_EXTRA_STAYS = {
    "umrah-classic-15-days": [{"city": "Makkah", "nights": 7}, {"city": "Madinah", "nights": 7}],
    "ramadan-umrah-last-10-nights": [{"city": "Madinah", "nights": 3}, {"city": "Makkah", "nights": 8}],
    "kashmir-paradise-on-earth": [{"city": "Srinagar", "nights": 4}, {"city": "Pahalgam", "nights": 2}],
    "royal-rajasthan": [{"city": "Jaipur", "nights": 3}, {"city": "Jodhpur", "nights": 2}, {"city": "Udaipur", "nights": 2}],
    "coorg-and-mysore-weekend": [{"city": "Coorg", "nights": 1}, {"city": "Mysore", "nights": 1}],
}


def details_for(pkg: dict) -> dict:
    """The extra fields for one seed package."""
    out = {key: list(value) for key, value in _BY_CATEGORY.get(pkg["category"], {}).items()}
    if pkg["slug"] in _EXTRA_STAYS:
        out["stays"] = _EXTRA_STAYS[pkg["slug"]]
    out.update(DETAILS.get(pkg["slug"], {}))
    info = TRAVEL_INFO.get(pkg["destination"])
    if info:
        out["travel_info"] = info
    return out

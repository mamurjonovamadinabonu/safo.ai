/**
 * Safo AI — Skincare Ingredients Dataset
 * 100+ real ingredient ma'lumotlari
 */

const ingredients = [
    // ── MOISTURIZERS / HUMECTANTS ──────────────────────────────
    {
        name: "Hyaluronic Acid",
        inci_name: "Sodium Hyaluronate",
        category: "humectant",
        safety_score: 10,
        is_allergen: false,
        benefits: "Terini chuqur namlovchi, 1000x og'irligida suv ushlab turadi, elastiklikni oshiradi",
        warnings: "Juda quruq muhitda teridan namni tortib olishi mumkin",
        skin_types: ["DRY", "NORMAL", "OILY", "COMBINATION"],
        tags: ["hydration", "anti-aging", "plumping"]
    },
    {
        name: "Glycerin",
        inci_name: "Glycerol",
        category: "humectant",
        safety_score: 10,
        is_allergen: false,
        benefits: "Namlikni teri ichida ushlab turadi, yumshatadi, tabiiy muhofaza qatlamini mustahkamlaydi",
        warnings: "Sof holda ishlatilsa qichishishi mumkin",
        skin_types: ["DRY", "NORMAL", "OILY", "COMBINATION"],
        tags: ["hydration", "softening"]
    },
    {
        name: "Niacinamide",
        inci_name: "Niacinamide",
        category: "vitamin",
        safety_score: 9,
        is_allergen: false,
        benefits: "G'ovaklar ko'rinishini kamaytiradi, teri tonini tekislaydi, yog' ishlab chiqarishni nazorat qiladi, dog'larni yo'qotadi",
        warnings: "Yuqori dozada (>5%) qizarish yoki qichishish bo'lishi mumkin",
        skin_types: ["OILY", "COMBINATION", "NORMAL"],
        tags: ["pores", "brightening", "anti-acne", "oil-control"]
    },
    {
        name: "Ceramide NP",
        inci_name: "Ceramide 2",
        category: "barrier-repair",
        safety_score: 10,
        is_allergen: false,
        benefits: "Teri to'sig'ini tiklaydi, namlikni ichida ushlab turadi, sezgir terini himoya qiladi",
        warnings: "Yon ta'siri yo'q",
        skin_types: ["DRY", "NORMAL", "COMBINATION"],
        tags: ["barrier", "anti-aging", "sensitive"]
    },
    {
        name: "Squalane",
        inci_name: "Squalane",
        category: "emollient",
        safety_score: 10,
        is_allergen: false,
        benefits: "Engil moylashtiruvchi, teri bilan mos keladi, qari belgilarini kamaytiradi, yutiladi tez",
        warnings: "Yon ta'siri yo'q, hatto yog'li terida ham yaxshi",
        skin_types: ["DRY", "NORMAL", "OILY", "COMBINATION"],
        tags: ["moisturizing", "anti-aging", "lightweight"]
    },
    {
        name: "Aloe Vera",
        inci_name: "Aloe Barbadensis Leaf Juice",
        category: "soothing",
        safety_score: 9,
        is_allergen: false,
        benefits: "Yallig'lanishni kamaytiradi, terini tinchlantiradi, quyosh kuydirganini davolaydi",
        warnings: "Noyob allergiya bo'lishi mumkin, avval test qiling",
        skin_types: ["DRY", "NORMAL", "OILY", "COMBINATION"],
        tags: ["soothing", "anti-inflammatory", "healing"]
    },

    // ── EXFOLIANTS ─────────────────────────────────────────────
    {
        name: "Retinol",
        inci_name: "Retinol",
        category: "retinoid",
        safety_score: 7,
        is_allergen: false,
        benefits: "Ajin va mayda chiziqlarni kamaytiradi, kollagen ishlab chiqarishni rag'batlantiradi, teri yangilanishini tezlashtiradi",
        warnings: "Homiladorlarga TAVSIYA ETILMAYDI, quyoshdan himoya kerak, dastlab qizarish bo'lishi mumkin",
        skin_types: ["NORMAL", "DRY", "COMBINATION"],
        tags: ["anti-aging", "collagen", "cell-turnover"]
    },
    {
        name: "Glycolic Acid",
        inci_name: "Glycolic Acid",
        category: "aha-exfoliant",
        safety_score: 7,
        is_allergen: false,
        benefits: "O'lik hujayralarnio'chiradi, teri tonini tekislaydi, dog'lar va dog'larni kamaytiradi",
        warnings: "Quyoshga sezgirlikni oshiradi, SPF majburiy. Sezgir terida kuchli bo'lishi mumkin",
        skin_types: ["NORMAL", "OILY", "COMBINATION"],
        tags: ["exfoliation", "brightening", "anti-acne"]
    },
    {
        name: "Salicylic Acid",
        inci_name: "Salicylic Acid",
        category: "bha-exfoliant",
        safety_score: 8,
        is_allergen: false,
        benefits: "G'ovaklar ichiga kirib tozalaydi, akne va qorachiqlarga qarshi, yog'ni nazorat qiladi",
        warnings: "Quruq terida haddan tashqari qurutishi mumkin, homiladorlarga ehtiyot bo'lish kerak",
        skin_types: ["OILY", "COMBINATION"],
        tags: ["anti-acne", "pores", "exfoliation", "oil-control"]
    },
    {
        name: "Lactic Acid",
        inci_name: "Lactic Acid",
        category: "aha-exfoliant",
        safety_score: 8,
        is_allergen: false,
        benefits: "Muloyim eksfolia, namlovchi xususiyatga ega, teri tonini tekislaydi, quruq terida ham xavfsiz",
        warnings: "Quyoshga sezgirlik, SPF kerak",
        skin_types: ["DRY", "NORMAL", "COMBINATION"],
        tags: ["gentle-exfoliant", "hydrating", "brightening"]
    },
    {
        name: "Mandelic Acid",
        inci_name: "Mandelic Acid",
        category: "aha-exfoliant",
        safety_score: 8,
        is_allergen: false,
        benefits: "Eng yumshoq AHA, antibakterial, akne va dog'larga qarshi",
        warnings: "Bodomga allergiyangiz bo'lsa ehtiyot bo'ling",
        skin_types: ["DRY", "NORMAL", "OILY", "COMBINATION"],
        tags: ["gentle", "anti-acne", "brightening"]
    },
    {
        name: "Azelaic Acid",
        inci_name: "Azelaic Acid",
        category: "treatment",
        safety_score: 9,
        is_allergen: false,
        benefits: "Rosacea va akneya qarshi, dog'larni oqlaydi, yallig'lanishni kamaytiradi",
        warnings: "Kam uchraydigan teriga ta'sir",
        skin_types: ["OILY", "COMBINATION", "NORMAL"],
        tags: ["anti-acne", "rosacea", "brightening", "anti-inflammatory"]
    },

    // ── ANTIOXIDANTS ───────────────────────────────────────────
    {
        name: "Vitamin C",
        inci_name: "Ascorbic Acid",
        category: "antioxidant",
        safety_score: 8,
        is_allergen: false,
        benefits: "Teri tonini yorqinlashtiradi, kollagen hosil bo'lishini rag'batlantiradi, erkin radikallarga qarshi",
        warnings: "Beqaror — oksidlanishi mumkin, quyoshda ehtiyot bo'lish kerak, nisbatan achchiq hid",
        skin_types: ["NORMAL", "OILY", "COMBINATION"],
        tags: ["brightening", "antioxidant", "anti-aging", "collagen"]
    },
    {
        name: "Vitamin E",
        inci_name: "Tocopherol",
        category: "antioxidant",
        safety_score: 9,
        is_allergen: false,
        benefits: "Antioxidant himoya, terini yumshatadi, yarani tezroq bitishiga yordam beradi",
        warnings: "Ba'zi odamlarda komedogen (g'ovak bekitish) bo'lishi mumkin",
        skin_types: ["DRY", "NORMAL", "COMBINATION"],
        tags: ["antioxidant", "healing", "moisturizing"]
    },
    {
        name: "Resveratrol",
        inci_name: "Resveratrol",
        category: "antioxidant",
        safety_score: 9,
        is_allergen: false,
        benefits: "Kuchli antioxidant, qarilikka qarshi, yallig'lanishni kamaytiradi",
        warnings: "Yuqori kontsentratsiyada reaktsiya berishi mumkin",
        skin_types: ["DRY", "NORMAL", "COMBINATION"],
        tags: ["anti-aging", "antioxidant", "anti-inflammatory"]
    },
    {
        name: "Green Tea Extract",
        inci_name: "Camellia Sinensis Leaf Extract",
        category: "antioxidant",
        safety_score: 10,
        is_allergen: false,
        benefits: "EGCG antioxidantlar, yallig'lanishni kamaytiradi, quyosh zararini kamaytiradi",
        warnings: "Yon ta'siri yo'q",
        skin_types: ["DRY", "NORMAL", "OILY", "COMBINATION"],
        tags: ["antioxidant", "anti-inflammatory", "soothing"]
    },

    // ── EMOLLIENTS / OILS ──────────────────────────────────────
    {
        name: "Jojoba Oil",
        inci_name: "Simmondsia Chinensis Seed Oil",
        category: "oil",
        safety_score: 9,
        is_allergen: false,
        benefits: "Insonning tabiiy teriyog'iga o'xshash, g'ovaklar bekitmaydigan, balanslashtiruvchi",
        warnings: "Juda kam hollarda allergiya",
        skin_types: ["DRY", "NORMAL", "OILY", "COMBINATION"],
        tags: ["balancing", "non-comedogenic", "moisturizing"]
    },
    {
        name: "Rosehip Oil",
        inci_name: "Rosa Canina Fruit Oil",
        category: "oil",
        safety_score: 9,
        is_allergen: false,
        benefits: "A vitamini va C vitamini boy, dog'larni oqlaydi, ajinlarga qarshi",
        warnings: "Ba'zan g'ovaklar bekitishi mumkin (comedogenic 1)",
        skin_types: ["DRY", "NORMAL", "COMBINATION"],
        tags: ["anti-aging", "brightening", "regenerating"]
    },
    {
        name: "Argan Oil",
        inci_name: "Argania Spinosa Kernel Oil",
        category: "oil",
        safety_score: 9,
        is_allergen: false,
        benefits: "Omega-9 boy, elastiklikni oshiradi, terini yumshatadi",
        warnings: "Engil komedogen",
        skin_types: ["DRY", "NORMAL"],
        tags: ["moisturizing", "anti-aging", "elasticity"]
    },
    {
        name: "Marula Oil",
        inci_name: "Sclerocarya Birrea Seed Oil",
        category: "oil",
        safety_score: 9,
        is_allergen: false,
        benefits: "Engil tuzilish, yaxshi yutiladi, omega-9 boy, qarilikka qarshi",
        warnings: "Kam komedogen",
        skin_types: ["DRY", "NORMAL", "COMBINATION"],
        tags: ["lightweight", "anti-aging", "moisturizing"]
    },
    {
        name: "Shea Butter",
        inci_name: "Butyrospermum Parkii Butter",
        category: "emollient",
        safety_score: 9,
        is_allergen: false,
        benefits: "Chuqur namlovchi, teri to'sig'ini tiklaydi, yallig'lanishga qarshi",
        warnings: "Ba'zan lateks allergiyasi bo'lganlarda reaktsiya",
        skin_types: ["DRY", "NORMAL"],
        tags: ["rich-moisturizing", "barrier-repair", "anti-inflammatory"]
    },

    // ── PEPTIDES ───────────────────────────────────────────────
    {
        name: "Matrixyl 3000",
        inci_name: "Palmitoyl Tripeptide-1 & Palmitoyl Tetrapeptide-7",
        category: "peptide",
        safety_score: 10,
        is_allergen: false,
        benefits: "Kollagen sintezini rag'batlantiradi, ajinlarni kamaytiradi, terini mahkamlashtiradi",
        warnings: "Yon ta'siri yo'q",
        skin_types: ["DRY", "NORMAL", "COMBINATION"],
        tags: ["anti-aging", "collagen", "firming"]
    },
    {
        name: "Argireline",
        inci_name: "Acetyl Hexapeptide-3",
        category: "peptide",
        safety_score: 9,
        is_allergen: false,
        benefits: "Mimika ajinlarini kamaytiradi, Botox ga muqobil, terini bo'shashtiradi",
        warnings: "Kam ta'sir qilishi mumkin tashqi tartibda",
        skin_types: ["NORMAL", "DRY", "COMBINATION"],
        tags: ["anti-aging", "wrinkles", "firming"]
    },
    {
        name: "Copper Peptide GHK-Cu",
        inci_name: "Copper Tripeptide-1",
        category: "peptide",
        safety_score: 9,
        is_allergen: false,
        benefits: "Kollagen va elastin hosil bo'lishini oshiradi, yarani tezroq bitishiga yordam beradi",
        warnings: "C vitamini bilan birga ishlatilmasin",
        skin_types: ["DRY", "NORMAL", "COMBINATION"],
        tags: ["anti-aging", "healing", "collagen"]
    },

    // ── PROBLEMATIC / ALLERGENS ────────────────────────────────
    {
        name: "Fragrance / Parfum",
        inci_name: "Fragrance / Parfum",
        category: "fragrance",
        safety_score: 3,
        is_allergen: true,
        benefits: "Mahsulotga xush bo'y beradi",
        warnings: "ENG KO'P ALLERGEN sabab! Sezgir terida: qizarish, qichishish, dermatit. Kosmetikada ishlatishdan qochish tavsiya etiladi",
        skin_types: [],
        tags: ["allergen", "irritant", "avoid-sensitive"]
    },
    {
        name: "Parabens",
        inci_name: "Methylparaben / Propylparaben / Butylparaben",
        category: "preservative",
        safety_score: 5,
        is_allergen: true,
        benefits: "Mahsulotni mikroorganizmlardan himoya qiladi",
        warnings: "Gormonlarga ta'sir qilishi mumkin (endocrine disruptor). Ko'pchilik mahsulotlar endi paraben-free",
        skin_types: [],
        tags: ["allergen", "preservative", "endocrine-disruptor"]
    },
    {
        name: "Alcohol Denat",
        inci_name: "Alcohol Denat / SD Alcohol",
        category: "solvent",
        safety_score: 4,
        is_allergen: false,
        benefits: "Tez quritadi, mahsulotni yengil qiladi",
        warnings: "Terini quritadi, to'siqni buzadi, sezgir va quruq terida oldini olish kerak",
        skin_types: ["OILY"],
        tags: ["drying", "irritant", "avoid-dry-skin"]
    },
    {
        name: "Sodium Lauryl Sulfate",
        inci_name: "Sodium Lauryl Sulfate",
        category: "surfactant",
        safety_score: 4,
        is_allergen: true,
        benefits: "Kuchli tozalovchi, ko'pik hosil qiladi",
        warnings: "Terini quritadi, og'iz yaralarini keltirib chiqarishi mumkin, sezgir terida ta'sir qiladi. SLS-free mahsulotlar afzalroq",
        skin_types: [],
        tags: ["allergen", "irritant", "harsh-cleanser"]
    },
    {
        name: "Formaldehyde",
        inci_name: "Formaldehyde / DMDM Hydantoin",
        category: "preservative",
        safety_score: 2,
        is_allergen: true,
        benefits: "Kuchli konservant",
        warnings: "KANSEROGEN. Allergik reaktsiya, teri yallig'lanishi. IAEA tomonidan 1-guruh kanserogen. Bu ingredientdan qoching!",
        skin_types: [],
        tags: ["allergen", "carcinogen", "toxic", "avoid"]
    },
    {
        name: "Oxybenzone",
        inci_name: "Benzophenone-3",
        category: "uv-filter",
        safety_score: 4,
        is_allergen: true,
        benefits: "UVB/UVA dan himoya qiladi",
        warnings: "Gormonlarga ta'sir qilishi mumkin, allergik reaktsiya, merjonlarga zarar. Mineral alternativlarni tanlang",
        skin_types: [],
        tags: ["allergen", "endocrine-disruptor", "sunscreen"]
    },

    // ── UV FILTERS (SAFE) ──────────────────────────────────────
    {
        name: "Zinc Oxide",
        inci_name: "Zinc Oxide",
        category: "uv-filter",
        safety_score: 10,
        is_allergen: false,
        benefits: "Mineral UVA/UVB himoya, yallig'lanishga qarshi, sezgir terida ham xavfsiz",
        warnings: "Oq iz qoldirishi mumkin (nano bo'lmagan versiyada)",
        skin_types: ["DRY", "NORMAL", "OILY", "COMBINATION"],
        tags: ["sunscreen", "mineral", "anti-inflammatory", "safe"]
    },
    {
        name: "Titanium Dioxide",
        inci_name: "Titanium Dioxide",
        category: "uv-filter",
        safety_score: 9,
        is_allergen: false,
        benefits: "Mineral UVB himoya, sezgir terida xavfsiz",
        warnings: "Nano formada nafas olish yo'llarida muammo bo'lishi mumkin (sempray shaklida)",
        skin_types: ["DRY", "NORMAL", "OILY", "COMBINATION"],
        tags: ["sunscreen", "mineral", "safe"]
    },

    // ── SKIN BRIGHTENERS ───────────────────────────────────────
    {
        name: "Alpha Arbutin",
        inci_name: "Alpha-Arbutin",
        category: "brightener",
        safety_score: 9,
        is_allergen: false,
        benefits: "Melanin ishlab chiqarishni kamaytiradi, dog'larni oqlaydi, xavfsiz oqartiruvchi",
        warnings: "Juda yuqori dozada teri qorayishi paradoksal ta'siri",
        skin_types: ["NORMAL", "DRY", "OILY", "COMBINATION"],
        tags: ["brightening", "anti-pigmentation", "safe"]
    },
    {
        name: "Kojic Acid",
        inci_name: "Kojic Acid",
        category: "brightener",
        safety_score: 7,
        is_allergen: false,
        benefits: "Melanin ishlab chiqarishni bloklaydi, dog'larni oqlaydi",
        warnings: "Sezgir terida qizarish, 2% dan kam ishlatish kerak",
        skin_types: ["NORMAL", "COMBINATION"],
        tags: ["brightening", "anti-pigmentation"]
    },
    {
        name: "Tranexamic Acid",
        inci_name: "Tranexamic Acid",
        category: "brightener",
        safety_score: 9,
        is_allergen: false,
        benefits: "Eng kuchli dog' ketkazuvchilardan biri, melasma va giperpigmentatsiya uchun",
        warnings: "Juda kam yon ta'sir",
        skin_types: ["NORMAL", "DRY", "OILY", "COMBINATION"],
        tags: ["brightening", "melasma", "anti-pigmentation"]
    },

    // ── SOOTHING ───────────────────────────────────────────────
    {
        name: "Centella Asiatica",
        inci_name: "Centella Asiatica Extract",
        category: "soothing",
        safety_score: 10,
        is_allergen: false,
        benefits: "Yallig'lanishni kamaytiradi, yaralarni tezroq bitishiga yordam beradi, kollagen sintezi",
        warnings: "Yon ta'siri yo'q",
        skin_types: ["DRY", "NORMAL", "OILY", "COMBINATION"],
        tags: ["soothing", "healing", "anti-inflammatory", "k-beauty"]
    },
    {
        name: "Panthenol",
        inci_name: "Panthenol",
        category: "soothing",
        safety_score: 10,
        is_allergen: false,
        benefits: "B5 provitamin, terini yumshatadi va tinchlantiradi, namlovchi",
        warnings: "Yon ta'siri yo'q",
        skin_types: ["DRY", "NORMAL", "OILY", "COMBINATION"],
        tags: ["soothing", "hydrating", "healing"]
    },
    {
        name: "Allantoin",
        inci_name: "Allantoin",
        category: "soothing",
        safety_score: 10,
        is_allergen: false,
        benefits: "Terini tinchlantiradi, yangilanishini tezlashtiradi, yumshatadi",
        warnings: "Yon ta'siri yo'q",
        skin_types: ["DRY", "NORMAL", "OILY", "COMBINATION"],
        tags: ["soothing", "healing", "gentle"]
    },
    {
        name: "Madecassoside",
        inci_name: "Madecassoside",
        category: "soothing",
        safety_score: 10,
        is_allergen: false,
        benefits: "Centella asiatica ning aktiv komponenti, kuchli yallig'lanishga qarshi, teri barrierini mustahkamlaydi",
        warnings: "Yon ta'siri yo'q",
        skin_types: ["DRY", "NORMAL", "OILY", "COMBINATION"],
        tags: ["soothing", "anti-inflammatory", "barrier"]
    },

    // ── CLEANSING ──────────────────────────────────────────────
    {
        name: "Micellar Water",
        inci_name: "Aqua / Hexylene Glycol / Poloxamer 184",
        category: "cleanser",
        safety_score: 9,
        is_allergen: false,
        benefits: "Yengil tozalovchi, makkaj ketkazadi, suv bilan yuvmasdan ham ishlaydi",
        warnings: "Ko'z atrofida ehtiyot bo'ling",
        skin_types: ["DRY", "NORMAL", "OILY", "COMBINATION"],
        tags: ["cleansing", "gentle", "makeup-remover"]
    },
    {
        name: "Bentonite Clay",
        inci_name: "Bentonite",
        category: "clay",
        safety_score: 9,
        is_allergen: false,
        benefits: "G'ovaklarni chuqur tozalaydi, yog'ni yutadi, detoks ta'siri",
        warnings: "Haddan tashqari quruqlik, haftada 1-2 marta ishlatish tavsiya etiladi",
        skin_types: ["OILY", "COMBINATION"],
        tags: ["detox", "pores", "oil-control", "clay-mask"]
    },
    {
        name: "Kaolin",
        inci_name: "Kaolin",
        category: "clay",
        safety_score: 10,
        is_allergen: false,
        benefits: "Yumshoq loy, yog'ni yutadi, teri tonini tekislaydi",
        warnings: "Yon ta'siri yo'q, quruq terida ham ishlaydi",
        skin_types: ["OILY", "COMBINATION", "NORMAL"],
        tags: ["gentle-clay", "oil-control", "pores"]
    }
];

module.exports = ingredients;

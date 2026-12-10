// 2D Cut-Paper & Gouache Bengali Storybook Props & Elements Engine
// Studied 1:1 from reference films ("সিঁড়ি", "নানু", "মুনি") + essential Bangladeshi everyday & thriller props.

export type PropCategory = 'transport' | 'money_daily' | 'letters_memory' | 'home_food' | 'mystery_tech' | 'atmosphere'

export interface StoryPropData {
  propId: string
  /** Optional small caption pill shown below prop (like "পুরোনো স্টিলের প্লেট" or "৪০ বছরের চিঠি" in মুনি/নানু) */
  label: string
  /** Optional custom text/number inside prop (e.g. "৳১০০০", "01:00", "১৫", letter lines) */
  customText: string
  /** Built-in procedural motion speed multiplier (1 = normal, 0 = static) */
  animSpeed: number
  flipX: boolean
}

export interface StoryPropDef {
  id: string
  name: string
  nameBn: string
  category: PropCategory
  defaultLabel?: string
  defaultCustomText?: string
  /** Intrinsic bounding box for hit-testing & corner handles */
  w: number
  h: number
  keywords: string[]
}

type Ctx = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D

export const STORY_PROPS: StoryPropDef[] = [
  // ==================== 1. TRANSPORT (যানবাহন) ====================
  {
    id: 'prop_rickshaw',
    name: 'Dhaka Cycle Rickshaw',
    nameBn: 'ঢাকার রিকশা (ঘূর্ণায়মান চাকা)',
    category: 'transport',
    w: 520, h: 380,
    keywords: ['রিকশা', 'রিকশায়', 'রিকশাওয়ালা', 'হুড', 'টুংটাং', 'rickshaw']
  },
  {
    id: 'prop_rickshaw_wide',
    name: 'Full Side-Profile Dhaka Rickshaw',
    nameBn: 'পূর্ণাঙ্গ রিকশা (সাইড ভিউ ও সিট)',
    category: 'transport',
    w: 760, h: 460,
    keywords: ['রিকশা যাত্রা', 'সিটে হেলান', 'গলি চলে আসছে', 'full rickshaw']
  },
  {
    id: 'prop_100_taka_torn',
    name: 'Old Torn ৳100 Note with Scotch Tape',
    nameBn: 'ছেঁড়া ও স্কচটেপ লাগানো ১০০ টাকার নোট',
    category: 'money_daily',
    defaultCustomText: '৳১০০',
    w: 440, h: 260,
    keywords: ['একশো', '১০০', 'স্কচটেপ', 'ছেঁড়া', 'পুরোনো নোট', 'তাকালো', '100 taka', 'tape']
  },
  {
    id: 'prop_glasses_case_closed',
    name: 'Vintage Spectacles Case (Closed)',
    nameBn: 'দাদার পুরোনো চশমার খাপ (বন্ধ)',
    category: 'letters_memory',
    w: 360, h: 220,
    keywords: ['চশমার খাপ', 'খাপটা', 'চশমার', 'ব্যাগের চেইন', 'case']
  },
  {
    id: 'prop_glasses_case_open',
    name: 'Open Velvet Glasses Case (Empty Slot)',
    nameBn: 'খোলা চশমার খাপ (নিচে নোট নেই)',
    category: 'letters_memory',
    w: 440, h: 340,
    keywords: ['খুললো', 'ভেতরে চশমাটা', 'নোটটা নেই', 'খাপটা খুললো', 'open case']
  },
  {
    id: 'prop_shoulder_bag',
    name: 'Heavy Office Shoulder Bag',
    nameBn: 'ভারী অফিস কাঁধের ব্যাগ',
    category: 'money_daily',
    w: 320, h: 300,
    keywords: ['ভারী ব্যাগ', 'ব্যাগটা কাঁধে', 'কোলের ওপর', 'ব্যাগের চেইন', 'shoulder bag']
  },
  {
    id: 'prop_cng_auto',
    name: 'Dhaka Green CNG Auto',
    nameBn: 'সবুজ সিএনজি অটোরিকশা',
    category: 'transport',
    w: 480, h: 330,
    keywords: ['সিএনজি', 'অটো', 'টেম্পু', 'cng', 'auto']
  },
  {
    id: 'prop_local_bus',
    name: 'Dhaka City Bus',
    nameBn: 'শহরের লোকাল বাস',
    category: 'transport',
    w: 580, h: 300,
    keywords: ['বাস', 'বাসে', 'যাত্রী', 'হেল্পার', 'স্টপেজ', 'bus']
  },
  {
    id: 'prop_wooden_boat',
    name: 'Bengali Wooden Boat (Nouka)',
    nameBn: 'গ্রামের কাঠের নৌকা',
    category: 'transport',
    w: 540, h: 250,
    keywords: ['নৌকা', 'নৌকায়', 'মাঝি', 'বৈঠা', 'খেয়া', 'boat', 'nouka']
  },
  {
    id: 'prop_bicycle',
    name: 'Old Village Bicycle',
    nameBn: 'পুরোনো সাইকেল',
    category: 'transport',
    w: 460, h: 300,
    keywords: ['সাইকেল', 'প্যাডেল', 'bicycle', 'cycle']
  },

  // ==================== 2. MONEY & DAILY LIFE (টাকা ও দৈনন্দিন) ====================
  {
    id: 'prop_taka_notes',
    name: 'Bangladeshi Taka Notes (৳1000 / ৳500)',
    nameBn: 'বাংলাদেশি টাকার নোট (৳১০০০/৳৫০০)',
    category: 'money_daily',
    defaultCustomText: '৳১০০০',
    w: 380, h: 230,
    keywords: ['টাকা', 'টাকার', 'নোট', 'ভাড়া', 'বেতন', 'দাম', 'হাজার টাকা', 'পাঁচশ', 'taka', 'money', 'cash']
  },
  {
    id: 'prop_taka_bundle',
    name: 'Bundle of Taka & Coins',
    nameBn: 'টাকার বান্ডিল ও কয়েন',
    category: 'money_daily',
    defaultCustomText: '৳৫০০',
    w: 380, h: 250,
    keywords: ['বান্ডিল', 'জমানো টাকা', 'খুচরা', 'কয়েন', 'পয়সা', 'ঋণ', 'সঞ্চয়', 'coins']
  },
  {
    id: 'prop_leather_wallet',
    name: 'Old Leather Wallet & Taka',
    nameBn: 'পুরোনো মানিব্যাগ ও টাকা',
    category: 'money_daily',
    w: 320, h: 240,
    keywords: ['মানিব্যাগ', 'পকেট', 'ওয়ালেট', 'wallet']
  },
  {
    id: 'prop_bazar_bag',
    name: 'Jute Bazar Bag & Hilsa Fish',
    nameBn: 'পাটের বাজারের থলে ও ইলিশ',
    category: 'money_daily',
    w: 320, h: 360,
    keywords: ['বাজার', 'থলে', 'ব্যাগ', 'ইলিশ', 'সবজি', 'মাছ', 'bazar', 'grocery']
  },
  {
    id: 'prop_gold_bangles',
    name: 'Gold Bangles in Red Box',
    nameBn: 'গয়নার বাক্সে সোনার চুড়ি',
    category: 'money_daily',
    w: 320, h: 260,
    keywords: ['চুড়ি', 'গয়না', 'সোনা', 'সোনার', 'বিয়ে', 'উপহার', 'গহনা', 'gold', 'bangles']
  },
  {
    id: 'prop_medicine_strip',
    name: 'Medicine Strip & Bottle',
    nameBn: 'ওষুধের পাতা ও শিশি',
    category: 'money_daily',
    w: 340, h: 240,
    keywords: ['ওষুধ', 'ট্যাবলেট', 'প্রেসক্রিপশন', 'অসুস্থ', 'জ্বর', 'রোগ', 'medicine', 'pill']
  },
  {
    id: 'prop_books_glasses',
    name: 'Stack of Books & Glasses',
    nameBn: 'বইয়ের স্তূপ ও চশমা',
    category: 'money_daily',
    w: 360, h: 250,
    keywords: ['বই', 'ডায়েরি', 'খাতা', 'পড়া', 'গল্পের বই', 'কবিতা', 'book', 'diary']
  },

  // ==================== 3. LETTERS & MEMORY (চিঠি ও স্মৃতি — নানু/মুনি স্টাইল) ====================
  {
    id: 'prop_blue_envelope',
    name: 'Blue Letter Envelope with Hands',
    nameBn: 'নীল চিঠির খাম ও খোলা চিঠি (নানু স্টাইল)',
    category: 'letters_memory',
    w: 400, h: 340,
    keywords: ['চিঠি', 'খাম', 'ডাকটিকিট', 'ঠিকানা', 'লিখল', 'খুলল', 'letter', 'envelope']
  },
  {
    id: 'prop_tin_trunk_letters',
    name: 'Tin Trunk Full of Letters',
    nameBn: 'টিনের ট্রাংক ভর্তি চিঠি (নানু স্টাইল)',
    category: 'letters_memory',
    defaultLabel: '৪০ বছরের চিঠি',
    w: 460, h: 320,
    keywords: ['ট্রাংক', 'বাক্স', 'জমানো চিঠি', 'পুরনো বাক্স', 'trunk', 'chest']
  },
  {
    id: 'prop_writing_paper_pen',
    name: 'Letter Paper & Fountain Pen',
    nameBn: 'চিঠির কাগজ ও কলম',
    category: 'letters_memory',
    w: 420, h: 260,
    keywords: ['কলম', 'কাগজ', 'লিখতে', 'চিরকুট', 'নোট', 'pen', 'paper']
  },
  {
    id: 'prop_postbox_bd',
    name: 'Red Bangladeshi Postbox',
    nameBn: 'লাল সরকারি ডাকবাক্স',
    category: 'letters_memory',
    w: 280, h: 420,
    keywords: ['ডাকবাক্স', 'পোস্টবক্স', 'পোস্ট অফিস', 'ডাক', 'postbox']
  },
  {
    id: 'prop_wall_calendar',
    name: 'Bengali Wall Calendar',
    nameBn: 'বাংলা দেয়াল ক্যালেন্ডার',
    category: 'letters_memory',
    defaultCustomText: '১৪৩৩',
    w: 260, h: 320,
    keywords: ['ক্যালেন্ডার', 'তারিখ', 'মাস', 'বছর', 'দিন', 'calendar']
  },
  {
    id: 'prop_framed_photo',
    name: 'Old Framed Memory Portrait',
    nameBn: 'বাঁধানো পুরোনো স্মৃতির ছবি',
    category: 'letters_memory',
    w: 280, h: 340,
    keywords: ['ছবি', 'ফটো', 'ফ্রেম', 'স্মৃতি', 'দেয়ালে ছবি', 'photo', 'frame']
  },
  {
    id: 'prop_folded_saree',
    name: 'Folded Red-Border White Saree',
    nameBn: 'ভাঁজ করা লাল-পাড় সুতির শাড়ি (মুনি স্টাইল)',
    category: 'letters_memory',
    w: 400, h: 220,
    keywords: ['শাড়ি', 'সুতির শাড়ি', 'আঁচল', 'কাপড়', 'saree']
  },
  {
    id: 'prop_tasbih_beads',
    name: 'Prayer Tasbih Beads',
    nameBn: 'তসবিহ মালা (মুনি স্টাইল)',
    category: 'letters_memory',
    w: 240, h: 280,
    keywords: ['তসবিহ', 'দোয়া', 'মোনাজাত', 'নামাজ', 'জায়নামাজ', 'tasbih']
  },

  // ==================== 4. HOME & FOOD (ঘর ও খাবার — মুনি স্টাইল) ====================
  {
    id: 'prop_ruti_steel_plate',
    name: 'Steaming Ruti on Old Steel Plate',
    nameBn: 'পুরোনো স্টিলের প্লেটে গরম রুটি (মুনি স্টাইল)',
    category: 'home_food',
    defaultLabel: 'পুরোনো স্টিলের প্লেট',
    w: 420, h: 260,
    keywords: ['রুটি', 'প্লেট', 'স্টিলের প্লেট', 'নাস্তা', 'খাবার', 'ruti', 'bread', 'plate']
  },
  {
    id: 'prop_tawa_stove',
    name: 'Blue-Flame Gas Stove & Tawa',
    nameBn: 'নীল আগুনের চুলা ও তাওয়া (মুনি স্টাইল)',
    category: 'home_food',
    w: 460, h: 240,
    keywords: ['চুলা', 'তাওয়া', 'কড়াই', 'রান্না', 'আগুন', 'stove', 'pan']
  },
  {
    id: 'prop_tea_cup',
    name: 'Steaming Tea Cup / Mug',
    nameBn: 'ধোঁয়া ওঠা চায়ের কাপ',
    category: 'home_food',
    w: 260, h: 280,
    keywords: ['চা', 'চায়ের কাপ', 'মগ', 'কফি', 'চুমুক', 'tea', 'cup', 'mug']
  },
  {
    id: 'prop_rice_fish_plate',
    name: 'Plate of Rice & Fried Fish',
    nameBn: 'গরম ভাত ও মাছ ভাজার থালা',
    category: 'home_food',
    w: 400, h: 250,
    keywords: ['ভাত', 'মাছ ভাজা', 'থালা', 'দুপুরের খাবার', 'রাতের খাবার', 'rice', 'meal']
  },
  {
    id: 'prop_sleeping_cat_mat',
    name: 'Sleeping Cat on Woven Mat',
    nameBn: 'পাটিতে ঘুমন্ত মুনি বিড়াল',
    category: 'home_food',
    w: 460, h: 240,
    keywords: ['ঘুমন্ত বিড়াল', 'পাটি', 'শুয়ে আছে', 'কুণ্ডলী', 'sleeping cat']
  },
  {
    id: 'prop_ceiling_fan',
    name: 'Spinning Ceiling Fan',
    nameBn: 'ঘূর্ণায়মান সিলিং ফ্যান',
    category: 'home_food',
    w: 460, h: 200,
    keywords: ['ফ্যান', 'পাখা', 'সিলিং ফ্যান', 'গরম', 'fan']
  },

  // ==================== 5. MYSTERY, TECH & THRILLER (রহস্য ও থ্রিলার — সিঁড়ি স্টাইল) ====================
  {
    id: 'prop_smartphone_rec',
    name: 'Smartphone Camera REC Screen',
    nameBn: 'স্মার্টফোন ভিডিও রেকর্ডিং (সিঁড়ি স্টাইল)',
    category: 'mystery_tech',
    defaultCustomText: 'REC 00:07',
    w: 280, h: 460,
    keywords: ['ক্যামেরা', 'রেকর্ড', 'রেকর্ডিং', 'ভিডিও অন', 'মোবাইল', 'ফোন', 'smartphone', 'record']
  },
  {
    id: 'prop_dual_waveform',
    name: 'Dual Voice Waveform Card',
    nameBn: 'ডুয়াল ভয়েস ওয়েভফর্ম কার্ড (সিঁড়ি স্টাইল)',
    category: 'mystery_tech',
    defaultCustomText: 'অচেনা কণ্ঠ (-০.৫ সে.)',
    w: 640, h: 250,
    keywords: ['ওয়েভফর্ম', 'দুটো কণ্ঠ', 'অচেনা কণ্ঠ', 'অডিও', 'রেকর্ডিং শুন', 'waveform', 'two voices']
  },
  {
    id: 'prop_footsteps_shoe',
    name: 'Shoe Stepping on Red-Oxide Step',
    nameBn: '১৫ নম্বর সিঁড়িতে জুতোর পা (সিঁড়ি স্টাইল)',
    category: 'mystery_tech',
    defaultCustomText: '১৫',
    w: 440, h: 300,
    keywords: ['পা রাখলো', 'জুতো', 'পদচিহ্ন', 'পায়ের শব্দ', '১৫ নম্বর', 'স্টেপে', 'footstep', 'shoe']
  },
  {
    id: 'prop_wall_clock',
    name: 'Midnight Ticking Wall Clock',
    nameBn: 'রাত ১টার দেয়াল ঘড়ি',
    category: 'mystery_tech',
    w: 280, h: 280,
    keywords: ['ঘড়ি', 'রাত একটা', 'সময়', 'টিকটিক', 'কাঁটা', 'মাঝরাত', 'clock', 'midnight']
  },
  {
    id: 'prop_padlock_keys',
    name: 'Heavy Iron Padlock & Keys',
    nameBn: 'লোহার তালা ও চাবির গোছা',
    category: 'mystery_tech',
    w: 280, h: 320,
    keywords: ['তালা', 'চাবি', 'বন্ধ দরজা', 'লক', 'গেট বন্ধ', 'lock', 'key']
  },
  {
    id: 'prop_broken_arm_sling',
    name: 'Plaster Cast / Bandage Roll',
    nameBn: 'প্লাস্টার ও ব্যান্ডেজ (ভাঙা হাত)',
    category: 'mystery_tech',
    w: 320, h: 240,
    keywords: ['হাত ভেঙে', 'প্লাস্টার', 'ব্যান্ডেজ', 'আঘাত', 'রক্ত', 'cast', 'bandage']
  },

  // ==================== 6. LIGHT, WEATHER & LABELS (আলো, আবহাওয়া ও ব্যাজ) ====================
  {
    id: 'prop_hanging_bulb',
    name: 'Flickering Hanging Tungsten Bulb',
    nameBn: 'টিমটিমে ঝুলন্ত হলুদ বাল্ব (সিঁড়ি স্টাইল)',
    category: 'atmosphere',
    w: 280, h: 380,
    keywords: ['লাইটটা', 'বাল্ব', 'টিমটিম', 'লোডশেডিং', 'বাতি', 'bulb', 'light']
  },
  {
    id: 'prop_hurricane_lantern',
    name: 'Glowing Hurricane Lantern (Hariken)',
    nameBn: 'গ্রামের জ্বলন্ত হারিকেন বাতি',
    category: 'atmosphere',
    w: 260, h: 380,
    keywords: ['হারিকেন', 'লণ্ঠন', 'কুপি', 'মোমবাতি', 'আলো হাতে', 'lantern']
  },
  {
    id: 'prop_black_umbrella',
    name: 'Open Black Bengali Umbrella',
    nameBn: 'খোলা কালো ছাতা (বৃষ্টির দৃশ্য)',
    category: 'atmosphere',
    w: 420, h: 380,
    keywords: ['ছাতা', 'বৃষ্টিতে', 'ভিজে', 'umbrella']
  },
  {
    id: 'prop_caption_pill',
    name: 'Story Insert Label Pill',
    nameBn: 'গল্পের ইনসার্ট লেবেল পিল (মুনি/নানু স্টাইল)',
    category: 'atmosphere',
    defaultCustomText: '৪০ বছর আগের ঠিকানা',
    w: 420, h: 90,
    keywords: []
  },
  // ==================== 7. EXTRA BENGALI STORYTELLING PROPS (37..44) ====================
  {
    id: 'prop_train_ticket',
    name: 'Bangladesh Railway / Bus Ticket',
    nameBn: 'ট্রেন / বাসের টিকিট',
    category: 'transport',
    defaultCustomText: 'ঢাকা ➔ চট্টগ্রাম',
    w: 360, h: 190,
    keywords: ['টিকিট', 'কাউন্টার', 'রেল', 'স্টেশন', 'প্ল্যাটফর্ম', 'ticket']
  },
  {
    id: 'prop_wedding_card',
    name: 'Crimson Gold Wedding Card',
    nameBn: 'লাল-সোনালী বিয়ের কার্ড',
    category: 'letters_memory',
    defaultCustomText: 'শুভ বিবাহ',
    w: 320, h: 250,
    keywords: ['বিয়ের কার্ড', 'দাওয়াত', 'কার্ড', 'বিয়ে', 'বিয়ে', 'অতিথি', 'wedding card']
  },
  {
    id: 'prop_newspaper',
    name: 'Bengali Morning Newspaper',
    nameBn: 'দৈনিক বাংলা সংবাদপত্র',
    category: 'letters_memory',
    defaultCustomText: 'আজকের খবর',
    w: 350, h: 270,
    keywords: ['খবরের কাগজ', 'পত্রিকা', 'সংবাদপত্র', 'হেডলাইন', 'খবর', 'newspaper']
  },
  {
    id: 'prop_electric_meter',
    name: 'Old Spinning Electric Meter',
    nameBn: 'বাড়ি/সিঁড়ির ইলেকট্রিক মিটার',
    category: 'mystery_tech',
    defaultCustomText: '০৪৮২',
    w: 260, h: 310,
    keywords: ['মিটার', 'বিদ্যুৎ', 'কারেন্ট', 'লোডশেডিং', 'সুইচবোর্ড', 'meter']
  },
  {
    id: 'prop_diya_candle',
    name: 'Flickering Clay Diya / Candle',
    nameBn: 'জ্বলতে থাকা মোমবাতি / প্রদীপ',
    category: 'atmosphere',
    w: 240, h: 280,
    keywords: ['মোমবাতি', 'প্রদীপ', 'দিয়া', 'আগুন', 'শিখা', 'candle', 'diya']
  },
  {
    id: 'prop_kettli_teapot',
    name: 'Steaming Roadside Tea Kettle',
    nameBn: 'টং দোকানের ধোঁয়া ওঠা কেতলি',
    category: 'home_food',
    w: 360, h: 250,
    keywords: ['কেতলি', 'টং', 'চায়ের দোকান', 'গরম চা', 'আড্ডা', 'kettle']
  },
  {
    id: 'prop_key_bunch',
    name: 'Brass Ring & House Keys',
    nameBn: 'পুরোনো পিতলের চাবির গোছা',
    category: 'money_daily',
    w: 260, h: 280,
    keywords: ['চাবি', 'চাবির', 'দরজার চাবি', 'রিং', 'keys', 'key']
  },
  {
    id: 'prop_ambulance_siren',
    name: 'Emergency Siren & Medical Beacon',
    nameBn: 'অ্যাম্বুলেন্স সাইরেন ও জরুরি বাতি',
    category: 'mystery_tech',
    defaultCustomText: 'জরুরি',
    w: 300, h: 260,
    keywords: ['অ্যাম্বুলেন্স', 'সাইরেন', 'ইমার্জেন্সি', 'জরুরি', 'আইসিইউ', 'ambulance', 'siren']
  }
]

export const STORY_PROP_MAP: Record<string, StoryPropDef> = Object.fromEntries(STORY_PROPS.map((p) => [p.id, p]))

export const PROP_CATEGORIES: { id: PropCategory | 'all'; labelBn: string; labelEn: string }[] = [
  { id: 'all', labelBn: `সব (${STORY_PROPS.length})`, labelEn: `All (${STORY_PROPS.length})` },
  { id: 'transport', labelBn: 'রিকশা/যান', labelEn: 'Transport' },
  { id: 'money_daily', labelBn: 'টাকা/বাজার', labelEn: 'Taka & Daily' },
  { id: 'letters_memory', labelBn: 'চিঠি/স্মৃতি', labelEn: 'Letters' },
  { id: 'home_food', labelBn: 'ঘর/খাবার', labelEn: 'Home & Food' },
  { id: 'mystery_tech', labelBn: 'রহস্য/ফোন', labelEn: 'Mystery' },
  { id: 'atmosphere', labelBn: 'আলো/ছাতা', labelEn: 'Light & Rain' }
]

export const DEFAULT_PROP_DATA: StoryPropData = {
  propId: 'prop_rickshaw',
  label: '',
  customText: '',
  animSpeed: 1,
  flipX: false
}

// ============================================================================
// PROCEDURAL CUT-PAPER & GOUACHE PROP RENDERER (Centered at 0,0)
// ============================================================================
export function drawStoryProp(ctx: Ctx, data: StoryPropData, t: number) {
  const def = STORY_PROP_MAP[data.propId] ?? STORY_PROPS[0]
  const tt = t * (data.animSpeed ?? 1)
  const txt = data.customText || def.defaultCustomText || ''
  const label = data.label !== undefined ? data.label : (def.defaultLabel || '')

  ctx.save()
  if (data.flipX) ctx.scale(-1, 1)

  // Soft gouache paper drop-shadow under object
  ctx.save()
  ctx.shadowColor = 'rgba(0, 0, 0, 0.36)'
  ctx.shadowBlur = 16
  ctx.shadowOffsetY = 8

  switch (def.id) {
    // ---------------- 1. DHAKA RICKSHAW ----------------
    case 'prop_rickshaw': {
      const wheelRot = tt * 3.2
      // Colorful rickshaw hood (yellow/red/green traditional Dhaka rickshaw art)
      ctx.fillStyle = '#d99b26'
      ctx.beginPath()
      ctx.moveTo(-140, -25)
      ctx.bezierCurveTo(-155, -145, -35, -170, 25, -105)
      ctx.lineTo(-20, 25)
      ctx.closePath()
      ctx.fill()
      // Red decorative hood scalloped border & floral motif
      ctx.fillStyle = '#b5382e'
      ctx.beginPath()
      ctx.moveTo(-140, -25)
      ctx.quadraticCurveTo(-85, -135, 18, -108)
      ctx.lineTo(6, -86)
      ctx.quadraticCurveTo(-78, -108, -120, -18)
      ctx.closePath()
      ctx.fill()
      ctx.fillStyle = '#2f6e53'
      ctx.beginPath(); ctx.arc(-68, -94, 18, 0, Math.PI * 2); ctx.fill()
      ctx.fillStyle = '#f2d16b'
      ctx.beginPath(); ctx.arc(-68, -94, 8, 0, Math.PI * 2); ctx.fill()

      // Passenger seat & footrest chassis
      ctx.fillStyle = '#2d4a43'
      ctx.beginPath(); ctx.roundRect(-132, -20, 118, 56, 8); ctx.fill()
      ctx.strokeStyle = '#26292e'
      ctx.lineWidth = 7
      ctx.beginPath()
      ctx.moveTo(-110, 36); ctx.lineTo(18, 65); ctx.lineTo(132, 65); ctx.lineTo(112, -22)
      ctx.moveTo(18, 65); ctx.lineTo(52, -8)
      ctx.stroke()
      // Handlebar & bicycle saddle
      ctx.fillStyle = '#1f2226'
      ctx.beginPath(); ctx.roundRect(34, -18, 36, 12, 5); ctx.fill()
      ctx.strokeStyle = '#8b959e'; ctx.lineWidth = 5
      ctx.beginPath(); ctx.moveTo(112, -22); ctx.lineTo(96, -54); ctx.lineTo(80, -54); ctx.stroke()

      // Rear & front spoked wheels (spinning!)
      drawSpokedWheel(ctx, -102, 74, 68, wheelRot)
      drawSpokedWheel(ctx, 138, 74, 64, wheelRot)
      // Mudguards
      ctx.strokeStyle = '#b5382e'; ctx.lineWidth = 6
      ctx.beginPath(); ctx.arc(-102, 74, 73, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke()
      ctx.beginPath(); ctx.arc(138, 74, 69, Math.PI * 1.1, Math.PI * 1.88); ctx.stroke()
      break
    }

    // ---------------- 2. DHAKA GREEN CNG AUTO ----------------
    case 'prop_cng_auto': {
      const rot = tt * 4
      // Green steel body & black canvas roof
      ctx.fillStyle = '#2d6b45'
      ctx.beginPath()
      ctx.moveTo(-175, 55); ctx.lineTo(-165, -45); ctx.lineTo(95, -45); ctx.lineTo(165, 18); ctx.lineTo(172, 65); ctx.lineTo(-175, 65)
      ctx.closePath(); ctx.fill()
      // Black canopy top
      ctx.fillStyle = '#232629'
      ctx.beginPath()
      ctx.moveTo(-160, -45); ctx.quadraticCurveTo(-20, -128, 102, -45); ctx.closePath(); ctx.fill()
      // Wire mesh cage window (Dhaka CNG signature!)
      ctx.fillStyle = '#1a2421'
      ctx.fillRect(-142, -38, 148, 56)
      ctx.strokeStyle = '#6c8776'; ctx.lineWidth = 2
      for (let gx = -132; gx < 0; gx += 18) {
        ctx.beginPath(); ctx.moveTo(gx, -38); ctx.lineTo(gx, 18); ctx.stroke()
      }
      ctx.beginPath(); ctx.moveTo(-142, -10); ctx.lineTo(6, -10); ctx.stroke()
      // Front windshield & warm headlight
      ctx.fillStyle = '#89aeb8'
      ctx.beginPath(); ctx.moveTo(95, -42); ctx.lineTo(148, 8); ctx.lineTo(95, 8); ctx.closePath(); ctx.fill()
      ctx.fillStyle = '#f5d27a'
      ctx.beginPath(); ctx.arc(168, 34, 11, 0, Math.PI * 2); ctx.fill()
      // Wheels
      drawSolidWheel(ctx, -118, 74, 40, rot)
      drawSolidWheel(ctx, 134, 74, 38, rot)
      break
    }

    // ---------------- 3. DHAKA LOCAL BUS ----------------
    case 'prop_local_bus': {
      const rot = tt * 4.2
      ctx.fillStyle = '#3b668c'
      ctx.beginPath(); ctx.roundRect(-250, -85, 500, 155, 18); ctx.fill()
      // Red & cream classic Dhaka bus stripe
      ctx.fillStyle = '#b84237'; ctx.fillRect(-250, 8, 500, 24)
      ctx.fillStyle = '#e8dfc8'; ctx.fillRect(-250, -2, 500, 10)
      // Windows
      ctx.fillStyle = '#1e2c38'
      for (let i = 0; i < 6; i++) {
        ctx.beginPath(); ctx.roundRect(-226 + i * 76, -66, 62, 52, 6); ctx.fill()
      }
      // Headlight
      ctx.fillStyle = '#f5d580'
      ctx.beginPath(); ctx.roundRect(236, 26, 14, 24, 4); ctx.fill()
      drawSolidWheel(ctx, -155, 76, 42, rot)
      drawSolidWheel(ctx, 155, 76, 42, rot)
      break
    }

    // ---------------- 4. WOODEN BOAT (NOUKA) ----------------
    case 'prop_wooden_boat': {
      const bob = Math.sin(tt * 2) * 5
      ctx.translate(0, bob)
      // Curved bamboo chhoi (canopy)
      ctx.fillStyle = '#8c6943'
      ctx.beginPath()
      ctx.moveTo(-110, 8); ctx.quadraticCurveTo(0, -86, 110, 8); ctx.closePath(); ctx.fill()
      ctx.strokeStyle = '#5c4228'; ctx.lineWidth = 3
      for (let bx = -80; bx <= 80; bx += 32) {
        ctx.beginPath(); ctx.moveTo(bx, 8); ctx.lineTo(bx * 0.85, -44); ctx.stroke()
      }
      // Dark tarred wooden hull
      ctx.fillStyle = '#332318'
      ctx.beginPath()
      ctx.moveTo(-245, -18)
      ctx.quadraticCurveTo(0, 92, 245, -18)
      ctx.quadraticCurveTo(175, 56, 0, 58)
      ctx.quadraticCurveTo(-175, 56, -245, -18)
      ctx.closePath(); ctx.fill()
      // Water ripple lines beneath hull
      ctx.strokeStyle = 'rgba(185, 215, 232, 0.45)'; ctx.lineWidth = 3
      ctx.beginPath(); ctx.moveTo(-180, 62); ctx.lineTo(180, 62); ctx.stroke()
      break
    }

    // ---------------- 5. VILLAGE BICYCLE ----------------
    case 'prop_bicycle': {
      const rot = tt * 3
      drawSpokedWheel(ctx, -130, 46, 64, rot)
      drawSpokedWheel(ctx, 130, 46, 64, rot)
      ctx.strokeStyle = '#23282e'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round'
      ctx.beginPath()
      ctx.moveTo(-130, 46); ctx.lineTo(-20, 46); ctx.lineTo(76, -34); ctx.lineTo(-52, -34); ctx.closePath()
      ctx.moveTo(-20, 46); ctx.lineTo(-64, -56)
      ctx.moveTo(130, 46); ctx.lineTo(82, -62); ctx.lineTo(58, -66)
      ctx.stroke()
      ctx.fillStyle = '#3d2a1d'
      ctx.beginPath(); ctx.roundRect(-84, -64, 42, 13, 6); ctx.fill()
      break
    }

    // ---------------- 6. BANGLADESHI TAKA NOTES (৳১০০০ / ৳৫০০) ----------------
    case 'prop_taka_notes': {
      // Back fanned note (500 Taka green-teal tint)
      ctx.save()
      ctx.rotate(-0.14)
      drawSingleTakaNote(ctx, '#4f7a65', '#345444', '৳৫০০')
      ctx.restore()
      // Front crisp Taka note (1000 Taka purple-crimson gouache tint)
      ctx.save()
      ctx.rotate(0.05)
      drawSingleTakaNote(ctx, '#874c62', '#5c3041', txt || '৳১০০০')
      ctx.restore()
      break
    }

    // ---------------- 7. TAKA BUNDLE & COINS ----------------
    case 'prop_taka_bundle': {
      for (let i = 3; i >= 0; i--) {
        ctx.save()
        ctx.translate(-15 - i * 4, 12 - i * 8)
        drawSingleTakaNote(ctx, '#587d68', '#3a5747', txt || '৳৫০০')
        ctx.restore()
      }
      // Paper bank band around bundle
      ctx.fillStyle = '#e8dfc9'
      ctx.fillRect(-42, -55, 42, 136)
      // Golden & silver Taka coins beside bundle
      for (const [cx, cy, col] of [[125, 48, '#d4a94e'], [152, 62, '#c7ccd1'], [104, 68, '#c7ccd1']] as const) {
        ctx.fillStyle = col
        ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 3
        ctx.beginPath(); ctx.arc(cx, cy, 26, 0, Math.PI * 2); ctx.fill(); ctx.stroke()
      }
      break
    }

    // ---------------- 8. LEATHER WALLET & TAKA ----------------
    case 'prop_leather_wallet': {
      // Peeking Taka notes from top of wallet
      ctx.fillStyle = '#5c826b'
      ctx.beginPath(); ctx.roundRect(-95, -82, 175, 70, 6); ctx.fill()
      ctx.fillStyle = '#8a4f64'
      ctx.beginPath(); ctx.roundRect(-75, -94, 170, 70, 6); ctx.fill()
      // Worn brown leather wallet body with stitch line
      ctx.fillStyle = '#5c3a24'
      ctx.beginPath(); ctx.roundRect(-125, -48, 250, 148, 16); ctx.fill()
      ctx.strokeStyle = '#8c6243'; ctx.lineWidth = 2.5; ctx.setLineDash([7, 5])
      ctx.beginPath(); ctx.roundRect(-113, -36, 226, 124, 11); ctx.stroke()
      ctx.setLineDash([])
      // Clasp strap
      ctx.fillStyle = '#472c1a'
      ctx.beginPath(); ctx.roundRect(55, 8, 76, 38, 8); ctx.fill()
      ctx.fillStyle = '#cfb06b'
      ctx.beginPath(); ctx.arc(74, 27, 7, 0, Math.PI * 2); ctx.fill()
      break
    }

    // ---------------- 9. JUTE BAZAR BAG & HILSA FISH ----------------
    case 'prop_bazar_bag': {
      // Hilsa fish tail & leafy greens peeking out of bag!
      ctx.fillStyle = '#4b7d49'
      ctx.beginPath(); ctx.arc(-55, -72, 42, 0, Math.PI * 2); ctx.fill()
      ctx.beginPath(); ctx.arc(-15, -82, 36, 0, Math.PI * 2); ctx.fill()
      // Silver Hilsa tail
      ctx.fillStyle = '#aebbc4'
      ctx.beginPath()
      ctx.moveTo(25, -45); ctx.lineTo(68, -115); ctx.lineTo(84, -142); ctx.lineTo(62, -102); ctx.lineTo(106, -118); ctx.lineTo(58, -45)
      ctx.closePath(); ctx.fill()
      // Woven jute shopping bag + handles
      ctx.strokeStyle = '#7a5c3c'; ctx.lineWidth = 10
      ctx.beginPath(); ctx.arc(0, -68, 52, Math.PI, 0); ctx.stroke()
      ctx.fillStyle = '#a8875e'
      ctx.beginPath(); ctx.roundRect(-118, -62, 236, 205, 14); ctx.fill()
      ctx.fillStyle = '#9c3b32'; ctx.fillRect(-118, 12, 236, 22)
      ctx.fillStyle = '#3b6e52'; ctx.fillRect(-118, 44, 236, 14)
      break
    }

    // ---------------- 10. GOLD BANGLES IN VELVET BOX ----------------
    case 'prop_gold_bangles': {
      ctx.fillStyle = '#6e2326'
      ctx.strokeStyle = '#4a1517'; ctx.lineWidth = 6
      ctx.beginPath(); ctx.roundRect(-125, -75, 250, 165, 16); ctx.fill(); ctx.stroke()
      ctx.fillStyle = '#8c2d31'
      ctx.beginPath(); ctx.roundRect(-108, -58, 216, 131, 10); ctx.fill()
      // Twin Bengali gold churi bangles
      ctx.strokeStyle = '#e8b948'; ctx.lineWidth = 13
      ctx.beginPath(); ctx.arc(-28, 8, 48, 0, Math.PI * 2); ctx.stroke()
      ctx.strokeStyle = '#f5cb5c'; ctx.lineWidth = 13
      ctx.beginPath(); ctx.arc(28, 8, 48, 0, Math.PI * 2); ctx.stroke()
      break
    }

    // ---------------- 11. MEDICINE STRIP & BOTTLE ----------------
    case 'prop_medicine_strip': {
      // Blister foil tablet strip
      ctx.save()
      ctx.rotate(-0.15)
      ctx.fillStyle = '#cfd6dc'
      ctx.beginPath(); ctx.roundRect(-140, -45, 170, 110, 10); ctx.fill()
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 4; c++) {
          ctx.fillStyle = '#e36b5b'
          ctx.beginPath(); ctx.arc(-112 + c * 38, -16 + r * 48, 12, 0, Math.PI * 2); ctx.fill()
        }
      }
      ctx.restore()
      // Amber syrup bottle
      ctx.fillStyle = '#6e3d21'
      ctx.beginPath(); ctx.roundRect(45, -45, 86, 130, 12); ctx.fill()
      ctx.fillStyle = '#d9d4c7'
      ctx.fillRect(66, -72, 44, 28)
      ctx.fillStyle = '#efeae0'
      ctx.fillRect(51, -8, 74, 56)
      ctx.fillStyle = '#c4453e'
      ctx.fillRect(82, 6, 12, 28); ctx.fillRect(74, 14, 28, 12)
      break
    }

    // ---------------- 12. BOOKS & GLASSES ----------------
    case 'prop_books_glasses': {
      const books = [
        [-135, 38, 270, 38, '#7d3a33'],
        [-125, 0, 255, 38, '#38586e'],
        [-130, -38, 260, 38, '#5a6e47']
      ] as const
      for (const [bx, by, bw, bh, col] of books) {
        ctx.fillStyle = col
        ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 6); ctx.fill()
        ctx.fillStyle = '#ebe4d3'
        ctx.fillRect(bx + bw - 34, by + 6, 28, bh - 12)
      }
      // Round wire glasses resting on top book
      ctx.strokeStyle = '#26201b'; ctx.lineWidth = 4.5
      ctx.beginPath(); ctx.arc(-36, -58, 24, 0, Math.PI * 2); ctx.stroke()
      ctx.beginPath(); ctx.arc(36, -58, 24, 0, Math.PI * 2); ctx.stroke()
      ctx.beginPath(); ctx.moveTo(-12, -58); ctx.lineTo(12, -58); ctx.stroke()
      break
    }

    // ---------------- 13. BLUE ENVELOPE & HANDS (নানু স্টাইল 1:1!) ----------------
    case 'prop_blue_envelope': {
      const pull = Math.sin(tt * 1.4) * 8
      // Cream letter sheet rising out of blue envelope
      ctx.fillStyle = '#ebe7d8'
      ctx.beginPath(); ctx.roundRect(-135, -135 + pull, 270, 170, 6); ctx.fill()
      ctx.strokeStyle = 'rgba(90, 82, 70, 0.35)'; ctx.lineWidth = 3
      for (const ly of [-95, -70, -45]) {
        ctx.beginPath(); ctx.moveTo(-100, ly + pull); ctx.lineTo(95, ly + pull); ctx.stroke()
      }
      // Signature Nanu periwinkle-blue envelope
      ctx.fillStyle = '#6899c9'
      ctx.beginPath(); ctx.roundRect(-155, -52, 310, 184, 6); ctx.fill()
      // Envelope flap lines
      ctx.strokeStyle = '#4d7ba8'; ctx.lineWidth = 2.5
      ctx.beginPath(); ctx.moveTo(-152, -50); ctx.lineTo(0, 26); ctx.lineTo(152, -50); ctx.stroke()
      // Red/terracotta postage stamp
      ctx.fillStyle = '#c45b4b'; ctx.strokeStyle = '#ebe7d8'; ctx.lineWidth = 3
      ctx.fillRect(78, -32, 52, 46); ctx.strokeRect(78, -32, 52, 46)
      ctx.fillStyle = '#ebd094'; ctx.beginPath(); ctx.arc(104, -9, 10, 0, Math.PI * 2); ctx.fill()
      // Address lines
      ctx.strokeStyle = '#385c82'; ctx.lineWidth = 4
      for (const ay of [50, 72, 94]) {
        ctx.beginPath(); ctx.moveTo(-84, ay); ctx.lineTo(ay === 94 ? 25 : 75, ay); ctx.stroke()
      }
      // Warm Bengali hands holding envelope & letter
      ctx.fillStyle = '#c28656'
      ctx.beginPath(); ctx.ellipse(-148, 38, 22, 26, -0.3, 0, Math.PI * 2); ctx.fill()
      ctx.beginPath(); ctx.ellipse(136, -64 + pull, 22, 26, 0.4, 0, Math.PI * 2); ctx.fill()
      break
    }

    // ---------------- 14. TIN TRUNK FULL OF LETTERS (নানু স্টাইল 1:1!) ----------------
    case 'prop_tin_trunk_letters': {
      // Open dark slate tin trunk interior
      ctx.fillStyle = '#363e45'
      ctx.beginPath(); ctx.roundRect(-195, -96, 390, 140, 10); ctx.fill()
      // Stacked blue envelopes inside trunk
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#6a9bc9' : '#5d8eba'
        ctx.fillRect(-162, -84 + i * 19, 324, 22)
        ctx.strokeStyle = '#477299'; ctx.lineWidth = 1.5
        ctx.beginPath(); ctx.moveTo(-162, -84 + i * 19); ctx.lineTo(0, -72 + i * 19); ctx.lineTo(162, -84 + i * 19); ctx.stroke()
      }
      // Red stamp peeking on front letter
      ctx.fillStyle = '#c45b4b'; ctx.fillRect(82, 8, 56, 22)
      // Front brushed steel trunk base & brass latch
      const steel = ctx.createLinearGradient(0, 24, 0, 106)
      steel.addColorStop(0, '#7c878e'); steel.addColorStop(1, '#5e686e')
      ctx.fillStyle = steel
      ctx.beginPath(); ctx.roundRect(-202, 24, 404, 82, 10); ctx.fill()
      ctx.fillStyle = '#c79b4b'; ctx.strokeStyle = '#5c451e'; ctx.lineWidth = 2
      ctx.beginPath(); ctx.roundRect(-28, 36, 56, 26, 5); ctx.fill(); ctx.stroke()
      break
    }

    // ---------------- 15. WRITING PAPER & PEN ----------------
    case 'prop_writing_paper_pen': {
      ctx.fillStyle = '#e8e3d3'
      ctx.beginPath(); ctx.roundRect(-165, -75, 310, 160, 8); ctx.fill()
      ctx.strokeStyle = '#545047'; ctx.lineWidth = 3
      ctx.beginPath(); ctx.moveTo(-130, -34); ctx.lineTo(105, -30); ctx.stroke()
      ctx.beginPath(); ctx.moveTo(-130, 0); ctx.lineTo(65, 3); ctx.stroke()
      ctx.beginPath(); ctx.moveTo(-130, 34); ctx.lineTo(-20, 35); ctx.stroke()
      // Fountain pen resting diagonally
      ctx.save()
      ctx.translate(78, -28)
      ctx.rotate(-0.68)
      ctx.fillStyle = '#1e2733'
      ctx.beginPath(); ctx.roundRect(-8, -75, 16, 128, 6); ctx.fill()
      ctx.fillStyle = '#d9b152'
      ctx.beginPath(); ctx.moveTo(-6, 53); ctx.lineTo(6, 53); ctx.lineTo(0, 74); ctx.closePath(); ctx.fill()
      ctx.restore()
      break
    }

    // ---------------- 16. RED BANGLADESHI POSTBOX ----------------
    case 'prop_postbox_bd': {
      ctx.fillStyle = '#262422'; ctx.fillRect(-92, 130, 184, 34)
      ctx.fillStyle = '#a8332c'
      ctx.beginPath(); ctx.roundRect(-82, -105, 164, 240, 16); ctx.fill()
      // Domed cast-iron top
      ctx.fillStyle = '#8c2721'
      ctx.beginPath(); ctx.arc(0, -105, 86, Math.PI, 0); ctx.fill()
      // Letter slot & white collection time card
      ctx.fillStyle = '#1c1615'; ctx.beginPath(); ctx.roundRect(-52, -72, 104, 18, 4); ctx.fill()
      ctx.fillStyle = '#ebe5d5'; ctx.fillRect(-38, -26, 76, 54)
      break
    }

    // ---------------- 17. BENGALI WALL CALENDAR ----------------
    case 'prop_wall_calendar': {
      ctx.strokeStyle = '#3b352e'; ctx.lineWidth = 3
      ctx.beginPath(); ctx.moveTo(-45, -105); ctx.lineTo(0, -135); ctx.lineTo(45, -105); ctx.stroke()
      ctx.fillStyle = '#ebe6d8'
      ctx.beginPath(); ctx.roundRect(-105, -105, 210, 230, 8); ctx.fill()
      ctx.fillStyle = '#b5382e'
      ctx.beginPath(); ctx.roundRect(-105, -105, 210, 56, [8, 8, 0, 0]); ctx.fill()
      ctx.fillStyle = '#ffffff'
      ctx.font = '700 28px "Hind Siliguri", sans-serif'
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
      ctx.fillText(txt || 'বৈশাখ ১৪৩৩', 0, -76)
      // Date grid dots
      ctx.fillStyle = '#5c564c'
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 5; c++) {
          ctx.fillRect(-78 + c * 36, -24 + r * 32, 20, 14)
        }
      }
      break
    }

    // ---------------- 18. FRAMED MEMORY PORTRAIT ----------------
    case 'prop_framed_photo': {
      ctx.fillStyle = '#4f3622'
      ctx.beginPath(); ctx.roundRect(-112, -140, 224, 275, 10); ctx.fill()
      ctx.fillStyle = '#758c99'
      ctx.fillRect(-88, -116, 176, 227)
      // Silhouette portrait inside frame
      ctx.fillStyle = '#c4966c'
      ctx.beginPath(); ctx.arc(0, -28, 36, 0, Math.PI * 2); ctx.fill()
      ctx.fillStyle = '#ebe5d8'
      ctx.beginPath(); ctx.arc(0, 84, 68, Math.PI, 0); ctx.fill()
      // Marigold garland curve draped over frame
      ctx.strokeStyle = '#e09b34'; ctx.lineWidth = 12; ctx.lineCap = 'round'
      ctx.beginPath(); ctx.moveTo(-104, -125); ctx.quadraticCurveTo(0, 45, 104, -125); ctx.stroke()
      break
    }

    // ---------------- 19. FOLDED RED-BORDER WHITE SAREE (মুনি স্টাইল 1:1!) ----------------
    case 'prop_folded_saree': {
      ctx.fillStyle = '#e6e1d3'
      ctx.beginPath(); ctx.ellipse(0, 0, 178, 72, 0, 0, Math.PI * 2); ctx.fill()
      ctx.save()
      ctx.beginPath(); ctx.ellipse(0, 0, 178, 72, 0, 0, Math.PI * 2); ctx.clip()
      ctx.strokeStyle = '#8f3832'; ctx.lineWidth = 7
      for (const sy of [-28, 0, 28]) {
        ctx.beginPath(); ctx.moveTo(-180, sy); ctx.lineTo(180, sy + 6); ctx.stroke()
      }
      ctx.restore()
      break
    }

    // ---------------- 20. PRAYER TASBIH BEADS (মুনি স্টাইল) ----------------
    case 'prop_tasbih_beads': {
      const swing = Math.sin(tt * 1.8) * 0.08
      ctx.rotate(swing)
      ctx.fillStyle = '#efe9d8'
      const N = 18
      for (let i = 0; i < N; i++) {
        const a = (i / N) * Math.PI * 2
        const bx = Math.sin(a) * 58
        const by = Math.cos(a) * 84 - 12
        ctx.beginPath(); ctx.arc(bx, by, 10.5, 0, Math.PI * 2); ctx.fill()
      }
      // Tassel
      ctx.strokeStyle = '#d4af53'; ctx.lineWidth = 5
      ctx.beginPath(); ctx.moveTo(0, 76); ctx.lineTo(0, 118); ctx.stroke()
      break
    }

    // ---------------- 21. RUTI ON STEEL PLATE (মুনি স্টাইল 1:1!) ----------------
    case 'prop_ruti_steel_plate': {
      // Old brushed steel plate rim & base
      ctx.fillStyle = '#b9c0c4'
      ctx.beginPath(); ctx.ellipse(0, 32, 182, 54, 0, 0, Math.PI * 2); ctx.fill()
      ctx.fillStyle = '#d6dce0'
      ctx.beginPath(); ctx.ellipse(0, 26, 152, 42, 0, 0, Math.PI * 2); ctx.fill()
      // Warm golden Bengali handmade ruti with roasted brown spots
      ctx.fillStyle = '#e6be7a'
      ctx.strokeStyle = '#b88b48'; ctx.lineWidth = 3
      ctx.beginPath(); ctx.ellipse(0, 8, 156, 46, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke()
      ctx.fillStyle = '#8c612c'
      for (const [sx, sy, rx, ry] of [[-55, 6, 16, 5], [-18, 16, 22, 6], [42, 2, 18, 5], [76, 15, 14, 4], [-10, -8, 14, 4]]) {
        ctx.beginPath(); ctx.ellipse(sx, sy, rx, ry, 0, 0, Math.PI * 2); ctx.fill()
      }
      // Rising soft steam wisps
      drawSteamWisps(ctx, 0, -24, tt)
      break
    }

    // ---------------- 22. BLUE-FLAME STOVE & TAWA (মুনি স্টাইল 1:1!) ----------------
    case 'prop_tawa_stove': {
      ctx.fillStyle = '#3d3934'
      ctx.beginPath(); ctx.roundRect(-145, 28, 290, 46, 8); ctx.fill()
      // Flickering blue gas burner flames
      for (let i = -5; i <= 5; i++) {
        const fh = 14 + Math.sin(tt * 16 + i) * 4
        ctx.fillStyle = '#4a89dc'
        ctx.beginPath(); ctx.ellipse(i * 18, 20, 5, fh, 0, 0, Math.PI * 2); ctx.fill()
      }
      // Cast-iron curved tawa pan + handle
      ctx.fillStyle = '#1f1d1b'
      ctx.beginPath(); ctx.ellipse(0, -6, 175, 24, 0, 0, Math.PI * 2); ctx.fill()
      ctx.strokeStyle = '#292623'; ctx.lineWidth = 12; ctx.lineCap = 'round'
      ctx.beginPath(); ctx.moveTo(165, -8); ctx.lineTo(235, -24); ctx.stroke()
      break
    }

    // ---------------- 23. STEAMING TEA CUP ----------------
    case 'prop_tea_cup': {
      // Handle
      ctx.strokeStyle = '#e5e2da'; ctx.lineWidth = 14
      ctx.beginPath(); ctx.arc(64, 24, 34, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke()
      // Ceramic white mug body & milk tea surface
      const mug = ctx.createLinearGradient(-68, 0, 68, 0)
      mug.addColorStop(0, '#f2efe9'); mug.addColorStop(1, '#cfc9be')
      ctx.fillStyle = mug
      ctx.beginPath(); ctx.roundRect(-68, -32, 136, 126, [6, 6, 22, 22]); ctx.fill()
      ctx.fillStyle = '#9e6338'
      ctx.beginPath(); ctx.ellipse(0, -28, 58, 14, 0, 0, Math.PI * 2); ctx.fill()
      drawSteamWisps(ctx, 0, -52, tt)
      break
    }

    // ---------------- 24. RICE & FRIED FISH PLATE ----------------
    case 'prop_rice_fish_plate': {
      ctx.fillStyle = '#c9d0d4'
      ctx.beginPath(); ctx.ellipse(0, 20, 176, 62, 0, 0, Math.PI * 2); ctx.fill()
      // Mound of warm white Bengali rice
      ctx.fillStyle = '#f5f2ea'
      ctx.beginPath(); ctx.ellipse(-38, 6, 98, 48, 0, 0, Math.PI * 2); ctx.fill()
      // Golden-brown fried Hilsa piece (মাছ ভাজা) & green chili
      ctx.fillStyle = '#9c4c24'
      ctx.beginPath(); ctx.ellipse(68, 18, 54, 28, 0.2, 0, Math.PI * 2); ctx.fill()
      ctx.fillStyle = '#d48b3b'
      ctx.beginPath(); ctx.ellipse(68, 18, 22, 11, 0.2, 0, Math.PI * 2); ctx.fill()
      ctx.strokeStyle = '#387034'; ctx.lineWidth = 9; ctx.lineCap = 'round'
      ctx.beginPath(); ctx.moveTo(-18, -28); ctx.quadraticCurveTo(10, -38, 36, -20); ctx.stroke()
      drawSteamWisps(ctx, -25, -36, tt)
      break
    }

    // ---------------- 25. SLEEPING CAT ON WOVEN MAT (মুনি স্টাইল 1:1!) ----------------
    case 'prop_sleeping_cat_mat': {
      // Brown woven shital-pati mat
      ctx.fillStyle = '#6b5335'
      ctx.beginPath(); ctx.ellipse(0, 34, 205, 48, 0, 0, Math.PI * 2); ctx.fill()
      // Curled sleeping white & charcoal cat (breathing gently)
      const br = 1 + Math.sin(tt * 2.1) * 0.025
      ctx.save()
      ctx.scale(br, br)
      ctx.fillStyle = '#ebe6d8'
      ctx.beginPath(); ctx.ellipse(-18, 10, 96, 42, 0, 0, Math.PI * 2); ctx.fill()
      ctx.fillStyle = '#242220'
      ctx.beginPath(); ctx.ellipse(-36, -4, 48, 22, -0.1, 0, Math.PI * 2); ctx.fill()
      // Head & closed peaceful eye
      ctx.fillStyle = '#ebe6d8'
      ctx.beginPath(); ctx.arc(68, 8, 34, 0, Math.PI * 2); ctx.fill()
      ctx.fillStyle = '#242220'
      ctx.beginPath(); ctx.arc(54, -8, 22, 0, Math.PI * 2); ctx.fill()
      ctx.fillStyle = '#e8b6b0'
      ctx.beginPath(); ctx.moveTo(76, -16); ctx.lineTo(96, -44); ctx.lineTo(98, -8); ctx.closePath(); ctx.fill()
      ctx.strokeStyle = '#242220'; ctx.lineWidth = 3
      ctx.beginPath(); ctx.arc(78, 14, 8, 0.2, Math.PI - 0.2); ctx.stroke()
      ctx.restore()
      break
    }

    // ---------------- 26. SPINNING CEILING FAN ----------------
    case 'prop_ceiling_fan': {
      ctx.fillStyle = '#c8c4b8'
      ctx.fillRect(-7, -96, 14, 58)
      const phase = Math.cos(tt * 14)
      ctx.fillStyle = '#dcd7ca'
      ctx.beginPath(); ctx.roundRect(-210 * Math.abs(phase) - 35, -36, 180 * Math.abs(phase) + 25, 14, 6); ctx.fill()
      ctx.beginPath(); ctx.roundRect(10, -36, 180 * Math.abs(phase) + 25, 14, 6); ctx.fill()
      ctx.fillStyle = '#b5afa0'
      ctx.beginPath(); ctx.ellipse(0, -30, 36, 16, 0, 0, Math.PI * 2); ctx.fill()
      break
    }

    // ---------------- 27. SMARTPHONE REC SCREEN (সিঁড়ি স্টাইল 1:1!) ----------------
    case 'prop_smartphone_rec': {
      ctx.fillStyle = '#14181f'
      ctx.strokeStyle = '#384352'; ctx.lineWidth = 6
      ctx.beginPath(); ctx.roundRect(-105, -190, 210, 380, 26); ctx.fill(); ctx.stroke()
      ctx.fillStyle = '#1f2733'
      ctx.beginPath(); ctx.roundRect(-91, -164, 182, 316, 14); ctx.fill()
      // Viewfinder gridlines
      ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.moveTo(-30, -164); ctx.lineTo(-30, 152)
      ctx.moveTo(30, -164); ctx.lineTo(30, 152)
      ctx.stroke()
      // Pulsing red REC indicator
      const blinkOn = Math.sin(tt * 6) > -0.3
      if (blinkOn) {
        ctx.fillStyle = '#e04843'
        ctx.beginPath(); ctx.arc(-48, -134, 7, 0, Math.PI * 2); ctx.fill()
      }
      ctx.fillStyle = '#e04843'
      ctx.font = '700 22px "Inter", sans-serif'
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle'
      ctx.fillText(txt || 'REC', -32, -134)
      // Red shutter record button
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4
      ctx.beginPath(); ctx.arc(0, 114, 24, 0, Math.PI * 2); ctx.stroke()
      ctx.fillStyle = '#d94841'
      ctx.beginPath(); ctx.arc(0, 114, 17, 0, Math.PI * 2); ctx.fill()
      break
    }

    // ---------------- 28. DUAL VOICE WAVEFORM CARD (সিঁড়ি স্টাইল 1:1!) ----------------
    case 'prop_dual_waveform': {
      ctx.fillStyle = 'rgba(20, 23, 28, 0.92)'
      ctx.strokeStyle = '#3a424d'; ctx.lineWidth = 3
      ctx.beginPath(); ctx.roundRect(-295, -105, 590, 210, 22); ctx.fill(); ctx.stroke()

      ctx.textAlign = 'left'; ctx.textBaseline = 'middle'
      ctx.font = '700 24px "Hind Siliguri", sans-serif'
      ctx.fillStyle = '#e87a58'
      ctx.fillText(txt || 'অচেনা কণ্ঠ (-০.৫ সে.)', -258, -62)
      ctx.fillStyle = '#f0b44c'
      ctx.fillText('ফয়সাল', -258, 22)

      // Animated waveform bars
      for (let i = 0; i < 28; i++) {
        const bx = -258 + i * 18.5
        const active1 = Math.sin(tt * 9 + i * 0.7) * 0.5 + 0.5
        const h1 = 6 + active1 * 22
        ctx.fillStyle = '#e87a58'
        ctx.fillRect(bx, -26 - h1 / 2, 11, h1)

        const active2 = Math.sin((tt - 0.5) * 9 + i * 0.7) * 0.5 + 0.5
        const h2 = 6 + active2 * 22
        ctx.fillStyle = '#f0b44c'
        ctx.fillRect(bx, 60 - h2 / 2, 11, h2)
      }
      break
    }

    // ---------------- 29. FOOTSTEP SHOE ON STEP 15 (সিঁড়ি স্টাইল 1:1!) ----------------
    case 'prop_footsteps_shoe': {
      // Red-oxide cement stair step
      ctx.fillStyle = '#8b4334'
      ctx.beginPath()
      ctx.moveTo(-195, 25); ctx.lineTo(195, 25); ctx.lineTo(215, 72); ctx.lineTo(-215, 72); ctx.closePath(); ctx.fill()
      ctx.fillStyle = '#4c2018'; ctx.fillRect(-215, 72, 430, 56)
      ctx.strokeStyle = '#b85f4d'; ctx.lineWidth = 4
      ctx.beginPath(); ctx.moveTo(-212, 72); ctx.lineTo(212, 72); ctx.stroke()
      // Eerie gold step number stencil ("১৫")
      ctx.fillStyle = '#f0b44c'
      ctx.font = '700 44px "Hind Siliguri", sans-serif'
      ctx.textAlign = 'right'; ctx.textBaseline = 'middle'
      ctx.fillText(txt || '১৫', 185, 100)
      // Trouser cuff & dark leather shoe stepping down
      const stepY = Math.min(0, -18 + tt * 36)
      ctx.save()
      ctx.translate(-25, stepY)
      ctx.fillStyle = '#26292e'; ctx.fillRect(-52, -110, 72, 96)
      ctx.fillStyle = '#1b1817'
      ctx.beginPath()
      ctx.moveTo(-56, -18); ctx.lineTo(24, -18); ctx.quadraticCurveTo(88, 6, 98, 34); ctx.lineTo(-60, 34); ctx.closePath()
      ctx.fill()
      ctx.restore()
      break
    }

    // ---------------- 30. TICKING WALL CLOCK ----------------
    case 'prop_wall_clock': {
      ctx.fillStyle = '#4a3524'
      ctx.beginPath(); ctx.arc(0, 0, 118, 0, Math.PI * 2); ctx.fill()
      ctx.fillStyle = '#efeae0'
      ctx.beginPath(); ctx.arc(0, 0, 98, 0, Math.PI * 2); ctx.fill()
      ctx.strokeStyle = '#2b2520'; ctx.lineWidth = 4
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2
        ctx.beginPath()
        ctx.moveTo(Math.sin(a) * 78, -Math.cos(a) * 78)
        ctx.lineTo(Math.sin(a) * 90, -Math.cos(a) * 90)
        ctx.stroke()
      }
      // Hour hand at 1:00, minute hand at 12, ticking red second hand
      ctx.lineCap = 'round'; ctx.lineWidth = 7
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(28, -48); ctx.stroke()
      ctx.lineWidth = 5
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -74); ctx.stroke()
      const secAngle = (Math.floor(tt * 2) / 60) * Math.PI * 2
      ctx.strokeStyle = '#c43e37'; ctx.lineWidth = 2.5
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(secAngle) * 80, -Math.cos(secAngle) * 80); ctx.stroke()
      ctx.fillStyle = '#2b2520'; ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill()
      break
    }

    // ---------------- 31. HEAVY PADLOCK & KEYS ----------------
    case 'prop_padlock_keys': {
      ctx.strokeStyle = '#8d969e'; ctx.lineWidth = 18
      ctx.beginPath(); ctx.arc(0, -48, 52, Math.PI, 0); ctx.stroke()
      const brass = ctx.createLinearGradient(-72, -48, 72, 95)
      brass.addColorStop(0, '#cfa64e'); brass.addColorStop(1, '#96722a')
      ctx.fillStyle = brass
      ctx.beginPath(); ctx.roundRect(-74, -48, 148, 136, 16); ctx.fill()
      ctx.fillStyle = '#2b2212'
      ctx.beginPath(); ctx.arc(0, 12, 13, 0, Math.PI * 2); ctx.fill()
      ctx.fillRect(-5, 16, 10, 32)
      break
    }

    // ---------------- 32. PLASTER CAST / BANDAGE ----------------
    case 'prop_broken_arm_sling': {
      ctx.fillStyle = '#ebe8df'
      ctx.strokeStyle = '#c9c4b6'; ctx.lineWidth = 3
      ctx.beginPath(); ctx.roundRect(-125, -42, 185, 84, 28); ctx.fill(); ctx.stroke()
      for (let bx = -85; bx <= 25; bx += 36) {
        ctx.beginPath(); ctx.moveTo(bx, -42); ctx.lineTo(bx - 12, 42); ctx.stroke()
      }
      // Red medical cross badge
      ctx.fillStyle = '#c9453e'
      ctx.fillRect(82, -10, 44, 14); ctx.fillRect(97, -25, 14, 44)
      break
    }

    // ---------------- 33. FLICKERING HANGING BULB (সিঁড়ি স্টাইল 1:1!) ----------------
    case 'prop_hanging_bulb': {
      const sway = Math.sin(tt * 1.5) * 0.08
      const flick = 0.72 + 0.28 * Math.sin(tt * 19 + Math.cos(tt * 7))
      ctx.rotate(sway)
      // Cord & socket
      ctx.strokeStyle = '#1c1a18'; ctx.lineWidth = 5
      ctx.beginPath(); ctx.moveTo(0, -180); ctx.lineTo(0, -45); ctx.stroke()
      ctx.fillStyle = '#38332c'; ctx.beginPath(); ctx.roundRect(-16, -48, 32, 28, 4); ctx.fill()
      // Warm tungsten radial glow
      const g = ctx.createRadialGradient(0, 12, 8, 0, 12, 135)
      g.addColorStop(0, `rgba(255, 232, 152, ${0.85 * flick})`)
      g.addColorStop(0.4, `rgba(240, 180, 76, ${0.32 * flick})`)
      g.addColorStop(1, 'rgba(240, 180, 76, 0)')
      ctx.fillStyle = g
      ctx.beginPath(); ctx.arc(0, 12, 135, 0, Math.PI * 2); ctx.fill()
      // Glass bulb
      ctx.fillStyle = `rgba(255, 224, 128, ${0.9 * flick})`
      ctx.beginPath(); ctx.arc(0, 14, 34, 0, Math.PI * 2); ctx.fill()
      break
    }

    // ---------------- 34. HURRICANE LANTERN (HARIKEN) ----------------
    case 'prop_hurricane_lantern': {
      const flick = 0.8 + 0.2 * Math.sin(tt * 14)
      const g = ctx.createRadialGradient(0, 4, 8, 0, 4, 130)
      g.addColorStop(0, `rgba(255, 212, 118, ${0.72 * flick})`)
      g.addColorStop(1, 'rgba(240, 168, 60, 0)')
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 4, 130, 0, Math.PI * 2); ctx.fill()
      // Rusted tin lantern frame, glass chimney & flame
      ctx.fillStyle = '#5c3c28'
      ctx.beginPath(); ctx.roundRect(-62, 74, 124, 46, 12); ctx.fill()
      ctx.beginPath(); ctx.roundRect(-46, -98, 92, 28, 8); ctx.fill()
      ctx.fillStyle = 'rgba(255, 236, 190, 0.28)'
      ctx.beginPath(); ctx.ellipse(0, -10, 48, 82, 0, 0, Math.PI * 2); ctx.fill()
      ctx.fillStyle = '#ffbe42'
      ctx.beginPath()
      ctx.moveTo(0, -32); ctx.quadraticCurveTo(18, 12, 0, 32); ctx.quadraticCurveTo(-18, 12, 0, -32); ctx.fill()
      ctx.strokeStyle = '#422b1c'; ctx.lineWidth = 6
      ctx.beginPath(); ctx.arc(0, -10, 74, -Math.PI * 0.82, Math.PI * 0.82); ctx.stroke()
      ctx.beginPath(); ctx.arc(0, -10, 74, Math.PI * 0.18, Math.PI * 1.82); ctx.stroke()
      break
    }

    // ---------------- 35. BLACK BENGALI UMBRELLA ----------------
    case 'prop_black_umbrella': {
      ctx.strokeStyle = '#5c4028'; ctx.lineWidth = 9; ctx.lineCap = 'round'
      ctx.beginPath(); ctx.moveTo(0, -135); ctx.lineTo(0, 125); ctx.arc(-18, 125, 18, 0, Math.PI); ctx.stroke()
      ctx.fillStyle = '#1f2226'
      ctx.beginPath()
      ctx.moveTo(-185, -18)
      ctx.quadraticCurveTo(0, -175, 185, -18)
      ctx.quadraticCurveTo(120, -42, 62, -16)
      ctx.quadraticCurveTo(0, -42, -62, -16)
      ctx.quadraticCurveTo(-120, -42, -185, -18)
      ctx.closePath(); ctx.fill()
      break
    }

    // ---------------- 37. BANGLADESH RAILWAY / BUS TICKET ----------------
    case 'prop_train_ticket': {
      ctx.fillStyle = '#e5dbb8'
      ctx.beginPath(); ctx.roundRect(-165, -78, 330, 156, 10); ctx.fill()
      ctx.fillStyle = '#336b4f'; ctx.fillRect(-165, -78, 330, 40)
      ctx.fillStyle = '#ffffff'; ctx.font = '700 22px "Hind Siliguri", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
      ctx.fillText('বাংলাদেশ রেলওয়ে', 0, -58)
      ctx.fillStyle = '#24221e'; ctx.font = '700 28px "Hind Siliguri", sans-serif'
      ctx.fillText(txt || 'ঢাকা ➔ চট্টগ্রাম', 0, 10)
      ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = 2.5; ctx.setLineDash([6, 5])
      ctx.beginPath(); ctx.moveTo(96, -34); ctx.lineTo(96, 72); ctx.stroke(); ctx.setLineDash([])
      break
    }

    // ---------------- 38. CRIMSON GOLD WEDDING CARD ----------------
    case 'prop_wedding_card': {
      ctx.fillStyle = '#8f2226'
      ctx.strokeStyle = '#d9b152'; ctx.lineWidth = 6
      ctx.beginPath(); ctx.roundRect(-135, -102, 270, 204, 14); ctx.fill(); ctx.stroke()
      ctx.strokeStyle = '#e8c76b'; ctx.lineWidth = 2.5
      ctx.beginPath(); ctx.roundRect(-118, -86, 236, 172, 8); ctx.stroke()
      ctx.fillStyle = '#f5d984'; ctx.font = '700 34px "Hind Siliguri", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
      ctx.fillText(txt || 'শুভ বিবাহ', 0, -12)
      ctx.fillStyle = '#e8c76b'; ctx.fillRect(-55, 22, 110, 4)
      break
    }

    // ---------------- 39. BENGALI MORNING NEWSPAPER ----------------
    case 'prop_newspaper': {
      ctx.fillStyle = '#d9d4c5'
      ctx.beginPath(); ctx.roundRect(-155, -118, 310, 236, 6); ctx.fill()
      ctx.fillStyle = '#24221f'; ctx.font = '700 28px "Hind Siliguri", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
      ctx.fillText(txt || 'আজকের খবর', 0, -82)
      ctx.fillRect(-132, -58, 264, 4)
      ctx.fillStyle = '#6c7378'; ctx.fillRect(-132, -40, 126, 86)
      ctx.fillStyle = '#47443d'
      for (let i = 0; i < 4; i++) ctx.fillRect(12, -36 + i * 22, 118, 10)
      for (let i = 0; i < 3; i++) ctx.fillRect(-132, 62 + i * 16, 264, 8)
      break
    }

    // ---------------- 40. SPINNING ELECTRIC METER ----------------
    case 'prop_electric_meter': {
      ctx.fillStyle = '#4f565c'
      ctx.beginPath(); ctx.roundRect(-110, -135, 220, 270, 16); ctx.fill()
      ctx.fillStyle = '#1b1f24'
      ctx.beginPath(); ctx.roundRect(-84, -96, 168, 130, 8); ctx.fill()
      ctx.fillStyle = '#e8e2d3'; ctx.fillRect(-68, -76, 136, 42)
      ctx.fillStyle = '#1b1f24'; ctx.font = '700 26px "JetBrains Mono", monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
      ctx.fillText(txt || '০৪৮২', 0, -55)
      // Spinning aluminum meter disc mark
      const spinX = Math.sin(tt * 5) * 44
      ctx.fillStyle = '#636c75'; ctx.fillRect(-52, 2, 104, 14)
      ctx.fillStyle = '#d94841'; ctx.fillRect(spinX - 6, 2, 12, 14)
      break
    }

    // ---------------- 41. FLICKERING CANDLE / CLAY DIYA ----------------
    case 'prop_diya_candle': {
      const f = 0.84 + 0.16 * Math.sin(tt * 15)
      const g = ctx.createRadialGradient(0, -45, 5, 0, -45, 115)
      g.addColorStop(0, `rgba(255, 214, 118, ${0.78 * f})`); g.addColorStop(1, 'rgba(255, 175, 64, 0)')
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -45, 115, 0, Math.PI * 2); ctx.fill()
      // Wax candle & terracotta base
      ctx.fillStyle = '#f0ebe0'; ctx.beginPath(); ctx.roundRect(-24, -18, 48, 118, 8); ctx.fill()
      ctx.fillStyle = '#8f472e'; ctx.beginPath(); ctx.ellipse(0, 98, 62, 22, 0, 0, Math.PI * 2); ctx.fill()
      // Teardrop flame
      ctx.fillStyle = '#ffbe3d'
      ctx.beginPath(); ctx.moveTo(0, -78 - f * 6); ctx.quadraticCurveTo(18, -32, 0, -18); ctx.quadraticCurveTo(-18, -32, 0, -78 - f * 6); ctx.fill()
      break
    }

    // ---------------- 42. STEAMING ROADSIDE TEA KETTLE ----------------
    case 'prop_kettli_teapot': {
      ctx.strokeStyle = '#6b737a'; ctx.lineWidth = 14; ctx.lineCap = 'round'
      ctx.beginPath(); ctx.arc(0, -34, 82, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke()
      // Spout
      ctx.strokeStyle = '#9aa3ab'; ctx.lineWidth = 18
      ctx.beginPath(); ctx.moveTo(-78, 22); ctx.lineTo(-142, -32); ctx.stroke()
      // Aluminum kettle body
      ctx.fillStyle = '#b4bdc4'
      ctx.beginPath(); ctx.roundRect(-92, -32, 184, 116, 28); ctx.fill()
      ctx.fillStyle = '#8b949c'; ctx.beginPath(); ctx.ellipse(0, -32, 54, 14, 0, 0, Math.PI * 2); ctx.fill()
      ctx.fillStyle = '#2d2824'; ctx.beginPath(); ctx.arc(0, -46, 12, 0, Math.PI * 2); ctx.fill()
      drawSteamWisps(ctx, -142, -52, tt)
      break
    }

    // ---------------- 43. BRASS KEY BUNCH ----------------
    case 'prop_key_bunch': {
      const sway = Math.sin(tt * 2.2) * 0.08
      ctx.rotate(sway)
      ctx.strokeStyle = '#d4aa4f'; ctx.lineWidth = 10
      ctx.beginPath(); ctx.arc(0, -68, 34, 0, Math.PI * 2); ctx.stroke()
      for (const [ang, col] of [[-0.25, '#c79c42'], [0.05, '#b8c0c7'], [0.32, '#cfa74e']] as const) {
        ctx.save()
        ctx.translate(0, -34)
        ctx.rotate(ang)
        ctx.fillStyle = col
        ctx.beginPath(); ctx.arc(0, 18, 20, 0, Math.PI * 2); ctx.fill()
        ctx.fillRect(-6, 30, 12, 86)
        ctx.fillRect(6, 86, 16, 10); ctx.fillRect(6, 104, 12, 10)
        ctx.restore()
      }
      break
    }

    // ---------------- 44. EMERGENCY AMBULANCE SIREN ----------------
    case 'prop_ambulance_siren': {
      const flash = Math.sin(tt * 11) > 0
      const g = ctx.createRadialGradient(0, -16, 10, 0, -16, 130)
      g.addColorStop(0, flash ? 'rgba(229, 68, 68, 0.72)' : 'rgba(59, 130, 246, 0.72)')
      g.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -16, 130, 0, Math.PI * 2); ctx.fill()
      ctx.fillStyle = flash ? '#e0413c' : '#3578d4'
      ctx.beginPath(); ctx.roundRect(-64, -78, 128, 105, [48, 48, 8, 8]); ctx.fill()
      ctx.fillStyle = '#262b30'
      ctx.beginPath(); ctx.roundRect(-84, 24, 168, 36, 8); ctx.fill()
      break
    }

    // ---------------- 45. FULL WIDE SIDE-PROFILE RICKSHAW ----------------
    case 'prop_rickshaw_wide': {
      const rot = tt * 4.2
      const bounce = Math.sin(tt * 9.5) * 3
      // Scrolling asphalt road dashes beneath wheels
      ctx.strokeStyle = 'rgba(220, 200, 145, 0.35)'
      ctx.lineWidth = 6
      for (let i = -2; i <= 2; i++) {
        const rx = ((i * 180 - tt * 160) % 720 + 720) % 720 - 360
        ctx.beginPath(); ctx.moveTo(rx, 185); ctx.lineTo(rx + 68, 185); ctx.stroke()
      }
      ctx.save(); ctx.translate(0, bounce)
      // Back & front large spoked wheels
      drawSpokedWheel(ctx, -185, 92, 86, rot)
      drawSpokedWheel(ctx, 215, 96, 82, rot)
      // Chassis frame connecting front fork to rear passenger carriage
      ctx.strokeStyle = '#1b1f24'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.lineJoin = 'round'
      ctx.beginPath()
      ctx.moveTo(-185, 92); ctx.lineTo(-30, 88); ctx.lineTo(135, -32); ctx.lineTo(215, 96)
      ctx.moveTo(75, 88); ctx.lineTo(52, -78) // saddle stem
      ctx.moveTo(135, -32); ctx.lineTo(118, -110); ctx.lineTo(94, -112) // handlebars
      ctx.stroke()
      // Front puller saddle
      ctx.fillStyle = '#382519'
      ctx.beginPath(); ctx.roundRect(22, -92, 62, 18, 9); ctx.fill()
      // Painted back art panel & footrest carriage
      ctx.fillStyle = '#a8342e'
      ctx.beginPath(); ctx.roundRect(-248, -18, 178, 108, 12); ctx.fill()
      ctx.fillStyle = '#e2b548'
      ctx.beginPath(); ctx.roundRect(-236, -6, 154, 84, 8); ctx.fill()
      ctx.fillStyle = '#25614a'
      ctx.beginPath(); ctx.arc(-159, 36, 26, 0, Math.PI * 2); ctx.fill()
      // Deep crimson seat cushion + tall black/teal accordion hood canopy
      ctx.fillStyle = '#631d21'
      ctx.beginPath(); ctx.roundRect(-220, -48, 158, 34, 10); ctx.fill()
      ctx.fillStyle = '#19362f'
      ctx.beginPath()
      ctx.moveTo(-252, -16)
      ctx.bezierCurveTo(-266, -196, -86, -210, -46, -124)
      ctx.lineTo(-92, -32)
      ctx.closePath(); ctx.fill()
      ctx.strokeStyle = '#d9b25f'; ctx.lineWidth = 5
      ctx.beginPath(); ctx.moveTo(-244, -18); ctx.bezierCurveTo(-254, -176, -104, -190, -54, -116); ctx.stroke()
      ctx.restore()
      break
    }

    // ---------------- 46. OLD TORN ৳100 NOTE WITH SCOTCH TAPE ----------------
    case 'prop_100_taka_torn': {
      // Warm yellow lamppost spotlight glow behind note
      const spot = ctx.createRadialGradient(0, -10, 18, 0, 0, 210)
      spot.addColorStop(0, 'rgba(255, 224, 130, 0.36)')
      spot.addColorStop(1, 'rgba(255, 224, 130, 0)')
      ctx.fillStyle = spot
      ctx.beginPath(); ctx.arc(0, 0, 210, 0, Math.PI * 2); ctx.fill()

      ctx.save()
      ctx.rotate(-0.04 + Math.sin(tt * 1.8) * 0.015)
      // Paper base with clipped torn top-right corner
      ctx.fillStyle = '#dfd5be'
      ctx.beginPath()
      ctx.moveTo(-170, -86); ctx.lineTo(132, -86); ctx.lineTo(148, -64); ctx.lineTo(170, -52)
      ctx.lineTo(170, 86); ctx.lineTo(-170, 86); ctx.closePath(); ctx.fill()

      // Aged violet-magenta 100 Taka inner print
      ctx.fillStyle = '#7b435c'
      ctx.beginPath()
      ctx.moveTo(-154, -72); ctx.lineTo(124, -72); ctx.lineTo(154, -44)
      ctx.lineTo(154, 72); ctx.lineTo(-154, 72); ctx.closePath(); ctx.fill()

      // Inner ornamental frame + watermark oval
      ctx.strokeStyle = '#52283a'; ctx.lineWidth = 3
      ctx.strokeRect(-142, -60, 284, 120)
      ctx.fillStyle = 'rgba(246, 232, 200, 0.25)'
      ctx.beginPath(); ctx.ellipse(-56, 0, 38, 46, 0, 0, Math.PI * 2); ctx.fill()

      // Center fold crease shadow
      ctx.fillStyle = 'rgba(20, 12, 16, 0.22)'
      ctx.fillRect(-3, -84, 6, 168)

      // Denomination typography
      ctx.fillStyle = '#f8f0dc'
      ctx.font = '700 48px "Hind Siliguri", sans-serif'
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
      ctx.fillText(txt || '৳১০০', 48, 2)

      // Translucent shiny SCOTCH TAPE patched diagonally over the torn corner!
      ctx.save()
      ctx.translate(142, -62)
      ctx.rotate(0.72)
      ctx.fillStyle = 'rgba(255, 248, 205, 0.56)'
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)'
      ctx.lineWidth = 1.6
      ctx.fillRect(-46, -20, 92, 40)
      ctx.strokeRect(-46, -20, 92, 40)
      // Specular glint stripe on tape
      ctx.fillStyle = 'rgba(255, 255, 255, 0.35)'
      ctx.fillRect(-38, -14, 76, 6)
      ctx.restore()
      ctx.restore()
      break
    }

    // ---------------- 47. VINTAGE SPECTACLES CASE (CLOSED) ----------------
    case 'prop_glasses_case_closed': {
      const tremble = Math.sin(tt * 28) * 1.6
      ctx.translate(tremble, 0)
      ctx.fillStyle = '#3d281c'
      ctx.beginPath(); ctx.roundRect(-146, -54, 292, 108, 36); ctx.fill()
      ctx.strokeStyle = '#24150d'; ctx.lineWidth = 4
      ctx.beginPath(); ctx.roundRect(-146, -54, 292, 108, 36); ctx.stroke()
      // Hinged center clasp seam & antique brass tab
      ctx.strokeStyle = '#6b4d37'; ctx.lineWidth = 3
      ctx.beginPath(); ctx.moveTo(-132, 2); ctx.lineTo(132, 2); ctx.stroke()
      ctx.fillStyle = '#bfa054'
      ctx.beginPath(); ctx.roundRect(-26, -12, 52, 24, 6); ctx.fill()
      break
    }

    // ---------------- 48. OPEN VELVET GLASSES CASE (EMPTY NOTE SLOT) ----------------
    case 'prop_glasses_case_open': {
      // Upper open lid with glasses resting safely on crimson velvet
      ctx.save()
      ctx.translate(0, -56)
      ctx.fillStyle = '#3b261a'
      ctx.beginPath(); ctx.roundRect(-164, -84, 328, 128, 32); ctx.fill()
      ctx.fillStyle = '#5c1f24'
      ctx.beginPath(); ctx.roundRect(-150, -72, 300, 104, 24); ctx.fill()
      // Dada's vintage round wire spectacles inside lid
      ctx.strokeStyle = '#d6bf86'; ctx.lineWidth = 5
      ctx.fillStyle = 'rgba(215, 232, 245, 0.16)'
      for (const sx of [-48, 48]) {
        ctx.beginPath(); ctx.arc(sx, -20, 32, 0, Math.PI * 2); ctx.fill(); ctx.stroke()
      }
      ctx.beginPath(); ctx.moveTo(-16, -20); ctx.lineTo(16, -20); ctx.stroke()
      ctx.restore()

      // Lower open base: EMPTY folded pocket under glasses where the note used to be!
      ctx.save()
      ctx.translate(0, 68)
      ctx.fillStyle = '#2e1d14'
      ctx.beginPath(); ctx.roundRect(-164, -58, 328, 122, 30); ctx.fill()
      ctx.fillStyle = '#47181c'
      ctx.beginPath(); ctx.roundRect(-150, -46, 300, 98, 22); ctx.fill()
      // Ghostly dashed outline indicating the missing 100 Taka note!
      ctx.setLineDash([8, 6])
      ctx.strokeStyle = 'rgba(244, 185, 66, 0.55)'
      ctx.lineWidth = 2.5
      ctx.strokeRect(-108, -28, 216, 62)
      ctx.setLineDash([])
      ctx.fillStyle = 'rgba(255, 232, 185, 0.65)'
      ctx.font = '600 22px "Hind Siliguri", sans-serif'
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
      ctx.fillText(txt || 'নোটটা নেই...', 0, 3)
      ctx.restore()
      break
    }

    // ---------------- 49. HEAVY OFFICE SHOULDER BAG ----------------
    case 'prop_shoulder_bag': {
      // Shoulder strap arch
      ctx.strokeStyle = '#291e16'; ctx.lineWidth = 14
      ctx.beginPath(); ctx.arc(0, -46, 64, Math.PI, 0); ctx.stroke()
      // Bag body & heavy flap
      ctx.fillStyle = '#473628'
      ctx.beginPath(); ctx.roundRect(-108, -42, 216, 152, 16); ctx.fill()
      ctx.fillStyle = '#33251a'
      ctx.beginPath(); ctx.roundRect(-112, -46, 224, 72, [16, 16, 30, 30]); ctx.fill()
      // Straps & brass buckles
      ctx.fillStyle = '#c49d56'
      ctx.fillRect(-68, 10, 22, 24); ctx.fillRect(46, 10, 22, 24)
      break
    }

    // ---------------- 36. STORY INSERT LABEL PILL ----------------
    case 'prop_caption_pill':
    default: {
      drawInsertLabelPill(ctx, txt || label || 'গল্পের নোট', 0, 0)
      ctx.restore()
      ctx.restore()
      return
    }
  }

  ctx.restore() // end drop-shadow

  // Optional Reference-Style Insert Label Pill underneath the prop (like "পুরোনো স্টিলের প্লেট" / "৪০ বছরের চিঠি")
  if (label) {
    drawInsertLabelPill(ctx, label, 0, def.h * 0.46)
  }

  ctx.restore()
}

function drawSpokedWheel(ctx: Ctx, cx: number, cy: number, r: number, angle: number) {
  ctx.save()
  ctx.translate(cx, cy)
  ctx.rotate(angle)
  ctx.strokeStyle = '#aeb6bd'; ctx.lineWidth = 1.8
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI
    ctx.beginPath()
    ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r)
    ctx.lineTo(-Math.cos(a) * r, -Math.sin(a) * r)
    ctx.stroke()
  }
  ctx.strokeStyle = '#1b1d20'; ctx.lineWidth = 9
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke()
  ctx.fillStyle = '#7c858c'; ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill()
  ctx.restore()
}

function drawSolidWheel(ctx: Ctx, cx: number, cy: number, r: number, angle: number) {
  ctx.save()
  ctx.translate(cx, cy)
  ctx.rotate(angle)
  ctx.fillStyle = '#181a1d'; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill()
  ctx.fillStyle = '#8e979e'; ctx.beginPath(); ctx.arc(0, 0, r * 0.52, 0, Math.PI * 2); ctx.fill()
  ctx.strokeStyle = '#2d3238'; ctx.lineWidth = 3
  ctx.beginPath(); ctx.moveTo(-r * 0.45, 0); ctx.lineTo(r * 0.45, 0); ctx.stroke()
  ctx.restore()
}

function drawSingleTakaNote(ctx: Ctx, mainCol: string, darkCol: string, denom: string) {
  ctx.fillStyle = '#ebe5d5'
  ctx.beginPath(); ctx.roundRect(-145, -72, 290, 144, 10); ctx.fill()
  ctx.fillStyle = mainCol
  ctx.beginPath(); ctx.roundRect(-133, -60, 266, 120, 6); ctx.fill()
  ctx.strokeStyle = darkCol; ctx.lineWidth = 3
  ctx.beginPath(); ctx.roundRect(-124, -51, 248, 102, 4); ctx.stroke()
  // Watermark oval & denomination text
  ctx.fillStyle = 'rgba(255, 248, 232, 0.24)'
  ctx.beginPath(); ctx.ellipse(-42, 0, 34, 42, 0, 0, Math.PI * 2); ctx.fill()
  ctx.fillStyle = '#fff8e8'
  ctx.font = '700 38px "Hind Siliguri", sans-serif'
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  ctx.fillText(denom, 46, 2)
}

function drawSteamWisps(ctx: Ctx, cx: number, baseY: number, tt: number) {
  ctx.save()
  for (let i = 0; i < 3; i++) {
    const prog = ((tt * 0.55 + i * 0.33) % 1)
    const y = baseY - prog * 56
    const x = cx + (i - 1) * 26 + Math.sin(tt * 3 + i) * 7
    ctx.globalAlpha = Math.sin(prog * Math.PI) * 0.36
    ctx.fillStyle = '#f5f2eb'
    ctx.beginPath(); ctx.arc(x, y, 10 + prog * 12, 0, Math.PI * 2); ctx.fill()
  }
  ctx.restore()
}

function drawInsertLabelPill(ctx: Ctx, text: string, cx: number, cy: number) {
  ctx.save()
  ctx.font = '600 26px "Hind Siliguri", sans-serif'
  const tw = ctx.measureText(text).width
  const pw = tw + 48, ph = 52
  ctx.fillStyle = 'rgba(24, 22, 18, 0.82)'
  ctx.strokeStyle = 'rgba(240, 215, 165, 0.26)'
  ctx.lineWidth = 1.5
  ctx.beginPath(); ctx.roundRect(cx - pw / 2, cy - ph / 2, pw, ph, 26); ctx.fill(); ctx.stroke()
  ctx.fillStyle = '#efe9dc'
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  ctx.fillText(text, cx, cy + 1)
  ctx.restore()
}

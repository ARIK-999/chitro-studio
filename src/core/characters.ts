// Procedural 2D Cut-Paper & Gouache Bengali Character & Environment Engine
// Exact 1:1 visual aesthetic matching "সিঁড়ি (ইশরাক আহমেদ)", "নানু", and "মুনি".
import type { CharacterClipData, CharacterExpression, CharacterGesture, CharacterHeldItem, CharacterPose, EnvironmentClipData } from './types'

type Ctx = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D

export type OutfitKind =
  | 'office_shirt'
  | 'panjabi'
  | 'saree_anchal'
  | 'salwar_braid'
  | 'saree_modern'
  | 'kid_tee'
  | 'school_uniform'
  | 'doctor_coat'
  | 'hijab_modest'
  | 'fatua_gamcha'
  | 'guard_uniform'
  | 'frock_girl'
  | 'cat_bw'
  | 'cat_tabby'
  | 'police_uniform'
  | 'bridal_saree'
  | 'waistcoat_panjabi'

export interface CharacterRigDef {
  id: string
  name: string
  nameBn: string
  gender: 'male' | 'female' | 'animal'
  ageGroup: 'young' | 'adult' | 'middle' | 'elder' | 'teen' | 'child' | 'pet'
  description: string
  skinLight: string
  skinMid: string
  skinShadow: string
  hairColor: string
  outfitMain: string
  outfitDark: string
  outfitAccent?: string
  outfitKind: OutfitKind
  headwear?: 'tupi' | 'guard_cap' | 'hijab' | 'pigtails'
  hasGlasses?: boolean
  hasStubble?: boolean
  hasMustache?: boolean
  hasBeard?: boolean
  hasWatch?: boolean
  hasShawl?: boolean
  isShadow?: boolean
  keywords: string[]
}

export const CHARACTER_RIGS: CharacterRigDef[] = [
  // --- 1..8 Original Cast ---
  {
    id: 'char_faysal',
    name: 'Faysal (Adult Man, 27)',
    nameBn: 'ফয়সাল (তরুণ অফিস যুবক)',
    gender: 'male',
    ageGroup: 'adult',
    description: 'Slate-teal collared shirt, rolled sleeves, wristwatch, subtle stubble (সিঁড়ি স্টাইল)',
    skinLight: '#d29664',
    skinMid: '#c18352',
    skinShadow: '#9e6236',
    hairColor: '#1a1514',
    outfitMain: '#3a5c66',
    outfitDark: '#263f47',
    outfitKind: 'office_shirt',
    hasStubble: true,
    hasWatch: true,
    keywords: ['ফয়সাল', 'ফয়সাল', 'ছেলে', 'যুবক', 'অফিস', 'ভাই', 'স্বামী', 'man', 'faysal']
  },
  {
    id: 'char_turya',
    name: 'Turya (Young Man / Panjabi, 22)',
    nameBn: 'তূর্য (পাঞ্জাবি পরা তরুণ)',
    gender: 'male',
    ageGroup: 'young',
    description: 'Deep slate-blue Bengali Panjabi, clean face, expressive eyes (নানু স্টাইল)',
    skinLight: '#d59b6a',
    skinMid: '#c38757',
    skinShadow: '#a0663b',
    hairColor: '#171413',
    outfitMain: '#355269',
    outfitDark: '#233849',
    outfitKind: 'panjabi',
    keywords: ['তূর্য', 'নাতি', 'কবি', 'লেখক', 'তরুণ', 'পাঞ্জাবি', 'turya', 'grandson']
  },
  {
    id: 'char_friend_glasses',
    name: 'Arif (Friend with Glasses, 28)',
    nameBn: 'আরিফ (চশমা পরা বন্ধু)',
    gender: 'male',
    ageGroup: 'adult',
    description: 'Olive-green tee, round wire-frame glasses, warm friendly face',
    skinLight: '#cf9362',
    skinMid: '#bc7f4f',
    skinShadow: '#995f35',
    hairColor: '#1b1615',
    outfitMain: '#5d714b',
    outfitDark: '#435335',
    outfitKind: 'kid_tee',
    hasGlasses: true,
    hasStubble: true,
    keywords: ['বন্ধু', 'আরিফ', 'সহকর্মী', 'চশমা', 'friend']
  },
  {
    id: 'char_maya',
    name: 'Maya (Young Woman / Braid, 21)',
    nameBn: 'মায়া (বেণি করা তরুণী)',
    gender: 'female',
    ageGroup: 'young',
    description: 'Emerald-teal kameez with mustard dupatta & side braid (মুনি স্টাইল)',
    skinLight: '#d89e6e',
    skinMid: '#c58959',
    skinShadow: '#a36b3e',
    hairColor: '#181312',
    outfitMain: '#3b7563',
    outfitDark: '#285446',
    outfitAccent: '#e2b548',
    outfitKind: 'salwar_braid',
    keywords: ['মায়া', 'মায়া', 'মেয়ে', 'মেয়ে', 'বোন', 'তরুণী', 'বান্ধবী', 'girl', 'woman', 'sister']
  },
  {
    id: 'char_rupa',
    name: 'Rupa (Mother / Saree, 36)',
    nameBn: 'রূপা (মা / শাড়ি পরা নারী)',
    gender: 'female',
    ageGroup: 'adult',
    description: 'Terracotta-maroon cotton saree with cream border & bindi',
    skinLight: '#d79d6c',
    skinMid: '#c48757',
    skinShadow: '#9f663a',
    hairColor: '#181312',
    outfitMain: '#8c3d35',
    outfitDark: '#632822',
    outfitAccent: '#eadec9',
    outfitKind: 'saree_modern',
    keywords: ['মা', 'আম্মা', 'ভাবি', 'স্ত্রী', 'বউ', 'রূপা', 'খালা', 'ফুপু', 'mother', 'wife', 'aunt']
  },
  {
    id: 'char_nanu',
    name: 'Nanu (Grandmother / White Saree, 68)',
    nameBn: 'নানু / দাদি (সাদা লাল-পাড় শাড়ি)',
    gender: 'female',
    ageGroup: 'elder',
    description: 'Cream-white cotton saree with red border draped over head, silver hair & round glasses (নানু/মুনি স্টাইল)',
    skinLight: '#cba07c',
    skinMid: '#b68964',
    skinShadow: '#936a48',
    hairColor: '#d8d5ce',
    outfitMain: '#ebe6d8',
    outfitDark: '#cfc8b4',
    outfitAccent: '#8d332e',
    outfitKind: 'saree_anchal',
    hasGlasses: true,
    keywords: ['নানু', 'নানী', 'দাদি', 'দাদী', 'বুড়ি', 'বৃদ্ধা', 'ঠাকুমা', 'nanu', 'grandma']
  },
  {
    id: 'char_child_boy',
    name: 'Rohan (Child Boy, 9)',
    nameBn: 'রোহান (ছোট ছেলে - ৯ বছর)',
    gender: 'male',
    ageGroup: 'child',
    description: '9-year-old Bengali boy in brick-red home t-shirt',
    skinLight: '#d89f6f',
    skinMid: '#c58a5a',
    skinShadow: '#a36b3f',
    hairColor: '#1b1615',
    outfitMain: '#b55642',
    outfitDark: '#873b2b',
    outfitKind: 'kid_tee',
    keywords: ['ছোটবেলা', 'শিশু', 'বাচ্চা', 'খোকা', 'ছোট ছেলে', 'রোহান', 'child', 'kid']
  },
  {
    id: 'char_cat_muni',
    name: 'Muni (Storybook Cat)',
    nameBn: 'মুনি (সাদা-কালো বিড়াল)',
    gender: 'animal',
    ageGroup: 'pet',
    description: 'Cream & charcoal Bengali house cat with big golden-green eyes (মুনি স্টাইল)',
    skinLight: '#f5f0df',
    skinMid: '#e5dec8',
    skinShadow: '#2b2927',
    hairColor: '#252321',
    outfitMain: '#f5f0df',
    outfitDark: '#2b2927',
    outfitKind: 'cat_bw',
    keywords: ['বিড়াল', 'বিড়াল', 'মুনি', 'ছানা', 'cat', 'kitten', 'muni']
  },

  // --- 9..20 NEW DIVERSE BENGALI CAST (12 New Characters across all ages & roles) ---
  {
    id: 'char_dada',
    name: 'Dada / Nana (Grandfather, 72)',
    nameBn: 'দাদা / নানা (বৃদ্ধ - ৭২ বছর)',
    gender: 'male',
    ageGroup: 'elder',
    description: 'Silver hair, white beard & mustache, round glasses, cream Panjabi with warm brown shawl',
    skinLight: '#c79872',
    skinMid: '#b2825c',
    skinShadow: '#8e6241',
    hairColor: '#dcd9d0',
    outfitMain: '#e8e2d3',
    outfitDark: '#cbc3b0',
    outfitAccent: '#6b4c38',
    outfitKind: 'panjabi',
    hasGlasses: true,
    hasMustache: true,
    hasBeard: true,
    hasShawl: true,
    keywords: ['দাদা', 'নানা', 'দাদু', 'বৃদ্ধ', 'বুড়ো', 'বয়স্ক', 'ঠাকুরদা', 'grandfather', 'old man']
  },
  {
    id: 'char_baba',
    name: 'Baba / Chacha (Middle-Aged Father, 50)',
    nameBn: 'বাবা / চাচা (মধ্যবয়সী - ৫০ বছর)',
    gender: 'male',
    ageGroup: 'middle',
    description: 'Salt-and-pepper temples, classic Bengali mustache, warm sand-brown collared shirt',
    skinLight: '#cc905e',
    skinMid: '#b87c4b',
    skinShadow: '#935d33',
    hairColor: '#2b2726',
    outfitMain: '#7d6852',
    outfitDark: '#594938',
    outfitKind: 'office_shirt',
    hasMustache: true,
    hasWatch: true,
    keywords: ['বাবা', 'আব্বু', 'আব্বা', 'চাচা', 'মামা', 'কাকা', 'খালু', 'father', 'uncle']
  },
  {
    id: 'char_child_girl',
    name: 'Tuli (Little Girl, 8)',
    nameBn: 'তুলি (ছোট মেয়ে - ৮ বছর)',
    gender: 'female',
    ageGroup: 'child',
    description: '8-year-old Bengali girl with twin pigtails & warm mustard-marigold frock',
    skinLight: '#dca373',
    skinMid: '#c88d5d',
    skinShadow: '#a56d41',
    hairColor: '#191413',
    outfitMain: '#d69a3a',
    outfitDark: '#a67222',
    outfitAccent: '#f2e4c9',
    outfitKind: 'frock_girl',
    headwear: 'pigtails',
    keywords: ['তুলি', 'ছোট মেয়ে', 'খুকি', 'বোনটি', 'মেয়েশিশু', 'little girl']
  },
  {
    id: 'char_teen_boy',
    name: 'Sadman (School Teen Boy, 15)',
    nameBn: 'সাদমান (স্কুল ছাত্র - ১৫ বছর)',
    gender: 'male',
    ageGroup: 'teen',
    description: 'Crisp off-white Bengali school shirt with navy collar & ID strap',
    skinLight: '#d69d6d',
    skinMid: '#c28858',
    skinShadow: '#9f673c',
    hairColor: '#181413',
    outfitMain: '#e8e7e1',
    outfitDark: '#c9c8c0',
    outfitAccent: '#283d5c',
    outfitKind: 'school_uniform',
    keywords: ['ছাত্র', 'স্কুল', 'কিশোর', 'সাদমান', 'পরীক্ষা', 'টিউশন', 'school boy', 'teen']
  },
  {
    id: 'char_teen_girl',
    name: 'Nila (College/School Girl, 16)',
    nameBn: 'নীলা (স্কুল/কলেজ ছাত্রী - ১৬ বছর)',
    gender: 'female',
    ageGroup: 'teen',
    description: 'Sky-blue kameez with crisp white school cross-dupatta & braid',
    skinLight: '#da9f6f',
    skinMid: '#c78b5b',
    skinShadow: '#a46c3f',
    hairColor: '#171312',
    outfitMain: '#4c7a9c',
    outfitDark: '#345873',
    outfitAccent: '#f0efe9',
    outfitKind: 'salwar_braid',
    keywords: ['ছাত্রী', 'কলেজ', 'নীলা', 'কিশোরী', 'ক্লাস', 'college girl', 'student']
  },
  {
    id: 'char_hijab_woman',
    name: 'Sumaiya (Hijab Young Woman, 24)',
    nameBn: 'সুমাইয়া (হিজাব পরা তরুণী)',
    gender: 'female',
    ageGroup: 'young',
    description: 'Soft dusty-rose gouache hijab drape & olive-slate modest tunic',
    skinLight: '#daa172',
    skinMid: '#c68c5d',
    skinShadow: '#a26b40',
    hairColor: '#7d4a50',
    outfitMain: '#465c54',
    outfitDark: '#2f403a',
    outfitAccent: '#8c565c',
    outfitKind: 'hijab_modest',
    headwear: 'hijab',
    keywords: ['সুমাইয়া', 'হিজাব', 'আপা', 'শিক্ষিকা', 'ম্যাডাম', 'বোন', 'sumaiya', 'hijab']
  },
  {
    id: 'char_rickshaw_uncle',
    name: 'Karim Chacha (Rickshaw Puller / Worker, 46)',
    nameBn: 'করিম চাচা (রিকশাচালক / শ্রমজীবী)',
    gender: 'male',
    ageGroup: 'middle',
    description: 'Sun-weathered warm brown skin, earthen fatua with red checkered gamcha on shoulder',
    skinLight: '#ba7e4e',
    skinMid: '#a3683b',
    skinShadow: '#7f4d27',
    hairColor: '#1f1b1a',
    outfitMain: '#636b59',
    outfitDark: '#454c3d',
    outfitAccent: '#a83c32',
    outfitKind: 'fatua_gamcha',
    hasStubble: true,
    hasMustache: true,
    keywords: ['রিকশাচালক', 'রিকশাওয়ালা', 'রিকশাওয়ালা', 'করিম', 'চালক', 'মজুর', 'কৃষক', 'মাঝি', 'driver', 'worker']
  },
  {
    id: 'char_tea_seller',
    name: 'Majid Bhai (Tea Stall Owner / Shopkeeper, 42)',
    nameBn: 'মজিদ ভাই (চায়ের দোকানদার)',
    gender: 'male',
    ageGroup: 'middle',
    description: 'Warm rust-ochre fatua, shoulder towel, friendly mustache',
    skinLight: '#c58958',
    skinMid: '#b07445',
    skinShadow: '#8c572f',
    hairColor: '#1c1817',
    outfitMain: '#8f5938',
    outfitDark: '#693e24',
    outfitAccent: '#d9c9a8',
    outfitKind: 'fatua_gamcha',
    hasMustache: true,
    keywords: ['দোকানদার', 'মজিদ', 'চাওয়ালা', 'চাওয়ালা', 'চায়ের দোকানদার', 'shopkeeper']
  },
  {
    id: 'char_watchman',
    name: 'Darowan Chacha (Night Guard / Watchman, 55)',
    nameBn: 'দারোয়ান চাচা (নাইট গার্ড)',
    gender: 'male',
    ageGroup: 'middle',
    description: 'Khaki guard uniform shirt, khaki cap, gray-streaked mustache',
    skinLight: '#bf8353',
    skinMid: '#aa6f40',
    skinShadow: '#87532b',
    hairColor: '#363230',
    outfitMain: '#7d6e4d',
    outfitDark: '#594e35',
    outfitAccent: '#383226',
    outfitKind: 'guard_uniform',
    headwear: 'guard_cap',
    hasMustache: true,
    keywords: ['দারোয়ান', 'গার্ড', 'পাহারাদার', 'সিকিউরিটি', 'গেটম্যান', 'guard', 'watchman']
  },
  {
    id: 'char_doctor',
    name: 'Dr. Mahmud (Doctor, 39)',
    nameBn: 'ডাক্তার মাহমুদ (চিকিৎসক)',
    gender: 'male',
    ageGroup: 'adult',
    description: 'White medical coat over slate shirt, stethoscope around neck & glasses',
    skinLight: '#d49a6a',
    skinMid: '#c18656',
    skinShadow: '#9e673c',
    hairColor: '#1c1716',
    outfitMain: '#eceae2',
    outfitDark: '#cfccc2',
    outfitAccent: '#36586e',
    outfitKind: 'doctor_coat',
    hasGlasses: true,
    keywords: ['ডাক্তার', 'চিকিৎসক', 'হাসপাতাল', 'নার্স', 'রোগী', 'doctor', 'physician']
  },
  {
    id: 'char_village_elder',
    name: 'Hafez / Murubbi (Bearded Elder with Tupi, 64)',
    nameBn: 'মুরব্বি / ইমাম সাহেব (টুপি ও দাড়ি)',
    gender: 'male',
    ageGroup: 'elder',
    description: 'White prayer cap (tupi), full silver-white beard, serene white Panjabi',
    skinLight: '#c99870',
    skinMid: '#b5835c',
    skinShadow: '#916340',
    hairColor: '#e2dfd7',
    outfitMain: '#ece9df',
    outfitDark: '#cfcbc0',
    outfitKind: 'panjabi',
    headwear: 'tupi',
    hasMustache: true,
    hasBeard: true,
    keywords: ['হুজুর', 'ইমাম', 'মুরব্বি', 'মৌলভী', 'নামাজ', 'মসজিদ', 'দোয়া', 'elder']
  },
  {
    id: 'char_shadow_stranger',
    name: 'Unseen Shadow Figure (Mystery / Horror)',
    nameBn: 'অচেনা ছায়ামানব (রহস্য/হরর চরিত্র)',
    gender: 'male',
    ageGroup: 'adult',
    description: 'Chiaroscuro dark shadow figure with eerie pale amber eyes (সিঁড়ি ১৫ নম্বর স্টেপের ছায়া)',
    skinLight: '#23272e',
    skinMid: '#181b20',
    skinShadow: '#0e1014',
    hairColor: '#0c0e12',
    outfitMain: '#16191f',
    outfitDark: '#0c0e12',
    outfitKind: 'panjabi',
    isShadow: true,
    keywords: ['ছায়া', 'ছায়া', 'অচেনা', 'ভূত', 'প্রেত', 'অদৃশ্য', 'কেউ একজন', 'shadow', 'ghost', 'stranger']
  },
  {
    id: 'char_police_officer',
    name: 'Inspector / Police Officer (40)',
    nameBn: 'পুলিশ অফিসার (তদন্ত কর্মকর্তা)',
    gender: 'male',
    ageGroup: 'middle',
    description: 'BD police khaki uniform with brass buttons, shoulder badge, peaked cap & stern mustache',
    skinLight: '#cc905e',
    skinMid: '#b67a49',
    skinShadow: '#915c31',
    hairColor: '#1d1918',
    outfitMain: '#635c47',
    outfitDark: '#474232',
    outfitAccent: '#2b2820',
    outfitKind: 'police_uniform',
    headwear: 'guard_cap',
    hasMustache: true,
    hasWatch: true,
    keywords: ['পুলিশ', 'ইন্সপেক্টর', 'তদন্ত', 'থানা', 'দারোগা', 'অফিসার', 'police', 'inspector']
  },
  {
    id: 'char_postman_chacha',
    name: 'Postman Chacha (Dak-Pion, 56)',
    nameBn: 'ডাকপিয়ন চাচা (চিঠি বিলি)',
    gender: 'male',
    ageGroup: 'middle',
    description: 'Khaki post uniform with leather mailbag strap & warm welcoming smile (নানু/ডাকঘর)',
    skinLight: '#c98e5e',
    skinMid: '#b47849',
    skinShadow: '#8f5b32',
    hairColor: '#3a3733',
    outfitMain: '#7d6e4c',
    outfitDark: '#594e34',
    outfitAccent: '#543522',
    outfitKind: 'guard_uniform',
    hasGlasses: true,
    hasMustache: true,
    keywords: ['পিয়ন', 'পিয়ন', 'ডাকপিয়ন', 'ডাকপিয়ন', 'পোস্টম্যান', 'টেলিগ্রাম', 'postman', 'mailman']
  },
  {
    id: 'char_young_bride_bou',
    name: 'Bengali Bride / Kone (23)',
    nameBn: 'বাঙালি নববধূ / কনে (লাল বেনারসি)',
    gender: 'female',
    ageGroup: 'young',
    description: 'Crimson Benarasi silk saree with gold zari border, nose ring (নথ) & bridal veil',
    skinLight: '#dca476',
    skinMid: '#c88d5d',
    skinShadow: '#a36b3f',
    hairColor: '#191413',
    outfitMain: '#9e2629',
    outfitDark: '#70181b',
    outfitAccent: '#e8c15a',
    outfitKind: 'bridal_saree',
    keywords: ['কনে', 'বউ', 'নববধূ', 'বিয়ে', 'বিয়ে', 'বেনারসি', 'বর', 'bride', 'wedding']
  },
  {
    id: 'char_landlord_bariwala',
    name: 'Dhaka Landlord (Bariwala Saheb, 58)',
    nameBn: 'বাড়িওয়ালা সাহেব (মুজিব কোট)',
    gender: 'male',
    ageGroup: 'middle',
    description: 'Crisp white Panjabi under charcoal waistcoat, stern brows & gold watch',
    skinLight: '#ce9464',
    skinMid: '#ba7e4f',
    skinShadow: '#945e35',
    hairColor: '#45423d',
    outfitMain: '#e8e3d6',
    outfitDark: '#26282e',
    outfitAccent: '#23262b',
    outfitKind: 'waistcoat_panjabi',
    hasMustache: true,
    hasWatch: true,
    keywords: ['বাড়িওয়ালা', 'বাড়িওয়ালা', 'মালিক', 'ভাড়া', 'ভাড়া', 'সাহেব', 'জমিদার', 'landlord']
  }
]

export const CHARACTER_RIG_MAP: Record<string, CharacterRigDef> = Object.fromEntries(CHARACTER_RIGS.map((c) => [c.id, c]))

export interface EnvironmentDef {
  id: string
  name: string
  nameBn: string
  defaultMood: EnvironmentClipData['mood']
  hasForeground: boolean
  keywords: string[]
}

export const ENVIRONMENT_DEFS: EnvironmentDef[] = [
  // --- Original 6 Indoor / Courtyard Scenes ---
  {
    id: 'env_dhaka_stairwell',
    name: 'Dhaka Stairwell (14/15 Steps)',
    nameBn: 'ঢাকার অ্যাপার্টমেন্ট সিঁড়ি',
    defaultMood: 'warm',
    hasForeground: true,
    keywords: ['সিঁড়ি', 'সিঁড়ি', 'স্টেপ', 'তলা', 'দরজা', 'গেট', 'রেলিং', 'লোডশেডিং', 'stair', 'step', 'door']
  },
  {
    id: 'env_bengali_room',
    name: 'Bengali Living Room & Green Window',
    nameBn: 'গ্রিল দেওয়া জানালার ঘর',
    defaultMood: 'warm',
    hasForeground: false,
    keywords: ['ঘর', 'জানালা', 'বাসা', 'বাড়ি', 'বাড়ি', 'বারান্দা', 'টেবিল', 'room', 'window', 'home']
  },
  {
    id: 'env_bengali_kitchen',
    name: 'Warm Tiled Kitchen',
    nameBn: 'বাঙালি রান্নাঘর',
    defaultMood: 'warm',
    hasForeground: false,
    keywords: ['রান্নাঘর', 'রান্না', 'চুলা', 'ভাত', 'মাছ', 'খাবার', 'kitchen', 'cook']
  },
  {
    id: 'env_midnight_desk',
    name: 'Midnight Room & Phone Glow',
    nameBn: 'রাতের অন্ধকার শোবার ঘর',
    defaultMood: 'night',
    hasForeground: false,
    keywords: ['বিছানা', 'ঘুম', 'ফোন', 'রেকর্ড', 'হেডফোন', 'কণ্ঠ', ' মধ্যরাত', 'bed', 'phone', 'sleep']
  },
  {
    id: 'env_post_office',
    name: 'Old Post Office / Wooden Shelves',
    nameBn: 'পুরোনো ডাকঘর / চিঠির আলমারি',
    defaultMood: 'warm',
    hasForeground: false,
    keywords: ['ডাকঘর', 'পোস্ট', 'চিঠি', 'খাম', 'ঠিকানা', 'বই', 'আলমারি', 'post', 'letter']
  },
  {
    id: 'env_courtyard_trees',
    name: 'Village Courtyard & Trees',
    nameBn: 'গাছপালা ঘেরা বাড়ির উঠান',
    defaultMood: 'day',
    hasForeground: true,
    keywords: ['উঠান', 'গাছ', 'মাটি', 'বাগান', 'বিকেল', 'রোদ', 'tree', 'yard', 'garden']
  },

  // --- 8 NEW OUTDOOR, STREET & STORYBOOK ENVIRONMENTS ---
  {
    id: 'env_dhaka_street',
    name: 'Dhaka Street & Lamppost (Outdoor Road)',
    nameBn: 'শহরের রাস্তা ও ল্যাম্পপোস্ট',
    defaultMood: 'night',
    hasForeground: true,
    keywords: ['রাস্তা', 'সড়ক', 'ফুটপাত', 'ল্যাম্পপোস্ট', 'শহর', 'ঢাকা', 'রিকশা', 'গাড়ি', 'মোড়', 'street', 'road', 'city']
  },
  {
    id: 'env_village_road',
    name: 'Village Mud Road & Paddy Fields',
    nameBn: 'গ্রামের মেঠোপথ ও ধানক্ষেত',
    defaultMood: 'day',
    hasForeground: true,
    keywords: ['গ্রাম', 'মেঠোপথ', 'পথ', 'ক্ষেত', 'ধান', 'তালগাছ', 'মাঠ', 'কুঁড়েঘর', 'village', 'field', 'path']
  },
  {
    id: 'env_tea_stall',
    name: 'Roadside Bengali Tea Stall (Tong)',
    nameBn: 'পাড়ার চায়ের টং দোকান',
    defaultMood: 'warm',
    hasForeground: true,
    keywords: ['চায়ের দোকান', 'টং', 'চা', 'কাপ', 'বেঞ্চ', 'আড্ডা', 'বিস্কুট', 'দোকান', 'tea stall', 'shop']
  },
  {
    id: 'env_rainy_alley',
    name: 'Rainy Old Dhaka Alley (Goli)',
    nameBn: 'বৃষ্টির ভেজা পুরান ঢাকার গলি',
    defaultMood: 'night',
    hasForeground: true,
    keywords: ['বৃষ্টি', 'গলি', 'ভেজা', 'ছাতা', 'মেঘ', 'ঝড়', 'জল', 'কাদা', 'rain', 'alley', 'storm']
  },
  {
    id: 'env_rooftop_sky',
    name: 'Apartment Rooftop & Open Sky',
    nameBn: 'বাড়ির ছাদ ও খোলা আকাশ',
    defaultMood: 'dawn',
    hasForeground: true,
    keywords: ['ছাদ', 'আকাশ', 'চাঁদ', 'তারা', 'বাতাস', 'রেলিং', 'সন্ধ্যা', 'rooftop', 'sky', 'moon']
  },
  {
    id: 'env_bus_train',
    name: 'Bus / Train Window Seat',
    nameBn: 'বাস / ট্রেনের জানালার সিট',
    defaultMood: 'warm',
    hasForeground: false,
    keywords: ['বাস', 'ট্রেন', 'জানালা', 'সিট', 'যাত্রা', 'স্টেশন', 'টিকিট', 'bus', 'train', 'journey']
  },
  {
    id: 'env_river_ghat',
    name: 'Bengali River Ghat & Wooden Boat',
    nameBn: 'নদীর ঘাট ও কাঠের নৌকা',
    defaultMood: 'dawn',
    hasForeground: true,
    keywords: ['নদী', 'ঘাট', 'নৌকা', 'মাঝি', 'পানি', 'ঢেউ', 'পাড়', 'বর্ষা', 'river', 'boat', 'ghat']
  },
  {
    id: 'env_hospital_corridor',
    name: 'Hospital Corridor & Cabin Door',
    nameBn: 'হাসপাতালের করিডোর ও কেবিন',
    defaultMood: 'dawn',
    hasForeground: false,
    keywords: ['হাসপাতাল', 'কেবিন', 'ডাক্তার', 'রোগী', 'ওষুধ', 'বেড', 'অ্যাম্বুলেন্স', 'hospital', 'clinic']
  },
  {
    id: 'env_graveyard_night',
    name: 'Moonlit Courtyard / Resting Place',
    nameBn: 'চাঁদের আলোয় নীরব কবরস্থান',
    defaultMood: 'night',
    hasForeground: true,
    keywords: ['কবর', 'সমাধি', 'মাজার', 'প্রার্থনা', 'মৃত্যু', 'হাহাকার', 'দোয়া', 'grave', 'cemetery']
  },
  {
    id: 'env_market_bazar',
    name: 'Bengali Kacha Bazar (Market)',
    nameBn: 'বাংলার ব্যস্ত কাঁচাবাজার',
    defaultMood: 'warm',
    hasForeground: true,
    keywords: ['বাজার', 'হাট', 'দোকান', 'মাছ', 'সবজি', 'থলে', 'হকার', 'বিক্রেতা', 'market', 'bazar']
  },
  {
    id: 'env_rickshaw_interior',
    name: 'Inside Moving Cycle Rickshaw (Night)',
    nameBn: 'রাতের রিকশার সিটের দৃশ্য (ভেতর থেকে)',
    defaultMood: 'night',
    hasForeground: true,
    keywords: ['রিকশায়', 'সিটে', 'হেলান', 'পাশে', 'রিকশা', 'চাদর', 'ride', 'passenger', 'seat']
  },
  {
    id: 'env_office_exterior',
    name: 'Late-Night Foggy Office Gate',
    nameBn: 'রাত দেড়টার অফিস গেট ও কুয়াশা',
    defaultMood: 'night',
    hasForeground: true,
    keywords: ['অফিস', 'দেড়টা', 'বৃহস্পতিবার', 'বের হতে', 'ব্যাগ', 'office', 'corporate', 'late']
  },
  {
    id: 'env_alley_gate_night',
    name: 'Apartment Gate & Yellow Lamppost Alley',
    nameBn: 'গলির মোড়, লোহার গেট ও হলুদ ল্যাম্পপোস্ট',
    defaultMood: 'night',
    hasForeground: true,
    keywords: ['গলির', 'গেটের', 'ল্যাম্পপোস্ট', 'মোড়', 'আলোয়', 'হলুদ', 'gate', 'lamppost', 'alley']
  }
]

export const ENVIRONMENT_DEF_MAP: Record<string, EnvironmentDef> = Object.fromEntries(ENVIRONMENT_DEFS.map((e) => [e.id, e]))

function hash01(seed: number): number {
  const s = Math.sin(seed * 12.9898 + 78.233) * 43758.5453
  return s - Math.floor(s)
}

function computeBlink(t: number, seedOffset = 0): number {
  const cycle = 3.4
  const idx = Math.floor((t + seedOffset) / cycle)
  const jitter = (hash01(idx + seedOffset * 13) - 0.5) * 0.9
  const blinkCenter = (idx + 0.55) * cycle + jitter
  const dt = Math.abs(t + seedOffset - blinkCenter)
  if (dt > 0.09) return 0
  return Math.cos((dt / 0.09) * (Math.PI / 2))
}

type VisemeShape = 'rest' | 'mbp' | 'ee' | 'eh' | 'aa' | 'oo'

/** Preston Blair 2-frame-hold quantized viseme selector (prevents chaotic frame-by-frame flapping) */
function computeViseme(t: number, voiceAmp: number, seed: number): { viseme: VisemeShape; open: number; emphasis: number } {
  if (voiceAmp <= 0.018) return { viseme: 'rest', open: 0, emphasis: 0 }
  // Hold each mouth shape cleanly for ~85ms (approx 2–3 frames @ 24–30fps)
  const step = Math.floor(t / 0.085)
  const r = hash01(step * 3.17 + seed)
  const emphasis = Math.min(1, voiceAmp * 1.55)
  if (emphasis < 0.22) return { viseme: 'mbp', open: 0.05, emphasis }
  if (r < 0.14) return { viseme: 'mbp', open: 0.06, emphasis }
  if (r < 0.36) return { viseme: 'ee', open: Math.min(1, 0.32 + emphasis * 0.38), emphasis }
  if (r < 0.62) return { viseme: 'eh', open: Math.min(1, 0.45 + emphasis * 0.45), emphasis }
  if (r < 0.84) return { viseme: 'aa', open: Math.min(1, 0.65 + emphasis * 0.35), emphasis }
  return { viseme: 'oo', open: Math.min(1, 0.48 + emphasis * 0.42), emphasis }
}

// ============================================================================
// CHARACTER RENDERER (Intrinsic space: 620 x 920 centered at 0,0)
// ============================================================================
export function drawRiggedCharacter(
  ctx: Ctx,
  data: CharacterClipData,
  t: number,
  voiceAmp: number,
  overrides: { headTilt?: number; armL?: number; armR?: number; eyeX?: number; eyeY?: number; mouthOpen?: number } = {}
) {
  const rig = CHARACTER_RIG_MAP[data.characterId] ?? CHARACTER_RIGS[0]
  if (rig.outfitKind === 'cat_bw' || rig.outfitKind === 'cat_tabby') {
    drawCatCharacter(ctx, rig, data, t, voiceAmp)
    return
  }

  const seed = rig.id.split('').reduce((a, c) => a + c.charCodeAt(0), 0) * 0.17
  const pose: CharacterPose = data.pose ?? (data.gesture === 'walk' ? 'walking' : 'standing')
  const isSeated = pose === 'sitting_rickshaw' || pose === 'sitting_desk' || pose === 'sleeping'
  const roadBump = (pose === 'sitting_rickshaw' || pose === 'sleeping' || pose === 'pedaling')
    ? Math.sin(t * 9.5 + seed) * 2.8 + Math.sin(t * 21) * 0.9
    : 0
  const tremble = pose === 'shocked_freeze' ? Math.sin(t * 36) * 2.2 : 0
  const sleepSlump = pose === 'sleeping' ? 1 : 0

  const breath = Math.sin(t * 2.35 + seed)
  // Secondary motion lags ~0.45 radians behind body breathing/sway (Disney overlapping action principle)
  const secLag = Math.sin(t * 2.35 + seed - 0.52)
  const blink = sleepSlump ? 0.96 : computeBlink(t, seed)

  let mouth = overrides.mouthOpen ?? data.mouthOpen ?? 0
  let viseme: VisemeShape = 'rest'
  let speechNod = 0
  let speechBrowLift = 0

  if (data.talk && !rig.isShadow && !sleepSlump) {
    const v = computeViseme(t, voiceAmp, seed)
    if (v.viseme !== 'rest') {
      viseme = v.viseme
      mouth = Math.max(mouth, v.open)
      // Couple head nod & eyebrow accent so "a mouth never moves in isolation"
      speechNod = Math.sin(t * 7.2 + seed) * v.emphasis * 2.6
      speechBrowLift = -Math.abs(Math.sin(t * 4.5 + seed)) * v.emphasis * 3.5
    }
  } else if (mouth > 0.15) {
    viseme = mouth > 0.65 ? 'aa' : 'eh'
  }

  const sleepDroop = sleepSlump ? (6.5 + Math.sin(t * 1.4 + seed) * 2.8) : 0
  const headTilt = (overrides.headTilt ?? data.headTilt ?? 0) + Math.sin(t * 1.1 + seed) * 1.4 + speechNod * 0.55 + sleepDroop
  const eyeX = Math.max(-1, Math.min(1, (overrides.eyeX ?? data.eyeX ?? 0) + Math.sin(t * 0.7 + seed) * 0.12))
  const eyeY = sleepSlump ? 0.8 : Math.max(-1, Math.min(1, overrides.eyeY ?? data.eyeY ?? 0))

  const walkBob = pose === 'walking' ? Math.abs(Math.sin(t * 5.2 + seed)) * 9 : 0
  const effectiveGesture: CharacterGesture =
    pose === 'offering_note' ? 'hold_note'
      : pose === 'shocked_freeze' && data.gesture === 'idle' ? 'hands_face'
      : pose === 'walking' && data.gesture === 'idle' ? 'walk'
      : data.gesture
  const g = gestureAngles(effectiveGesture, t + (data.talk && voiceAmp > 0.1 ? Math.sin(t * 3.5) * 0.08 : 0), seed, pose)
  const shL = g.shL + (overrides.armL ?? data.armL ?? 0)
  const elL = g.elL
  const shR = g.shR + (overrides.armR ?? data.armR ?? 0)
  const elR = g.elR

  ctx.save()
  if (data.flipX) ctx.scale(-1, 1)
  if (rig.ageGroup === 'child') ctx.scale(0.80, 0.80)
  else if (rig.ageGroup === 'teen') ctx.scale(0.91, 0.91)
  if (rig.isShadow) ctx.globalAlpha *= 0.92

  ctx.translate(tremble, -150 + breath * 2.5 + Math.abs(speechNod) * 0.45 + roadBump - walkBob + (isSeated ? 26 : 0))

  // ---- FULL-BODY LOWER ANATOMY (Hips, Knees, Calves, Trousers/Saree/Lungi, Shoes) ----
  drawLowerBodyAndLegs(ctx, rig, pose, t, seed)

  // Back saree hood or bridal veil or hijab back drape (with secondary sway!)
  if (rig.outfitKind === 'saree_anchal' || rig.outfitKind === 'bridal_saree') {
    ctx.save()
    ctx.fillStyle = rig.outfitDark
    ctx.beginPath()
    ctx.moveTo(-124 - secLag * 2, -40)
    ctx.quadraticCurveTo(-136, -210, 0, -214)
    ctx.quadraticCurveTo(136, -210, 124 + secLag * 2, -40)
    ctx.lineTo(138 + secLag * 3, 155)
    ctx.lineTo(-138 + secLag * 3, 155)
    ctx.closePath()
    ctx.fill()
    ctx.strokeStyle = rig.outfitAccent ?? '#8d332e'
    ctx.lineWidth = rig.outfitKind === 'bridal_saree' ? 9 : 7
    ctx.beginPath()
    ctx.moveTo(-112 + secLag * 2, 120)
    ctx.quadraticCurveTo(-122, -190, 0, -194)
    ctx.quadraticCurveTo(122, -190, 112 + secLag * 2, 120)
    ctx.stroke()
    ctx.restore()
  } else if (rig.headwear === 'hijab') {
    ctx.save()
    ctx.fillStyle = rig.hairColor
    ctx.beginPath()
    ctx.moveTo(-122, -30)
    ctx.quadraticCurveTo(-130, -198, 0, -202)
    ctx.quadraticCurveTo(130, -198, 122, -30)
    ctx.lineTo(142, 175)
    ctx.lineTo(-142, 175)
    ctx.closePath()
    ctx.fill()
    ctx.restore()
  }

  // ---- NECK ----
  const neckGrad = ctx.createLinearGradient(0, 95, 0, 170)
  neckGrad.addColorStop(0, rig.skinShadow)
  neckGrad.addColorStop(0.5, rig.skinMid)
  neckGrad.addColorStop(1, rig.skinShadow)
  ctx.fillStyle = neckGrad
  ctx.beginPath()
  ctx.roundRect(-36, 98, 72, 72, 18)
  ctx.fill()

  // ---- TORSO ----
  ctx.save()
  ctx.scale(1 + breath * 0.008, 1)
  const torsoGrad = ctx.createLinearGradient(-150, 145, 150, 520)
  torsoGrad.addColorStop(0, rig.outfitMain)
  torsoGrad.addColorStop(1, rig.outfitDark)
  ctx.fillStyle = torsoGrad
  ctx.beginPath()
  ctx.moveTo(-156, 182)
  ctx.bezierCurveTo(-148, 150, -86, 144, -40, 146)
  ctx.lineTo(40, 146)
  ctx.bezierCurveTo(86, 144, 148, 150, 156, 182)
  ctx.lineTo(148, 540)
  ctx.lineTo(-148, 540)
  ctx.closePath()
  ctx.fill()

  drawTorsoDetails(ctx, rig)
  if (data.heldItem === 'bag' && !rig.isShadow) {
    // Cross-body diagonal strap for heavy office shoulder bag
    ctx.fillStyle = '#33271e'
    ctx.beginPath()
    ctx.moveTo(-116, 152); ctx.lineTo(-88, 148)
    ctx.lineTo(132, 488); ctx.lineTo(104, 496)
    ctx.closePath(); ctx.fill()
    // Leather shoulder bag resting by right hip
    ctx.fillStyle = '#473629'
    ctx.beginPath(); ctx.roundRect(86, 446, 108, 126, 14); ctx.fill()
    ctx.fillStyle = '#2d2118'
    ctx.beginPath(); ctx.roundRect(84, 446, 112, 54, [14, 14, 24, 24]); ctx.fill()
    ctx.fillStyle = '#c49d56'
    ctx.beginPath(); ctx.roundRect(130, 492, 20, 14, 4); ctx.fill()
  }
  ctx.restore() // end torso

  // ---- ARMS ----
  const resolvedHeldR: CharacterHeldItem =
    data.heldItem && data.heldItem !== 'none'
      ? data.heldItem
      : effectiveGesture === 'phone_ear' ? 'phone'
      : effectiveGesture === 'hold_note' ? 'taka_note'
      : effectiveGesture === 'hold_wallet' ? 'wallet'
      : effectiveGesture === 'hold_case' ? 'glasses_case'
      : 'none'
  drawArm(ctx, rig, -148, 180, shL, elL, false, 'none')
  drawArm(ctx, rig, 148, 180, shR, elR, !!rig.hasWatch, resolvedHeldR)

  if (rig.outfitKind === 'salwar_braid') {
    drawSideBraid(ctx, rig.hairColor, -78 + secLag * 3, 92)
  }

  // ---- HEAD ----
  ctx.save()
  ctx.translate(0, 95 + speechNod * 0.6)
  ctx.rotate((headTilt * Math.PI) / 180)
  ctx.translate(0, -95)

  if (data.gesture === 'headphones') {
    ctx.strokeStyle = '#262b33'
    ctx.lineWidth = 18
    ctx.beginPath(); ctx.arc(0, -14, 122, Math.PI, 0); ctx.stroke()
  }

  // Twin pigtails behind ears for little girl (with secondary motion bounce!)
  if (rig.headwear === 'pigtails') {
    ctx.fillStyle = rig.hairColor
    for (const sx of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(sx * 124 + secLag * 3, 34, 24, 42, sx * -0.25 + secLag * 0.08, 0, Math.PI * 2); ctx.fill()
      ctx.fillStyle = rig.outfitMain
      ctx.beginPath(); ctx.arc(sx * 112, 0, 9, 0, Math.PI * 2); ctx.fill()
      ctx.fillStyle = rig.hairColor
    }
  }

  // Ears (hidden under hijab)
  if (rig.headwear !== 'hijab') {
    ctx.fillStyle = rig.skinMid
    ctx.beginPath(); ctx.ellipse(-104, 6, 17, 29, 0, 0, Math.PI * 2); ctx.fill()
    ctx.beginPath(); ctx.ellipse(104, 6, 17, 29, 0, 0, Math.PI * 2); ctx.fill()
    ctx.strokeStyle = rig.skinShadow
    ctx.lineWidth = 3.5
    ctx.beginPath(); ctx.arc(-103, 6, 9, 0.5, 2.6); ctx.stroke()
    ctx.beginPath(); ctx.arc(103, 6, 9, 0.5, 2.6); ctx.stroke()
  }

  // Face oval
  const faceGrad = ctx.createRadialGradient(-14, -24, 18, 0, 8, 138)
  faceGrad.addColorStop(0, rig.skinLight)
  faceGrad.addColorStop(0.68, rig.skinMid)
  faceGrad.addColorStop(1, rig.skinShadow)

  ctx.save()
  defineFacePath(ctx)
  ctx.fillStyle = faceGrad
  ctx.fill()
  ctx.clip()

  if (!rig.isShadow) {
    ctx.fillStyle = 'rgba(255, 224, 184, 0.18)'
    ctx.beginPath(); ctx.ellipse(-94, -10, 18, 74, 0, 0, Math.PI * 2); ctx.fill()
    ctx.fillStyle = 'rgba(145, 78, 38, 0.13)'
    ctx.beginPath(); ctx.ellipse(-56, 34, 25, 14, 0, 0, Math.PI * 2); ctx.fill()
    ctx.beginPath(); ctx.ellipse(56, 34, 25, 14, 0, 0, Math.PI * 2); ctx.fill()
  }

  if (rig.hasStubble && !rig.hasBeard) {
    ctx.fillStyle = 'rgba(30, 23, 21, 0.13)'
    ctx.beginPath()
    ctx.moveTo(-96, 22)
    ctx.quadraticCurveTo(-94, 114, 0, 134)
    ctx.quadraticCurveTo(94, 114, 96, 22)
    ctx.quadraticCurveTo(88, 94, 0, 112)
    ctx.quadraticCurveTo(-88, 94, -96, 22)
    ctx.closePath()
    ctx.fill()
    if (!rig.hasMustache) {
      ctx.fillStyle = 'rgba(30, 23, 21, 0.15)'
      ctx.beginPath()
      ctx.moveTo(-30, 62); ctx.quadraticCurveTo(0, 55, 30, 62)
      ctx.quadraticCurveTo(22, 68, 0, 66); ctx.quadraticCurveTo(-22, 68, -30, 62)
      ctx.closePath(); ctx.fill()
    }
  }

  if (rig.ageGroup === 'elder' || rig.ageGroup === 'middle') {
    ctx.strokeStyle = rig.ageGroup === 'elder' ? 'rgba(110, 72, 42, 0.35)' : 'rgba(110, 72, 42, 0.18)'
    ctx.lineWidth = 2
    ctx.beginPath(); ctx.moveTo(-36, -62); ctx.quadraticCurveTo(0, -68, 36, -62); ctx.stroke()
    if (rig.ageGroup === 'elder') {
      ctx.beginPath(); ctx.moveTo(-28, -52); ctx.quadraticCurveTo(0, -57, 28, -52); ctx.stroke()
    }
  }
  ctx.restore() // end face clip

  // Full beard for Dada / Village Elder
  if (rig.hasBeard) {
    ctx.save()
    ctx.fillStyle = rig.hairColor
    ctx.beginPath()
    ctx.moveTo(-94, 24)
    ctx.quadraticCurveTo(-96, 146, 0, 166)
    ctx.quadraticCurveTo(96, 146, 94, 24)
    ctx.quadraticCurveTo(72, 92, 0, 96)
    ctx.quadraticCurveTo(-72, 92, -94, 24)
    ctx.closePath()
    ctx.fill()
    ctx.restore()
  }

  if (rig.outfitKind === 'saree_modern' || rig.outfitKind === 'bridal_saree') {
    ctx.fillStyle = rig.outfitKind === 'bridal_saree' ? '#d4262b' : '#8c2320'
    ctx.beginPath(); ctx.arc(0, -34, rig.outfitKind === 'bridal_saree' ? 6 : 4.5, 0, Math.PI * 2); ctx.fill()
  }

  // ---- EYES ----
  if (rig.isShadow) {
    // Eerie pale amber eyes for unseen stairwell shadow figure
    for (const sx of [-42, 42]) {
      ctx.fillStyle = `rgba(240, 180, 76, ${0.75 * (1 - blink)})`
      ctx.beginPath(); ctx.ellipse(sx, -8, 16, 7 * (1 - blink * 0.9), 0, 0, Math.PI * 2); ctx.fill()
    }
  } else {
    drawEye(ctx, -43, -8, eyeX, eyeY, blink, data.expression, rig.skinMid)
    drawEye(ctx, 43, -8, eyeX, eyeY, blink, data.expression, rig.skinMid)
    const browCol = rig.ageGroup === 'elder' ? '#c9c4bc' : '#1b1514'
    drawBrows(ctx, data.expression, browCol, speechBrowLift)
  }

  if ((data.glasses ?? rig.hasGlasses) && !rig.isShadow) {
    ctx.strokeStyle = '#2d241e'
    ctx.lineWidth = 4
    ctx.beginPath(); ctx.arc(-43, -7, 30, 0, Math.PI * 2); ctx.stroke()
    ctx.beginPath(); ctx.arc(43, -7, 30, 0, Math.PI * 2); ctx.stroke()
    ctx.beginPath(); ctx.moveTo(-13, -8); ctx.lineTo(13, -8); ctx.stroke()
    ctx.beginPath(); ctx.moveTo(-73, -9); ctx.lineTo(-102, -4); ctx.stroke()
    ctx.beginPath(); ctx.moveTo(73, -9); ctx.lineTo(102, -4); ctx.stroke()
  }

  if (!rig.isShadow) {
    // Nose
    ctx.strokeStyle = rig.skinShadow
    ctx.lineWidth = 4.2
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.beginPath()
    ctx.moveTo(-2, -12)
    ctx.quadraticCurveTo(-8, 26, -12, 38)
    ctx.quadraticCurveTo(0, 46, 12, 38)
    ctx.stroke()

    // Prominent Mustache (for Baba, Dada, Tea Seller, Watchman, Rickshaw Uncle)
    if (rig.hasMustache) {
      ctx.fillStyle = rig.ageGroup === 'elder' ? '#d4d0c7' : '#231c1a'
      ctx.beginPath()
      ctx.moveTo(-36, 65)
      ctx.quadraticCurveTo(-18, 52, 0, 58)
      ctx.quadraticCurveTo(18, 52, 36, 65)
      ctx.quadraticCurveTo(18, 70, 0, 66)
      ctx.quadraticCurveTo(-18, 70, -36, 65)
      ctx.closePath()
      ctx.fill()
    }

    drawMouth(ctx, data.expression, viseme, mouth)
  }

  // Bridal nose ring (noth)
  if (rig.outfitKind === 'bridal_saree') {
    ctx.strokeStyle = '#e8c15a'; ctx.lineWidth = 3
    ctx.beginPath(); ctx.arc(-18, 36, 13, 0, Math.PI * 1.65); ctx.stroke()
  }

  // ---- HAIR & HEADWEAR ----
  drawHairAndHeadwear(ctx, rig)

  if (!rig.isShadow && (data.sweat || data.expression === 'shock')) {
    if (data.sweat !== false) {
      ctx.fillStyle = 'rgba(182, 226, 245, 0.85)'
      ctx.beginPath()
      ctx.moveTo(74, -44); ctx.quadraticCurveTo(86, -22, 74, -14); ctx.quadraticCurveTo(62, -22, 74, -44)
      ctx.fill()
    }
  }

  if (data.gesture === 'headphones') {
    for (const sx of [-1, 1]) {
      ctx.fillStyle = '#232830'
      ctx.strokeStyle = '#3b424f'
      ctx.lineWidth = 3
      ctx.beginPath(); ctx.roundRect(sx * 112 - 18, -36, 36, 86, 16); ctx.fill(); ctx.stroke()
    }
  }

  ctx.restore() // end head
  ctx.restore() // end character
}

function drawTorsoDetails(ctx: Ctx, rig: CharacterRigDef) {
  if (rig.outfitKind === 'office_shirt' || rig.outfitKind === 'guard_uniform' || rig.outfitKind === 'police_uniform') {
    ctx.fillStyle = rig.skinMid
    ctx.beginPath(); ctx.moveTo(-38, 146); ctx.lineTo(38, 146); ctx.lineTo(0, 212); ctx.closePath(); ctx.fill()
    ctx.fillStyle = rig.outfitDark
    ctx.beginPath(); ctx.moveTo(-56, 146); ctx.lineTo(-12, 214); ctx.lineTo(-92, 190); ctx.closePath(); ctx.fill()
    ctx.beginPath(); ctx.moveTo(56, 146); ctx.lineTo(12, 214); ctx.lineTo(92, 190); ctx.closePath(); ctx.fill()
    ctx.strokeStyle = rig.outfitDark
    ctx.lineWidth = 7
    ctx.beginPath(); ctx.moveTo(0, 208); ctx.lineTo(0, 520); ctx.stroke()
    ctx.fillStyle = rig.outfitKind === 'police_uniform' ? '#d4af53' : '#c2c7cc'
    for (const by of [250, 320, 390]) { ctx.beginPath(); ctx.arc(0, by, 4.5, 0, Math.PI * 2); ctx.fill() }
    ctx.fillStyle = rig.outfitDark
    ctx.beginPath(); ctx.roundRect(40, 258, 68, 70, 6); ctx.fill()
    if (rig.outfitKind === 'guard_uniform' || rig.outfitKind === 'police_uniform') {
      // Shoulder epaulets & brass badge + postman mailbag strap or police belt
      ctx.fillStyle = rig.outfitAccent ?? '#383226'
      ctx.beginPath(); ctx.roundRect(-132, 148, 54, 14, 4); ctx.fill()
      ctx.beginPath(); ctx.roundRect(78, 148, 54, 14, 4); ctx.fill()
      ctx.fillStyle = '#d4af53'
      ctx.beginPath(); ctx.arc(74, 240, 10, 0, Math.PI * 2); ctx.fill()
      if (rig.id === 'char_postman_chacha') {
        ctx.strokeStyle = '#543522'; ctx.lineWidth = 22
        ctx.beginPath(); ctx.moveTo(-120, 152); ctx.lineTo(96, 535); ctx.stroke()
      } else if (rig.outfitKind === 'police_uniform') {
        ctx.fillRect(-130, 152, 12, 12)
        ctx.fillRect(118, 152, 12, 12)
      }
    }
  } else if (rig.outfitKind === 'waistcoat_panjabi') {
    ctx.fillStyle = rig.outfitAccent ?? '#23262b'
    ctx.beginPath(); ctx.moveTo(-132, 150); ctx.lineTo(-34, 150); ctx.lineTo(0, 260); ctx.lineTo(34, 150); ctx.lineTo(132, 150); ctx.lineTo(126, 535); ctx.lineTo(-126, 535); ctx.closePath(); ctx.fill()
    ctx.fillStyle = rig.skinShadow
    ctx.beginPath(); ctx.moveTo(-30, 146); ctx.lineTo(30, 146); ctx.lineTo(0, 188); ctx.closePath(); ctx.fill()
    ctx.fillStyle = '#d4af53'
    for (const by of [280, 340, 400]) { ctx.beginPath(); ctx.arc(0, by, 5, 0, Math.PI * 2); ctx.fill() }
  } else if (rig.outfitKind === 'school_uniform') {
    ctx.fillStyle = rig.outfitAccent ?? '#283d5c'
    ctx.beginPath(); ctx.moveTo(-54, 146); ctx.lineTo(-10, 210); ctx.lineTo(-86, 186); ctx.closePath(); ctx.fill()
    ctx.beginPath(); ctx.moveTo(54, 146); ctx.lineTo(10, 210); ctx.lineTo(86, 186); ctx.closePath(); ctx.fill()
    // School tie
    ctx.beginPath()
    ctx.moveTo(-12, 188); ctx.lineTo(12, 188); ctx.lineTo(18, 335); ctx.lineTo(0, 362); ctx.lineTo(-18, 335); ctx.closePath()
    ctx.fill()
  } else if (rig.outfitKind === 'doctor_coat') {
    // Inner blue shirt + tie + white coat lapels + stethoscope
    ctx.fillStyle = rig.outfitAccent ?? '#36586e'
    ctx.beginPath(); ctx.moveTo(-46, 146); ctx.lineTo(46, 146); ctx.lineTo(0, 340); ctx.closePath(); ctx.fill()
    ctx.strokeStyle = '#cfccc2'
    ctx.lineWidth = 4
    ctx.beginPath(); ctx.moveTo(-52, 148); ctx.lineTo(-4, 345); ctx.lineTo(52, 148); ctx.stroke()
    // Stethoscope around neck
    ctx.strokeStyle = '#262b30'
    ctx.lineWidth = 7
    ctx.beginPath(); ctx.moveTo(-64, 150); ctx.quadraticCurveTo(-76, 260, -48, 295); ctx.stroke()
    ctx.beginPath(); ctx.moveTo(64, 150); ctx.quadraticCurveTo(78, 265, 58, 310); ctx.stroke()
    ctx.fillStyle = '#adb6bf'
    ctx.strokeStyle = '#262b30'
    ctx.lineWidth = 3
    ctx.beginPath(); ctx.arc(58, 316, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke()
  } else if (rig.outfitKind === 'panjabi') {
    ctx.fillStyle = rig.skinShadow
    ctx.beginPath(); ctx.moveTo(-30, 146); ctx.lineTo(30, 146); ctx.lineTo(0, 188); ctx.closePath(); ctx.fill()
    ctx.fillStyle = rig.outfitDark
    ctx.beginPath(); ctx.roundRect(-12, 182, 24, 155, 4); ctx.fill()
    ctx.strokeStyle = rig.outfitDark
    ctx.lineWidth = 10
    ctx.beginPath(); ctx.moveTo(-36, 148); ctx.lineTo(0, 186); ctx.lineTo(36, 148); ctx.stroke()
    if (!rig.isShadow) {
      ctx.fillStyle = '#d5dce2'
      for (const by of [210, 255, 300]) { ctx.beginPath(); ctx.arc(0, by, 4.5, 0, Math.PI * 2); ctx.fill() }
    }
    if (rig.hasShawl) {
      ctx.fillStyle = rig.outfitAccent ?? '#6b4c38'
      ctx.beginPath(); ctx.moveTo(-144, 154); ctx.lineTo(-68, 146); ctx.lineTo(-82, 535); ctx.lineTo(-146, 535); ctx.closePath(); ctx.fill()
      ctx.beginPath(); ctx.moveTo(144, 154); ctx.lineTo(68, 146); ctx.lineTo(82, 535); ctx.lineTo(146, 535); ctx.closePath(); ctx.fill()
    }
  } else if (rig.outfitKind === 'fatua_gamcha') {
    // Bengali collarless fatua placket + woven red/cream gamcha towel over left shoulder
    ctx.fillStyle = rig.skinShadow
    ctx.beginPath(); ctx.moveTo(-32, 146); ctx.lineTo(32, 146); ctx.lineTo(0, 196); ctx.closePath(); ctx.fill()
    ctx.strokeStyle = rig.outfitDark
    ctx.lineWidth = 6
    ctx.beginPath(); ctx.moveTo(0, 194); ctx.lineTo(0, 310); ctx.stroke()
    // Gamcha drape on left shoulder
    ctx.fillStyle = rig.outfitAccent ?? '#a83c32'
    ctx.beginPath()
    ctx.moveTo(-136, 152); ctx.lineTo(-64, 148); ctx.lineTo(-54, 390); ctx.lineTo(-124, 395); ctx.closePath()
    ctx.fill()
    ctx.strokeStyle = '#efe6d5'
    ctx.lineWidth = 3
    for (const gy of [210, 260, 310, 360, 380]) {
      ctx.beginPath(); ctx.moveTo(-128, gy); ctx.lineTo(-56, gy - 3); ctx.stroke()
    }
  } else if (rig.outfitKind === 'hijab_modest') {
    // Soft draped hijab chest scarf covering neckline cleanly
    ctx.fillStyle = rig.outfitAccent ?? rig.hairColor
    ctx.beginPath()
    ctx.moveTo(-134, 146)
    ctx.quadraticCurveTo(0, 300, 134, 146)
    ctx.lineTo(95, 146)
    ctx.lineTo(-95, 146)
    ctx.closePath()
    ctx.fill()
  } else if (rig.outfitKind === 'saree_anchal' || rig.outfitKind === 'saree_modern' || rig.outfitKind === 'bridal_saree') {
    ctx.fillStyle = rig.outfitKind === 'saree_anchal' ? '#f4f0e4' : (rig.outfitAccent ?? '#eadec9')
    ctx.beginPath()
    ctx.moveTo(-125, 152); ctx.lineTo(-35, 148); ctx.lineTo(148, 490); ctx.lineTo(65, 540); ctx.closePath()
    ctx.fill()
    const stripeCol = rig.outfitKind === 'saree_anchal' ? (rig.outfitAccent ?? '#8d332e') : rig.outfitMain
    ctx.strokeStyle = stripeCol
    ctx.lineWidth = 6
    ctx.beginPath(); ctx.moveTo(-116, 155); ctx.lineTo(74, 535); ctx.stroke()
    ctx.lineWidth = 3
    ctx.beginPath(); ctx.moveTo(-103, 154); ctx.lineTo(87, 535); ctx.stroke()
    if (rig.outfitKind === 'bridal_saree') {
      // Gold bridal necklace
      ctx.strokeStyle = '#f2c95c'; ctx.lineWidth = 9
      ctx.beginPath(); ctx.arc(0, 152, 44, 0.25, Math.PI - 0.25); ctx.stroke()
    }
  } else if (rig.outfitKind === 'salwar_braid') {
    ctx.fillStyle = rig.outfitAccent ?? '#e2b548'
    ctx.beginPath()
    ctx.moveTo(-132, 162); ctx.quadraticCurveTo(0, 265, 132, 162); ctx.quadraticCurveTo(0, 315, -132, 205); ctx.closePath()
    ctx.fill()
  } else if (rig.outfitKind === 'frock_girl') {
    // Peter-pan rounded collar for little girl frock
    ctx.fillStyle = rig.outfitAccent ?? '#f2e4c9'
    ctx.beginPath(); ctx.ellipse(-28, 162, 34, 18, 0.3, 0, Math.PI * 2); ctx.fill()
    ctx.beginPath(); ctx.ellipse(28, 162, 34, 18, -0.3, 0, Math.PI * 2); ctx.fill()
  } else {
    ctx.fillStyle = rig.outfitDark
    ctx.beginPath(); ctx.moveTo(-42, 146); ctx.lineTo(42, 146); ctx.lineTo(0, 204); ctx.closePath(); ctx.fill()
  }
}

function drawHairAndHeadwear(ctx: Ctx, rig: CharacterRigDef) {
  ctx.save()
  if (rig.outfitKind === 'saree_anchal' || rig.outfitKind === 'bridal_saree') {
    ctx.fillStyle = rig.hairColor
    ctx.beginPath()
    ctx.moveTo(-98, -28); ctx.bezierCurveTo(-92, -112, 92, -112, 98, -28); ctx.bezierCurveTo(68, -78, -68, -78, -98, -28)
    ctx.fill()
    if (rig.outfitKind === 'bridal_saree') {
      // Gold tikka centerpiece on forehead
      ctx.fillStyle = '#e8c15a'
      ctx.beginPath(); ctx.arc(0, -64, 8, 0, Math.PI * 2); ctx.fill()
    }
    ctx.strokeStyle = rig.outfitMain
    ctx.lineWidth = 22
    ctx.beginPath(); ctx.arc(0, -10, 114, Math.PI * 0.96, Math.PI * 2.04); ctx.stroke()
    ctx.restore()
    return
  }

  if (rig.headwear === 'hijab') {
    // Solid upper crown cap so zero skin ever peeks above the forehead band
    ctx.fillStyle = rig.hairColor
    ctx.beginPath()
    ctx.moveTo(-114, -36)
    ctx.bezierCurveTo(-118, -158, 118, -158, 114, -36)
    ctx.quadraticCurveTo(0, -76, -114, -36)
    ctx.closePath()
    ctx.fill()
    // Forehead inner undercap band
    ctx.fillStyle = rig.outfitAccent ?? rig.hairColor
    ctx.beginPath()
    ctx.moveTo(-102, -46)
    ctx.quadraticCurveTo(0, -76, 102, -46)
    ctx.quadraticCurveTo(0, -106, -102, -46)
    ctx.closePath()
    ctx.fill()
    // Smooth gouache hijab framing face oval cleanly without covering brows/eyes
    ctx.strokeStyle = rig.hairColor
    ctx.lineWidth = 28
    ctx.beginPath()
    ctx.ellipse(0, 8, 114, 136, 0, 0, Math.PI * 2)
    ctx.stroke()
    ctx.restore()
    return
  }

  const isFemaleHair = rig.gender === 'female'
  ctx.fillStyle = rig.hairColor
  if (isFemaleHair) {
    ctx.beginPath()
    ctx.moveTo(-108, -10)
    ctx.bezierCurveTo(-116, -98, -66, -150, 0, -150)
    ctx.bezierCurveTo(66, -150, 116, -98, 108, -10)
    ctx.bezierCurveTo(100, -56, 56, -86, 0, -106)
    ctx.bezierCurveTo(-56, -86, -100, -56, -108, -10)
    ctx.closePath()
    ctx.fill()
    ctx.strokeStyle = 'rgba(255,255,255,0.16)'
    ctx.lineWidth = 3
    ctx.beginPath(); ctx.moveTo(0, -148); ctx.lineTo(0, -106); ctx.stroke()
  } else {
    ctx.beginPath()
    ctx.moveTo(-108, -18)
    ctx.bezierCurveTo(-116, -98, -68, -148, 4, -148)
    ctx.bezierCurveTo(78, -148, 116, -94, 108, -16)
    ctx.bezierCurveTo(102, -56, 82, -84, 48, -94)
    ctx.bezierCurveTo(16, -103, -20, -96, -48, -80)
    ctx.bezierCurveTo(-76, -92, -98, -62, -108, -18)
    ctx.closePath()
    ctx.fill()

    // Graying temples for middle-aged Baba / Watchman
    if (rig.ageGroup === 'middle') {
      ctx.fillStyle = 'rgba(215, 212, 204, 0.45)'
    }
    ctx.beginPath(); ctx.moveTo(-106, -24); ctx.lineTo(-98, 16); ctx.lineTo(-90, -18); ctx.closePath(); ctx.fill()
    ctx.beginPath(); ctx.moveTo(106, -24); ctx.lineTo(98, 16); ctx.lineTo(90, -18); ctx.closePath(); ctx.fill()
  }

  // Headwear caps (Prayer Tupi or Watchman Khaki Cap)
  if (rig.headwear === 'tupi') {
    ctx.fillStyle = '#f2efe6'
    ctx.strokeStyle = '#c8c3b5'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(-106, -54)
    ctx.bezierCurveTo(-104, -148, 104, -148, 106, -54)
    ctx.quadraticCurveTo(0, -72, -106, -54)
    ctx.closePath()
    ctx.fill(); ctx.stroke()
  } else if (rig.headwear === 'guard_cap') {
    ctx.fillStyle = '#6e6042'
    ctx.beginPath()
    ctx.moveTo(-110, -58)
    ctx.bezierCurveTo(-114, -152, 114, -152, 110, -58)
    ctx.closePath()
    ctx.fill()
    // Dark visor brim
    ctx.fillStyle = '#29241c'
    ctx.beginPath()
    ctx.moveTo(-112, -58)
    ctx.quadraticCurveTo(0, -40, 112, -58)
    ctx.quadraticCurveTo(0, -74, -112, -58)
    ctx.fill()
    ctx.fillStyle = '#d4af53'
    ctx.beginPath(); ctx.arc(0, -98, 10, 0, Math.PI * 2); ctx.fill()
  }

  ctx.restore()
}

function defineFacePath(ctx: Ctx) {
  ctx.beginPath()
  ctx.moveTo(-104, -36)
  ctx.bezierCurveTo(-104, -120, 104, -120, 104, -36)
  ctx.bezierCurveTo(104, 54, 76, 128, 0, 134)
  ctx.bezierCurveTo(-76, 128, -104, 54, -104, -36)
  ctx.closePath()
}

function drawLowerBodyAndLegs(ctx: Ctx, rig: CharacterRigDef, pose: CharacterPose, t: number, seed: number) {
  const isSaree = rig.outfitKind === 'saree_anchal' || rig.outfitKind === 'saree_modern' || rig.outfitKind === 'bridal_saree'
  const isSalwar = rig.outfitKind === 'salwar_braid' || rig.outfitKind === 'hijab_modest' || rig.outfitKind === 'frock_girl'
  const isPanjabi = rig.outfitKind === 'panjabi' || rig.outfitKind === 'waistcoat_panjabi'
  const isLungi = rig.id === 'char_rickshaw_uncle' || rig.id === 'char_tea_seller'

  const pantsColor = isPanjabi ? '#dedad0'
    : isLungi ? '#2c4239'
    : rig.outfitKind === 'police_uniform' || rig.outfitKind === 'guard_uniform' ? rig.outfitDark
    : rig.outfitKind === 'doctor_coat' ? '#2c3642'
    : rig.gender === 'female' ? rig.outfitDark : '#232832'
  const pantsDark = isPanjabi ? '#bab4a6'
    : isLungi ? '#1a2923'
    : '#14171d'
  const shoeColor = isPanjabi || isLungi ? '#5c3c24' : isSaree ? '#6b2824' : '#1b1c20'

  const hipY = 516
  ctx.save()

  if (pose === 'sitting_rickshaw' || pose === 'sitting_desk' || pose === 'sleeping') {
    // Seated pose: splayed knees forward + vertical calves down to footrest
    const kneeY = 602
    const ankleY = 790
    if (!rig.isShadow) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.24)'
      ctx.beginPath(); ctx.ellipse(0, ankleY + 34, 150, 22, 0, 0, Math.PI * 2); ctx.fill()
    }
    if (isSaree || isSalwar || isLungi) {
      ctx.fillStyle = isLungi ? '#2c4239' : rig.outfitMain
      ctx.beginPath()
      ctx.moveTo(-142, hipY - 10); ctx.lineTo(142, hipY - 10)
      ctx.lineTo(156, ankleY + 6); ctx.lineTo(-156, ankleY + 6)
      ctx.closePath(); ctx.fill()
      if (isLungi || isSaree) {
        ctx.fillStyle = isLungi ? '#a83c32' : (rig.outfitAccent ?? rig.outfitDark)
        ctx.fillRect(-152, ankleY - 16, 304, 18)
      }
    } else {
      for (const side of [-1, 1]) {
        const hipX = side * 66
        const kneeX = side * 86
        // Thigh
        ctx.fillStyle = pantsColor
        ctx.beginPath(); ctx.roundRect(Math.min(hipX, kneeX) - 36, hipY - 14, Math.abs(kneeX - hipX) + 74, 110, 28); ctx.fill()
        // Calf
        ctx.fillStyle = pantsDark
        ctx.beginPath(); ctx.roundRect(kneeX - 32, kneeY - 12, 64, ankleY - kneeY + 18, 22); ctx.fill()
        // Knee crease highlight
        ctx.fillStyle = 'rgba(255,255,255,0.08)'
        ctx.beginPath(); ctx.ellipse(kneeX, kneeY + 4, 22, 11, 0, 0, Math.PI * 2); ctx.fill()
        // Shoe
        ctx.fillStyle = shoeColor
        ctx.beginPath(); ctx.ellipse(kneeX + side * 8, ankleY + 14, 34, 18, side * 0.1, 0, Math.PI * 2); ctx.fill()
      }
    }
    if (isPanjabi) {
      ctx.fillStyle = rig.outfitMain
      ctx.beginPath(); ctx.roundRect(-146, hipY - 18, 292, 92, 16); ctx.fill()
    }
    ctx.restore()
    return
  }

  // Standing / Walking / Pedaling / Shocked / Offering Note
  const stride = pose === 'walking' ? Math.sin(t * 5.2 + seed) : pose === 'pedaling' ? Math.sin(t * 7.8 + seed) : 0
  const squat = pose === 'shocked_freeze' ? 14 : 0
  const lLift = pose === 'pedaling' ? Math.max(0, stride) * 48 : pose === 'walking' ? Math.max(0, stride) * 24 : 0
  const rLift = pose === 'pedaling' ? Math.max(0, -stride) * 48 : pose === 'walking' ? Math.max(0, -stride) * 24 : 0
  const lAng = pose === 'walking' ? stride * 12 : pose === 'pedaling' ? stride * 18 : 0
  const rAng = pose === 'walking' ? -stride * 12 : pose === 'pedaling' ? -stride * 18 : 0

  if (!rig.isShadow) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)'
    ctx.beginPath(); ctx.ellipse(0, 924 - squat, 148, 24, 0, 0, Math.PI * 2); ctx.fill()
  }

  if (isSaree || isLungi) {
    // Full-length Bengali saree or lungi skirt down to ankles
    ctx.fillStyle = isLungi ? '#2a3d35' : rig.outfitMain
    ctx.beginPath()
    ctx.moveTo(-142, hipY - 12); ctx.lineTo(142, hipY - 12)
    ctx.lineTo(162, 886 - squat); ctx.lineTo(-162, 886 - squat)
    ctx.closePath(); ctx.fill()
    // Pleats & decorative border
    ctx.strokeStyle = isLungi ? 'rgba(0,0,0,0.22)' : 'rgba(255,255,255,0.16)'
    ctx.lineWidth = 3
    for (const px of [-45, -18, 12, 42]) {
      ctx.beginPath(); ctx.moveTo(px * 0.7, hipY + 12); ctx.lineTo(px, 882 - squat); ctx.stroke()
    }
    ctx.fillStyle = isLungi ? '#a83b32' : (rig.outfitAccent ?? rig.outfitDark)
    ctx.fillRect(-160, 858 - squat, 320, 26)
    // Ankles + sandals
    for (const sx of [-58, 58]) {
      ctx.fillStyle = rig.skinShadow
      ctx.beginPath(); ctx.roundRect(sx - 18, 876 - squat, 36, 26, 8); ctx.fill()
      ctx.fillStyle = shoeColor
      ctx.beginPath(); ctx.ellipse(sx, 908 - squat, 36, 14, 0, 0, Math.PI * 2); ctx.fill()
    }
  } else {
    // Articulated left & right legs (thigh -> knee -> calf -> footwear)
    const legs: Array<{ sx: number; ang: number; lift: number; side: number }> = [
      { sx: -62, ang: lAng, lift: lLift, side: -1 },
      { sx: 62, ang: rAng, lift: rLift, side: 1 }
    ]
    for (const leg of legs) {
      ctx.save()
      ctx.translate(leg.sx, hipY - squat * 0.4)
      ctx.rotate((leg.ang * Math.PI) / 180)
      // Thigh
      ctx.fillStyle = pantsColor
      ctx.beginPath(); ctx.roundRect(-38, -8, 76, 196, 26); ctx.fill()
      // Knee & calf
      ctx.translate(0, 178 - leg.lift * 0.45)
      ctx.fillStyle = pantsDark
      ctx.beginPath(); ctx.roundRect(-33, -10, 66, 210 - leg.lift * 0.4, 22); ctx.fill()
      // Footwear
      const footY = 196 - leg.lift * 0.4
      ctx.fillStyle = rig.skinShadow
      ctx.beginPath(); ctx.roundRect(-18, footY - 12, 36, 20, 6); ctx.fill()
      ctx.fillStyle = shoeColor
      ctx.beginPath(); ctx.ellipse(leg.side * 8, footY + 12, 42, 16, 0, 0, Math.PI * 2); ctx.fill()
      ctx.restore()
    }

    if (isPanjabi || isSalwar) {
      // Draped kurta / kameez skirt hem over upper thighs
      ctx.fillStyle = rig.outfitMain
      ctx.beginPath()
      ctx.moveTo(-146, hipY - 22); ctx.lineTo(146, hipY - 22)
      ctx.lineTo(156, hipY + 135); ctx.quadraticCurveTo(0, hipY + 150, -156, hipY + 135)
      ctx.closePath(); ctx.fill()
      ctx.fillStyle = rig.outfitDark
      ctx.fillRect(-152, hipY + 124, 304, 12)
    }
  }
  ctx.restore()
}

function gestureAngles(g: CharacterGesture, t: number, seed: number, pose: CharacterPose = 'standing') {
  const sway = Math.sin(t * 1.6 + seed) * 2.5
  if (pose === 'pedaling') {
    const ped = Math.sin(t * 7.8 + seed) * 6
    return { shL: -34 + ped, elL: -32, shR: 34 - ped, elR: 32 }
  }
  if (pose === 'sleeping') {
    return { shL: -18, elL: -64, shR: 18, elR: 64 }
  }
  if (pose === 'sitting_rickshaw') {
    return { shL: -14 + sway * 0.5, elL: -48, shR: 14 - sway * 0.5, elR: 48 }
  }
  switch (g) {
    case 'talk':
      return {
        shL: 8 + Math.sin(t * 3.1 + seed) * 7,
        elL: -26 + Math.sin(t * 3.1 + 1) * 10,
        shR: -10 - Math.cos(t * 2.7 + seed) * 8,
        elR: -32 + Math.cos(t * 2.7) * 10
      }
    case 'point':
      return { shL: 6 + sway, elL: -10, shR: -58, elR: -48 }
    case 'hands_face':
      // Elbows drop down cleanly, forearms bend upward beside cheeks (zero neck clipping!)
      return { shL: 16 + sway * 0.5, elL: -152, shR: -16 - sway * 0.5, elR: 152 }
    case 'hold_note':
    case 'hold_wallet':
    case 'hold_case':
      // Forearm extended inward-forward so held object stays inside 9:16 portrait frame
      return { shL: 6 + sway, elL: -12, shR: -22, elR: -92 }
    case 'wipe_eyes':
      return { shL: 4 + sway, elL: -10, shR: -130, elR: -115 }
    case 'phone_ear':
      return { shL: 5 + sway, elL: -8, shR: -125, elR: -112 }
    case 'folded':
      return { shL: -28, elL: -82, shR: 28, elR: 82 }
    case 'reach':
      return { shL: -42, elL: -18, shR: -48, elR: -15 }
    case 'walk': {
      const w = Math.sin(t * 5.2 + seed) * 22
      return { shL: w, elL: -16, shR: -w, elR: -16 }
    }
    case 'headphones':
    case 'idle':
    default:
      return { shL: 3 + sway, elL: -6, shR: -3 - sway, elR: 6 }
  }
}

function drawArm(
  ctx: Ctx,
  rig: CharacterRigDef,
  x: number,
  y: number,
  shDeg: number,
  elDeg: number,
  watch: boolean,
  heldItem: CharacterHeldItem = 'none'
) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate((shDeg * Math.PI) / 180)

  ctx.fillStyle = rig.outfitMain
  ctx.beginPath(); ctx.roundRect(-27, -12, 54, 144, 25); ctx.fill()
  ctx.fillStyle = rig.outfitDark
  ctx.beginPath(); ctx.roundRect(-29, 112, 58, 22, 8); ctx.fill()

  ctx.translate(0, 130)
  ctx.rotate((elDeg * Math.PI) / 180)
  const fullSleeve = rig.outfitKind === 'doctor_coat' || rig.outfitKind === 'hijab_modest' || rig.outfitKind === 'panjabi'
  ctx.fillStyle = fullSleeve ? rig.outfitMain : rig.skinMid
  ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2); ctx.fill()
  ctx.beginPath()
  ctx.moveTo(-21, 0); ctx.lineTo(21, 0); ctx.lineTo(16, 134); ctx.lineTo(-16, 134); ctx.closePath()
  ctx.fill()

  if (watch && !rig.isShadow) {
    ctx.fillStyle = '#2c1d16'
    ctx.beginPath(); ctx.roundRect(-18, 106, 36, 12, 4); ctx.fill()
    ctx.fillStyle = '#e8dfc8'
    ctx.strokeStyle = '#6e5a44'
    ctx.lineWidth = 2
    ctx.beginPath(); ctx.arc(0, 112, 8.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke()
  }

  ctx.translate(0, 134)
  ctx.fillStyle = rig.skinMid
  ctx.beginPath(); ctx.ellipse(0, 17, 21, 24, 0, 0, Math.PI * 2); ctx.fill()
  for (const fx of [-15, -5, 5, 14]) {
    ctx.beginPath(); ctx.roundRect(fx - 4, 24, 8, 22, 4); ctx.fill()
  }

  if (heldItem === 'phone') {
    ctx.fillStyle = '#1b2028'
    ctx.strokeStyle = '#495668'
    ctx.lineWidth = 2.5
    ctx.beginPath(); ctx.roundRect(-22, -26, 44, 78, 8); ctx.fill(); ctx.stroke()
  } else if (heldItem === 'taka_note') {
    // Folded 100 Taka note with torn taped corner held in fingers
    ctx.save()
    ctx.rotate(0.45)
    ctx.fillStyle = '#7e4964'
    ctx.strokeStyle = '#d9c4cf'
    ctx.lineWidth = 2
    ctx.beginPath(); ctx.roundRect(-12, -46, 86, 44, 4); ctx.fill(); ctx.stroke()
    ctx.fillStyle = 'rgba(245, 232, 168, 0.72)'
    ctx.fillRect(52, -48, 22, 16) // visible translucent tape patch!
    ctx.restore()
  } else if (heldItem === 'wallet') {
    ctx.fillStyle = '#42291c'
    ctx.strokeStyle = '#6e4933'
    ctx.lineWidth = 2
    ctx.beginPath(); ctx.roundRect(-14, -22, 62, 46, 6); ctx.fill(); ctx.stroke()
  } else if (heldItem === 'glasses_case') {
    ctx.fillStyle = '#3b281c'
    ctx.strokeStyle = '#805b3f'
    ctx.lineWidth = 2.5
    ctx.beginPath(); ctx.roundRect(-16, -24, 78, 36, 12); ctx.fill(); ctx.stroke()
  }
  ctx.restore()
}

function drawSideBraid(ctx: Ctx, color: string, x: number, y: number) {
  ctx.save()
  ctx.fillStyle = color
  for (let i = 0; i < 6; i++) {
    ctx.beginPath()
    ctx.ellipse(x + (i % 2) * 4, y + i * 26, 15 - i * 0.8, 17, 0.15, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()
}

function drawEye(
  ctx: Ctx,
  cx: number,
  cy: number,
  eyeX: number,
  eyeY: number,
  blink: number,
  expr: CharacterExpression,
  lidColor: string
) {
  ctx.save()
  ctx.translate(cx, cy)

  const wide = expr === 'shock' || expr === 'fear' ? 1.22 : 1
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(-27, 0)
  ctx.quadraticCurveTo(0, -21 * wide, 27, 0)
  ctx.quadraticCurveTo(0, 18 * wide, -27, 0)
  ctx.closePath()
  ctx.fillStyle = '#f7f2ea'
  ctx.fill()
  ctx.clip()

  const px = eyeX * 8
  const py = eyeY * 5
  const irisR = expr === 'shock' || expr === 'fear' ? 11 : 12.5
  ctx.fillStyle = '#2c1810'
  ctx.beginPath(); ctx.arc(px, py, irisR, 0, Math.PI * 2); ctx.fill()
  ctx.fillStyle = '#100806'
  ctx.beginPath(); ctx.arc(px, py, irisR * 0.52, 0, Math.PI * 2); ctx.fill()
  ctx.fillStyle = '#ffffff'
  ctx.beginPath(); ctx.arc(px - 4, py - 4, 3.3, 0, Math.PI * 2); ctx.fill()
  ctx.globalAlpha = 0.75
  ctx.beginPath(); ctx.arc(px + 4, py + 3, 1.5, 0, Math.PI * 2); ctx.fill()
  ctx.globalAlpha = 1

  const restOpen = expr === 'shock' || expr === 'fear' ? -48 : expr === 'sad' ? -34 : -42
  const lidY = restOpen + blink * 34
  ctx.fillStyle = lidColor
  ctx.fillRect(-32, lidY, 64, 36)
  ctx.restore()

  ctx.strokeStyle = '#24140e'
  ctx.lineWidth = 4.2
  ctx.lineCap = 'round'
  const archY = (-21 * wide) + blink * 19
  ctx.beginPath()
  ctx.moveTo(-28, -1)
  ctx.quadraticCurveTo(0, archY, 28, -1)
  ctx.stroke()
  ctx.restore()
}

function drawBrows(ctx: Ctx, expr: CharacterExpression, color: string, speechLift = 0) {
  ctx.save()
  ctx.strokeStyle = color
  ctx.lineWidth = 8
  ctx.lineCap = 'round'
  let lift = speechLift
  let tilt = 0
  if (expr === 'shock') { lift -= 10; tilt = -3 }
  else if (expr === 'fear') { lift -= 7; tilt = -8 }
  else if (expr === 'sad') { lift -= 2; tilt = -9 }
  else if (expr === 'angry' || expr === 'determined') { lift += 4; tilt = 9 }
  else if (expr === 'happy') { lift -= 4; tilt = -2 }

  ctx.beginPath()
  ctx.moveTo(-71, -30 + lift - tilt * 0.5)
  ctx.quadraticCurveTo(-44, -43 + lift, -19, -34 + lift + tilt)
  ctx.stroke()

  ctx.beginPath()
  ctx.moveTo(19, -34 + lift + tilt)
  ctx.quadraticCurveTo(44, -43 + lift, 71, -30 + lift - tilt * 0.5)
  ctx.stroke()
  ctx.restore()
}

function drawMouth(ctx: Ctx, expr: CharacterExpression, viseme: VisemeShape, open: number) {
  ctx.save()
  ctx.translate(0, 78)
  if (expr === 'shock') {
    ctx.fillStyle = '#3b1914'; ctx.strokeStyle = '#633324'; ctx.lineWidth = 4
    ctx.beginPath(); ctx.ellipse(0, 4, 21, 17, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke()
    ctx.fillStyle = '#f3ede2'
    ctx.beginPath(); ctx.ellipse(0, -6, 13, 3.5, 0, 0, Math.PI); ctx.fill()
    ctx.restore()
    return
  }
  if (viseme === 'mbp') {
    ctx.strokeStyle = '#5e3322'; ctx.lineWidth = 5.6; ctx.lineCap = 'round'
    ctx.beginPath(); ctx.moveTo(-22, 1); ctx.lineTo(22, 1); ctx.stroke()
  } else if (viseme !== 'rest' || open > 0.09) {
    const o = Math.max(0.2, open)
    const rx = viseme === 'oo' ? 10 + o * 4 : viseme === 'ee' ? 23 + o * 5 : 15 + o * 9
    const ry = viseme === 'oo' ? 9 + o * 8 : viseme === 'ee' ? 5 + o * 5 : 5 + o * 15
    ctx.fillStyle = '#3b1914'
    ctx.strokeStyle = '#633324'
    ctx.lineWidth = 4
    ctx.beginPath(); ctx.ellipse(0, 2, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke()
    if (o > 0.24 && viseme !== 'oo') {
      ctx.fillStyle = '#f3ede2'
      ctx.beginPath()
      ctx.ellipse(0, 2 - ry * 0.58, rx * 0.72, Math.max(2.2, ry * 0.26), 0, 0, Math.PI)
      ctx.fill()
    }
    if (viseme === 'aa' || viseme === 'eh') {
      ctx.fillStyle = '#99483e'
      ctx.beginPath()
      ctx.ellipse(0, 2 + ry * 0.45, rx * 0.56, ry * 0.34, 0, 0, Math.PI * 2)
      ctx.fill()
    }
  } else {
    ctx.strokeStyle = '#5e3322'
    ctx.lineWidth = 5.2
    ctx.lineCap = 'round'
    ctx.beginPath()
    if (expr === 'happy') {
      ctx.moveTo(-26, -2); ctx.quadraticCurveTo(0, 15, 26, -2)
    } else if (expr === 'sad' || expr === 'fear') {
      ctx.moveTo(-24, 6); ctx.quadraticCurveTo(0, -7, 24, 6)
    } else if (expr === 'determined' || expr === 'angry') {
      ctx.moveTo(-26, 0); ctx.lineTo(26, 0)
    } else {
      ctx.moveTo(-22, 0); ctx.quadraticCurveTo(0, 5, 22, 0)
    }
    ctx.stroke()
  }
  ctx.restore()
}

function drawCatCharacter(ctx: Ctx, rig: CharacterRigDef, _data: CharacterClipData, t: number, voiceAmp: number) {
  const blink = computeBlink(t, 1.3)
  const tailWag = Math.sin(t * 2.4) * 18
  ctx.save()
  ctx.translate(0, 80)

  ctx.strokeStyle = rig.skinShadow
  ctx.lineWidth = 20
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(75, 110)
  ctx.bezierCurveTo(155, 80, 165 + tailWag, -30, 115 + tailWag, -85)
  ctx.stroke()

  ctx.fillStyle = rig.skinLight
  ctx.beginPath(); ctx.ellipse(0, 75, 92, 105, 0, 0, Math.PI * 2); ctx.fill()
  ctx.fillStyle = rig.skinShadow
  ctx.beginPath(); ctx.ellipse(34, 48, 42, 54, 0.3, 0, Math.PI * 2); ctx.fill()
  ctx.fillStyle = rig.skinMid
  ctx.beginPath(); ctx.roundRect(-52, 70, 34, 118, 16); ctx.fill()
  ctx.beginPath(); ctx.roundRect(18, 70, 34, 118, 16); ctx.fill()

  ctx.translate(0, -68 + Math.sin(t * 2.2) * 2)
  ctx.fillStyle = rig.skinLight
  ctx.beginPath(); ctx.moveTo(-74, -30); ctx.lineTo(-56, -112); ctx.lineTo(-14, -64); ctx.closePath(); ctx.fill()
  ctx.fillStyle = rig.skinShadow
  ctx.beginPath(); ctx.moveTo(74, -30); ctx.lineTo(56, -112); ctx.lineTo(14, -64); ctx.closePath(); ctx.fill()

  ctx.fillStyle = rig.skinLight
  ctx.beginPath(); ctx.ellipse(0, -10, 84, 72, 0, 0, Math.PI * 2); ctx.fill()
  ctx.fillStyle = rig.skinShadow
  ctx.beginPath(); ctx.arc(46, -42, 38, -0.4, 2.5); ctx.fill()

  for (const sx of [-32, 32]) {
    ctx.fillStyle = '#c8d657'
    ctx.beginPath(); ctx.ellipse(sx, -14, 20, 18 * (1 - blink * 0.9), 0, 0, Math.PI * 2); ctx.fill()
    ctx.fillStyle = '#121210'
    ctx.beginPath(); ctx.ellipse(sx, -14, 8, 15 * (1 - blink * 0.9), 0, 0, Math.PI * 2); ctx.fill()
    ctx.fillStyle = '#ffffff'
    ctx.beginPath(); ctx.arc(sx - 5, -19, 3.5, 0, Math.PI * 2); ctx.fill()
  }

  ctx.fillStyle = '#d98a82'
  ctx.beginPath(); ctx.moveTo(-7, 10); ctx.lineTo(7, 10); ctx.lineTo(0, 19); ctx.closePath(); ctx.fill()
  ctx.strokeStyle = '#332926'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(-14, 24); ctx.quadraticCurveTo(-7, 31, 0, 22); ctx.quadraticCurveTo(7, 31, 14, 24)
  ctx.stroke()
  if (voiceAmp > 0.08) {
    ctx.fillStyle = '#8c3f3d'
    ctx.beginPath(); ctx.ellipse(0, 29, 7, 6 * Math.min(1, voiceAmp * 2), 0, 0, Math.PI * 2); ctx.fill()
  }

  ctx.strokeStyle = 'rgba(255,255,255,0.85)'
  ctx.lineWidth = 2
  for (const wy of [-4, 4, 12]) {
    ctx.beginPath(); ctx.moveTo(-48, 12 + wy * 0.4); ctx.lineTo(-118, 8 + wy); ctx.stroke()
    ctx.beginPath(); ctx.moveTo(48, 12 + wy * 0.4); ctx.lineTo(118, 8 + wy); ctx.stroke()
  }
  ctx.restore()
}

// ============================================================================
// ENVIRONMENT RENDERER (14 Storybook Bengali Locations)
// ============================================================================
export function drawEnvironmentLayer(
  ctx: Ctx,
  W: number,
  H: number,
  env: EnvironmentClipData,
  lt: number
) {
  const zoom = 1 + (env.cameraZoom ?? 0.04) * Math.min(1, lt / 8)
  const panX = (env.cameraPanX ?? 0) * lt
  const flickerAmt = env.flicker ? (0.82 + 0.18 * hash01(Math.floor(lt * 14))) : 1

  ctx.save()
  ctx.translate(W / 2 + panX, H / 2)
  ctx.scale(zoom, zoom)
  ctx.translate(-W / 2, -H / 2)

  if (env.layer !== 'fg') {
    drawEnvBackground(ctx, W, H, env.envId, env.mood, lt, flickerAmt)
  }
  if (env.layer === 'fg' || env.layer === 'full') {
    drawEnvForeground(ctx, W, H, env.envId, lt)
  }
  ctx.restore()
}

function drawEnvBackground(ctx: Ctx, W: number, H: number, envId: string, mood: EnvironmentClipData['mood'], lt: number, flicker: number) {
  const palettes: Record<EnvironmentClipData['mood'], [string, string, string]> = {
    warm: ['#8a8165', '#68624c', '#433f31'],
    night: ['#2e3133', '#1c2026', '#0e1116'],
    dawn: ['#64707a', '#424b54', '#232830'],
    day: ['#b6c5b0', '#8d9b85', '#5a6554']
  }
  const [c0, c1, c2] = palettes[mood] ?? palettes.warm
  const wall = ctx.createRadialGradient(W * 0.5, H * 0.25, W * 0.08, W * 0.5, H * 0.45, Math.max(W, H) * 0.85)
  wall.addColorStop(0, c0); wall.addColorStop(0.55, c1); wall.addColorStop(1, c2)
  ctx.fillStyle = wall
  ctx.fillRect(-60, -60, W + 120, H + 120)

  if (envId === 'env_dhaka_stairwell') {
    drawBengaliWindow(ctx, W * 0.52, H * 0.14, W * 0.34, H * 0.27, mood)
    drawWoodenDoor(ctx, W * 0.12, H * 0.16, W * 0.31, H * 0.44)
    const glow = ctx.createRadialGradient(W * 0.32, H * 0.08, 10, W * 0.32, H * 0.08, W * 0.48)
    glow.addColorStop(0, `rgba(255, 220, 138, ${0.55 * flicker})`)
    glow.addColorStop(0.45, `rgba(235, 176, 72, ${0.18 * flicker})`)
    glow.addColorStop(1, 'rgba(235, 176, 72, 0)')
    ctx.fillStyle = glow
    ctx.fillRect(0, 0, W, H * 0.7)

    for (let i = 0; i < 5; i++) {
      const sy = H * 0.68 + i * (H * 0.068)
      const pad = (4 - i) * (W * 0.022)
      ctx.fillStyle = mood === 'night' ? '#582920' : '#8b4233'
      ctx.fillRect(pad, sy, W - pad * 2, H * 0.032)
      ctx.fillStyle = mood === 'night' ? '#2c1410' : '#4e2119'
      ctx.fillRect(pad, sy + H * 0.032, W - pad * 2, H * 0.038)
      ctx.strokeStyle = '#b45d4b'
      ctx.lineWidth = 3
      ctx.beginPath(); ctx.moveTo(pad, sy + H * 0.032); ctx.lineTo(W - pad, sy + H * 0.032); ctx.stroke()
    }
  } else if (envId === 'env_bengali_room') {
    drawWoodenDoor(ctx, W * 0.04, H * 0.15, W * 0.34, H * 0.56)
    drawBengaliWindow(ctx, W * 0.54, H * 0.13, W * 0.38, H * 0.34, mood)
    ctx.fillStyle = 'rgba(248, 226, 172, 0.11)'
    ctx.beginPath()
    ctx.moveTo(W * 0.56, H * 0.14); ctx.lineTo(W * 0.92, H * 0.14)
    ctx.lineTo(W * 0.68, H * 0.85); ctx.lineTo(W * 0.26, H * 0.85)
    ctx.closePath(); ctx.fill()
    ctx.fillStyle = '#6a3829'
    ctx.fillRect(-40, H * 0.73, W + 80, H * 0.32)
  } else if (envId === 'env_bengali_kitchen') {
    ctx.fillStyle = '#dfd3b5'
    ctx.fillRect(0, H * 0.15, W, H * 0.28)
    ctx.strokeStyle = 'rgba(120, 108, 84, 0.35)'
    ctx.lineWidth = 2
    const step = W / 10
    for (let x = 0; x <= W; x += step) { ctx.beginPath(); ctx.moveTo(x, H * 0.15); ctx.lineTo(x, H * 0.43); ctx.stroke() }
    for (let y = H * 0.15; y <= H * 0.43; y += step) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke() }
    ctx.fillStyle = '#7e735c'; ctx.fillRect(0, H * 0.43, W, H * 0.26)
    ctx.fillStyle = '#534131'; ctx.fillRect(0, H * 0.69, W, H * 0.34)
    ctx.fillStyle = '#3b352c'; ctx.beginPath(); ctx.roundRect(W * 0.58, H * 0.38, W * 0.32, H * 0.05, 8); ctx.fill()
    ctx.fillStyle = '#26231e'; ctx.beginPath(); ctx.ellipse(W * 0.74, H * 0.35, W * 0.18, H * 0.018, 0, 0, Math.PI * 2); ctx.fill()
  } else if (envId === 'env_post_office') {
    const cx = W * 0.08, cy = H * 0.14, cw = W * 0.84, ch = H * 0.30
    ctx.fillStyle = '#433223'; ctx.fillRect(cx, cy, cw, ch)
    const cols = 4, rows = 4, pw = cw / cols, ph = ch / rows
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        ctx.fillStyle = '#291e14'
        ctx.fillRect(cx + c * pw + 8, cy + r * ph + 8, pw - 16, ph - 16)
        if ((r + c) % 2 === 0) {
          ctx.fillStyle = '#d8d2c3'
          ctx.fillRect(cx + c * pw + 16, cy + r * ph + ph - 24, (pw - 32) * 0.65, 11)
        }
      }
    }
    ctx.fillStyle = '#5b3328'; ctx.fillRect(0, H * 0.74, W, H * 0.3)
  } else if (envId === 'env_midnight_desk') {
    const bg = ctx.createRadialGradient(W * 0.5, H * 0.45, 20, W * 0.5, H * 0.5, Math.max(W, H) * 0.8)
    bg.addColorStop(0, '#222d3d'); bg.addColorStop(0.6, '#151c27'); bg.addColorStop(1, '#0b0f15')
    ctx.fillStyle = bg; ctx.fillRect(-40, -40, W + 80, H + 80)
    const pg = ctx.createRadialGradient(W * 0.5, H * 0.62, 10, W * 0.5, H * 0.62, W * 0.45)
    pg.addColorStop(0, `rgba(138, 196, 228, ${0.28 + 0.05 * Math.sin(lt * 3)})`); pg.addColorStop(1, 'rgba(138, 196, 228, 0)')
    ctx.fillStyle = pg; ctx.fillRect(0, 0, W, H)
  } else if (envId === 'env_courtyard_trees') {
    const sky = ctx.createLinearGradient(0, 0, 0, H * 0.58)
    sky.addColorStop(0, mood === 'night' ? '#1c2430' : '#a8b7b2')
    sky.addColorStop(1, mood === 'night' ? '#2c3642' : '#cfd6c6')
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H * 0.6)
    ctx.fillStyle = mood === 'night' ? '#24332a' : '#576f52'
    for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(W * (0.1 + i * 0.18), H * 0.52, W * 0.16, 0, Math.PI * 2); ctx.fill() }
    ctx.fillStyle = mood === 'night' ? '#1c1813' : '#5b4b36'; ctx.fillRect(0, H * 0.56, W, H * 0.48)
    ctx.fillStyle = '#3a2b1e'
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W * 0.16, 0); ctx.lineTo(W * 0.21, H * 0.68); ctx.lineTo(0, H * 0.68); ctx.closePath(); ctx.fill()
  } else if (envId === 'env_dhaka_street') {
    // Dhaka street: apartment blocks, overhead electric wires, sodium streetlight cone, sidewalk & asphalt road
    const sky = ctx.createLinearGradient(0, 0, 0, H * 0.62)
    if (mood === 'day') { sky.addColorStop(0, '#9db2be'); sky.addColorStop(1, '#c8d1c5') }
    else if (mood === 'dawn') { sky.addColorStop(0, '#455163'); sky.addColorStop(1, '#8c7d6e') }
    else { sky.addColorStop(0, '#131822'); sky.addColorStop(1, '#232a36') }
    ctx.fillStyle = sky; ctx.fillRect(-40, -40, W + 80, H * 0.68)

    // Apartment buildings silhouette
    const bCols = mood === 'day' ? ['#777468', '#666358', '#807b6e'] : ['#1f232c', '#181b22', '#252a34']
    const blocks = [[0.02, 0.22, 0.28, 0.45], [0.32, 0.16, 0.34, 0.51], [0.68, 0.25, 0.30, 0.42]]
    blocks.forEach(([bx, by, bw, bh], bi) => {
      ctx.fillStyle = bCols[bi % bCols.length]
      ctx.fillRect(W * bx, H * by, W * bw, H * bh)
      // Lit apartment windows
      ctx.fillStyle = mood === 'day' ? 'rgba(40,48,54,0.45)' : 'rgba(240, 188, 98, 0.55)'
      for (let wy = 0; wy < 4; wy++) {
        for (let wx = 0; wx < 3; wx++) {
          if ((bi + wx + wy) % 2 === 0) {
            ctx.fillRect(W * (bx + 0.04 + wx * 0.08), H * (by + 0.05 + wy * 0.09), W * 0.045, H * 0.045)
          }
        }
      }
    })

    // Overhead Dhaka electric cables
    ctx.strokeStyle = 'rgba(18,18,20,0.65)'
    ctx.lineWidth = 2
    for (let i = 0; i < 3; i++) {
      ctx.beginPath()
      ctx.moveTo(0, H * (0.15 + i * 0.025))
      ctx.quadraticCurveTo(W * 0.5, H * (0.21 + i * 0.03), W, H * (0.14 + i * 0.02))
      ctx.stroke()
    }

    // Sidewalk & asphalt road
    ctx.fillStyle = mood === 'day' ? '#7a756b' : '#2d2e32'
    ctx.fillRect(-40, H * 0.65, W + 80, H * 0.06)
    ctx.fillStyle = mood === 'day' ? '#494a4d' : '#181a1f'
    ctx.fillRect(-40, H * 0.71, W + 80, H * 0.34)
    // Road divider dashes
    ctx.fillStyle = 'rgba(225, 205, 145, 0.35)'
    for (let i = 0; i < 5; i++) ctx.fillRect(W * (0.05 + i * 0.22), H * 0.85, W * 0.11, H * 0.01)

    // Street lamppost & warm sodium cone
    ctx.fillStyle = '#24262b'
    ctx.fillRect(W * 0.82, H * 0.14, W * 0.022, H * 0.54)
    ctx.beginPath(); ctx.moveTo(W * 0.83, H * 0.14); ctx.lineTo(W * 0.68, H * 0.14); ctx.lineTo(W * 0.68, H * 0.16); ctx.stroke()
    if (mood !== 'day') {
      const cone = ctx.createRadialGradient(W * 0.68, H * 0.16, 8, W * 0.68, H * 0.45, W * 0.55)
      cone.addColorStop(0, `rgba(255, 212, 122, ${0.52 * flicker})`)
      cone.addColorStop(0.5, `rgba(240, 175, 70, ${0.16 * flicker})`)
      cone.addColorStop(1, 'rgba(240, 175, 70, 0)')
      ctx.fillStyle = cone
      ctx.fillRect(0, 0, W, H)
    }
  } else if (envId === 'env_village_road') {
    // Winding terracotta mud path through lush gouache paddy fields + distant tin-roof hut & palm tree
    const sky = ctx.createLinearGradient(0, 0, 0, H * 0.52)
    sky.addColorStop(0, mood === 'night' ? '#16202e' : mood === 'dawn' ? '#7a8896' : '#9eb8bf')
    sky.addColorStop(1, mood === 'night' ? '#253340' : '#d8d5be')
    ctx.fillStyle = sky; ctx.fillRect(-40, -40, W + 80, H * 0.55)

    // Distant treeline & village hut
    ctx.fillStyle = mood === 'night' ? '#1d2b24' : '#4a6346'
    for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.arc(W * (i * 0.15), H * 0.50, W * 0.12, 0, Math.PI * 2); ctx.fill() }
    // Village mud/tin hut
    ctx.fillStyle = mood === 'night' ? '#2b241c' : '#786147'
    ctx.fillRect(W * 0.66, H * 0.43, W * 0.20, H * 0.10)
    ctx.fillStyle = mood === 'night' ? '#1e1915' : '#4f3d2c'
    ctx.beginPath(); ctx.moveTo(W * 0.63, H * 0.44); ctx.lineTo(W * 0.76, H * 0.36); ctx.lineTo(W * 0.89, H * 0.44); ctx.closePath(); ctx.fill()

    // Paddy fields
    ctx.fillStyle = mood === 'night' ? '#203024' : '#6b8756'
    ctx.fillRect(-40, H * 0.52, W + 80, H * 0.52)

    // Winding village mud road
    ctx.fillStyle = mood === 'night' ? '#3a2f25' : '#9c7b56'
    ctx.beginPath()
    ctx.moveTo(W * 0.42, H * 0.52)
    ctx.bezierCurveTo(W * 0.30, H * 0.68, W * 0.18, H * 0.84, -20, H * 1.04)
    ctx.lineTo(W * 0.92, H * 1.04)
    ctx.bezierCurveTo(W * 0.68, H * 0.82, W * 0.56, H * 0.68, W * 0.54, H * 0.52)
    ctx.closePath()
    ctx.fill()
  } else if (envId === 'env_tea_stall') {
    // Roadside Bengali Tong tea stall: wooden counter, hanging bulb, glass biscuit jars, steaming kettle
    ctx.fillStyle = mood === 'night' ? '#1b2028' : '#5e645b'
    ctx.fillRect(-40, -40, W + 80, H + 80)
    // Corrugated tin shed roof
    ctx.fillStyle = '#3d352e'
    ctx.beginPath(); ctx.moveTo(-20, H * 0.14); ctx.lineTo(W + 20, H * 0.18); ctx.lineTo(W + 20, H * 0.06); ctx.lineTo(-20, H * 0.04); ctx.closePath(); ctx.fill()
    // Wooden stall pillars & counter
    ctx.fillStyle = '#4a3525'
    ctx.fillRect(W * 0.08, H * 0.14, W * 0.035, H * 0.56)
    ctx.fillRect(W * 0.88, H * 0.17, W * 0.035, H * 0.53)
    ctx.fillStyle = '#5c422e'
    ctx.fillRect(W * 0.05, H * 0.54, W * 0.90, H * 0.22)
    // Glass biscuit jars & aluminium kettle
    for (let j = 0; j < 3; j++) {
      ctx.fillStyle = 'rgba(220, 232, 235, 0.32)'
      ctx.fillRect(W * (0.16 + j * 0.11), H * 0.44, W * 0.08, H * 0.10)
      ctx.fillStyle = '#b53c32'
      ctx.fillRect(W * (0.165 + j * 0.11), H * 0.425, W * 0.07, H * 0.018)
    }
    ctx.fillStyle = '#9aa3ab'
    ctx.beginPath(); ctx.ellipse(W * 0.74, H * 0.49, W * 0.08, H * 0.045, 0, 0, Math.PI * 2); ctx.fill()
    // Warm hanging tungsten bulb
    const glow = ctx.createRadialGradient(W * 0.5, H * 0.22, 6, W * 0.5, H * 0.25, W * 0.52)
    glow.addColorStop(0, `rgba(255, 218, 130, ${0.62 * flicker})`)
    glow.addColorStop(1, 'rgba(240, 175, 70, 0)')
    ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H * 0.8)
    ctx.fillStyle = '#2d251e'; ctx.fillRect(-40, H * 0.75, W + 80, H * 0.30)
  } else if (envId === 'env_rainy_alley') {
    // Narrow Old Dhaka brick/plaster alley in rain with wet cobblestone reflections
    ctx.fillStyle = '#181e26'; ctx.fillRect(-40, -40, W + 80, H + 80)
    // Left & right perspective alley walls
    ctx.fillStyle = '#2b2d2f'
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W * 0.30, H * 0.22); ctx.lineTo(W * 0.30, H * 0.68); ctx.lineTo(0, H * 0.85); ctx.closePath(); ctx.fill()
    ctx.fillStyle = '#24272b'
    ctx.beginPath(); ctx.moveTo(W, 0); ctx.lineTo(W * 0.70, H * 0.22); ctx.lineTo(W * 0.70, H * 0.68); ctx.lineTo(W, H * 0.85); ctx.closePath(); ctx.fill()
    // Wet ground reflection
    const wet = ctx.createLinearGradient(0, H * 0.68, 0, H)
    wet.addColorStop(0, '#1e2630'); wet.addColorStop(1, '#10151c')
    ctx.fillStyle = wet; ctx.fillRect(0, H * 0.68, W, H * 0.35)
    ctx.fillStyle = `rgba(240, 184, 88, ${0.22 * flicker})`
    ctx.beginPath(); ctx.ellipse(W * 0.5, H * 0.82, W * 0.18, H * 0.04, 0, 0, Math.PI * 2); ctx.fill()
  } else if (envId === 'env_rooftop_sky') {
    // Open sky above Dhaka apartment rooftop parapet wall + moon/clouds
    const sky = ctx.createLinearGradient(0, 0, 0, H * 0.68)
    if (mood === 'night') { sky.addColorStop(0, '#0f1624'); sky.addColorStop(1, '#223046') }
    else if (mood === 'dawn') { sky.addColorStop(0, '#3e4d63'); sky.addColorStop(1, '#b88e72') }
    else { sky.addColorStop(0, '#7ea2b8'); sky.addColorStop(1, '#cdd8d6') }
    ctx.fillStyle = sky; ctx.fillRect(-40, -40, W + 80, H * 0.72)

    // Moon or soft sun
    ctx.fillStyle = mood === 'night' ? '#f2ebd9' : 'rgba(255, 236, 185, 0.75)'
    ctx.beginPath(); ctx.arc(W * 0.76, H * 0.20, W * 0.075, 0, Math.PI * 2); ctx.fill()
    // Distant skyline
    ctx.fillStyle = mood === 'night' ? '#151c28' : '#58626b'
    for (let i = 0; i < 7; i++) {
      const bh = H * (0.08 + (i % 3) * 0.05)
      ctx.fillRect(W * (i * 0.15), H * 0.66 - bh, W * 0.13, bh)
    }
    // Rooftop brick parapet wall & concrete floor
    ctx.fillStyle = mood === 'night' ? '#362e2a' : '#7a6354'
    ctx.fillRect(-40, H * 0.65, W + 80, H * 0.13)
    ctx.fillStyle = mood === 'night' ? '#242629' : '#5c5e5f'
    ctx.fillRect(-40, H * 0.78, W + 80, H * 0.26)
  } else if (envId === 'env_bus_train') {
    // Interior bus/train window with moving outside landscape streak
    ctx.fillStyle = '#363a3d'; ctx.fillRect(-40, -40, W + 80, H + 80)
    // Large rounded transit window
    const wx = W * 0.10, wy = H * 0.16, ww = W * 0.80, wh = H * 0.36
    ctx.save()
    ctx.beginPath(); ctx.roundRect(wx, wy, ww, wh, 18); ctx.clip()
    ctx.fillStyle = mood === 'night' ? '#16202e' : '#9ab3b8'
    ctx.fillRect(wx, wy, ww, wh)
    // Scrolling trees / lights outside window
    for (let i = 0; i < 6; i++) {
      const ox = wx + (((i * ww * 0.24) - (lt * 95)) % (ww * 1.3) + ww * 1.3) % (ww * 1.3) - ww * 0.15
      ctx.fillStyle = mood === 'night' ? 'rgba(245, 192, 96, 0.65)' : '#4d6b4a'
      ctx.beginPath(); ctx.arc(ox, wy + wh * 0.72, mood === 'night' ? 14 : ww * 0.12, 0, Math.PI * 2); ctx.fill()
    }
    ctx.restore()
    ctx.strokeStyle = '#222528'; ctx.lineWidth = 12
    ctx.beginPath(); ctx.roundRect(wx, wy, ww, wh, 18); ctx.stroke()
    // Seat backrest
    ctx.fillStyle = '#5c3c34'
    ctx.beginPath(); ctx.roundRect(W * 0.12, H * 0.58, W * 0.76, H * 0.42, 24); ctx.fill()
  } else if (envId === 'env_river_ghat') {
    // Tranquil Bengali river, rippling water, ghat steps & wooden country boat (nouka)
    const sky = ctx.createLinearGradient(0, 0, 0, H * 0.48)
    sky.addColorStop(0, mood === 'night' ? '#151e2e' : '#73899c')
    sky.addColorStop(1, mood === 'night' ? '#263447' : '#d9bfa3')
    ctx.fillStyle = sky; ctx.fillRect(-40, -40, W + 80, H * 0.50)

    // River water
    const water = ctx.createLinearGradient(0, H * 0.46, 0, H * 0.80)
    water.addColorStop(0, mood === 'night' ? '#1d2b3b' : '#587584')
    water.addColorStop(1, mood === 'night' ? '#111924' : '#3a515e')
    ctx.fillStyle = water; ctx.fillRect(-40, H * 0.46, W + 80, H * 0.36)

    // Wooden Nouka boat silhouette on river
    const bob = Math.sin(lt * 1.8) * 4
    ctx.fillStyle = '#2e2118'
    ctx.beginPath()
    ctx.moveTo(W * 0.54, H * 0.56 + bob)
    ctx.quadraticCurveTo(W * 0.72, H * 0.63 + bob, W * 0.90, H * 0.55 + bob)
    ctx.lineTo(W * 0.84, H * 0.59 + bob)
    ctx.lineTo(W * 0.60, H * 0.59 + bob)
    ctx.closePath(); ctx.fill()
    ctx.fillStyle = '#4a3526'
    ctx.beginPath(); ctx.arc(W * 0.72, H * 0.56 + bob, W * 0.08, Math.PI, 0); ctx.fill()

    // Cement ghat steps in lower frame
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#69655c' : '#545149'
      ctx.fillRect(-40, H * (0.74 + i * 0.07), W + 80, H * 0.075)
    }
  } else if (envId === 'env_hospital_corridor') {
    // Clean hospital two-tone sage-green & off-white corridor with cabin door
    ctx.fillStyle = '#d8ded9'; ctx.fillRect(-40, -40, W + 80, H * 0.56)
    ctx.fillStyle = '#6f8c7d'; ctx.fillRect(-40, H * 0.52, W + 80, H * 0.24)
    ctx.fillStyle = '#4e5754'; ctx.fillRect(-40, H * 0.76, W + 80, H * 0.28)
    // Cabin door with glass pane
    ctx.fillStyle = '#8b9690'; ctx.fillRect(W * 0.58, H * 0.18, W * 0.28, H * 0.58)
    ctx.fillStyle = '#b9cdd1'; ctx.fillRect(W * 0.64, H * 0.24, W * 0.16, H * 0.18)
    // Medical cross sign
    ctx.fillStyle = '#c44945'
    ctx.fillRect(W * 0.20, H * 0.24, W * 0.08, H * 0.026)
    ctx.fillRect(W * 0.227, H * 0.215, W * 0.026, H * 0.076)
  } else if (envId === 'env_graveyard_night') {
    // Moonlit silent graveyard / memorial resting place
    const sky = ctx.createLinearGradient(0, 0, 0, H * 0.68)
    sky.addColorStop(0, '#0c121e'); sky.addColorStop(1, '#1c2838')
    ctx.fillStyle = sky; ctx.fillRect(-40, -40, W + 80, H * 0.72)
    ctx.fillStyle = '#ece5d1'
    ctx.beginPath(); ctx.arc(W * 0.75, H * 0.20, W * 0.08, 0, Math.PI * 2); ctx.fill()
    ctx.fillStyle = '#151c24'
    ctx.beginPath(); ctx.arc(W * 0.16, H * 0.42, W * 0.18, 0, Math.PI * 2); ctx.fill()
    ctx.beginPath(); ctx.arc(W * 0.88, H * 0.45, W * 0.20, 0, Math.PI * 2); ctx.fill()
    // Old mossy brick wall & quiet grass ground
    ctx.fillStyle = '#2d2824'; ctx.fillRect(-40, H * 0.64, W + 80, H * 0.10)
    ctx.fillStyle = '#1a241d'; ctx.fillRect(-40, H * 0.74, W + 80, H * 0.30)
  } else if (envId === 'env_market_bazar') {
    // Vibrant Bengali kacha bazar under tarpaulin canopies & warm hanging bulbs
    ctx.fillStyle = mood === 'night' ? '#1f2326' : '#5f6861'
    ctx.fillRect(-40, -40, W + 80, H + 80)
    ctx.fillStyle = '#2d5c45'
    ctx.beginPath(); ctx.moveTo(-20, H * 0.10); ctx.lineTo(W * 0.52, H * 0.22); ctx.lineTo(-20, H * 0.28); ctx.closePath(); ctx.fill()
    ctx.fillStyle = '#9e4332'
    ctx.beginPath(); ctx.moveTo(W + 20, H * 0.12); ctx.lineTo(W * 0.48, H * 0.23); ctx.lineTo(W + 20, H * 0.29); ctx.closePath(); ctx.fill()
    // Warm hanging bulbs
    for (const bx of [W * 0.28, W * 0.72]) {
      const g = ctx.createRadialGradient(bx, H * 0.30, 4, bx, H * 0.30, W * 0.28)
      g.addColorStop(0, `rgba(255, 224, 138, ${0.58 * flicker})`); g.addColorStop(1, 'rgba(240, 175, 70, 0)')
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H * 0.7)
    }
    ctx.fillStyle = '#4f3a29'; ctx.fillRect(-40, H * 0.68, W + 80, H * 0.36)
  } else if (envId === 'env_rickshaw_interior') {
    // Moving night sky & foggy city blocks seen outside/above rickshaw canopy
    const sky = ctx.createLinearGradient(0, 0, 0, H * 0.55)
    sky.addColorStop(0, '#0a0f18'); sky.addColorStop(1, '#1c2636')
    ctx.fillStyle = sky; ctx.fillRect(-40, -40, W + 80, H * 0.60)

    // Scrolling distant Dhaka buildings & bright passing streetlight bokeh behind canopy
    const shift = (lt * 130) % (W * 1.4)
    for (let i = -1; i < 6; i++) {
      const bx = i * W * 0.30 - shift * 0.45
      const bh = H * (0.22 + (Math.abs(i) % 3) * 0.06)
      ctx.fillStyle = i % 2 === 0 ? '#161c26' : '#10151c'
      ctx.fillRect(bx, H * 0.52 - bh, W * 0.25, bh)
      const lx = ((i * W * 0.38 - shift) % (W * 1.4) + W * 1.4) % (W * 1.4) - W * 0.2
      const lg = ctx.createRadialGradient(lx, H * 0.24, 6, lx, H * 0.24, W * 0.18)
      lg.addColorStop(0, 'rgba(255, 210, 118, 0.56)'); lg.addColorStop(1, 'rgba(255, 210, 118, 0)')
      ctx.fillStyle = lg; ctx.fillRect(lx - W * 0.2, 0, W * 0.4, H * 0.52)
    }

    ctx.fillStyle = '#13161b'; ctx.fillRect(-40, H * 0.50, W + 80, H * 0.54)

    // AUTHENTIC DHAKA RICKSHAW HOOD CANOPY & BENCH (clearly framed behind chest/shoulders!)
    const hoodBounce = Math.sin(lt * 9.5) * 3.5
    ctx.save(); ctx.translate(0, hoodBounce)
    // Outer black waterproof canopy roof arch (spanning y = 24%..72%)
    ctx.fillStyle = '#172926'
    ctx.beginPath()
    ctx.moveTo(W * 0.04, H * 0.68)
    ctx.bezierCurveTo(W * 0.05, H * 0.20, W * 0.95, H * 0.20, W * 0.96, H * 0.68)
    ctx.closePath(); ctx.fill()
    // Inner traditional red-orange Dhaka rickshaw art lining & brass ribs
    ctx.fillStyle = '#5e2124'
    ctx.beginPath()
    ctx.moveTo(W * 0.09, H * 0.66)
    ctx.bezierCurveTo(W * 0.11, H * 0.26, W * 0.89, H * 0.26, W * 0.91, H * 0.66)
    ctx.closePath(); ctx.fill()
    ctx.strokeStyle = '#e0ad48'; ctx.lineWidth = 5
    ctx.beginPath(); ctx.moveTo(W * 0.09, H * 0.66); ctx.bezierCurveTo(W * 0.11, H * 0.26, W * 0.89, H * 0.26, W * 0.91, H * 0.66); ctx.stroke()
    ctx.strokeStyle = '#c84b36'; ctx.lineWidth = 4
    ctx.beginPath(); ctx.moveTo(W * 0.14, H * 0.66); ctx.bezierCurveTo(W * 0.16, H * 0.31, W * 0.84, H * 0.31, W * 0.86, H * 0.66); ctx.stroke()
    // Backrest & glossy red vinyl seat bench visible behind waist
    ctx.fillStyle = '#752528'
    ctx.beginPath(); ctx.roundRect(W * 0.06, H * 0.55, W * 0.88, H * 0.13, 18); ctx.fill()
    ctx.fillStyle = '#8c2e32'
    ctx.beginPath(); ctx.roundRect(W * 0.04, H * 0.66, W * 0.92, H * 0.12, 14); ctx.fill()
    ctx.strokeStyle = '#dfae48'; ctx.lineWidth = 3.5
    ctx.strokeRect(W * 0.075, H * 0.56, W * 0.85, H * 0.11)
    ctx.restore()
  } else if (envId === 'env_office_exterior') {
    // Late-night corporate Dhaka glass office entrance at 1:30 AM with lit pavement
    const sky = ctx.createLinearGradient(0, 0, 0, H * 0.66)
    sky.addColorStop(0, '#0e131b'); sky.addColorStop(1, '#1d2633')
    ctx.fillStyle = sky; ctx.fillRect(-40, -40, W + 80, H * 0.70)
    // Office tower glass facade
    ctx.fillStyle = '#1f2936'; ctx.fillRect(W * 0.12, H * 0.06, W * 0.76, H * 0.62)
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 4; c++) {
        ctx.fillStyle = (r === 4 && (c === 1 || c === 2)) ? `rgba(176, 212, 232, ${0.46 * flicker})` : 'rgba(105, 138, 168, 0.16)'
        ctx.fillRect(W * (0.16 + c * 0.18), H * (0.10 + r * 0.11), W * 0.14, H * 0.085)
      }
    }
    // Fog bank + well-lit concrete sidewalk so shoes stay crisp!
    const mist = ctx.createLinearGradient(0, H * 0.54, 0, H * 0.72)
    mist.addColorStop(0, 'rgba(180,198,214,0)'); mist.addColorStop(0.5, 'rgba(180,198,214,0.16)'); mist.addColorStop(1, 'rgba(180,198,214,0)')
    ctx.fillStyle = mist; ctx.fillRect(-40, H * 0.54, W + 80, H * 0.20)
    ctx.fillStyle = '#3a3e47'; ctx.fillRect(-40, H * 0.65, W + 80, H * 0.14)
    ctx.fillStyle = '#1d2027'; ctx.fillRect(-40, H * 0.79, W + 80, H * 0.25)
  } else if (envId === 'env_alley_gate_night') {
    // Residential apartment iron gate under yellow sodium streetlight
    const sky = ctx.createLinearGradient(0, 0, 0, H * 0.65)
    sky.addColorStop(0, '#0f141e'); sky.addColorStop(1, '#202630')
    ctx.fillStyle = sky; ctx.fillRect(-40, -40, W + 80, H * 0.68)
    ctx.fillStyle = '#2e2926'; ctx.fillRect(0, H * 0.26, W, H * 0.42)
    ctx.fillStyle = '#181c22'; ctx.fillRect(W * 0.24, H * 0.22, W * 0.52, H * 0.46)
    ctx.strokeStyle = '#3e4654'; ctx.lineWidth = 6
    for (let x = 0.28; x <= 0.72; x += 0.055) {
      ctx.beginPath(); ctx.moveTo(W * x, H * 0.22); ctx.lineTo(W * x, H * 0.68); ctx.stroke()
    }
    // Sidewalk pavement lit softly + asphalt foreground
    ctx.fillStyle = '#2e3138'; ctx.fillRect(-40, H * 0.68, W + 80, H * 0.12)
    ctx.fillStyle = '#191c22'; ctx.fillRect(-40, H * 0.80, W + 80, H * 0.24)
    // Tall overhanging yellow lamppost
    ctx.fillStyle = '#1e2126'; ctx.fillRect(W * 0.85, H * 0.12, W * 0.025, H * 0.58)
    ctx.beginPath(); ctx.moveTo(W * 0.86, H * 0.12); ctx.lineTo(W * 0.62, H * 0.15); ctx.stroke()
    const lamp = ctx.createRadialGradient(W * 0.62, H * 0.16, 8, W * 0.62, H * 0.46, W * 0.62)
    lamp.addColorStop(0, `rgba(255, 214, 112, ${0.68 * flicker})`)
    lamp.addColorStop(0.45, `rgba(240, 178, 65, ${0.24 * flicker})`)
    lamp.addColorStop(1, 'rgba(240, 178, 65, 0)')
    ctx.fillStyle = lamp; ctx.fillRect(0, 0, W, H)
  }
}

function drawEnvForeground(ctx: Ctx, W: number, H: number, envId: string, lt: number) {
  if (envId === 'env_dhaka_stairwell') {
    ctx.save()
    ctx.globalAlpha = 0.85
    ctx.strokeStyle = '#181615'
    ctx.lineWidth = Math.max(8, W * 0.013)
    const yLeft = H * 0.84, yRight = H * 0.69
    for (let i = 0; i < 8; i++) {
      const x = W * (0.06 + i * 0.13)
      const yTop = yLeft + (yRight - yLeft) * (x / W)
      ctx.beginPath(); ctx.moveTo(x, yTop); ctx.lineTo(x, H + 40); ctx.stroke()
    }
    ctx.strokeStyle = '#3d271b'
    ctx.lineWidth = Math.max(18, W * 0.028)
    ctx.lineCap = 'round'
    ctx.beginPath(); ctx.moveTo(-40, yLeft + 10); ctx.lineTo(W + 40, yRight - 10); ctx.stroke()
    ctx.restore()
  } else if (envId === 'env_rainy_alley') {
    // Falling diagonal rain streaks in foreground
    ctx.save()
    ctx.strokeStyle = 'rgba(195, 220, 240, 0.36)'
    ctx.lineWidth = 2
    for (let i = 0; i < 36; i++) {
      const rx = ((hash01(i * 5.3) * (W + 160)) - (lt * 140) % 160 + W) % W
      const ry = ((hash01(i * 11.9) * H) + lt * 880) % H
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 12, ry + 48); ctx.stroke()
    }
    ctx.restore()
    return
  } else if (envId === 'env_rickshaw_interior') {
    // Chrome side grab bars framing passenger edge + subtle fog wisps
    ctx.save()
    ctx.strokeStyle = '#8b969c'; ctx.lineWidth = 10; ctx.lineCap = 'round'
    ctx.beginPath(); ctx.moveTo(W * 0.04, H * 0.66); ctx.lineTo(W * 0.12, H * 0.82); ctx.stroke()
    ctx.beginPath(); ctx.moveTo(W * 0.96, H * 0.66); ctx.lineTo(W * 0.88, H * 0.82); ctx.stroke()
    ctx.restore()
  } else if (envId === 'env_tea_stall') {
    // Rising warm tea steam wisps
    ctx.save()
    ctx.fillStyle = 'rgba(245, 242, 235, 0.14)'
    for (let i = 0; i < 6; i++) {
      const sy = H * 0.46 - ((lt * 35 + i * 28) % 140)
      const sx = W * 0.74 + Math.sin(lt * 2 + i) * 14
      ctx.beginPath(); ctx.arc(sx, sy, 10 + i * 4, 0, Math.PI * 2); ctx.fill()
    }
    ctx.restore()
  }

  // Subtle floating atmospheric dust motes
  ctx.save()
  ctx.fillStyle = '#f6d78e'
  for (let i = 0; i < 10; i++) {
    const mx = ((hash01(i * 7.1) * W) + lt * (8 + (i % 4) * 3)) % W
    const my = ((hash01(i * 13.7) * H * 0.85) - lt * 6 + H) % H
    ctx.globalAlpha = 0.10 + (i % 4) * 0.04
    ctx.beginPath(); ctx.arc(mx, my, 2 + (i % 3) * 1.3, 0, Math.PI * 2); ctx.fill()
  }
  ctx.restore()
}

function drawBengaliWindow(ctx: Ctx, x: number, y: number, w: number, h: number, mood: EnvironmentClipData['mood']) {
  ctx.save()
  const sw = w * 0.16
  ctx.fillStyle = '#466c59'; ctx.strokeStyle = '#284034'; ctx.lineWidth = 3
  ctx.fillRect(x - sw, y + 6, sw, h - 12); ctx.strokeRect(x - sw, y + 6, sw, h - 12)
  ctx.fillRect(x + w, y + 6, sw, h - 12); ctx.strokeRect(x + w, y + 6, sw, h - 12)

  ctx.fillStyle = mood === 'night' ? '#1c283b' : '#b8c9bc'
  ctx.fillRect(x, y, w, h)
  ctx.fillStyle = mood === 'night' ? '#22332f' : '#5f7f54'
  ctx.beginPath(); ctx.arc(x + w * 0.35, y + h * 0.62, w * 0.34, 0, Math.PI * 2); ctx.fill()
  ctx.beginPath(); ctx.arc(x + w * 0.72, y + h * 0.52, w * 0.38, 0, Math.PI * 2); ctx.fill()

  ctx.strokeStyle = '#26201c'
  ctx.lineWidth = Math.max(4, w * 0.018)
  for (let i = 1; i <= 5; i++) {
    const bx = x + (w * i) / 6
    ctx.beginPath(); ctx.moveTo(bx, y); ctx.lineTo(bx, y + h); ctx.stroke()
  }
  for (const ry of [y + h * 0.34, y + h * 0.68]) {
    ctx.beginPath(); ctx.moveTo(x, ry); ctx.lineTo(x + w, ry); ctx.stroke()
    for (let i = 1; i <= 5; i++) {
      const bx = x + (w * i) / 6
      ctx.beginPath(); ctx.arc(bx, ry, w * 0.028, 0, Math.PI * 2); ctx.stroke()
    }
  }
  ctx.strokeStyle = '#4e3929'
  ctx.lineWidth = Math.max(10, w * 0.04)
  ctx.strokeRect(x, y, w, h)
  ctx.restore()
}

function drawWoodenDoor(ctx: Ctx, x: number, y: number, w: number, h: number) {
  ctx.save()
  ctx.fillStyle = '#5e4430'; ctx.strokeStyle = '#3d2a1c'; ctx.lineWidth = 8
  ctx.fillRect(x, y, w, h); ctx.strokeRect(x, y, w, h)
  ctx.strokeStyle = '#4b3524'; ctx.lineWidth = 4
  ctx.strokeRect(x + w * 0.1, y + h * 0.06, w * 0.8, h * 0.4)
  ctx.strokeRect(x + w * 0.1, y + h * 0.52, w * 0.8, h * 0.4)
  ctx.fillStyle = '#bfa05e'
  ctx.beginPath(); ctx.roundRect(x + w * 0.34, y + h * 0.22, w * 0.32, h * 0.045, 4); ctx.fill()
  ctx.beginPath(); ctx.arc(x + w * 0.83, y + h * 0.53, w * 0.032, 0, Math.PI * 2); ctx.fill()
  ctx.fillRect(x + w * 0.82, y + h * 0.53, w * 0.02, h * 0.06)
  ctx.restore()
}

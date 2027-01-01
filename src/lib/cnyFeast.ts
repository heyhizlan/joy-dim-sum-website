import { kiaraBayWhatsAppUrl } from './whatsapp';

export type CnyDish = {
  en: string;
  ms: string;
  zh: string;
};

export type CnySet = {
  id: 'huat-ah' | 'heng-ong-huat';
  name: string;
  nameZh: string;
  tier: 'Regular Feast' | 'Premium Feast';
  courses: number;
  /** Starting price per table in RM, for the minimum of 4 pax. */
  fromPrice: number;
  /** Price in RM for a table of 10 pax. */
  tableOfTenPrice: number;
  dishes: readonly CnyDish[];
};

export const cnyFeast = {
  year: 2027,
  name: 'Chinese New Year Reunion Feast',
  nameZh: '农历新年团圆盛宴',
  minPax: 4,
  priceLine: '8 courses from RM238 or 9 courses from RM358. Minimum 4 pax per table.',
} as const;

// Only the two published prices per set are confirmed. Do not work out prices
// for 5 to 9 pax or per person from them.
export const cnySets = [
  {
    id: 'huat-ah',
    name: 'HUAT AH!',
    nameZh: '发啊',
    tier: 'Regular Feast',
    courses: 8,
    fromPrice: 238,
    tableOfTenPrice: 588,
    dishes: [
      { en: 'Tutti Frutti Yee Sang', ms: 'Yee Sang Buah-Buahan', zh: '什锦水果捞生' },
      { en: 'Double Boiled Herbal Chicken Soup', ms: 'Sup Ayam Herba', zh: '炖鸡汤' },
      { en: 'Steamed Chicken Roulade with Bean Sprouts', ms: 'Ayam Bergulung dengan Taugeh Rangup', zh: '清蒸鸡肉卷配脆豆芽' },
      { en: 'Kung Pao Prawn in Pumpkin Basket', ms: 'Udang Kung Pao Goreng dalam Bakul Labu', zh: '南瓜篮宫保炸虾' },
      { en: 'Cabbage Smoked Duck Roll in Light Sauce', ms: 'Gulung Itik Salai Berbalut Kubis dengan Sos Cair', zh: '清汁生抽卷心菜烟熏鸭卷' },
      { en: 'Glutinous Rice in Lotus Leaf', ms: 'Nasi Pulut Kukus Berbalut Daun Teratai', zh: '荷叶饭' },
      { en: 'Chilled Sago & Honeydew in Creamy Milk', ms: 'Sagu & Tembikai Susu dalam Susu Berkrim', zh: '冰镇奶香西米哈密瓜露' },
      { en: 'Coconut Gold Cake', ms: 'Kuih Bakul Bersalut Kelapa', zh: '椰丝年糕' },
    ],
  },
  {
    id: 'heng-ong-huat',
    name: 'HENG ONG HUAT',
    nameZh: '兴旺发',
    tier: 'Premium Feast',
    courses: 9,
    fromPrice: 358,
    tableOfTenPrice: 888,
    dishes: [
      { en: 'Tutti Frutti Yee Sang', ms: 'Yee Sang Buah-Buahan', zh: '什锦水果捞生' },
      { en: 'Braised Seafood Soup with Dried Scallop', ms: 'Sup Makanan Laut dengan Kekapis Kering', zh: '干贝海鲜烩汤' },
      { en: 'Traditional Steamed Chicken in Lotus Leaf', ms: 'Ayam Kukus dalam Daun Teratai', zh: '传统荷叶蒸鸡' },
      { en: 'Golden Fried Prawn with Butter Milk Sauce', ms: 'Udang Goreng dengan Sos Susu Mentega', zh: '奶油黄金炸虾' },
      { en: 'Kung Pao Fish with Golden Yam Basket', ms: 'Ikan Kung Pao dengan Bakul Keladi Goreng', zh: '佛钵飘香宫保鱼' },
      { en: 'Braised Baby Abalone with Shiitake & Beancurd', ms: 'Abalon Masak dengan Cendawan Shiitake & Tauhu', zh: '炆小鲍鱼冬菇招牌豆腐' },
      // The leaf is left out until the kitchen confirms lotus or bamboo.
      { en: 'Steamed Seafood Glutinous Rice', ms: 'Nasi Pulut Kukus Makanan Laut', zh: '海鲜糯米饭' },
      { en: 'Chilled Sea Coconut, White Fungus & Longan', ms: 'Air Longan Sejuk dengan Kelapa Laut & Kulat Putih', zh: '冰镇海底椰雪耳龙眼' },
      { en: 'Coconut Gold Cake', ms: 'Kuih Bakul Bersalut Kelapa', zh: '椰丝年糕' },
    ],
  },
] as const satisfies readonly CnySet[];

/** WhatsApp link with a blank feast booking to fill in, for one set or either. */
export function cnyWhatsAppUrl(set?: CnySet) {
  return kiaraBayWhatsAppUrl(
    [
      `Hi JOY Dim Sum! I would like to book the ${cnyFeast.name}.`,
      '',
      `*Set:* ${set ? `${set.name} (${set.courses} courses)` : '_(Huat Ah! or Heng Ong Huat)_'}`,
      '*Name:* ',
      '*No of Pax.:* ',
      '*Date:* ',
      '*Time:* ',
    ].join('\n'),
  );
}

/** Questions on the feast page. Plain text, because the page's structured data reuses it. */
export const cnyFaqs = [
  {
    question: "How much is JOY Dim Sum's CNY 2027 set menu?",
    answer:
      'HUAT AH! has 8 courses and starts from RM238 per table. HENG ONG HUAT has 9 courses and starts from RM358 per table. Both starting prices are for a minimum of 4 pax. For a table of 10, it is RM588 for HUAT AH! or RM888 for HENG ONG HUAT.',
  },
  {
    question: "What's the difference between the two sets?",
    answer:
      'HUAT AH! has herbal chicken soup, chicken roulade, Kung Pao prawns in a pumpkin basket and smoked duck rolls. HENG ONG HUAT has dried scallop seafood soup, lotus leaf chicken, butter milk prawns, Kung Pao fish in a golden yam basket and baby abalone.',
  },
  {
    question: 'Is yee sang included?',
    answer:
      'Yes. Both sets start with Tutti Frutti Yee Sang, so everyone can lo hei together, and both end with a chilled dessert and Coconut Gold Cake.',
  },
  {
    question: 'We are more than 4 but fewer than 10. Can we still book?',
    answer:
      'WhatsApp us your headcount and the set you like. We will check the price and the table for you.',
  },
  {
    question: 'How do I book a table for the CNY feast?',
    answer:
      'WhatsApp us at 016-610 2688 with your date, time, number of pax and the set you want, or DM @joydimsum.my on Instagram or Facebook. Book ahead if you can. Your table is confirmed once the team replies.',
  },
  {
    question: 'Are you open on CNY Eve and the first day?',
    answer:
      'We are closed on 5 and 6 February 2027, so book your feast for another day.',
  },
  {
    question: 'Where is the reunion feast served?',
    answer:
      'At JOY Dim Sum, G-27, The Beat @ Kiara Bay, Kepong, Kuala Lumpur.',
  },
] as const;

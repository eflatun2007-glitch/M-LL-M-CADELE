export type LevelId = 1 | 2 | 3 | 4;

export interface RouteStop {
  id: string;
  order: number;
  city: string;
  shortTitle: string;
  eventText: string;
  x: number;
  y: number;
  labelOffset: { dx: number; dy: number; anchor?: 'start' | 'middle' | 'end' };
}

export interface FrontZone {
  id: 'dogu' | 'guney' | 'antalya' | 'bati';
  name: string;
  subLabel: string;
  cx: number;
  cy: number;
  color: string;
  borderColor: string;
  blobPath: string;
  requiresCommander: boolean;
  occupierId: string;
  occupierLabel: string;
  commanderId?: string;
  commanderLabel?: string;
  peacefulNote?: string;
}

export interface FrontCard {
  id: string;
  phase: 'occupier' | 'commander';
  targetZoneId: FrontZone['id'];
  title: string;
  subtitle: string;
  accent: string;
  badgeText: string;
}

export interface HeroStop {
  id: string;
  city: string;
  shortCity: string;
  heroName: string;
  clue: string;
  fact: string;
  x: number;
  y: number;
  labelOffset: { dx: number; dy: number; anchor?: 'start' | 'middle' | 'end' };
}

export interface BattleStop {
  id: string;
  order: number;
  name: string;
  date: string;
  outcome: 'win' | 'loss';
  outcomeNote: string;
  mapX: number;
  mapY: number;
}

export interface LevelMeta {
  id: LevelId;
  title: string;
  shortTitle: string;
  subtitle: string;
  color: string;
  darkColor: string;
}

export const LEVELS: LevelMeta[] = [
  {
    id: 1,
    title: "Atatürk'ün Kurtuluş Yolculuğu",
    shortTitle: 'Kurtuluş Yolculuğu',
    subtitle: "İstanbul'dan Ankara'ya 7 tarihi durağı sırayla haritaya yerleştir.",
    color: '#0284c7',
    darkColor: '#0369a1',
  },
  {
    id: 2,
    title: 'Cepheler, İşgalciler ve Komutanlar',
    shortTitle: 'Cepheler ve Komutanlar',
    subtitle: 'Önce işgalcileri, sonra kahraman komutanları cephelere yerleştir.',
    color: '#dc2626',
    darkColor: '#b91c1c',
  },
  {
    id: 3,
    title: 'Kahramanını Şehrine Uğurla',
    shortTitle: 'Milli Kahramanlar',
    subtitle: 'İpuçlarını oku ve 7 kahramanı mücadele ettiği şehre taşı.',
    color: '#059669',
    darkColor: '#047857',
  },
  {
    id: 4,
    title: 'Batı Cephesi Savaşları',
    shortTitle: 'Batı Cephesi',
    subtitle: 'Savaşları sıraya diz, ardından sonuçlarına göre yüzleri yerleştir.',
    color: '#d97706',
    darkColor: '#b45309',
  },
];

// Coordinates projected accurately on Turkey SVG viewBox="0 0 1000 500"
export const LEVEL_1_STOPS: RouteStop[] = [
  {
    id: 'istanbul',
    order: 1,
    city: 'İstanbul',
    shortTitle: '1. İstanbul',
    eventText: 'Bandırma Vapuru ile yola çıktı',
    x: 207,
    y: 129,
    labelOffset: { dx: -8, dy: -26, anchor: 'end' },
  },
  {
    id: 'samsun',
    order: 2,
    city: 'Samsun',
    shortTitle: '2. Samsun',
    eventText: "19 Mayıs 1919'da ilk adım",
    x: 548,
    y: 112,
    labelOffset: { dx: 10, dy: -28, anchor: 'start' },
  },
  {
    id: 'havza',
    order: 3,
    city: 'Havza',
    shortTitle: '3. Havza',
    eventText: 'İlk genelge',
    x: 492,
    y: 145,
    labelOffset: { dx: -28, dy: -16, anchor: 'end' },
  },
  {
    id: 'amasya',
    order: 4,
    city: 'Amasya',
    shortTitle: '4. Amasya',
    eventText: 'Kurtuluş yolu ilan edildi',
    x: 548,
    y: 175,
    labelOffset: { dx: 30, dy: 4, anchor: 'start' },
  },
  {
    id: 'erzurum',
    order: 5,
    city: 'Erzurum',
    shortTitle: '5. Erzurum',
    eventText: 'Vatan bölünmez bir bütündür',
    x: 781,
    y: 196,
    labelOffset: { dx: 0, dy: -32, anchor: 'middle' },
  },
  {
    id: 'sivas',
    order: 6,
    city: 'Sivas',
    shortTitle: '6. Sivas',
    eventText: 'Cemiyetler birleşti',
    x: 598,
    y: 238,
    labelOffset: { dx: 8, dy: 34, anchor: 'middle' },
  },
  {
    id: 'ankara',
    order: 7,
    city: 'Ankara',
    shortTitle: '7. Ankara',
    eventText: "23 Nisan 1920'de BMM açıldı",
    x: 388,
    y: 196,
    labelOffset: { dx: -26, dy: 30, anchor: 'middle' },
  },
];

export const LEVEL_2_ZONES: FrontZone[] = [
  {
    id: 'bati',
    name: 'Batı Cephesi',
    subLabel: 'İzmir çevresi',
    cx: 175,
    cy: 266,
    color: 'rgba(220, 38, 38, 0.22)',
    borderColor: '#b91c1c',
    blobPath: 'M 102,218 C 145,198 228,200 248,238 C 266,274 244,328 190,334 C 138,340 88,318 82,272 C 78,242 84,226 102,218 Z',
    requiresCommander: true,
    occupierId: 'occ-yunan',
    occupierLabel: 'Yunanlılar',
    commanderId: 'cmd-bati',
    commanderLabel: 'Albay İsmet Bey ve Atatürk',
  },
  {
    id: 'antalya',
    name: 'Antalya-Burdur',
    subLabel: 'Güneybatı Anadolu',
    cx: 312,
    cy: 356,
    color: 'rgba(217, 119, 6, 0.24)',
    borderColor: '#b45309',
    blobPath: 'M 232,332 C 276,312 362,318 390,348 C 408,368 386,408 326,410 C 268,412 214,394 210,362 C 208,348 216,338 232,332 Z',
    requiresCommander: false,
    occupierId: 'occ-italyan',
    occupierLabel: 'İtalyanlar',
    peacefulNote: 'İtalyanlar savaşmadan çekildi',
  },
  {
    id: 'guney',
    name: 'Güney Cephesi',
    subLabel: 'Maraş · Antep · Urfa',
    cx: 604,
    cy: 344,
    color: 'rgba(37, 99, 235, 0.22)',
    borderColor: '#1d4ed8',
    blobPath: 'M 498,322 C 556,294 676,296 708,328 C 728,348 708,390 638,398 C 566,406 490,398 478,366 C 470,344 478,332 498,322 Z',
    requiresCommander: true,
    occupierId: 'occ-fransiz',
    occupierLabel: 'Fransızlar',
    commanderId: 'cmd-guney',
    commanderLabel: 'Kuvâ-yı Millîye',
  },
  {
    id: 'dogu',
    name: 'Doğu Cephesi',
    subLabel: 'Erzurum · Kars çevresi',
    cx: 822,
    cy: 194,
    color: 'rgba(124, 58, 237, 0.20)',
    borderColor: '#6d28d9',
    blobPath: 'M 730,148 C 788,122 886,130 916,174 C 938,208 912,258 846,262 C 782,266 716,244 708,202 C 702,174 712,158 730,148 Z',
    requiresCommander: true,
    occupierId: 'occ-ermeni',
    occupierLabel: 'Ermeniler',
    commanderId: 'cmd-dogu',
    commanderLabel: 'Kâzım Karabekir',
  },
];

export const LEVEL_2_CARDS: FrontCard[] = [
  {
    id: 'occ-ermeni',
    phase: 'occupier',
    targetZoneId: 'dogu',
    title: 'Ermeniler',
    subtitle: 'Doğu Cephesi',
    accent: '#6d28d9',
    badgeText: 'İşgalci',
  },
  {
    id: 'occ-fransiz',
    phase: 'occupier',
    targetZoneId: 'guney',
    title: 'Fransızlar',
    subtitle: 'Maraş · Antep · Urfa',
    accent: '#1d4ed8',
    badgeText: 'İşgalci',
  },
  {
    id: 'occ-italyan',
    phase: 'occupier',
    targetZoneId: 'antalya',
    title: 'İtalyanlar',
    subtitle: 'Antalya-Burdur çevresi',
    accent: '#b45309',
    badgeText: 'İşgalci',
  },
  {
    id: 'occ-yunan',
    phase: 'occupier',
    targetZoneId: 'bati',
    title: 'Yunanlılar',
    subtitle: 'Batı · İzmir çevresi',
    accent: '#b91c1c',
    badgeText: 'İşgalci',
  },
  {
    id: 'cmd-dogu',
    phase: 'commander',
    targetZoneId: 'dogu',
    title: 'Kâzım Karabekir',
    subtitle: '15. Kolordu Komutanı',
    accent: '#047857',
    badgeText: 'Komutan',
  },
  {
    id: 'cmd-guney',
    phase: 'commander',
    targetZoneId: 'guney',
    title: 'Kuvâ-yı Millîye',
    subtitle: 'Halkın direniş birlikleri',
    accent: '#047857',
    badgeText: 'Birlik',
  },
  {
    id: 'cmd-bati',
    phase: 'commander',
    targetZoneId: 'bati',
    title: 'Albay İsmet Bey ve Atatürk',
    subtitle: 'Düzenli ordu komutanları',
    accent: '#047857',
    badgeText: 'Komutanlar',
  },
];

export const LEVEL_3_HEROES: HeroStop[] = [
  {
    id: 'izmir',
    city: 'İzmir',
    shortCity: 'İzmir',
    heroName: 'Hasan Tahsin',
    clue: "İzmir'de Yunanlılara ilk kurşunu attı",
    fact: '15 Mayıs 1919 günü direnişin sembolü oldu.',
    x: 122,
    y: 266,
    labelOffset: { dx: -16, dy: -22, anchor: 'end' },
  },
  {
    id: 'aydin',
    city: 'Aydın',
    shortCity: 'Aydın',
    heroName: 'Yörük Ali Efe',
    clue: "Aydın'da ilk Kuvayımilliye teşkilatını kurdu",
    fact: 'Ege bölgesinde cesur direniş mücadelesi verdi.',
    x: 168,
    y: 325,
    labelOffset: { dx: 0, dy: 34, anchor: 'middle' },
  },
  {
    id: 'kastamonu',
    city: 'Kastamonu-İnebolu',
    shortCity: 'Kastamonu-İnebolu',
    heroName: 'Şerife Bacı',
    clue: 'Kastamonu-İnebolu arası cephane taşıdı',
    fact: 'Kış soğuğunda cephaneyi ıslanmasın diye kendi örtüsüyle korudu.',
    x: 432,
    y: 100,
    labelOffset: { dx: 0, dy: -28, anchor: 'middle' },
  },
  {
    id: 'osmaniye',
    city: 'Osmaniye',
    shortCity: 'Osmaniye',
    heroName: 'Tayyar Rahmiye',
    clue: "Osmaniye'de gönüllü savaştı",
    fact: 'Müfreze komutanı olarak vatanı için en önde çarpıştı.',
    x: 526,
    y: 372,
    labelOffset: { dx: -14, dy: 36, anchor: 'end' },
  },
  {
    id: 'maras',
    city: 'Maraş',
    shortCity: 'Maraş',
    heroName: 'Sütçü İmam',
    clue: "Maraş'ta düşmana ilk kurşunu attı",
    fact: "Maraş'ın kurtuluş mücadelesinin ateşini yaktı.",
    x: 586,
    y: 310,
    labelOffset: { dx: -8, dy: -28, anchor: 'middle' },
  },
  {
    id: 'antep',
    city: 'Antep',
    shortCity: 'Antep',
    heroName: 'Şahin Bey',
    clue: 'Antep savunmasında yolu kapattı',
    fact: '"Düşman cesedimi çiğnemeden Antep\'e giremez!" dedi.',
    x: 616,
    y: 368,
    labelOffset: { dx: 8, dy: 36, anchor: 'middle' },
  },
  {
    id: 'urfa',
    city: 'Urfa',
    shortCity: 'Urfa',
    heroName: 'Ali Saip Bey',
    clue: 'Urfa direnişini yönetti',
    fact: "Urfa halkını örgütleyerek şehrin kurtuluşuna öncülük etti.",
    x: 696,
    y: 348,
    labelOffset: { dx: 18, dy: -24, anchor: 'start' },
  },
];

export const LEVEL_4_BATTLES: BattleStop[] = [
  {
    id: 'inonu1',
    order: 1,
    name: '1. İnönü',
    date: 'Ocak 1921',
    outcome: 'win',
    outcomeNote: 'Düzenli ordunun ilk zaferi!',
    mapX: 185,
    mapY: 222,
  },
  {
    id: 'inonu2',
    order: 2,
    name: '2. İnönü',
    date: 'Mart 1921',
    outcome: 'win',
    outcomeNote: 'Ordumuz güven kazandı!',
    mapX: 235,
    mapY: 215,
  },
  {
    id: 'kutahya',
    order: 3,
    name: 'Kütahya-Eskişehir',
    date: 'Temmuz 1921',
    outcome: 'loss',
    outcomeNote: 'Geri çekilmek zorunda kaldık.',
    mapX: 280,
    mapY: 245,
  },
  {
    id: 'sakarya',
    order: 4,
    name: 'Sakarya',
    date: 'Ağustos 1921',
    outcome: 'win',
    outcomeNote: 'Büyük dönüm noktası zaferi!',
    mapX: 334,
    mapY: 214,
  },
  {
    id: 'baskomutanlik',
    order: 5,
    name: 'Başkomutanlık',
    date: 'Ağustos 1922',
    outcome: 'win',
    outcomeNote: 'Kesin zafer, kurtuluş sağlandı!',
    mapX: 386,
    mapY: 196,
  },
];

export function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

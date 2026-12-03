// Données produits réelles — conformes à la réglementation européenne (EPAC EN 15194)
import { db } from "@/lib/db";

export interface SeedColor {
  name: string;
  filter: string;
}

export interface SeedSpec {
  label: string;
  value: string;
}

const EU_BASE_COMPLIANCE = [
  { code: "CE", label: "Marquage CE", detail: "Directive Machines 2006/42/CE" },
  {
    code: "EN 15194",
    label: "Norme EPAC",
    detail: "Vélos à assistance électrique de pédalier",
  },
  {
    code: "EN ISO 4210",
    label: "Sécurité vélo",
    detail: "Exigences de sécurité des bicyclettes",
  },
  {
    code: "UN 38.3",
    label: "Batterie certifiée",
    detail: "Transport lithium-ion + EN 50604-1",
  },
  {
    code: "RoHS",
    label: "Sans substances dangereuses",
    detail: "Directive 2011/65/UE",
  },
  {
    code: "WEEE",
    label: "Recyclage déchets électroniques",
    detail: "Directive 2012/19/UE",
  },
];

export async function seedProducts() {
  const products = [
    {
      slug: "volt-rider-2",
      name: "VOLT RIDER 2",
      category: "fat",
      tagline: "Le fat bike iconique. Sauge signature, cadres step-through, présence absolue.",
      description:
        "Le VOLT RIDER 2 est notre flagship. Un fat bike électrique au design rétro-futuriste avec pneus jumbo 26\" x 4.0\", selle confort Gel-Cruiser et cadre step-through bas. Son moteur pédalier 250 W nominal respecte strictement le plafond européen EPAC : l'assistance se coupe automatiquement à 25 km/h. Batterie amovible 48 V / 20 Ah (960 Wh) certifiée UN 38.3 pour une autonomie réelle jusqu'à 110 km. Éclairage avant/arrière homologué, freins à disque hydrauliques 4 pistons et écran LCD couleur.",
      priceEur: 1899,
      compareAtEur: 2199,
      image: "/products/volt-rider-2.png",
      accentColor: "#E85D26",
      motorPowerW: 250,
      maxSpeedKmh: 25,
      rangeKm: 110,
      batterySpec: "48 V / 20 Ah — 960 Wh lithium-ion amovible",
      weightKg: 28,
      stock: 14,
      compliance: JSON.stringify(EU_BASE_COMPLIANCE),
      specs: JSON.stringify([
        { label: "Moteur", value: "250 W nominal (moyeu arrière, plafond EPAC UE)" },
        { label: "Assistance", value: "Coupée à 25 km/h — conforme EN 15194:2018" },
        { label: "Freins", value: "Disques hydrauliques 4 pistons 180 mm" },
        { label: "Suspension", value: "Fourche 80 mm de débattement" },
        { label: "Transmission", value: "Shimano Altus 8 vitesses" },
        { label: "Pneus", value: "Jumbo 26\" x 4.0\" fat tires" },
        { label: "Écran", value: "LCD couleur — 5 modes d'assistance" },
        { label: "Éclairage", value: "LED avant 40 lux + feux arrière (homologué UE)" },
      ] as SeedSpec[]),
      colors: JSON.stringify([
        { name: "Sauge", filter: "none" },
        { name: "Terracotta", filter: "hue-rotate(-62deg) saturate(1.45) brightness(1.02)" },
        { name: "Charbon", filter: "grayscale(1) brightness(0.78)" },
      ] as SeedColor[]),
      isHero: true,
    },
    {
      slug: "volt-fat-rider",
      name: "VOLT FAT RIDER",
      category: "fat",
      tagline: "Fat bike tout-terrain. Grip maximal, style minimal.",
      description:
        "Le VOLT FAT RIDER absorbe tout : sable, neige, pavés parisiens. Cadre aluminium 6061 renforcé, pneus fat 26\" x 4.0\" et moteur 250 W nominal à Assistance Coupée à 25 km/h (norme EN 15194). Batterie 48 V / 15 Ah certifiée UN 38.3, autonomie jusqu'à 90 km. Suspension avant à ressort réglable et freins hydrauliques double piston.",
      priceEur: 1499,
      compareAtEur: 1699,
      image: "/products/fat-rider.png",
      accentColor: "#7FB6C9",
      motorPowerW: 250,
      maxSpeedKmh: 25,
      rangeKm: 90,
      batterySpec: "48 V / 15 Ah — 720 Wh lithium-ion amovible",
      weightKg: 27,
      stock: 22,
      compliance: JSON.stringify(EU_BASE_COMPLIANCE),
      specs: JSON.stringify([
        { label: "Moteur", value: "250 W nominal (plafond EPAC UE)" },
        { label: "Assistance", value: "Coupée à 25 km/h — conforme EN 15194:2018" },
        { label: "Freins", value: "Hydrauliques double piston 160 mm" },
        { label: "Suspension", value: "Fourche réglable 100 mm" },
        { label: "Transmission", value: "Shimano Tourney 7 vitesses" },
        { label: "Pneus", value: "Fat tires 26\" x 4.0\"" },
        { label: "Éclairage", value: "LED intégré avant + arrière" },
      ] as SeedSpec[]),
      colors: JSON.stringify([
        { name: "Bleu glacier", filter: "none" },
        { name: "Sauge", filter: "hue-rotate(145deg) saturate(0.9)" },
        { name: "Sable", filter: "hue-rotate(-35deg) saturate(0.85) brightness(1.05)" },
      ] as SeedColor[]),
      isHero: false,
    },
    {
      slug: "volt-trail-rider",
      name: "VOLT TRAIL RIDER",
      category: "fat",
      tagline: "Tout-suspendu enduro électrique. 130 km d'engagement.",
      description:
        "Le VOLT TRAIL RIDER est un VTTAE tout-suspendu conçu pour l'Europe accidentée : Alpes, Vosges, Pyrénées. Débattement 160 mm, moteur pédalier 250 W nominal conformément à la réglementation EPAC (assistance coupée à 25 km/h), batterie 48 V / 20 Ah certifiée UN 38.3 pour 130 km d'autonomie. Freins Magura MT5 4 pistons, pneus Maxxis Minion, transmission Shimano Deore 10 vitesses.",
      priceEur: 2399,
      compareAtEur: null,
      image: "/products/trail-rider.png",
      accentColor: "#6E7F5C",
      motorPowerW: 250,
      maxSpeedKmh: 25,
      rangeKm: 130,
      batterySpec: "48 V / 20 Ah — 960 Wh lithium-ion intégré",
      weightKg: 29,
      stock: 8,
      compliance: JSON.stringify(EU_BASE_COMPLIANCE),
      specs: JSON.stringify([
        { label: "Moteur", value: "250 W nominal — pédalier (plafond EPAC UE)" },
        { label: "Assistance", value: "Coupée à 25 km/h — conforme EN 15194:2018" },
        { label: "Suspensions", value: "Tout-suspendu, 160 mm avant / arrière" },
        { label: "Freins", value: "Magura MT5 hydrauliques 4 pistons 203 mm" },
        { label: "Transmission", value: "Shimano Deore 10 vitesses" },
        { label: "Pneus", value: "Maxxis Minion FBF / FBR 26\" x 4.0\"" },
        { label: "Éclairage", value: "LED haute puissance 80 lux" },
      ] as SeedSpec[]),
      colors: JSON.stringify([
        { name: "Vert militaire", filter: "none" },
        { name: "Charbon", filter: "grayscale(1) brightness(0.8)" },
        { name: "Ocre", filter: "hue-rotate(-45deg) saturate(1.2) brightness(1.03)" },
      ] as SeedColor[]),
      isHero: false,
    },
    {
      slug: "volt-fold-rider",
      name: "VOLT FOLD RIDER",
      category: "folding",
      tagline: "Pliant 20\" urbain. Train + vélo + bureau. Plié en 10 secondes.",
      description:
        "Le VOLT FOLD RIDER se plie en 10 secondes et suit votre rythme : RER, bureau, ascenseur, appartement. Cadre magnésium hydroformé 20\", moteur 250 W nominal à assistance coupée à 25 km/h (EN 15194), batterie 36 V / 11.6 Ah certifiée UN 38.3, autonomie jusqu'à 80 km. Seulement 17 kg — le plus léger de la gamme. Approuvé transport ferroviaire UE.",
      priceEur: 1199,
      compareAtEur: 1349,
      image: "/products/fold-rider.png",
      accentColor: "#9C9C98",
      motorPowerW: 250,
      maxSpeedKmh: 25,
      rangeKm: 80,
      batterySpec: "36 V / 11.6 Ah — 417 Wh lithium-ion dans le tube",
      weightKg: 17,
      stock: 26,
      compliance: JSON.stringify(EU_BASE_COMPLIANCE),
      specs: JSON.stringify([
        { label: "Moteur", value: "250 W nominal (plafond EPAC UE)" },
        { label: "Assistance", value: "Coupée à 25 km/h — conforme EN 15194:2018" },
        { label: "Pliage", value: "10 secondes — pédalier + guidon + cadre" },
        { label: "Freins", value: "Disques mécaniques 120 mm" },
        { label: "Transmission", value: "Shimano 7 vitesses" },
        { label: "Roues", value: "20\" Kenda renforcées" },
        { label: "Transport", value: "Compatible trains + cabines UE" },
      ] as SeedSpec[]),
      colors: JSON.stringify([
        { name: "Titane", filter: "none" },
        { name: "Sauge", filter: "hue-rotate(120deg) saturate(0.75)" },
        { name: "Terracotta", filter: "hue-rotate(-30deg) saturate(1.3)" },
      ] as SeedColor[]),
      isHero: false,
    },
    {
      slug: "volt-urban-fold",
      name: "VOLT URBAN FOLD",
      category: "folding",
      tagline: "Pliant fat 20\" style café racer. Le grit de la ville, le confort en plus.",
      description:
        "Le VOLT URBAN FOLD marie l'esprit café racer aux pneus fat 20\" x 4.0\". Moteur 250 W nominal, assistance coupée à 25 km/h conformément à la norme européenne EN 15194, batterie 48 V / 10.4 Ah certifiée UN 38.3 pour 70 km d'autonomie. Suspension avant + selle Bumper, pliage rapide du guidon. Freins à disque hydrauliques et éclairage LED homologué.",
      priceEur: 1099,
      compareAtEur: null,
      image: "/products/urban-fold.png",
      accentColor: "#2F6B5E",
      motorPowerW: 250,
      maxSpeedKmh: 25,
      rangeKm: 70,
      batterySpec: "48 V / 10.4 Ah — 499 Wh lithium-ion amovible",
      weightKg: 21,
      stock: 18,
      compliance: JSON.stringify(EU_BASE_COMPLIANCE),
      specs: JSON.stringify([
        { label: "Moteur", value: "250 W nominal (plafond EPAC UE)" },
        { label: "Assistance", value: "Coupée à 25 km/h — conforme EN 15194:2018" },
        { label: "Suspension", value: "Fourche + selle à ressorts Bumper" },
        { label: "Freins", value: "Disques hydrauliques 180 mm" },
        { label: "Transmission", value: "Shimano 7 vitesses" },
        { label: "Pneus", value: "Fat tires 20\" x 4.0\"" },
        { label: "Éclairage", value: "LED avant + arrière homologué" },
      ] as SeedSpec[]),
      colors: JSON.stringify([
        { name: "Émeraude", filter: "none" },
        { name: "Charbon", filter: "grayscale(1) brightness(0.82)" },
        { name: "Gris perle", filter: "saturate(0.25) brightness(1.1)" },
      ] as SeedColor[]),
      isHero: false,
    },
    {
      slug: "casque-volt-aero",
      name: "CASQUE VOLT AERO",
      category: "accessory",
      tagline: "Casque urbain hybride. Certifié EN 1078, LED arrière intégrée.",
      description:
        "Le CASQUE VOLT AERO combine la protection d'un casque route et la couverture d'un casque skate. Coque ABS in-mold certifiée EN 1078 (norme européenne des casques de cyclisme), bandeau LED rechargeable USB-C visible à 180°, molette Micrometric d'ajustement. 24 aérations, sangles magnétiques Fidlock. Conforme au règlement UE 2016/425 sur les équipements de protection individuelle.",
      priceEur: 89,
      compareAtEur: null,
      image: "/products/casque-aero.png",
      accentColor: "#3B3B39",
      motorPowerW: 0,
      maxSpeedKmh: 0,
      rangeKm: 0,
      batterySpec: "LED rechargeable USB-C — 12 h d'autonomie",
      weightKg: 0.42,
      stock: 40,
      compliance: JSON.stringify([
        { code: "EN 1078", label: "Casques de cyclisme", detail: "Norme européenne de sécurité" },
        { code: "CE", label: "Marquage CE", detail: "Règlement UE 2016/425 — EPI" },
        { code: "RoHS", label: "Sans substances dangereuses", detail: "Directive 2011/65/UE" },
        { code: "WEEE", label: "Recyclage", detail: "Directive 2012/19/UE" },
      ]),
      specs: JSON.stringify([
        { label: "Certification", value: "EN 1078 + EPI UE 2016/425" },
        { label: "Coque", value: "ABS in-mold 24 aérations" },
        { label: "LED", value: "Bandeau arrière rechargeable USB-C" },
        { label: "Ajustement", value: "Molette Micrometric + Fidlock magnétique" },
        { label: "Tailles", value: "S/M (54–58 cm) · L/XL (58–62 cm)" },
      ] as SeedSpec[]),
      colors: JSON.stringify([
        { name: "Blanc", filter: "none" },
        { name: "Noir", filter: "grayscale(1) brightness(0.35)" },
      ] as SeedColor[]),
      isHero: false,
    },
    {
      slug: "antivol-volt-u",
      name: "ANTIVOL VOLT U-LOCK",
      category: "accessory",
      tagline: "Antivol en U. Certification SRA — compagnon d'assurance.",
      description:
        "L'ANTIVOL VOLT U-LOCK en acier trempé 13 mm obtient la certification SRA (effectuant l'objet d'une réduction de prime d'assurance en France) et niveau Silver Sold Secure. Système de cylindre anti-perçage, 3 clés incluses dont une à code laser. Support cadre universel inclus. Idéal pour les vélos électriques de valeur en zone urbaine.",
      priceEur: 69,
      compareAtEur: 79,
      image: "/products/antivol-u.png",
      accentColor: "#D9A521",
      motorPowerW: 0,
      maxSpeedKmh: 0,
      rangeKm: 0,
      batterySpec: "—",
      weightKg: 1.85,
      stock: 50,
      compliance: JSON.stringify([
        { code: "SRA", label: "Certifié SRA", detail: "Reconnu par les assureurs français" },
        { code: "SOLD SECURE", label: "Silver", detail: "Test britannique indépendant" },
        { code: "CE", label: "Marquage CE", detail: "Conformité équipement" },
      ]),
      specs: JSON.stringify([
        { label: "Certifications", value: "SRA + Sold Secure Silver" },
        { label: "Anse", value: "Acier trempé Ø 13 mm — 115 × 230 mm" },
        { label: "Cylindre", value: "Anti-perçage + anti-crochetage" },
        { label: "Clés", value: "3 clés incluses (1 à code laser)" },
        { label: "Support", value: "Fixation cadre universelle incluse" },
      ] as SeedSpec[]),
      colors: JSON.stringify([{ name: "Noir/Jaune", filter: "none" }]),
      isHero: false,
    },
  ];

  for (const p of products) {
    await db.product.upsert({
      where: { slug: p.slug },
      update: {},
      create: p,
    });
  }
}

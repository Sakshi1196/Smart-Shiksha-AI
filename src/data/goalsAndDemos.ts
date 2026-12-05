import type { GoalTrack, StudyLanguage, StudyLevel, StudySheetData } from '../shared/schemas';

export interface GoalMeta {
  id: GoalTrack;
  label: string;
  examFocus: string;
  greeting: Record<StudyLanguage, string>;
  quote: Record<StudyLanguage, string>;
  author: string;
  sampleTopics: string[];
}

export const GOAL_PROFILES: Record<GoalTrack, GoalMeta> = {
  NEET: {
    id: 'NEET',
    label: 'NEET UG',
    examFocus: 'NCERT Biology, Organic & Inorganic, Mechanics',
    greeting: {
      en: 'Hello Future Doctor!',
      hi: 'नमस्ते भावी डॉक्टर!',
      mr: 'नमस्कार भावी डॉक्टर!',
    },
    quote: {
      en: 'Every concept you truly understand today saves a patient tomorrow.',
      hi: 'आज समझा गया हर एक कॉन्सेप्ट कल किसी मरीज़ की जान बचाएगा।',
      mr: 'आज समजलेली प्रत्येक संकल्पना उद्या कोणाचे तरी प्राण वाचवेल.',
    },
    author: 'Dr. A.P.J. Abdul Kalam inspired ethos',
    sampleTopics: [
      'Bohr Effect & Oxygen Dissociation Curve',
      'Krebs Cycle & ATP Yield',
      'Nephron Counter-Current Mechanism',
      'SN1 vs SN2 Reaction Mechanisms',
    ],
  },
  JEE: {
    id: 'JEE',
    label: 'JEE Main & Adv',
    examFocus: 'Physics Derivations, Calculus, Physical Chemistry',
    greeting: {
      en: 'Hello Future Engineer!',
      hi: 'नमस्ते भावी इंजीनियर!',
      mr: 'नमस्कार भावी इंजिनिअर!',
    },
    quote: {
      en: 'Do not memorize formulas blindly—build the visual intuition that derives them in 10 seconds.',
      hi: 'फ़ॉर्मूले रटो मत—ऐसी समझ बनाओ कि 10 सेकंड में खुद बना सको।',
      mr: 'सूत्रे पाठ करू नका—अशी समज तयार करा की १० सेकंदांत स्वतः तयार करता येतील.',
    },
    author: 'IIT Problem-Solving Principle',
    sampleTopics: [
      'Electromagnetic Induction & Lenz Law',
      'Rotational Inertia & Rolling Motion',
      'Chemical Equilibrium & Le Chatelier',
      'Bayes Theorem & Conditional Probability',
    ],
  },
  UPSC: {
    id: 'UPSC',
    label: 'UPSC CSE',
    examFocus: 'Polity, Economy, Modern History, Environment',
    greeting: {
      en: 'Hello Future Officer!',
      hi: 'नमस्ते भावी अधिकारी!',
      mr: 'नमस्कार भावी अधिकारी!',
    },
    quote: {
      en: 'Clarity of thought outlasts rote notes. Connect articles, history, and real India.',
      hi: 'रटे हुए नोट्स से ज़्यादा ताक़तवर है स्पष्ट सोच। अनुच्छेदों को असल भारत से जोड़ो।',
      mr: 'पाठांतरापेक्षा स्पष्ट विचार जास्त काळ टिकतात. कलमांना खऱ्या भारताशी जोडा.',
    },
    author: 'Civil Services Clarity Rule',
    sampleTopics: [
      'Fundamental Rights (Articles 14 to 32)',
      'RBI Monetary Policy Tools (Repo, CRR, SLR)',
      '1857 Revolt Causes & Impact',
      'Carbon Cycle & Paris Climate Goals',
    ],
  },
  GATE: {
    id: 'GATE',
    label: 'GATE',
    examFocus: 'OS, DBMS, Algorithms, Digital Logic, Signals',
    greeting: {
      en: 'Hello Future Technologist!',
      hi: 'नमस्ते भावी टेक्नोलॉजिस्ट!',
      mr: 'नमस्कार भावी टेक्नॉलॉजिस्ट!',
    },
    quote: {
      en: 'Deep fundamentals turn tricky 2-mark numericals into predictable wins.',
      hi: 'मज़बूत बुनियाद मुश्किल 2-मार्क सवालों को भी आसान बना देती है।',
      mr: 'पक्की पायाभूत समज कठीण २-गुणांचे प्रश्नही सोपे करते.',
    },
    author: 'Core Engineering Mastery',
    sampleTopics: [
      'Deadlock Conditions & Banker Algorithm',
      'B+ Trees vs B-Trees Indexing',
      'Dijkstra vs Bellman-Ford Shortest Path',
      'Pipelining Hazards in CPU',
    ],
  },
  School: {
    id: 'School',
    label: 'Class 8–12 Boards',
    examFocus: 'CBSE, ICSE & State Board Foundation',
    greeting: {
      en: 'Hello Topper!',
      hi: 'नमस्ते टॉपर!',
      mr: 'नमस्कार टॉपर!',
    },
    quote: {
      en: 'Once you see the story inside a chapter, you never forget it in the exam hall.',
      hi: 'एक बार अध्याय की कहानी दिख गई, तो परीक्षा हॉल में कभी नहीं भूलेगा।',
      mr: 'एकदा धड्यातील गोष्ट समजली की परीक्षेत ती कधीच विसरत नाही.',
    },
    author: 'Memory-First Learning',
    sampleTopics: [
      'Photosynthesis Light vs Dark Reaction',
      'Ohm Law & Series-Parallel Circuits',
      'Quadratic Equations & Discriminant',
      'French Revolution Timeline & Impact',
    ],
  },
};

export const LEVEL_OPTIONS: Array<{
  id: StudyLevel;
  label: string;
  subtitle: string;
}> = [
  { id: 'zero', label: 'Zero', subtitle: 'Explain like I am 10' },
  { id: 'beginner', label: 'Beginner', subtitle: 'Core intuition first' },
  { id: 'intermediate', label: 'Intermediate', subtitle: 'NCERT / Board depth' },
  { id: 'advanced', label: 'Advanced', subtitle: 'Rank-booster traps' },
];

export const LANGUAGE_OPTIONS: Array<{
  id: StudyLanguage;
  label: string;
  native: string;
}> = [
  { id: 'en', label: 'English', native: 'English' },
  { id: 'hi', label: 'Hindi', native: 'हिन्दी' },
  { id: 'mr', label: 'Marathi', native: 'मराठी' },
];

// Instant zero-latency demo study sheet so judges can test level & language adaptation immediately
export const PRELOADED_BOHR_DEMOS: Record<StudyLevel, StudySheetData> = {
  zero: {
    topic: 'Bohr Effect & Oxygen Dissociation',
    subject: 'Human Physiology · Breathing & Gas Exchange',
    bigPicture:
      'Your red blood cells act like oxygen delivery autos. Where muscles are working hard and producing waste gas (CO2) and acid, hemoglobin automatically drops off more oxygen right at that doorstep.',
    analogy:
      'Think of a Mumbai local train at Dadar during rush hour: when the compartment gets hot and crowded (high CO2 and acid in active muscles), passengers (oxygen molecules) immediately jump off! In cool, calm Churchgate (lungs), everyone climbs back in.',
    rhyme:
      'More CO2, more heat, lower pH at the door — Hemoglobin lets go and drops oxygen more!',
    story: [
      {
        step: 1,
        title: 'Pickup at the Lungs',
        narrative: 'Inside cool, oxygen-rich lungs, hemoglobin gladly grabs 4 oxygen passengers tightly.',
      },
      {
        step: 2,
        title: 'Journey to Working Muscles',
        narrative: 'The blood reaches leg muscles sprinting up stairs. These muscles burn fuel and dump CO2 and acid.',
      },
      {
        step: 3,
        title: 'The Shape-Shift Trigger',
        narrative: 'Extra acid (H+) pokes hemoglobin, changing its shape so it loosens its grip on oxygen.',
      },
      {
        step: 4,
        title: 'Targeted Delivery',
        narrative: 'Oxygen hops off right where it is needed most—never wasted on resting tissues.',
      },
    ],
    keywords: [
      {
        term: 'Hemoglobin (Hb)',
        cue: 'Iron-rich delivery truck carrying 4 O2 seats.',
        examTrap: 'Never confuse myoglobin (1 seat, muscle store) with hemoglobin (4 seats, blood carrier).',
      },
      {
        term: 'Right Shift',
        cue: 'Curve shifts right = hemoglobin drops oxygen easily.',
        examTrap: 'Right shift does NOT mean more oxygen picked up; it means more oxygen released to tissues.',
      },
      {
        term: 'pH Drop (Acidic)',
        cue: 'More CO2 forms carbonic acid, lowering pH.',
        examTrap: 'Remember: Lower pH = Higher H+ ions = Right shift.',
      },
    ],
    mermaidCode: `flowchart TD
  A["Active Muscle Burns Glucose"] --> B["High CO2 and High H+ Acid"]
  B --> C["Hemoglobin Changes Shape"]
  C --> D["Releases More O2 to Muscle"]`,
    diagramSpec: {
      title: 'How Muscles Unlock Oxygen Delivery',
      caption: 'Rising CO2 and temperature act as the release signal for hemoglobin.',
      layout: 'flow',
      nodes: [
        { id: 'N1', label: 'Lungs (Cool, Low CO2)', sublabel: 'Hb binds 4 O2 tightly', tone: 'blue' },
        { id: 'N2', label: 'Active Muscle', sublabel: 'Produces CO2 + Heat + H+', tone: 'amber' },
        { id: 'N3', label: 'Bohr Trigger', sublabel: 'Hb affinity drops', tone: 'slate' },
        { id: 'N4', label: 'Oxygen Released', sublabel: 'Curve shifts RIGHT', tone: 'emerald' },
      ],
      links: [
        { from: 'N1', to: 'N2', label: 'Arterial flow' },
        { from: 'N2', to: 'N3', label: 'Acid + Heat' },
        { from: 'N3', to: 'N4', label: 'Unloading' },
      ],
    },
    flashcards: [
      {
        id: 'bohr-z-1',
        front: 'What happens to oxygen delivery when a muscle works harder and gets warmer?',
        back: 'Hemoglobin loosens its grip and releases MORE oxygen to that muscle (Right Shift).',
        memoryHint: 'Hot crowded local train -> passengers get off fast!',
      },
      {
        id: 'bohr-z-2',
        front: 'Does high CO2 make blood more acidic or basic?',
        back: 'More acidic (lower pH) because CO2 + H2O makes carbonic acid.',
        memoryHint: 'Carbonic ACID = lower pH.',
      },
      {
        id: 'bohr-z-3',
        front: 'How many oxygen molecules can one hemoglobin carry at full capacity?',
        back: 'Up to 4 O2 molecules (one on each heme iron).',
        memoryHint: '4-seater auto rickshaw.',
      },
    ],
  },
  beginner: {
    topic: 'Bohr Effect & Oxygen Dissociation',
    subject: 'Human Physiology · NEET Biology',
    bigPicture:
      'The Bohr Effect explains why hemoglobin releases more O2 in metabolically active tissues: rising pCO2, H+ concentration (low pH), and temperature decrease Hb-O2 affinity and shift the sigmoid curve right.',
    analogy:
      'Think of a smart UPI discount: at resting shops (lungs), prices stay high (high affinity). At high-demand festivals (sprinting muscles with high CO2 and heat), hemoglobin unlocks instant O2 unloading.',
    rhyme:
      'CADET shifts it RIGHT: CO2 up, Acid (H+) up, 2,3-DPG up, Exercise & Temp up — Oxygen gives up!',
    story: [
      {
        step: 1,
        title: 'Cooperative Binding in Alveoli',
        narrative: 'High pO2 (~104 mmHg) and low pCO2 (~40 mmHg) favor R-state oxyhemoglobin formation.',
      },
      {
        step: 2,
        title: 'Tissue CO2 Influx',
        narrative: 'Tissues release CO2 (~45 mmHg), forming H2CO3 -> H+ + HCO3- inside RBCs.',
      },
      {
        step: 3,
        title: 'Allosteric Stabilization',
        narrative: 'H+ binds histidine residues on globin, stabilizing the tense T-state that ejects O2.',
      },
      {
        step: 4,
        title: 'P50 Rises, Curve Shifts Right',
        narrative: 'Higher P50 means lower affinity and greater tissue O2 unloading.',
      },
    ],
    keywords: [
      {
        term: 'P50 Value',
        cue: 'pO2 at which Hb is 50% saturated (~27 mmHg normally).',
        examTrap: 'Higher P50 = LOWER affinity (Right Shift), not higher affinity!',
      },
      {
        term: 'Sigmoid Curve',
        cue: 'S-shaped because binding each O2 boosts affinity for the next.',
        examTrap: 'Myoglobin has a hyperbolic curve, NOT sigmoid.',
      },
      {
        term: 'Left Shift Causes',
        cue: 'Fetal Hb (HbF), low CO2, high pH, hypothermia, CO poisoning.',
        examTrap: 'NEET classic: Fetal Hb sits LEFT of adult Hb so baby pulls O2 from mother.',
      },
    ],
    mermaidCode: `flowchart TD
  A["High pCO2 and Low pH in Tissues"] --> B["H+ Stabilizes T-State Hb"]
  B --> C["Decreased Hb-O2 Affinity"]
  C --> D["Higher P50 and Right Shift"]
  D --> E["Enhanced O2 Unloading"]`,
    diagramSpec: {
      title: 'Allosteric Shift: Lungs vs Active Tissues',
      caption: 'CADET factors shift the sigmoid curve rightward to boost tissue unloading.',
      layout: 'compare',
      nodes: [
        { id: 'N1', label: 'Left Shift (Lungs / HbF)', sublabel: 'Low CO2, High pH, Low P50', tone: 'blue' },
        { id: 'N2', label: 'Normal Curve', sublabel: 'P50 ≈ 27 mmHg at pH 7.4', tone: 'slate' },
        { id: 'N3', label: 'Right Shift (Bohr Effect)', sublabel: 'High CO2, Low pH, High Temp', tone: 'amber' },
        { id: 'N4', label: 'Net Outcome', sublabel: 'O2 delivered to muscles', tone: 'emerald' },
      ],
      links: [
        { from: 'N1', to: 'N2', label: 'Baseline' },
        { from: 'N2', to: 'N3', label: 'CADET factors' },
        { from: 'N3', to: 'N4', label: 'T-state unloading' },
      ],
    },
    flashcards: [
      {
        id: 'bohr-b-1',
        front: 'What does the mnemonic CADET stand for in the Right Shift?',
        back: 'CO2 up, Acid (H+) up, 2,3-DPG up, Exercise, Temperature up -> Right Shift.',
        memoryHint: 'CADET marches RIGHT!',
      },
      {
        id: 'bohr-b-2',
        front: 'If P50 increases from 27 mmHg to 35 mmHg, what happened to Hb affinity?',
        back: 'Affinity DECREASED (curve shifted right, more O2 needed for 50% saturation).',
        memoryHint: 'High P50 = lazy pickup, generous drop-off.',
      },
      {
        id: 'bohr-b-3',
        front: 'Why is the curve of Fetal Hemoglobin (HbF) shifted to the left?',
        back: 'HbF binds 2,3-BPG weakly, giving it higher O2 affinity to extract O2 across the placenta.',
        memoryHint: 'Baby wins the tug-of-war for O2.',
      },
    ],
  },
  intermediate: {
    topic: 'Bohr Effect & Oxygen Dissociation',
    subject: 'Human Physiology · NCERT Class 11 Ch. 17',
    bigPicture:
      'Every 100 mL of oxygenated blood delivers ~5 mL O2 to tissues under normal conditions, rising up to ~15 mL during strenuous exercise thanks to the Bohr Effect (high pCO2, H+, temp, and 2,3-BPG).',
    analogy:
      'Just like a pressure cooker whistle releases steam only when internal pressure crosses threshold, Hb keeps O2 locked in arteries (pO2 95 mmHg, 97% sat) and releases sharply in capillaries (pO2 40 mmHg, 75% sat).',
    rhyme:
      '100 mL brings 5 mL to rest; exercise triples it when CADET is pressed!',
    story: [
      {
        step: 1,
        title: 'Arterial Plateau Advantage',
        narrative: 'Flat upper curve (70–100 mmHg) keeps Hb >90% saturated even at mild high altitude.',
      },
      {
        step: 2,
        title: 'Steep Tissue Unloading Slope',
        narrative: 'Between pO2 40 and 20 mmHg, a small pO2 drop causes huge O2 unloading.',
      },
      {
        step: 3,
        title: 'Bohr vs Haldane Coupling',
        narrative: 'In tissues CO2 unloads O2 (Bohr); in lungs O2 unloads CO2 (Haldane).',
      },
      {
        step: 4,
        title: 'Carbonic Anhydrase Speedup',
        narrative: 'RBC carbonic anhydrase converts CO2 rapidly to H+, driving the Bohr shift within milliseconds.',
      },
    ],
    keywords: [
      {
        term: '5 mL / 100 mL Blood',
        cue: 'Normal O2 delivery at rest (97% down to 75% saturation).',
        examTrap: 'NCERT asks this exact number almost every alternate NEET paper.',
      },
      {
        term: 'Bohr vs Haldane',
        cue: 'Bohr = CO2 pushes O2 out in tissues; Haldane = O2 pushes CO2 out in lungs.',
        examTrap: 'Do NOT swap locations: Bohr happens at TISSUES, Haldane at ALVEOLI.',
      },
      {
        term: '2,3-BPG (DPG)',
        cue: 'Glycolytic intermediate in RBCs that binds central cavity of deoxy-Hb.',
        examTrap: 'Stored blood loses 2,3-BPG over weeks, shifting curve LEFT.',
      },
    ],
    mermaidCode: `flowchart TD
  A["Alveoli pO2 104 mmHg"] --> B["97% Saturated HbO2"]
  B --> C["Tissue pO2 40 and High pCO2 45"]
  C --> D["75% Saturated and 5 mL O2 Delivered"]`,
    diagramSpec: {
      title: 'NCERT Quantitative O2 Transport Loop',
      caption: 'Plateau protects loading in lungs; steep slope + Bohr accelerates tissue delivery.',
      layout: 'cycle',
      nodes: [
        { id: 'N1', label: 'Alveoli (104 mmHg)', sublabel: '97% HbO2 · Haldane unloads CO2', tone: 'blue' },
        { id: 'N2', label: 'Systemic Arteries', sublabel: '19.4 mL O2 / 100 mL blood', tone: 'slate' },
        { id: 'N3', label: 'Tissues (40 mmHg)', sublabel: 'Bohr Effect · pCO2 45 mmHg', tone: 'amber' },
        { id: 'N4', label: 'Venous Return', sublabel: '75% sat · 5 mL delivered', tone: 'emerald' },
      ],
      links: [
        { from: 'N1', to: 'N2', label: 'Loading' },
        { from: 'N2', to: 'N3', label: 'Delivery' },
        { from: 'N3', to: 'N4', label: 'Unloading' },
      ],
    },
    flashcards: [
      {
        id: 'bohr-i-1',
        front: 'How much O2 is delivered by 100 mL of oxygenated blood under normal physiological conditions?',
        back: 'Approximately 5 mL of O2 (whereas 100 mL deoxygenated blood delivers ~4 mL CO2 to alveoli).',
        memoryHint: '5 mL O2 to tissues, 4 mL CO2 to lungs.',
      },
      {
        id: 'bohr-i-2',
        front: 'Distinguish Bohr Effect from Haldane Effect in one line.',
        back: 'Bohr: high CO2/H+ reduces Hb affinity for O2 in tissues. Haldane: high O2 promotes CO2 release in lungs.',
        memoryHint: 'B = Body tissues drop O2; H = Hawa (lungs) drops CO2.',
      },
      {
        id: 'bohr-i-3',
        front: 'Why is the upper part of the ODC flat above pO2 70 mmHg?',
        back: 'Safety margin: even if alveolar pO2 drops slightly (e.g. hills), arterial saturation stays >90%.',
        memoryHint: 'Flat roof = altitude safety cushion.',
      },
    ],
  },
  advanced: {
    topic: 'Bohr Effect & Oxygen Dissociation',
    subject: 'Medical Physiology · Rank-Booster Nuances',
    bigPicture:
      'Protonation of Beta-chain His146 enables salt-bridge formation with Asp94, locking deoxy-Hb in the T-state (reducing Hill coefficient n ≈ 2.8 cooperative loading edge) while carbamino-Hb formation simultaneously contributes ~23% CO2 transport.',
    analogy:
      'Think of Hb like a spring-loaded molecular vault: His146-Asp94 salt bridges act as magnetic latches that snap shut when H+ rises, forcing all four heme pockets out of planar R-geometry.',
    rhyme:
      'His146 grabs Asp94 when H+ knocks the door; T-state snaps, P50 climbs, CO shifts LEFT but starves the core!',
    story: [
      {
        step: 1,
        title: 'His146-Asp94 Salt Bridge',
        narrative: 'Low pH protonates His146 on beta-chains, forming an electrostatic latch with Asp94.',
      },
      {
        step: 2,
        title: '2,3-BPG Beta-Cavity Wedge',
        narrative: 'Negatively charged 2,3-BPG wedges between positively charged beta-subunits, preventing R-state closure.',
      },
      {
        step: 3,
        title: 'CO Poisoning Paradox',
        narrative: 'Carbon monoxide occupies one heme and locks remaining subunits in R-state—LEFT shift with fatal tissue hypoxia.',
      },
      {
        step: 4,
        title: 'High-Altitude Acclimatization',
        narrative: 'Hypoxia-induced 2,3-BPG synthesis shifts the curve RIGHT within 24–48h despite respiratory alkalosis.',
      },
    ],
    keywords: [
      {
        term: 'CO Poisoning Trap',
        cue: '210x higher affinity than O2 + shifts remaining sites LEFT.',
        examTrap: 'Pulse oximeter reads falsely normal (~100%) despite severe hypoxia!',
      },
      {
        term: 'Hill Coefficient (n ≈ 2.8)',
        cue: 'Quantifies positive cooperativity (n=1 for hyperbolic myoglobin).',
        examTrap: 'n < 4 because cooperative transition is continuous, not all-or-none.',
      },
      {
        term: 'HbS (Sickle Cell)',
        cue: 'Glu6Val mutation polymerizes ONLY in deoxygenated T-state.',
        examTrap: 'Bohr shift (acidosis/dehydration) precipitates sickling crisis.',
      },
    ],
    mermaidCode: `flowchart TD
  A["Protonated His146 + Asp94"] --> B["T-State Salt Bridge Locked"]
  B --> C["2,3-BPG Central Wedge"]
  C --> D["Right Shift P50 Rises"]
  E["CO Binding"] --> F["R-State Lock and Fatal Left Shift"]`,
    diagramSpec: {
      title: 'Structural T-State vs R-State Trap Map',
      caption: 'Salt bridges & 2,3-BPG drive unloading; CO traps Hb in R-state.',
      layout: 'compare',
      nodes: [
        { id: 'N1', label: 'His146-Asp94 Latch', sublabel: 'H+ stabilizes T-state', tone: 'amber' },
        { id: 'N2', label: '2,3-BPG Wedge', sublabel: 'High-altitude right shift', tone: 'emerald' },
        { id: 'N3', label: 'CO R-State Lock', sublabel: 'Left shift + impaired unloading', tone: 'slate' },
        { id: 'N4', label: 'HbF Gamma Subunit', sublabel: 'Ser143 lacks 2,3-BPG bind', tone: 'blue' },
      ],
      links: [
        { from: 'N1', to: 'N2', label: 'Right Shift' },
        { from: 'N3', to: 'N4', label: 'Left Shift' },
      ],
    },
    flashcards: [
      {
        id: 'bohr-a-1',
        front: 'Why does CO poisoning shift the ODC to the LEFT rather than just reducing O2 capacity?',
        back: 'CO binding to one heme stabilizes the R-state in the other 3 subunits, preventing O2 release at tissues.',
        memoryHint: 'CO locks the exit doors of the 4-seater auto.',
      },
      {
        id: 'bohr-a-2',
        front: 'Why does Fetal Hb (alpha2-gamma2) have weaker 2,3-BPG binding than adult HbA?',
        back: 'Gamma chains replace positively charged His143 with neutral Ser143, reducing 2,3-BPG electrostatic binding.',
        memoryHint: 'His143 -> Ser143 drops the negative BPG wedge.',
      },
      {
        id: 'bohr-a-3',
        front: 'Which specific amino acid pair forms the major Bohr salt bridge in deoxy-Hb?',
        back: 'Beta-chain C-terminal His146 (protonated) with Asp94.',
        memoryHint: '146 hugs 94 when H+ arrives.',
      },
    ],
  },
};

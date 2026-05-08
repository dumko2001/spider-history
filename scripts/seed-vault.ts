import fs from "node:fs/promises";
import path from "node:path";

import YAML from "yaml";

import type { HistoryNode, NodeLink, NodeSource, NodeType } from "@/lib/types";

type SeedNodeInput = Omit<HistoryNode, "parents" | "links" | "sources"> & {
  parents?: string[];
  links?: NodeLink[];
  note?: string;
  folder?: string;
  sources?: NodeSource[];
};

const ROOT = process.cwd();
const VAULT_ROOT = path.join(ROOT, "vault", "countries", "india");
const UPDATED_AT = "2026-05-08";
const ACCESSED_AT = "2026-05-08";

const wikipediaSource = (label: string): NodeSource => ({
  title: `${label} - Wikipedia`,
  url: `https://en.wikipedia.org/wiki/${encodeURIComponent(label.replaceAll(" ", "_"))}`,
  publisher: "Wikipedia",
  accessed_at: ACCESSED_AT,
});

const wikidataSource = (label: string): NodeSource => ({
  title: `${label} - Wikidata`,
  url: `https://www.wikidata.org/wiki/Special:Search?search=${encodeURIComponent(label)}`,
  publisher: "Wikidata",
  accessed_at: ACCESSED_AT,
});

const addSources = (label: string): NodeSource[] => [
  wikipediaSource(label),
  wikidataSource(label),
];

const eras: SeedNodeInput[] = [
  {
    id: "colonial-crisis-1857-1885",
    type: "era",
    label: "Colonial Crisis",
    summary:
      "The period from the 1857 revolt to the founding of the Indian National Congress, when the British Raj consolidated power while anti-colonial political memory deepened.",
    time: { start: 1857, end: 1885, display: "1857-1885" },
    tags: ["era", "colonialism"],
    aliases: ["Crisis after 1857"],
    updated_at: UPDATED_AT,
    confidence: 0.94,
  },
  {
    id: "nationalist-formation-1885-1919",
    type: "era",
    label: "Nationalist Formation",
    summary:
      "A phase of institution-building, regional agitation, and constitutional bargaining that gave Indian nationalism a durable organizational form.",
    time: { start: 1885, end: 1919, display: "1885-1919" },
    tags: ["era", "nationalism"],
    aliases: ["Early Congress era"],
    updated_at: UPDATED_AT,
    confidence: 0.95,
  },
  {
    id: "mass-mobilization-1919-1947",
    type: "era",
    label: "Mass Mobilization",
    summary:
      "From Jallianwala Bagh to independence, anti-colonial politics turned into a mass movement shaped by protest, repression, negotiation, and war.",
    time: { start: 1919, end: 1947, display: "1919-1947" },
    tags: ["era", "mass politics"],
    aliases: ["Freedom struggle high tide"],
    updated_at: UPDATED_AT,
    confidence: 0.97,
  },
  {
    id: "republican-foundation-1947-1964",
    type: "era",
    label: "Republican Foundation",
    summary:
      "The early republic laid down its constitutional structure, electoral norms, planning institutions, and a broad developmental state.",
    time: { start: 1947, end: 1964, display: "1947-1964" },
    tags: ["era", "state formation"],
    aliases: ["Nehruvian foundation"],
    updated_at: UPDATED_AT,
    confidence: 0.96,
  },
  {
    id: "state-strain-1964-1991",
    type: "era",
    label: "State Strain",
    summary:
      "A period of wars, centralization, agrarian transformation, and legitimacy crises that culminated in the Emergency and a search for new economic direction.",
    time: { start: 1964, end: 1991, display: "1964-1991" },
    tags: ["era", "centralization"],
    aliases: ["Command state era"],
    updated_at: UPDATED_AT,
    confidence: 0.93,
  },
  {
    id: "liberalization-1991-2004",
    type: "era",
    label: "Liberalization Era",
    summary:
      "The post-1991 period reoriented India's economy, foreign policy posture, and middle-class political imagination around markets, services, and global integration.",
    time: { start: 1991, end: 2004, display: "1991-2004" },
    tags: ["era", "markets"],
    aliases: ["Reform era"],
    updated_at: UPDATED_AT,
    confidence: 0.95,
  },
  {
    id: "platform-state-2004-2014",
    type: "era",
    label: "Platform State",
    summary:
      "A decade of welfare rights, identity infrastructure, and networked governance that made digital rails part of state capacity.",
    time: { start: 2004, end: 2014, display: "2004-2014" },
    tags: ["era", "welfare", "digital"],
    aliases: ["Rights and rails era"],
    updated_at: UPDATED_AT,
    confidence: 0.91,
  },
  {
    id: "majoritarian-digital-india-2014-2025",
    type: "era",
    label: "Majoritarian Digital India",
    summary:
      "A recent era marked by central political dominance, intensified cultural contestation, expanded state platforms, and globally visible digital governance.",
    time: { start: 2014, end: 2025, display: "2014-2025", ongoing: true },
    tags: ["era", "digital", "recent"],
    aliases: ["Contemporary India"],
    updated_at: UPDATED_AT,
    confidence: 0.87,
  },
];

const places: SeedNodeInput[] = [
  {
    id: "delhi",
    type: "place",
    label: "Delhi",
    summary: "A recurring imperial and national capital where sovereignty, protest, and constitutional power visibly converge.",
    time: { start: 1803, display: "1803-present", ongoing: true },
    geo: { country: "india", city: "Delhi", coordinates: [28.6139, 77.209] },
    tags: ["capital", "place"],
    aliases: ["New Delhi"],
    updated_at: UPDATED_AT,
    confidence: 0.99,
  },
  {
    id: "mumbai",
    type: "place",
    label: "Mumbai",
    summary: "A commercial and cultural hub where finance, labor, film, and urban politics have repeatedly shaped national life.",
    time: { start: 1661, display: "1661-present", ongoing: true },
    geo: { country: "india", city: "Mumbai", coordinates: [19.076, 72.8777] },
    tags: ["finance", "city"],
    aliases: ["Bombay"],
    updated_at: UPDATED_AT,
    confidence: 0.98,
  },
  {
    id: "kolkata",
    type: "place",
    label: "Kolkata",
    summary: "A former colonial capital and major intellectual center closely tied to nationalist debate, partition, and labor politics.",
    time: { start: 1690, display: "1690-present", ongoing: true },
    geo: { country: "india", city: "Kolkata", coordinates: [22.5726, 88.3639] },
    tags: ["city", "colonial"],
    aliases: ["Calcutta"],
    updated_at: UPDATED_AT,
    confidence: 0.98,
  },
  {
    id: "lahore",
    type: "place",
    label: "Lahore",
    summary: "A historic Punjabi city whose political and cultural significance cuts across anti-colonial struggle and partition history.",
    time: { start: 1000, display: "historic-present", ongoing: true },
    geo: { region: "Punjab" },
    tags: ["partition", "city"],
    aliases: [],
    updated_at: UPDATED_AT,
    confidence: 0.93,
  },
  {
    id: "dhaka",
    type: "place",
    label: "Dhaka",
    summary: "A key site in the history of Bengal, Pakistan, and Bangladesh, linking constitutional disputes to regional realignment.",
    time: { start: 1608, display: "1608-present", ongoing: true },
    geo: { region: "Bengal" },
    tags: ["bengal", "city"],
    aliases: ["Dacca"],
    updated_at: UPDATED_AT,
    confidence: 0.91,
  },
  {
    id: "amritsar",
    type: "place",
    label: "Amritsar",
    summary: "A city strongly associated with Sikh religious life, colonial repression, and the memory of Jallianwala Bagh.",
    time: { start: 1577, display: "1577-present", ongoing: true },
    geo: { country: "india", city: "Amritsar", coordinates: [31.634, 74.8723] },
    tags: ["punjab", "memory"],
    aliases: [],
    updated_at: UPDATED_AT,
    confidence: 0.97,
  },
  {
    id: "bengal",
    type: "place",
    label: "Bengal",
    summary: "A region central to colonial governance, partition politics, and some of the most influential intellectual and revolutionary currents in South Asia.",
    time: { start: 1757, display: "1757-present", ongoing: true },
    geo: { region: "Bengal" },
    tags: ["region", "partition"],
    aliases: ["Bengal Presidency"],
    updated_at: UPDATED_AT,
    confidence: 0.95,
  },
  {
    id: "punjab",
    type: "place",
    label: "Punjab",
    summary: "A frontier and agrarian region whose history ties empire, militancy, partition, green revolution, and religious politics together.",
    time: { start: 1849, display: "1849-present", ongoing: true },
    geo: { region: "Punjab" },
    tags: ["region", "agrarian"],
    aliases: [],
    updated_at: UPDATED_AT,
    confidence: 0.95,
  },
  {
    id: "kashmir",
    type: "place",
    label: "Kashmir",
    summary: "A deeply contested region linking accession, federalism, security, diplomacy, and constitutional change.",
    time: { start: 1846, display: "1846-present", ongoing: true },
    geo: { region: "Kashmir" },
    tags: ["region", "security"],
    aliases: ["Jammu and Kashmir"],
    updated_at: UPDATED_AT,
    confidence: 0.96,
  },
  {
    id: "hyderabad",
    type: "place",
    label: "Hyderabad",
    summary: "A princely and later technological center that connects integration, linguistic politics, and the rise of digital India.",
    time: { start: 1591, display: "1591-present", ongoing: true },
    geo: { country: "india", city: "Hyderabad", coordinates: [17.385, 78.4867] },
    tags: ["technology", "city"],
    aliases: [],
    updated_at: UPDATED_AT,
    confidence: 0.95,
  },
  {
    id: "chandigarh",
    type: "place",
    label: "Chandigarh",
    summary: "A planned city that symbolizes postcolonial state design, modernism, and the administration of Punjab and Haryana.",
    time: { start: 1953, display: "1953-present", ongoing: true },
    geo: { country: "india", city: "Chandigarh", coordinates: [30.7333, 76.7794] },
    tags: ["planning", "city"],
    aliases: [],
    updated_at: UPDATED_AT,
    confidence: 0.88,
  },
];

const orgs: SeedNodeInput[] = [
  {
    id: "british-raj",
    type: "org",
    label: "British Raj",
    summary: "The formal British imperial administration in India after 1858, shaping political institutions, extraction, infrastructure, and anti-colonial opposition.",
    time: { start: 1858, end: 1947, display: "1858-1947" },
    tags: ["empire", "state"],
    aliases: ["Raj"],
    links: [
      { to: "transfer-to-crown-1858", relation: "organized" },
      { to: "indian-national-congress", relation: "responded_to" },
      { to: "anti-colonialism", relation: "contested" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.98,
  },
  {
    id: "indian-national-congress",
    type: "org",
    label: "Indian National Congress",
    summary: "The most enduring organization of the anti-colonial and postcolonial political center, with roles in mass mobilization, constitution-making, and electoral dominance.",
    time: { start: 1885, display: "1885-present", ongoing: true },
    tags: ["party", "nationalism"],
    aliases: ["Congress", "INC"],
    links: [
      { to: "congress-founded-1885", relation: "organized" },
      { to: "gandhi", relation: "led_by" },
      { to: "jawaharlal-nehru", relation: "led_by" },
      { to: "independence-1947", relation: "caused" },
      { to: "constitution-1950", relation: "shaped" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.99,
  },
  {
    id: "all-india-muslim-league",
    type: "org",
    label: "All-India Muslim League",
    summary: "A central political organization in late colonial constitutional bargaining and the demand that led to Pakistan.",
    time: { start: 1906, end: 1947, display: "1906-1947" },
    tags: ["party", "partition"],
    aliases: ["Muslim League"],
    links: [
      { to: "muhammad-ali-jinnah", relation: "led_by" },
      { to: "partition-1947", relation: "caused" },
      { to: "lucknow-pact-1916", relation: "organized" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.96,
  },
  {
    id: "constituent-assembly",
    type: "org",
    label: "Constituent Assembly",
    summary: "The body that drafted the Constitution and converted anti-colonial legitimacy into republican institutions.",
    time: { start: 1946, end: 1950, display: "1946-1950" },
    tags: ["constitution", "state"],
    aliases: [],
    links: [
      { to: "constitution-1950", relation: "authored" },
      { to: "br-ambedkar", relation: "led_by" },
      { to: "federalism", relation: "constitutionalized" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.98,
  },
  {
    id: "reserve-bank-of-india",
    type: "org",
    label: "Reserve Bank of India",
    summary: "India's central bank, crucial to monetary sovereignty, development policy, and macroeconomic reform.",
    time: { start: 1935, display: "1935-present", ongoing: true },
    tags: ["economy", "institution"],
    aliases: ["RBI"],
    links: [
      { to: "government-of-india-act-1935", relation: "preceded" },
      { to: "economic-liberalization-1991", relation: "shaped" },
      { to: "manmohan-singh", relation: "influenced" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.96,
  },
  {
    id: "planning-commission",
    type: "org",
    label: "Planning Commission",
    summary: "The institutional heart of postcolonial economic planning and a signature expression of state-led development.",
    time: { start: 1950, end: 2014, display: "1950-2014" },
    tags: ["planning", "economy"],
    aliases: [],
    links: [
      { to: "planned-economy", relation: "implemented" },
      { to: "jawaharlal-nehru", relation: "led_by" },
      { to: "niti-aayog", relation: "preceded" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.95,
  },
  {
    id: "election-commission-of-india",
    type: "org",
    label: "Election Commission of India",
    summary: "The constitutional body that stabilized India's mass electoral democracy through scale, procedure, and legitimacy.",
    time: { start: 1950, display: "1950-present", ongoing: true },
    tags: ["elections", "institution"],
    aliases: ["ECI"],
    links: [
      { to: "constitution-1950", relation: "caused" },
      { to: "first-general-election-1951", relation: "organized" },
      { to: "general-election-2024", relation: "organized" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.99,
  },
  {
    id: "bharatiya-janata-party",
    type: "org",
    label: "Bharatiya Janata Party",
    summary: "The party that became the dominant pole of contemporary Indian politics, combining organization, nationalism, and welfare-platform governance.",
    time: { start: 1980, display: "1980-present", ongoing: true },
    tags: ["party", "recent"],
    aliases: ["BJP"],
    links: [
      { to: "atal-bihari-vajpayee", relation: "led_by" },
      { to: "narendra-modi", relation: "led_by" },
      { to: "general-election-2014", relation: "caused" },
      { to: "article-370-abrogation-2019", relation: "implemented" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.97,
  },
  {
    id: "janata-party",
    type: "org",
    label: "Janata Party",
    summary: "A coalition vehicle that transformed anti-Emergency sentiment into the first major defeat of the Congress system.",
    time: { start: 1977, end: 1988, display: "1977-1988" },
    tags: ["coalition", "party"],
    aliases: [],
    links: [
      { to: "emergency-1975", relation: "responded_to" },
      { to: "janata-victory-1977", relation: "caused" },
      { to: "coalition-politics", relation: "shaped" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.92,
  },
  {
    id: "isro",
    type: "org",
    label: "Indian Space Research Organisation",
    summary: "A technology institution that converted developmental ambition into a visible story of scientific sovereignty and national confidence.",
    time: { start: 1969, display: "1969-present", ongoing: true },
    tags: ["science", "technology"],
    aliases: ["ISRO"],
    links: [
      { to: "vikram-sarabhai", relation: "led_by" },
      { to: "chandrayaan-3-2023", relation: "organized" },
      { to: "digital-public-infrastructure", relation: "influenced" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.97,
  },
  {
    id: "rss",
    type: "org",
    label: "Rashtriya Swayamsevak Sangh",
    summary: "A long-running volunteer organization whose ideological and organizational influence has deeply shaped Hindu nationalist politics.",
    time: { start: 1925, display: "1925-present", ongoing: true },
    tags: ["ideology", "organization"],
    aliases: ["RSS"],
    links: [
      { to: "hindu-nationalism", relation: "implemented" },
      { to: "bharatiya-janata-party", relation: "shaped" },
      { to: "narendra-modi", relation: "influenced" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.93,
  },
  {
    id: "niti-aayog",
    type: "org",
    label: "NITI Aayog",
    summary: "The planning body's successor, signaling a shift from command planning toward coordination, benchmarking, and platform governance.",
    time: { start: 2015, display: "2015-present", ongoing: true },
    tags: ["policy", "recent"],
    aliases: [],
    links: [
      { to: "planning-commission", relation: "preceded" },
      { to: "digital-public-infrastructure", relation: "accelerated" },
      { to: "majoritarian-digital-india-2014-2025", relation: "member_of" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.89,
  },
  {
    id: "aadhaar-ecosystem",
    type: "org",
    label: "Aadhaar Ecosystem",
    summary: "A state identity and authentication infrastructure that became a core layer of service delivery, verification, and digital public infrastructure.",
    time: { start: 2009, display: "2009-present", ongoing: true },
    tags: ["digital", "identity"],
    aliases: ["Aadhaar"],
    links: [
      { to: "aadhaar-launch-2009", relation: "organized" },
      { to: "nandan-nilekani", relation: "led_by" },
      { to: "digital-public-infrastructure", relation: "accelerated" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.9,
  },
  {
    id: "upi-network",
    type: "org",
    label: "UPI Network",
    summary: "A payments layer that made fast interoperable digital transactions a mass experience and a centerpiece of India's platform-state story.",
    time: { start: 2016, display: "2016-present", ongoing: true },
    tags: ["payments", "digital"],
    aliases: ["UPI"],
    links: [
      { to: "upi-launch-2016", relation: "organized" },
      { to: "digital-public-infrastructure", relation: "implemented" },
      { to: "majoritarian-digital-india-2014-2025", relation: "member_of" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.92,
  },
  {
    id: "gst-council",
    type: "org",
    label: "GST Council",
    summary: "A federal decision-making body created to manage the post-GST indirect tax regime through negotiation and coordination.",
    time: { start: 2016, display: "2016-present", ongoing: true },
    tags: ["federalism", "tax"],
    aliases: [],
    links: [
      { to: "gst-rollout-2017", relation: "implemented" },
      { to: "federalism", relation: "shaped" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.88,
  },
  {
    id: "non-aligned-movement",
    type: "org",
    label: "Non-Aligned Movement",
    summary: "A Cold War diplomatic grouping through which India sought strategic room and moral leadership without formal bloc alignment.",
    time: { start: 1961, display: "1961-present", ongoing: true },
    tags: ["foreign policy", "cold war"],
    aliases: ["NAM"],
    links: [
      { to: "nonalignment", relation: "implemented" },
      { to: "jawaharlal-nehru", relation: "led_by" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.91,
  },
  {
    id: "brics",
    type: "org",
    label: "BRICS",
    summary: "A grouping of emerging powers that reflects India's search for multipolar influence in the twenty-first century.",
    time: { start: 2009, display: "2009-present", ongoing: true },
    tags: ["foreign policy", "recent"],
    aliases: [],
    links: [
      { to: "g20-delhi-2023", relation: "preceded" },
      { to: "majoritarian-digital-india-2014-2025", relation: "member_of" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.82,
  },
];

const concepts: SeedNodeInput[] = [
  {
    id: "anti-colonialism",
    type: "concept",
    label: "Anti-Colonialism",
    summary: "The political and moral grammar that linked revolt, reform, agitation, and mass nationalism against imperial rule.",
    time: { start: 1857, display: "1857-1947" },
    tags: ["concept", "freedom"],
    aliases: ["anti-colonial struggle"],
    updated_at: UPDATED_AT,
    confidence: 0.99,
  },
  {
    id: "swaraj",
    type: "concept",
    label: "Swaraj",
    summary: "A flexible concept of self-rule that connected constitutional aspiration, ethical self-discipline, and mass political action.",
    time: { start: 1906, display: "1906-1947" },
    tags: ["concept", "freedom"],
    aliases: ["self-rule"],
    updated_at: UPDATED_AT,
    confidence: 0.96,
  },
  {
    id: "secularism",
    type: "concept",
    label: "Secularism",
    summary: "A constitutional and political commitment to managing religious difference within a democratic republic.",
    time: { start: 1947, display: "1947-present", ongoing: true },
    tags: ["concept", "constitution"],
    aliases: [],
    updated_at: UPDATED_AT,
    confidence: 0.92,
  },
  {
    id: "federalism",
    type: "concept",
    label: "Federalism",
    summary: "The distribution and negotiation of power across union and state levels, repeatedly reshaped by language, security, and taxation.",
    time: { start: 1950, display: "1950-present", ongoing: true },
    tags: ["concept", "state"],
    aliases: [],
    updated_at: UPDATED_AT,
    confidence: 0.96,
  },
  {
    id: "partition-memory",
    type: "concept",
    label: "Partition Memory",
    summary: "The enduring social and political afterlife of displacement, violence, border-making, and competing national narratives after 1947.",
    time: { start: 1947, display: "1947-present", ongoing: true },
    tags: ["concept", "memory"],
    aliases: [],
    updated_at: UPDATED_AT,
    confidence: 0.95,
  },
  {
    id: "planned-economy",
    type: "concept",
    label: "Planned Economy",
    summary: "An approach to development that prioritized state coordination, industrial targets, and long-range national capacity building.",
    time: { start: 1950, end: 1991, display: "1950-1991" },
    tags: ["concept", "economy"],
    aliases: ["planning"],
    updated_at: UPDATED_AT,
    confidence: 0.95,
  },
  {
    id: "nonalignment",
    type: "concept",
    label: "Nonalignment",
    summary: "A diplomatic posture aimed at strategic autonomy in a polarized Cold War world.",
    time: { start: 1947, display: "1947-present", ongoing: true },
    tags: ["concept", "foreign policy"],
    aliases: ["non-alignment"],
    updated_at: UPDATED_AT,
    confidence: 0.92,
  },
  {
    id: "green-revolution",
    type: "concept",
    label: "Green Revolution",
    summary: "A package of agricultural technologies and policies that transformed food production while reshaping class and regional politics.",
    time: { start: 1965, end: 1985, display: "1965-1985" },
    tags: ["concept", "agrarian"],
    aliases: [],
    updated_at: UPDATED_AT,
    confidence: 0.94,
  },
  {
    id: "nuclear-deterrence",
    type: "concept",
    label: "Nuclear Deterrence",
    summary: "A security doctrine in which nuclear capability became tied to sovereignty, regional rivalry, and strategic signaling.",
    time: { start: 1974, display: "1974-present", ongoing: true },
    tags: ["concept", "security"],
    aliases: [],
    updated_at: UPDATED_AT,
    confidence: 0.93,
  },
  {
    id: "liberalization",
    type: "concept",
    label: "Liberalization",
    summary: "The shift toward market reforms, deregulation, and global integration that reconfigured the postcolonial state.",
    time: { start: 1991, display: "1991-present", ongoing: true },
    tags: ["concept", "economy"],
    aliases: ["economic reform"],
    updated_at: UPDATED_AT,
    confidence: 0.97,
  },
  {
    id: "coalition-politics",
    type: "concept",
    label: "Coalition Politics",
    summary: "A mode of governing in which regional parties and parliamentary negotiation became central to national power.",
    time: { start: 1977, display: "1977-present", ongoing: true },
    tags: ["concept", "party system"],
    aliases: [],
    updated_at: UPDATED_AT,
    confidence: 0.91,
  },
  {
    id: "digital-public-infrastructure",
    type: "concept",
    label: "Digital Public Infrastructure",
    summary: "A framework in which identity, payments, and data-exchange rails become public platforms for state and market coordination.",
    time: { start: 2009, display: "2009-present", ongoing: true },
    tags: ["concept", "digital", "recent"],
    aliases: ["DPI"],
    updated_at: UPDATED_AT,
    confidence: 0.89,
  },
  {
    id: "linguistic-states",
    type: "concept",
    label: "Linguistic States",
    summary: "The principle that state boundaries should align with dominant languages, reshaping federalism and identity politics.",
    time: { start: 1956, display: "1956-present", ongoing: true },
    tags: ["concept", "federalism"],
    aliases: [],
    updated_at: UPDATED_AT,
    confidence: 0.95,
  },
  {
    id: "emergency-rule",
    type: "concept",
    label: "Emergency Rule",
    summary: "The concentration of executive power, civil liberties suspension, and constitutional stress associated most strongly with 1975-77.",
    time: { start: 1975, display: "1975-1977" },
    tags: ["concept", "authoritarianism"],
    aliases: [],
    updated_at: UPDATED_AT,
    confidence: 0.94,
  },
  {
    id: "hindu-nationalism",
    type: "concept",
    label: "Hindu Nationalism",
    summary: "An ideological current that ties nationhood to Hindu civilizational identity and has become increasingly central to contemporary politics.",
    time: { start: 1925, display: "1925-present", ongoing: true },
    tags: ["concept", "ideology"],
    aliases: ["Hindutva"],
    updated_at: UPDATED_AT,
    confidence: 0.9,
  },
];

const people: SeedNodeInput[] = [
  {
    id: "bahadur-shah-zafar",
    type: "person",
    label: "Bahadur Shah Zafar",
    summary: "The last Mughal emperor became a symbolic focal point of the 1857 revolt and its memory of lost sovereignty.",
    time: { start: 1775, end: 1862, display: "1775-1862" },
    aliases: ["Bahadur Shah II"],
    tags: ["person", "1857"],
    links: [{ to: "revolt-1857", relation: "centered_on" }],
    updated_at: UPDATED_AT,
    confidence: 0.96,
  },
  {
    id: "rani-lakshmibai",
    type: "person",
    label: "Rani Lakshmibai",
    summary: "A central figure in the 1857 rebellion whose legacy tied anti-colonial resistance to heroism and sacrifice.",
    time: { start: 1828, end: 1858, display: "1828-1858" },
    aliases: ["Lakshmibai of Jhansi"],
    tags: ["person", "1857"],
    links: [{ to: "revolt-1857", relation: "centered_on" }],
    updated_at: UPDATED_AT,
    confidence: 0.97,
  },
  {
    id: "dadabhai-naoroji",
    type: "person",
    label: "Dadabhai Naoroji",
    summary: "An early nationalist thinker whose drain theory helped translate economic critique into anti-colonial politics.",
    time: { start: 1825, end: 1917, display: "1825-1917" },
    aliases: [],
    tags: ["person", "economy"],
    links: [
      { to: "indian-national-congress", relation: "member_of" },
      { to: "anti-colonialism", relation: "shaped" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.94,
  },
  {
    id: "bal-gangadhar-tilak",
    type: "person",
    label: "Bal Gangadhar Tilak",
    summary: "A nationalist leader who pushed agitation, mass symbolism, and a more assertive claim to self-rule.",
    time: { start: 1856, end: 1920, display: "1856-1920" },
    aliases: ["Lokmanya Tilak"],
    tags: ["person", "swaraj"],
    links: [
      { to: "swaraj", relation: "shaped" },
      { to: "indian-national-congress", relation: "member_of" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.94,
  },
  {
    id: "gopal-krishna-gokhale",
    type: "person",
    label: "Gopal Krishna Gokhale",
    summary: "A moderate nationalist and mentor figure who linked constitutional reform to disciplined political organization.",
    time: { start: 1866, end: 1915, display: "1866-1915" },
    aliases: [],
    tags: ["person", "moderate"],
    links: [{ to: "indian-national-congress", relation: "member_of" }],
    updated_at: UPDATED_AT,
    confidence: 0.88,
  },
  {
    id: "mahatma-gandhi",
    type: "person",
    label: "Mahatma Gandhi",
    summary: "The key architect of nonviolent mass politics whose strategies reshaped anti-colonial mobilization and political ethics.",
    time: { start: 1869, end: 1948, display: "1869-1948" },
    aliases: ["Mohandas Gandhi"],
    tags: ["person", "mass politics"],
    links: [
      { to: "non-cooperation-1920", relation: "organized" },
      { to: "salt-march-1930", relation: "organized" },
      { to: "quit-india-1942", relation: "organized" },
      { to: "swaraj", relation: "shaped" },
    ],
    note:
      "Gandhi is a bridge node in the demo because he ties moral language, organizational strategy, Congress politics, colonial repression, and global visibility into a single causal cluster.",
    updated_at: UPDATED_AT,
    confidence: 0.99,
  },
  {
    id: "jawaharlal-nehru",
    type: "person",
    label: "Jawaharlal Nehru",
    summary: "A central architect of the republic whose commitments to parliamentary democracy, planning, and nonalignment shaped the early state.",
    time: { start: 1889, end: 1964, display: "1889-1964" },
    aliases: ["Nehru"],
    tags: ["person", "state formation"],
    links: [
      { to: "independence-1947", relation: "centered_on" },
      { to: "constitution-1950", relation: "shaped" },
      { to: "planning-commission", relation: "implemented" },
      { to: "nonalignment", relation: "shaped" },
    ],
    note:
      "Nehru anchors the guided story's transition from anti-colonial struggle into republic-building, planning, and foreign-policy autonomy.",
    updated_at: UPDATED_AT,
    confidence: 0.98,
  },
  {
    id: "sardar-patel",
    type: "person",
    label: "Sardar Patel",
    summary: "A principal state-builder associated with integration, administrative consolidation, and the coercive edge of union-making.",
    time: { start: 1875, end: 1950, display: "1875-1950" },
    aliases: ["Vallabhbhai Patel"],
    tags: ["person", "integration"],
    links: [
      { to: "princely-state-integration-1948", relation: "organized" },
      { to: "independence-1947", relation: "centered_on" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.95,
  },
  {
    id: "br-ambedkar",
    type: "person",
    label: "B. R. Ambedkar",
    summary: "A jurist and social theorist whose work on caste, representation, and constitutionalism remains foundational to the republic.",
    time: { start: 1891, end: 1956, display: "1891-1956" },
    aliases: ["Bhimrao Ambedkar"],
    tags: ["person", "constitution"],
    links: [
      { to: "constitution-1950", relation: "authored" },
      { to: "constituent-assembly", relation: "member_of" },
      { to: "secularism", relation: "shaped" },
      { to: "federalism", relation: "shaped" },
    ],
    note:
      "Ambedkar is one of the strongest explanation nodes for the demo because constitutional design, social justice, and republican legitimacy all intersect around him.",
    updated_at: UPDATED_AT,
    confidence: 0.99,
  },
  {
    id: "muhammad-ali-jinnah",
    type: "person",
    label: "Muhammad Ali Jinnah",
    summary: "A constitutional politician whose trajectory from cooperation to separation became central to partition history.",
    time: { start: 1876, end: 1948, display: "1876-1948" },
    aliases: ["Jinnah"],
    tags: ["person", "partition"],
    links: [
      { to: "all-india-muslim-league", relation: "member_of" },
      { to: "partition-1947", relation: "centered_on" },
      { to: "lucknow-pact-1916", relation: "organized" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.97,
  },
  {
    id: "subhas-chandra-bose",
    type: "person",
    label: "Subhas Chandra Bose",
    summary: "A nationalist leader whose break with Congress orthodoxy and wartime strategy widened the repertoire of anti-colonial action.",
    time: { start: 1897, end: 1945, display: "1897-1945" },
    aliases: ["Netaji"],
    tags: ["person", "freedom struggle"],
    links: [
      { to: "quit-india-1942", relation: "responded_to" },
      { to: "anti-colonialism", relation: "shaped" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.88,
  },
  {
    id: "bhagat-singh",
    type: "person",
    label: "Bhagat Singh",
    summary: "A revolutionary whose symbolism and critique of empire influenced generations far beyond his short life.",
    time: { start: 1907, end: 1931, display: "1907-1931" },
    aliases: [],
    tags: ["person", "revolutionary"],
    links: [
      { to: "anti-colonialism", relation: "shaped" },
      { to: "lahore", relation: "occurred_in" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.88,
  },
  {
    id: "sarojini-naidu",
    type: "person",
    label: "Sarojini Naidu",
    summary: "A prominent nationalist leader and public voice who linked poetry, protest, and political organization.",
    time: { start: 1879, end: 1949, display: "1879-1949" },
    aliases: [],
    tags: ["person", "freedom struggle"],
    links: [
      { to: "salt-march-1930", relation: "organized" },
      { to: "indian-national-congress", relation: "member_of" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.84,
  },
  {
    id: "indira-gandhi",
    type: "person",
    label: "Indira Gandhi",
    summary: "A dominant post-Nehru leader whose rule fused welfare rhetoric, war victory, centralization, and the trauma of the Emergency.",
    time: { start: 1917, end: 1984, display: "1917-1984" },
    aliases: [],
    tags: ["person", "centralization"],
    links: [
      { to: "bangladesh-war-1971", relation: "organized" },
      { to: "emergency-1975", relation: "organized" },
      { to: "green-revolution", relation: "accelerated" },
    ],
    note:
      "Indira Gandhi makes the graph visually dramatic because triumph and stress cluster around the same node: 1971, centralization, the Emergency, and later backlash.",
    updated_at: UPDATED_AT,
    confidence: 0.97,
  },
  {
    id: "lal-bahadur-shastri",
    type: "person",
    label: "Lal Bahadur Shastri",
    summary: "A transitional prime minister associated with wartime leadership and early momentum toward agricultural transformation.",
    time: { start: 1904, end: 1966, display: "1904-1966" },
    aliases: [],
    tags: ["person", "war"],
    links: [
      { to: "indo-pak-war-1965", relation: "organized" },
      { to: "green-revolution", relation: "accelerated" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.87,
  },
  {
    id: "rajiv-gandhi",
    type: "person",
    label: "Rajiv Gandhi",
    summary: "A prime minister linked to early technological modernization, centralization debates, and the transitional politics of the late 1980s.",
    time: { start: 1944, end: 1991, display: "1944-1991" },
    aliases: [],
    tags: ["person", "technology"],
    links: [
      { to: "telecom-modernization-1980s", relation: "accelerated" },
      { to: "economic-liberalization-1991", relation: "preceded" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.84,
  },
  {
    id: "pv-narasimha-rao",
    type: "person",
    label: "P. V. Narasimha Rao",
    summary: "The prime minister whose government politically carried the 1991 reform turn while navigating a fragile party order.",
    time: { start: 1921, end: 2004, display: "1921-2004" },
    aliases: ["P V Narasimha Rao"],
    tags: ["person", "reform"],
    links: [
      { to: "economic-liberalization-1991", relation: "organized" },
      { to: "coalition-politics", relation: "preceded" },
    ],
    note:
      "Rao is a quiet but crucial bridge node because he links crisis, reform, party transition, and the opening of the later digital-services story.",
    updated_at: UPDATED_AT,
    confidence: 0.94,
  },
  {
    id: "manmohan-singh",
    type: "person",
    label: "Manmohan Singh",
    summary: "An economist and later prime minister who personified both reform-era technocracy and the rights-based platform-state decade.",
    time: { start: 1932, display: "1932-present", ongoing: true },
    aliases: [],
    tags: ["person", "economy"],
    links: [
      { to: "economic-liberalization-1991", relation: "organized" },
      { to: "rti-act-2005", relation: "implemented" },
      { to: "aadhaar-launch-2009", relation: "implemented" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.95,
  },
  {
    id: "atal-bihari-vajpayee",
    type: "person",
    label: "Atal Bihari Vajpayee",
    summary: "A coalition-era prime minister whose tenure blended nuclear assertion, infrastructure, and a broader conservative mainstreaming.",
    time: { start: 1924, end: 2018, display: "1924-2018" },
    aliases: [],
    tags: ["person", "coalition"],
    links: [
      { to: "pokhran-ii-1998", relation: "organized" },
      { to: "golden-quadrilateral-2001", relation: "implemented" },
      { to: "bharatiya-janata-party", relation: "member_of" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.94,
  },
  {
    id: "narendra-modi",
    type: "person",
    label: "Narendra Modi",
    summary: "The dominant figure of contemporary Indian politics, linking centralized leadership, welfare delivery, nationalism, and digital-state projection.",
    time: { start: 1950, display: "1950-present", ongoing: true },
    aliases: ["Modi"],
    tags: ["person", "recent"],
    links: [
      { to: "general-election-2014", relation: "centered_on" },
      { to: "demonetization-2016", relation: "organized" },
      { to: "article-370-abrogation-2019", relation: "organized" },
      { to: "g20-delhi-2023", relation: "organized" },
    ],
    note:
      "Modi is the main present-day anchor node, letting the graph connect recent politics to older ideological, institutional, and infrastructural lines without overwhelming the user.",
    updated_at: UPDATED_AT,
    confidence: 0.9,
  },
  {
    id: "sonia-gandhi",
    type: "person",
    label: "Sonia Gandhi",
    summary: "A central Congress leader in the coalition and rights-based era whose influence bridged party continuity and welfare architecture.",
    time: { start: 1946, display: "1946-present", ongoing: true },
    aliases: [],
    tags: ["person", "party"],
    links: [
      { to: "upa-victory-2004", relation: "centered_on" },
      { to: "rti-act-2005", relation: "implemented" },
      { to: "nrega-2005", relation: "implemented" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.83,
  },
  {
    id: "apj-abdul-kalam",
    type: "person",
    label: "A. P. J. Abdul Kalam",
    summary: "A scientist-president who became a widely shared symbol of technological aspiration and national imagination.",
    time: { start: 1931, end: 2015, display: "1931-2015" },
    aliases: ["A P J Abdul Kalam"],
    tags: ["person", "science"],
    links: [
      { to: "pokhran-ii-1998", relation: "shaped" },
      { to: "isro", relation: "influenced" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.88,
  },
  {
    id: "homi-bhabha",
    type: "person",
    label: "Homi Bhabha",
    summary: "A foundational figure in Indian atomic strategy and scientific institution-building.",
    time: { start: 1909, end: 1966, display: "1909-1966" },
    aliases: [],
    tags: ["person", "science"],
    links: [{ to: "nuclear-deterrence", relation: "shaped" }],
    updated_at: UPDATED_AT,
    confidence: 0.84,
  },
  {
    id: "vikram-sarabhai",
    type: "person",
    label: "Vikram Sarabhai",
    summary: "The founding imagination behind India's space program and one of its clearest development-through-science thinkers.",
    time: { start: 1919, end: 1971, display: "1919-1971" },
    aliases: [],
    tags: ["person", "science"],
    links: [{ to: "isro", relation: "organized" }],
    updated_at: UPDATED_AT,
    confidence: 0.89,
  },
  {
    id: "verghese-kurien",
    type: "person",
    label: "Verghese Kurien",
    summary: "An institution-builder whose work on dairy cooperatives expanded the meaning of development beyond heavy industry.",
    time: { start: 1921, end: 2012, display: "1921-2012" },
    aliases: [],
    tags: ["person", "development"],
    links: [{ to: "green-revolution", relation: "influenced" }],
    updated_at: UPDATED_AT,
    confidence: 0.81,
  },
  {
    id: "nandan-nilekani",
    type: "person",
    label: "Nandan Nilekani",
    summary: "A technocrat-entrepreneur who became central to the identity and digital-platform layer of the Indian state.",
    time: { start: 1955, display: "1955-present", ongoing: true },
    aliases: [],
    tags: ["person", "digital"],
    links: [
      { to: "aadhaar-launch-2009", relation: "organized" },
      { to: "digital-public-infrastructure", relation: "shaped" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.83,
  },
  {
    id: "s-jaishankar",
    type: "person",
    label: "S. Jaishankar",
    summary: "A recent foreign-policy figure associated with India's more openly multipolar and transactional diplomatic framing.",
    time: { start: 1955, display: "1955-present", ongoing: true },
    aliases: ["Subrahmanyam Jaishankar"],
    tags: ["person", "recent"],
    links: [
      { to: "g20-delhi-2023", relation: "implemented" },
      { to: "majoritarian-digital-india-2014-2025", relation: "member_of" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.76,
  },
];

const events: SeedNodeInput[] = [
  {
    id: "revolt-1857",
    type: "event",
    label: "Revolt of 1857",
    summary: "A large anti-colonial uprising that transformed imperial governance and became a foundational memory of resistance.",
    time: { start: 1857, end: 1858, display: "1857-1858" },
    tags: ["event", "anchor"],
    aliases: ["Indian Rebellion of 1857"],
    links: [
      { to: "anti-colonialism", relation: "caused" },
      { to: "bahadur-shah-zafar", relation: "centered_on" },
      { to: "rani-lakshmibai", relation: "centered_on" },
      { to: "transfer-to-crown-1858", relation: "triggered" },
      { to: "colonial-crisis-1857-1885", relation: "member_of" },
    ],
    note:
      "The guided story begins here because 1857 is visually and conceptually compact: rebellion, imperial response, memory, and the first major hinge in the demo's timeline.",
    updated_at: UPDATED_AT,
    confidence: 0.99,
  },
  {
    id: "transfer-to-crown-1858",
    type: "event",
    label: "Transfer to Crown Rule",
    summary: "The East India Company's rule ended and governance shifted directly to the British Crown after the revolt.",
    time: { start: 1858, display: "1858" },
    tags: ["event", "state"],
    aliases: [],
    links: [
      { to: "british-raj", relation: "caused" },
      { to: "revolt-1857", relation: "responded_to" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.97,
  },
  {
    id: "congress-founded-1885",
    type: "event",
    label: "Congress Founded",
    summary: "The founding of the Indian National Congress created a durable organizational shell for nationalist politics.",
    time: { start: 1885, display: "1885" },
    tags: ["event", "anchor"],
    aliases: [],
    links: [
      { to: "indian-national-congress", relation: "caused" },
      { to: "nationalist-formation-1885-1919", relation: "member_of" },
      { to: "anti-colonialism", relation: "shaped" },
    ],
    note:
      "This is the second guided anchor because it transforms diffuse grievance into durable political infrastructure.",
    updated_at: UPDATED_AT,
    confidence: 0.98,
  },
  {
    id: "partition-of-bengal-1905",
    type: "event",
    label: "Partition of Bengal",
    summary: "The colonial partition of Bengal intensified swadeshi politics and accelerated mass nationalist sentiment.",
    time: { start: 1905, display: "1905" },
    geo: { region: "Bengal" },
    tags: ["event", "bengal"],
    aliases: [],
    links: [
      { to: "bengal", relation: "occurred_in" },
      { to: "swaraj", relation: "accelerated" },
      { to: "anti-colonialism", relation: "accelerated" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.94,
  },
  {
    id: "lucknow-pact-1916",
    type: "event",
    label: "Lucknow Pact",
    summary: "An agreement between Congress and the Muslim League that briefly aligned constitutional strategies across communal lines.",
    time: { start: 1916, display: "1916" },
    tags: ["event", "constitutional"],
    aliases: [],
    links: [
      { to: "indian-national-congress", relation: "organized" },
      { to: "all-india-muslim-league", relation: "organized" },
      { to: "muhammad-ali-jinnah", relation: "centered_on" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.9,
  },
  {
    id: "jallianwala-bagh-1919",
    type: "event",
    label: "Jallianwala Bagh Massacre",
    summary: "A massacre in Amritsar that decisively hardened anti-colonial sentiment and delegitimized imperial claims of reform.",
    time: { start: 1919, display: "1919" },
    geo: { city: "Amritsar" },
    tags: ["event", "violence"],
    aliases: [],
    links: [
      { to: "amritsar", relation: "occurred_in" },
      { to: "mass-mobilization-1919-1947", relation: "member_of" },
      { to: "non-cooperation-1920", relation: "triggered" },
    ],
    note:
      "This event sharpens the graph because moral shock, repression, and mass politics become visibly linked from here onward.",
    updated_at: UPDATED_AT,
    confidence: 0.98,
  },
  {
    id: "non-cooperation-1920",
    type: "event",
    label: "Non-Cooperation Movement",
    summary: "The first truly mass anti-colonial campaign under Gandhi, weaving boycott, moral pressure, and broad mobilization together.",
    time: { start: 1920, end: 1922, display: "1920-1922" },
    tags: ["event", "mass movement"],
    aliases: [],
    links: [
      { to: "mahatma-gandhi", relation: "centered_on" },
      { to: "swaraj", relation: "implemented" },
      { to: "anti-colonialism", relation: "accelerated" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.96,
  },
  {
    id: "rss-founded-1925",
    type: "event",
    label: "RSS Founded",
    summary: "The founding of the RSS began the organizational consolidation of a long-term Hindu nationalist current.",
    time: { start: 1925, display: "1925" },
    tags: ["event", "organization"],
    aliases: [],
    links: [
      { to: "rss", relation: "caused" },
      { to: "hindu-nationalism", relation: "accelerated" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.91,
  },
  {
    id: "salt-march-1930",
    type: "event",
    label: "Salt March",
    summary: "A carefully staged act of civil disobedience that condensed imperial taxation, mass politics, and global optics into a single march.",
    time: { start: 1930, display: "1930" },
    tags: ["event", "anchor"],
    aliases: ["Dandi March"],
    links: [
      { to: "mahatma-gandhi", relation: "centered_on" },
      { to: "swaraj", relation: "implemented" },
      { to: "indian-national-congress", relation: "organized" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.97,
  },
  {
    id: "government-of-india-act-1935",
    type: "event",
    label: "Government of India Act",
    summary: "A major constitutional statute that expanded provincial self-government and left institutional traces into the late colonial and early postcolonial order.",
    time: { start: 1935, display: "1935" },
    tags: ["event", "constitutional"],
    aliases: [],
    links: [
      { to: "reserve-bank-of-india", relation: "caused" },
      { to: "federalism", relation: "preceded" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.89,
  },
  {
    id: "quit-india-1942",
    type: "event",
    label: "Quit India Movement",
    summary: "The last major nationwide anti-colonial mobilization of the war years, pairing repression with irreversibility.",
    time: { start: 1942, display: "1942" },
    tags: ["event", "mass movement"],
    aliases: [],
    links: [
      { to: "mahatma-gandhi", relation: "centered_on" },
      { to: "indian-national-congress", relation: "organized" },
      { to: "independence-1947", relation: "accelerated" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.95,
  },
  {
    id: "independence-1947",
    type: "event",
    label: "Independence",
    summary: "The transfer of power in 1947 marked the end of formal colonial rule and the start of sovereign state-making.",
    time: { start: 1947, display: "1947" },
    tags: ["event", "anchor"],
    aliases: ["15 August 1947"],
    links: [
      { to: "jawaharlal-nehru", relation: "centered_on" },
      { to: "republican-foundation-1947-1964", relation: "member_of" },
      { to: "constitution-1950", relation: "triggered" },
      { to: "partition-1947", relation: "preceded" },
    ],
    note:
      "Independence is where the graph pivots from anti-colonial struggle to the harder question: what kind of state follows.",
    updated_at: UPDATED_AT,
    confidence: 0.99,
  },
  {
    id: "partition-1947",
    type: "event",
    label: "Partition",
    summary: "The division of British India into India and Pakistan produced displacement, violence, borders, and durable political memory.",
    time: { start: 1947, end: 1948, display: "1947-1948" },
    tags: ["event", "anchor"],
    aliases: [],
    links: [
      { to: "muhammad-ali-jinnah", relation: "centered_on" },
      { to: "partition-memory", relation: "caused" },
      { to: "punjab", relation: "occurred_in" },
      { to: "bengal", relation: "occurred_in" },
    ],
    note:
      "Partition gives the graph emotional and structural density because it touches borders, identity, memory, violence, and later federal-security politics.",
    updated_at: UPDATED_AT,
    confidence: 0.99,
  },
  {
    id: "princely-state-integration-1948",
    type: "event",
    label: "Princely State Integration",
    summary: "The incorporation of princely states into the union defined the coercive and negotiated boundaries of the republic.",
    time: { start: 1948, display: "1948" },
    tags: ["event", "state formation"],
    aliases: [],
    links: [
      { to: "sardar-patel", relation: "centered_on" },
      { to: "federalism", relation: "shaped" },
      { to: "hyderabad", relation: "occurred_in" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.92,
  },
  {
    id: "constitution-1950",
    type: "event",
    label: "Constitution Comes into Force",
    summary: "The Constitution transformed independence into a republican legal order grounded in rights, procedure, and representation.",
    time: { start: 1950, display: "1950" },
    tags: ["event", "anchor"],
    aliases: [],
    links: [
      { to: "br-ambedkar", relation: "centered_on" },
      { to: "constituent-assembly", relation: "centered_on" },
      { to: "federalism", relation: "caused" },
      { to: "secularism", relation: "caused" },
      { to: "first-general-election-1951", relation: "triggered" },
    ],
    note:
      "This is the clearest bridge between ideas and institutions in the demo, so the inspector and chat should make it easy to branch outward from here.",
    updated_at: UPDATED_AT,
    confidence: 0.99,
  },
  {
    id: "first-general-election-1951",
    type: "event",
    label: "First General Election",
    summary: "India's first national election made mass democracy tangible at extraordinary scale and underwrote the republic's legitimacy.",
    time: { start: 1951, end: 1952, display: "1951-1952" },
    tags: ["event", "democracy"],
    aliases: [],
    links: [
      { to: "election-commission-of-india", relation: "centered_on" },
      { to: "republican-foundation-1947-1964", relation: "member_of" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.96,
  },
  {
    id: "states-reorganisation-1956",
    type: "event",
    label: "States Reorganisation",
    summary: "The linguistic reorganization of states reordered the federal map and stabilized a key mode of territorial accommodation.",
    time: { start: 1956, display: "1956" },
    tags: ["event", "federalism"],
    aliases: [],
    links: [
      { to: "linguistic-states", relation: "caused" },
      { to: "federalism", relation: "shaped" },
      { to: "chandigarh", relation: "preceded" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.95,
  },
  {
    id: "indo-china-war-1962",
    type: "event",
    label: "Sino-Indian War",
    summary: "The 1962 war damaged Nehruvian confidence and reoriented security thinking, military planning, and foreign-policy realism.",
    time: { start: 1962, display: "1962" },
    tags: ["event", "security"],
    aliases: ["Sino-Indian War"],
    links: [
      { to: "jawaharlal-nehru", relation: "centered_on" },
      { to: "nonalignment", relation: "contested" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.91,
  },
  {
    id: "indo-pak-war-1965",
    type: "event",
    label: "Indo-Pak War",
    summary: "The 1965 war reinforced security nationalism and shaped the political atmosphere of the post-Nehru transition.",
    time: { start: 1965, display: "1965" },
    tags: ["event", "security"],
    aliases: [],
    links: [
      { to: "lal-bahadur-shastri", relation: "centered_on" },
      { to: "state-strain-1964-1991", relation: "member_of" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.88,
  },
  {
    id: "green-revolution-rollout-1965",
    type: "event",
    label: "Green Revolution Rollout",
    summary: "The adoption of high-yield agriculture, irrigation, and procurement transformed food politics and regional power.",
    time: { start: 1965, end: 1980, display: "1965-1980" },
    tags: ["event", "agrarian"],
    aliases: [],
    links: [
      { to: "green-revolution", relation: "implemented" },
      { to: "punjab", relation: "occurred_in" },
      { to: "indira-gandhi", relation: "accelerated" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.93,
  },
  {
    id: "isro-founded-1969",
    type: "event",
    label: "ISRO Founded",
    summary: "The founding of ISRO institutionalized a national commitment to space, science, and developmental technology.",
    time: { start: 1969, display: "1969" },
    tags: ["event", "science"],
    aliases: [],
    links: [
      { to: "isro", relation: "caused" },
      { to: "vikram-sarabhai", relation: "centered_on" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.92,
  },
  {
    id: "bangladesh-war-1971",
    type: "event",
    label: "Bangladesh War",
    summary: "The 1971 war and Bangladesh's creation transformed South Asian geopolitics and elevated Indira Gandhi's authority.",
    time: { start: 1971, display: "1971" },
    tags: ["event", "anchor"],
    aliases: ["Liberation War of Bangladesh"],
    links: [
      { to: "indira-gandhi", relation: "centered_on" },
      { to: "dhaka", relation: "occurred_in" },
      { to: "nonalignment", relation: "contested" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.94,
  },
  {
    id: "pokhran-i-1974",
    type: "event",
    label: "Pokhran-I",
    summary: "India's 1974 nuclear test announced a new security threshold and a lasting strategic grammar.",
    time: { start: 1974, display: "1974" },
    tags: ["event", "security"],
    aliases: ["Smiling Buddha"],
    links: [
      { to: "nuclear-deterrence", relation: "accelerated" },
      { to: "state-strain-1964-1991", relation: "member_of" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.9,
  },
  {
    id: "emergency-1975",
    type: "event",
    label: "Emergency",
    summary: "The 1975-77 Emergency suspended civil liberties, centralized power, and permanently altered democratic memory.",
    time: { start: 1975, end: 1977, display: "1975-1977" },
    tags: ["event", "anchor"],
    aliases: [],
    links: [
      { to: "indira-gandhi", relation: "centered_on" },
      { to: "emergency-rule", relation: "caused" },
      { to: "janata-victory-1977", relation: "triggered" },
    ],
    note:
      "The Emergency makes the demo feel serious because it shows that constitutional democracy is not a flat success story but a structure under recurring stress.",
    updated_at: UPDATED_AT,
    confidence: 0.98,
  },
  {
    id: "janata-victory-1977",
    type: "event",
    label: "Janata Victory",
    summary: "The 1977 election defeat of Congress proved that the Emergency had not eliminated electoral accountability.",
    time: { start: 1977, display: "1977" },
    tags: ["event", "elections"],
    aliases: [],
    links: [
      { to: "janata-party", relation: "centered_on" },
      { to: "coalition-politics", relation: "accelerated" },
      { to: "emergency-1975", relation: "responded_to" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.94,
  },
  {
    id: "bjp-founded-1980",
    type: "event",
    label: "BJP Founded",
    summary: "The BJP's founding established the main party vehicle for the later rise of Hindu nationalist majoritarian politics.",
    time: { start: 1980, display: "1980" },
    tags: ["event", "party"],
    aliases: [],
    links: [
      { to: "bharatiya-janata-party", relation: "caused" },
      { to: "hindu-nationalism", relation: "accelerated" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.89,
  },
  {
    id: "operation-blue-star-1984",
    type: "event",
    label: "Operation Blue Star",
    summary: "A military operation in Amritsar that profoundly affected Sikh politics, state legitimacy, and national security discourse.",
    time: { start: 1984, display: "1984" },
    tags: ["event", "security"],
    aliases: [],
    links: [
      { to: "amritsar", relation: "occurred_in" },
      { to: "punjab", relation: "occurred_in" },
      { to: "indira-gandhi", relation: "preceded" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.9,
  },
  {
    id: "bhopal-disaster-1984",
    type: "event",
    label: "Bhopal Gas Disaster",
    summary: "An industrial catastrophe that exposed regulatory weakness, corporate power, and environmental injustice.",
    time: { start: 1984, display: "1984" },
    tags: ["event", "disaster"],
    aliases: [],
    links: [{ to: "state-strain-1964-1991", relation: "member_of" }],
    updated_at: UPDATED_AT,
    confidence: 0.92,
  },
  {
    id: "telecom-modernization-1980s",
    type: "event",
    label: "Telecom Modernization",
    summary: "The late twentieth-century push in telecom and computing seeded the service economy and later digital-state layers.",
    time: { start: 1985, end: 1990, display: "1985-1990" },
    tags: ["event", "technology"],
    aliases: [],
    links: [
      { to: "rajiv-gandhi", relation: "centered_on" },
      { to: "digital-public-infrastructure", relation: "preceded" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.86,
  },
  {
    id: "economic-liberalization-1991",
    type: "event",
    label: "Economic Liberalization",
    summary: "The 1991 reform turn opened markets, reduced licensing controls, and redefined the Indian state's economic posture.",
    time: { start: 1991, display: "1991" },
    tags: ["event", "anchor"],
    aliases: ["1991 reforms"],
    links: [
      { to: "pv-narasimha-rao", relation: "centered_on" },
      { to: "manmohan-singh", relation: "centered_on" },
      { to: "liberalization", relation: "caused" },
      { to: "liberalization-1991-2004", relation: "member_of" },
    ],
    note:
      "This is the modern hinge in the guided story: after 1991, the graph starts to connect markets, technology, coalition politics, and today's digital infrastructure.",
    updated_at: UPDATED_AT,
    confidence: 0.99,
  },
  {
    id: "babri-demolition-1992",
    type: "event",
    label: "Babri Masjid Demolition",
    summary: "The demolition crystallized a new phase of religious mobilization and transformed party competition and public discourse.",
    time: { start: 1992, display: "1992" },
    tags: ["event", "ideology"],
    aliases: [],
    links: [
      { to: "hindu-nationalism", relation: "accelerated" },
      { to: "bharatiya-janata-party", relation: "accelerated" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.93,
  },
  {
    id: "pokhran-ii-1998",
    type: "event",
    label: "Pokhran-II",
    summary: "The 1998 nuclear tests openly declared India a nuclear weapons state and reframed its global strategic posture.",
    time: { start: 1998, display: "1998" },
    tags: ["event", "security"],
    aliases: [],
    links: [
      { to: "atal-bihari-vajpayee", relation: "centered_on" },
      { to: "apj-abdul-kalam", relation: "centered_on" },
      { to: "nuclear-deterrence", relation: "implemented" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.96,
  },
  {
    id: "golden-quadrilateral-2001",
    type: "event",
    label: "Golden Quadrilateral",
    summary: "A major highway project that symbolized infrastructure-led national integration in the reform era.",
    time: { start: 2001, display: "2001" },
    tags: ["event", "infrastructure"],
    aliases: [],
    links: [
      { to: "atal-bihari-vajpayee", relation: "centered_on" },
      { to: "liberalization", relation: "implemented" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.85,
  },
  {
    id: "upa-victory-2004",
    type: "event",
    label: "UPA Victory",
    summary: "The 2004 election unexpectedly reset national politics and opened a decade shaped by welfare legislation and digital identity rails.",
    time: { start: 2004, display: "2004" },
    tags: ["event", "elections"],
    aliases: [],
    links: [
      { to: "sonia-gandhi", relation: "centered_on" },
      { to: "platform-state-2004-2014", relation: "member_of" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.9,
  },
  {
    id: "rti-act-2005",
    type: "event",
    label: "Right to Information Act",
    summary: "A transparency law that widened civic oversight and became a signature of the rights-based governance turn.",
    time: { start: 2005, display: "2005" },
    tags: ["event", "rights"],
    aliases: [],
    links: [
      { to: "manmohan-singh", relation: "centered_on" },
      { to: "platform-state-2004-2014", relation: "member_of" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.89,
  },
  {
    id: "nrega-2005",
    type: "event",
    label: "NREGA Enacted",
    summary: "The employment guarantee act expanded welfare rights and visibly linked citizenship, labor, and state delivery.",
    time: { start: 2005, display: "2005" },
    tags: ["event", "welfare"],
    aliases: ["MGNREGA"],
    links: [
      { to: "sonia-gandhi", relation: "centered_on" },
      { to: "platform-state-2004-2014", relation: "member_of" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.87,
  },
  {
    id: "aadhaar-launch-2009",
    type: "event",
    label: "Aadhaar Launch",
    summary: "The launch of Aadhaar introduced a population-scale identity layer that later became central to the platform-state story.",
    time: { start: 2009, display: "2009" },
    tags: ["event", "anchor", "digital"],
    aliases: [],
    links: [
      { to: "nandan-nilekani", relation: "centered_on" },
      { to: "aadhaar-ecosystem", relation: "caused" },
      { to: "digital-public-infrastructure", relation: "accelerated" },
    ],
    note:
      "Aadhaar is the cleanest bridge from historical state-building to a modern systems demo, because people immediately understand why identity rails change everything.",
    updated_at: UPDATED_AT,
    confidence: 0.92,
  },
  {
    id: "general-election-2014",
    type: "event",
    label: "General Election 2014",
    summary: "The 2014 election produced a decisive parliamentary majority and opened a new era of centralized political branding and governance.",
    time: { start: 2014, display: "2014" },
    tags: ["event", "anchor", "recent"],
    aliases: [],
    links: [
      { to: "narendra-modi", relation: "centered_on" },
      { to: "majoritarian-digital-india-2014-2025", relation: "member_of" },
      { to: "digital-public-infrastructure", relation: "accelerated" },
    ],
    note:
      "2014 is the strongest present-day entry node because users can fan outward into ideology, welfare rails, state centralization, and foreign visibility from one click.",
    updated_at: UPDATED_AT,
    confidence: 0.97,
  },
  {
    id: "aadhaar-act-2016",
    type: "event",
    label: "Aadhaar Act",
    summary: "The legal consolidation of Aadhaar deepened the place of identity infrastructure in welfare and governance.",
    time: { start: 2016, display: "2016" },
    tags: ["event", "digital"],
    aliases: [],
    links: [
      { to: "aadhaar-ecosystem", relation: "implemented" },
      { to: "digital-public-infrastructure", relation: "accelerated" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.85,
  },
  {
    id: "demonetization-2016",
    type: "event",
    label: "Demonetization",
    summary: "The 2016 currency withdrawal disrupted everyday exchange while accelerating debates about state power and digital payments.",
    time: { start: 2016, display: "2016" },
    tags: ["event", "recent"],
    aliases: [],
    links: [
      { to: "narendra-modi", relation: "centered_on" },
      { to: "upi-network", relation: "accelerated" },
      { to: "digital-public-infrastructure", relation: "accelerated" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.91,
  },
  {
    id: "upi-launch-2016",
    type: "event",
    label: "UPI Launch",
    summary: "UPI turned interoperable instant payments into a mass digital public utility.",
    time: { start: 2016, display: "2016" },
    tags: ["event", "digital"],
    aliases: [],
    links: [
      { to: "upi-network", relation: "caused" },
      { to: "digital-public-infrastructure", relation: "implemented" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.89,
  },
  {
    id: "gst-rollout-2017",
    type: "event",
    label: "GST Rollout",
    summary: "The Goods and Services Tax reconfigured fiscal federalism through a new nationwide indirect tax system.",
    time: { start: 2017, display: "2017" },
    tags: ["event", "tax"],
    aliases: [],
    links: [
      { to: "gst-council", relation: "centered_on" },
      { to: "federalism", relation: "shaped" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.9,
  },
  {
    id: "article-370-abrogation-2019",
    type: "event",
    label: "Article 370 Abrogation",
    summary: "The revocation of Jammu and Kashmir's special status marked a major constitutional and territorial shift.",
    time: { start: 2019, display: "2019" },
    tags: ["event", "recent", "security"],
    aliases: [],
    links: [
      { to: "kashmir", relation: "occurred_in" },
      { to: "narendra-modi", relation: "centered_on" },
      { to: "federalism", relation: "contested" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.94,
  },
  {
    id: "caa-protests-2019",
    type: "event",
    label: "CAA Protests",
    summary: "Nationwide protests against the citizenship law turned streets, campuses, and constitutional language into a live political arena.",
    time: { start: 2019, end: 2020, display: "2019-2020" },
    tags: ["event", "recent", "protest"],
    aliases: [],
    links: [
      { to: "secularism", relation: "contested" },
      { to: "constitution-1950", relation: "references" },
      { to: "delhi", relation: "occurred_in" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.87,
  },
  {
    id: "covid-india-2020",
    type: "event",
    label: "COVID-19 in India",
    summary: "The pandemic stress-tested public health, migrant labor systems, digital governance, and executive power.",
    time: { start: 2020, end: 2022, display: "2020-2022" },
    tags: ["event", "recent", "crisis"],
    aliases: ["COVID in India"],
    links: [
      { to: "digital-public-infrastructure", relation: "accelerated" },
      { to: "majoritarian-digital-india-2014-2025", relation: "member_of" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.92,
  },
  {
    id: "farm-protests-2020",
    type: "event",
    label: "Farm Protests",
    summary: "A mass farmers' mobilization that exposed the limits of centralized reform and reactivated rural bargaining power.",
    time: { start: 2020, end: 2021, display: "2020-2021" },
    tags: ["event", "recent", "protest"],
    aliases: [],
    links: [
      { to: "punjab", relation: "occurred_in" },
      { to: "delhi", relation: "occurred_in" },
      { to: "green-revolution", relation: "references" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.88,
  },
  {
    id: "chandrayaan-3-2023",
    type: "event",
    label: "Chandrayaan-3",
    summary: "A lunar mission that condensed scientific capability, national storytelling, and global visibility into one highly legible event.",
    time: { start: 2023, display: "2023" },
    tags: ["event", "recent", "science"],
    aliases: [],
    links: [
      { to: "isro", relation: "centered_on" },
      { to: "majoritarian-digital-india-2014-2025", relation: "member_of" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.94,
  },
  {
    id: "g20-delhi-2023",
    type: "event",
    label: "G20 Delhi Summit",
    summary: "The 2023 summit staged India's diplomatic ambition, logistical capacity, and global branding in one concentrated moment.",
    time: { start: 2023, display: "2023" },
    geo: { city: "Delhi" },
    tags: ["event", "recent", "foreign policy"],
    aliases: [],
    links: [
      { to: "delhi", relation: "occurred_in" },
      { to: "narendra-modi", relation: "centered_on" },
      { to: "s-jaishankar", relation: "implemented" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.89,
  },
  {
    id: "general-election-2024",
    type: "event",
    label: "General Election 2024",
    summary: "The 2024 election reaffirmed the dominance of the present governing coalition while also revealing the continued relevance of opposition coordination.",
    time: { start: 2024, display: "2024" },
    tags: ["event", "recent", "elections"],
    aliases: [],
    links: [
      { to: "narendra-modi", relation: "centered_on" },
      { to: "election-commission-of-india", relation: "organized" },
      { to: "majoritarian-digital-india-2014-2025", relation: "member_of" },
    ],
    updated_at: UPDATED_AT,
    confidence: 0.82,
  },
  {
    id: "india-2025-state",
    type: "event",
    label: "India in 2025",
    summary: "A present-tense summary node for the demo that gathers ongoing digital-state, electoral, foreign-policy, and constitutional threads.",
    time: { start: 2025, display: "2025", ongoing: true },
    tags: ["event", "recent", "anchor"],
    aliases: ["Present-day India"],
    links: [
      { to: "majoritarian-digital-india-2014-2025", relation: "member_of" },
      { to: "digital-public-infrastructure", relation: "references" },
      { to: "general-election-2024", relation: "preceded" },
      { to: "g20-delhi-2023", relation: "references" },
    ],
    note:
      "This node exists to answer the user's original instinct: the graph should reach the present, not stop in the safer past.",
    updated_at: UPDATED_AT,
    confidence: 0.76,
  },
];

const country: SeedNodeInput = {
  id: "india",
  type: "country",
  label: "India",
  summary:
    "A long twentieth-century and contemporary political field whose modern history can be explored as overlapping webs of events, institutions, ideas, and contested futures.",
  time: { start: 1857, display: "1857-2025", ongoing: true },
  aliases: ["Republic of India", "India 1857-2025"],
  tags: ["country", "root"],
  updated_at: UPDATED_AT,
  confidence: 1,
  note:
    "Spider History treats India as the first bounded memory-layer corpus: large enough to feel alive, small enough to stay legible.",
};

const guidedStory = [
  "revolt-1857",
  "congress-founded-1885",
  "jallianwala-bagh-1919",
  "independence-1947",
  "constitution-1950",
  "emergency-1975",
  "economic-liberalization-1991",
  "aadhaar-launch-2009",
  "general-election-2014",
  "india-2025-state",
] as const;

const allSeedsBase = [country, ...eras, ...places, ...orgs, ...concepts, ...people, ...events];

const eraForYear = (year: number) =>
  eras.find((era) => year >= era.time.start && year <= (era.time.end ?? year))?.id;

const folderForType = (type: NodeType) => {
  switch (type) {
    case "country":
      return "";
    case "era":
      return "eras";
    case "event":
      return "events";
    case "person":
      return "people";
    case "place":
      return "places";
    case "org":
      return "orgs";
    case "concept":
      return "concepts";
    case "year":
      return "years";
  }
};

const withDefaults = (node: SeedNodeInput): SeedNodeInput => {
  if (node.id === "india") {
    return {
      ...node,
      parents: [],
      links: node.links ?? [],
      sources: node.sources ?? addSources(node.label),
    };
  }

  const autoParents = ["india"];
  const eraId = eraForYear(node.time.start);
  if (eraId && node.type !== "era" && node.type !== "year") {
    autoParents.push(eraId);
  }

  const autoLinks: NodeLink[] = [];
  if (node.geo?.city) {
    const cityMatch = places.find((place) => place.label === node.geo?.city);
    if (cityMatch) {
      autoLinks.push({ to: cityMatch.id, relation: "occurred_in" });
    }
  }
  if (node.geo?.region) {
    const regionMatch = places.find((place) => place.label === node.geo?.region);
    if (regionMatch) {
      autoLinks.push({ to: regionMatch.id, relation: "occurred_in" });
    }
  }

  if (eraId && node.type !== "era" && node.type !== "year") {
    autoLinks.push({ to: eraId, relation: "member_of" });
  }

  return {
    ...node,
    parents: [...new Set([...(node.parents ?? []), ...autoParents])],
    links: [...(node.links ?? []), ...autoLinks],
    sources: node.sources ?? addSources(node.label),
  };
};

const yearNodes = Array.from(
  new Set(
    allSeedsBase.flatMap((node) => [
      node.time.start,
      ...(typeof node.time.end === "number" ? [node.time.end] : []),
    ]),
  ),
)
  .sort((a, b) => a - b)
  .map<SeedNodeInput>((year) => ({
    id: `year-${year}`,
    type: "year",
    label: `${year}`,
    summary:
      year >= 2019
        ? `A recent anchor year in the India 1857-2025 graph, used to orient ongoing and volatile developments.`
        : `A chronological anchor year in the India 1857-2025 graph, used to orient causality without forcing the graph into a strict timeline view.`,
    time: { start: year, display: `${year}`, ongoing: year >= 2025 },
    tags: year >= 2019 ? ["year", "recent"] : ["year", "timeline"],
    aliases: [],
    updated_at: UPDATED_AT,
    confidence: 1,
  }));

const allSeeds = [...allSeedsBase, ...yearNodes].map(withDefaults);

for (const node of allSeeds) {
  node.links ??= [];
  if (node.type !== "year" && node.id !== "india") {
    node.links.push({ to: `year-${node.time.start}`, relation: "preceded" });
    if (typeof node.time.end === "number" && node.time.end !== node.time.start) {
      node.links.push({ to: `year-${node.time.end}`, relation: "preceded" });
    }
  }
}

const guidedNotes = new Set<string>(guidedStory);

const manifestContent = {
  id: "india-corpus",
  label: "India 1857-2025",
  summary:
    "Primary Spider History corpus for the first demo, spanning revolt, nationalism, republic-building, reforms, and the digital state.",
  guided_story: guidedStory,
  seed_count: allSeeds.length,
  updated_at: UPDATED_AT,
};

async function ensureCleanDir(targetPath: string) {
  await fs.rm(targetPath, { recursive: true, force: true });
  await fs.mkdir(targetPath, { recursive: true });
}

async function writeNode(node: SeedNodeInput) {
  const typeFolder = folderForType(node.type);
  const nodeDir =
    node.id === "india"
      ? VAULT_ROOT
      : path.join(VAULT_ROOT, typeFolder, node.id);

  await fs.mkdir(nodeDir, { recursive: true });

  const yamlPath = path.join(nodeDir, `${node.id}.yml`);
  const yamlData = YAML.stringify({
    id: node.id,
    type: node.type,
    label: node.label,
    summary: node.summary,
    time: node.time,
    geo: node.geo,
    parents: node.parents,
    links: node.links,
    sources: node.sources,
    aliases: node.aliases,
    tags: node.tags,
    updated_at: node.updated_at,
    confidence: node.confidence,
  });

  await fs.writeFile(yamlPath, yamlData, "utf8");

  if (node.note || guidedNotes.has(node.id)) {
    const note = node.note ?? `${node.label} sits inside the India 1857-2025 graph as a high-signal node with links worth exploring in multiple directions.`;
    await fs.writeFile(path.join(nodeDir, "note.md"), `${note}\n`, "utf8");
  }
}

async function main() {
  await ensureCleanDir(path.join(ROOT, "vault"));
  await fs.mkdir(path.join(VAULT_ROOT, "events"), { recursive: true });
  await fs.mkdir(path.join(VAULT_ROOT, "people"), { recursive: true });
  await fs.mkdir(path.join(VAULT_ROOT, "places"), { recursive: true });
  await fs.mkdir(path.join(VAULT_ROOT, "orgs"), { recursive: true });
  await fs.mkdir(path.join(VAULT_ROOT, "concepts"), { recursive: true });
  await fs.mkdir(path.join(VAULT_ROOT, "eras"), { recursive: true });
  await fs.mkdir(path.join(VAULT_ROOT, "years"), { recursive: true });

  await fs.writeFile(path.join(ROOT, "vault", "_manifest.yml"), YAML.stringify(manifestContent), "utf8");

  for (const node of allSeeds) {
    await writeNode(node);
  }

  await fs.writeFile(
    path.join(VAULT_ROOT, "_manifest.yml"),
    YAML.stringify(manifestContent),
    "utf8",
  );

  console.log(`Seeded ${allSeeds.length} nodes into the vault.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

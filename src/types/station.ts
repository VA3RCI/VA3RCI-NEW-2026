export interface StationProfile {
  callSign: string;
  operatorName: string;
  qth: string;
  gridSquare: string;
  ituZone: string;
  cqZone: string;
  email: string;
  qslInfo: string;
  licenseClass: string;
  bands: string;
  modes: string;
  bio: string;
}

export const DEFAULT_STATION_PROFILE: StationProfile = {
  callSign: 'VA3RCI',
  operatorName: 'Steve Martak',
  qth: 'Ontario, Canada',
  gridSquare: 'FN03',
  ituZone: '04',
  cqZone: '02',
  email: 'VA3RCI@ROGERS.COM',
  qslInfo: 'Direct · RAC QSL Bureau · LoTW · eQSL',
  licenseClass: 'Basic with Honours / Advanced',
  bands: '80m · 40m · 20m · 15m · 10m · 2m · 70cm',
  modes: 'SSB · CW · FT8 / FT4 · FM',
  bio: 'Canadian amateur radio station operating HF voice, Morse code, and digital modes across North America and DX circuits, with local VHF/UHF repeater coverage.',
};

export type DirectoryCategory = 'all' | 'regulatory' | 'national' | 'operating';

export interface CanadianRadioLink {
  id: string;
  title: string;
  organization: string;
  domain: string;
  url: string;
  category: Exclude<DirectoryCategory, 'all'>;
  categoryLabel: string;
  description: string;
}

export const CANADIAN_RADIO_LINKS: CanadianRadioLink[] = [
  {
    id: 'rac-home',
    title: 'Radio Amateurs of Canada (RAC)',
    organization: 'National Society',
    domain: 'rac.ca',
    url: 'https://www.rac.ca/',
    category: 'national',
    categoryLabel: 'National & QSL',
    description: 'Official national organization representing Canadian radio amateurs, publishing The Canadian Amateur magazine and coordinating national programs.',
  },
  {
    id: 'ised-amateur',
    title: 'ISED Amateur Radio Operator Certification',
    organization: 'Government of Canada',
    domain: 'ised-isde.canada.ca',
    url: 'https://ised-isde.canada.ca/site/spectrum-management-telecommunications/en/licences-and-certificates/radio-authorizations/amateur-radio-operator-certification',
    category: 'regulatory',
    categoryLabel: 'Licensing & ISED',
    description: 'Federal regulatory guidance from Innovation, Science and Economic Development Canada covering amateur certificates, RBR-4 rules, and call sign policies.',
  },
  {
    id: 'ised-callsign-search',
    title: 'Canadian Amateur Call Sign Search',
    organization: 'ISED Spectrum Database',
    domain: 'apc-cap.ic.gc.ca',
    url: 'https://apc-cap.ic.gc.ca/pls/apc_anon/query_amat_cs$.startup',
    category: 'regulatory',
    categoryLabel: 'Licensing & ISED',
    description: 'Official federal lookup tool to verify Canadian VE, VA, VO, and VY call signs, operator qualifications, and station registrations.',
  },
  {
    id: 'rac-band-plans',
    title: 'RAC Canadian HF & VHF/UHF Band Plans',
    organization: 'Radio Amateurs of Canada',
    domain: 'rac.ca',
    url: 'https://www.rac.ca/operating/bandplans/',
    category: 'operating',
    categoryLabel: 'Bands & Repeaters',
    description: 'Recommended Canadian frequency allocations and mode segments across 160m through microwave bands for CW, digital, SSB, and FM.',
  },
  {
    id: 'rac-qsl-bureau',
    title: 'RAC Outgoing & Incoming QSL Bureau',
    organization: 'Radio Amateurs of Canada',
    domain: 'rac.ca',
    url: 'https://www.rac.ca/qsl-bureau/',
    category: 'national',
    categoryLabel: 'National & QSL',
    description: 'Centralized QSL card routing for Canadian call areas (VE1–VE8, VA1–VA7, VO1–VO2, VY0–VY2) for international paper QSL exchanges.',
  },
  {
    id: 'rac-ares',
    title: 'RAC Emergency Services (ARES / ACS)',
    organization: 'Auxiliary Communications Service',
    domain: 'rac.ca',
    url: 'https://www.rac.ca/emergency-services/',
    category: 'national',
    categoryLabel: 'National & QSL',
    description: 'Canadian volunteer emergency communications network supporting municipal agencies, CANWARN severe weather nets, and public service events.',
  },
  {
    id: 'repeaterbook-ca',
    title: 'RepeaterBook Canadian Repeater Directory',
    organization: 'RepeaterBook',
    domain: 'repeaterbook.com',
    url: 'https://www.repeaterbook.com/repeaters/index.php?state_id=CA',
    category: 'operating',
    categoryLabel: 'Bands & Repeaters',
    description: 'Searchable provincial listings of Canadian 2m, 70cm, 6m, DMR, D-STAR, and System Fusion repeaters with CTCSS tones and offsets.',
  },
  {
    id: 'ised-exam-gen',
    title: 'ISED Amateur Certificate & Exam Services',
    organization: 'Government of Canada',
    domain: 'ised-isde.canada.ca',
    url: 'https://ised-isde.canada.ca/site/amateur-radio-operator-certificate-services/en',
    category: 'regulatory',
    categoryLabel: 'Licensing & ISED',
    description: 'Official Basic and Advanced qualification study questions, practice exam generator, and accredited examiner search across Canada.',
  },
  {
    id: 'ised-gta-examiners',
    title: 'GTA & Ontario Amateur Radio Examiners',
    organization: 'ISED Examiner Search',
    domain: 'apc-cap.ic.gc.ca',
    url: 'https://apc-cap.ic.gc.ca/pls/apc_anon/query_examiner_amat$.startup',
    category: 'regulatory',
    categoryLabel: 'Licensing & ISED',
    description: 'Official ISED directory to list accredited amateur radio examiners across Toronto and the GTA (search Ontario by city or 416 / 647 / 905 / 289 area code).',
  },
];

export interface BandReferenceRow {
  band: string;
  frequencyRange: string;
  primaryModes: string;
  canadianNotes: string;
}

export const CANADIAN_BAND_REFERENCE: BandReferenceRow[] = [
  {
    band: '80m',
    frequencyRange: '3.500 – 4.000 MHz',
    primaryModes: 'CW · Digital · SSB',
    canadianNotes: 'Regional evening nets; phone 3.725–4.000 MHz',
  },
  {
    band: '40m',
    frequencyRange: '7.000 – 7.300 MHz',
    primaryModes: 'CW · FT8 · SSB',
    canadianNotes: 'Day/night NVIS & Trans-Canada; FT8 at 7.074 MHz',
  },
  {
    band: '20m',
    frequencyRange: '14.000 – 14.350 MHz',
    primaryModes: 'CW · FT8 · SSB',
    canadianNotes: 'Primary daytime DX band; Trans-Canada Net 14.140 MHz',
  },
  {
    band: '15m',
    frequencyRange: '21.000 – 21.450 MHz',
    primaryModes: 'CW · FT8 · SSB',
    canadianNotes: 'Solar cycle DX propagation; FT8 at 21.074 MHz',
  },
  {
    band: '10m',
    frequencyRange: '28.000 – 29.700 MHz',
    primaryModes: 'CW · FT8 · SSB · FM',
    canadianNotes: 'Open to all Canadian Basic holders; FM simplex 29.600 MHz',
  },
  {
    band: '2m',
    frequencyRange: '144.000 – 148.000 MHz',
    primaryModes: 'FM · SSB · APRS',
    canadianNotes: 'National FM calling 146.520 MHz · APRS 144.390 MHz',
  },
];

export const CANADIAN_TIMEZONES = [
  { id: 'America/Vancouver', label: 'Pacific (PT)', abbr: 'PT' },
  { id: 'America/Edmonton', label: 'Mountain (MT)', abbr: 'MT' },
  { id: 'America/Winnipeg', label: 'Central (CT)', abbr: 'CT' },
  { id: 'America/Toronto', label: 'Eastern (ET)', abbr: 'ET' },
  { id: 'America/Halifax', label: 'Atlantic (AT)', abbr: 'AT' },
  { id: 'America/St_Johns', label: 'Newfoundland (NT)', abbr: 'NT' },
] as const;

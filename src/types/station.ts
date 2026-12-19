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
  email: 'va3rci@rogers.com',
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
    url: 'https://www.repeaterbook.com/repeaters/index.php?country_code=CA',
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

export const US_RADIO_LINKS: CanadianRadioLink[] = [
  {
    id: 'arrl-home',
    title: 'ARRL — The National Association for Amateur Radio',
    organization: 'National Association',
    domain: 'arrl.org',
    url: 'https://www.arrl.org/',
    category: 'national',
    categoryLabel: 'National & QSL',
    description: 'U.S. national amateur radio organization publishing QST magazine, operating news, contesting calendars, and technical handbooks.',
  },
  {
    id: 'fcc-amateur-service',
    title: 'FCC Amateur Radio Service',
    organization: 'Federal Communications Commission',
    domain: 'fcc.gov',
    url: 'https://www.fcc.gov/wireless/bureau-divisions/mobility-division/amateur-radio-service',
    category: 'regulatory',
    categoryLabel: 'Licensing & FCC',
    description: 'Official U.S. Part 97 regulatory portal covering Technician, General, and Amateur Extra licenses, call sign rules, and spectrum policies.',
  },
  {
    id: 'fcc-uls-search',
    title: 'FCC ULS Amateur License Search',
    organization: 'Universal Licensing System',
    domain: 'wireless2.fcc.gov',
    url: 'https://wireless2.fcc.gov/UlsApp/UlsSearch/searchLicense.jsp',
    category: 'regulatory',
    categoryLabel: 'Licensing & FCC',
    description: 'Official FCC database lookup to verify U.S. amateur call signs, license classes, expiration dates, and club station trustees.',
  },
  {
    id: 'arrl-band-plan',
    title: 'ARRL U.S. Amateur Radio Band Plans',
    organization: 'ARRL Operating',
    domain: 'arrl.org',
    url: 'https://www.arrl.org/band-plan',
    category: 'operating',
    categoryLabel: 'Bands & Repeaters',
    description: 'U.S. frequency charts and mode privileges across 160m through microwave bands for Technician, General, and Extra operators.',
  },
  {
    id: 'arrl-qsl-service',
    title: 'ARRL Outgoing & Incoming QSL Service',
    organization: 'ARRL QSL Bureau',
    domain: 'arrl.org',
    url: 'https://www.arrl.org/qsl-service',
    category: 'national',
    categoryLabel: 'National & QSL',
    description: 'QSL card routing system for ARRL members exchanging paper confirmations with DX stations and U.S. call-area incoming bureaus.',
  },
  {
    id: 'arrl-lotw',
    title: 'ARRL Logbook of The World (LoTW)',
    organization: 'ARRL Electronic QSL',
    domain: 'lotw.arrl.org',
    url: 'https://lotw.arrl.org/',
    category: 'national',
    categoryLabel: 'National & QSL',
    description: 'Cryptographically signed global QSO confirmation repository supporting DXCC, WAS, VUCC, and WPX award credits.',
  },
  {
    id: 'arrl-ares',
    title: 'ARRL ARES Emergency Communications',
    organization: 'Amateur Radio Emergency Service',
    domain: 'arrl.org',
    url: 'https://www.arrl.org/ares',
    category: 'national',
    categoryLabel: 'National & QSL',
    description: 'U.S. volunteer emergency communications program coordinating with SKYWARN, FEMA, Red Cross, and state emergency agencies.',
  },
  {
    id: 'arrl-exam-sessions',
    title: 'ARRL Find an Amateur Exam Session',
    organization: 'ARRL VEC',
    domain: 'arrl.org',
    url: 'https://www.arrl.org/find-an-amateur-radio-license-exam-session',
    category: 'regulatory',
    categoryLabel: 'Licensing & FCC',
    description: 'Search upcoming in-person and remote Volunteer Examiner (VE) testing sessions across all 50 U.S. states.',
  },
  {
    id: 'repeaterbook-us',
    title: 'RepeaterBook U.S. Repeater Directory',
    organization: 'RepeaterBook',
    domain: 'repeaterbook.com',
    url: 'https://www.repeaterbook.com/repeaters/index.php?state_id=none',
    category: 'operating',
    categoryLabel: 'Bands & Repeaters',
    description: 'State-by-state U.S. directory of 2m, 70cm, 6m, DMR, D-STAR, Fusion, and AllStar repeaters with PL tones and offsets.',
  },
  {
    id: 'eham-net',
    title: 'eHam.net Amateur Radio Community',
    organization: 'eHam.net',
    domain: 'eham.net',
    url: 'https://www.eham.net/',
    category: 'operating',
    categoryLabel: 'Bands & Repeaters',
    description: 'U.S. amateur radio community featuring transceiver and antenna product reviews, classifieds, propagation reports, and practice exams.',
  },
];

export type EchoLinkCategory = 'all' | 'setup' | 'nodes' | 'support';

export interface EchoLinkResource {
  id: string;
  title: string;
  organization: string;
  domain: string;
  url: string;
  category: Exclude<EchoLinkCategory, 'all'>;
  categoryLabel: string;
  description: string;
}

export const ECHOLINK_LINKS: EchoLinkResource[] = [
  {
    id: 'echolink-home',
    title: 'EchoLink — Network Overview',
    organization: 'EchoLink',
    domain: 'echolink.org',
    url: 'https://www.echolink.org/',
    category: 'setup',
    categoryLabel: 'Software & Setup',
    description: 'Official EchoLink home explaining how VoIP connects licensed amateur radio stations, RF repeaters, and simplex links worldwide.',
  },
  {
    id: 'echolink-validation',
    title: 'EchoLink Call Sign Validation',
    organization: 'EchoLink',
    domain: 'echolink.org',
    url: 'https://www.echolink.org/validation/',
    category: 'setup',
    categoryLabel: 'Software & Setup',
    description: 'Mandatory one-time amateur license verification required for Canadian, U.S., and international call signs before connecting to nodes.',
  },
  {
    id: 'echolink-download',
    title: 'Download EchoLink Software & Apps',
    organization: 'EchoLink',
    domain: 'echolink.org',
    url: 'https://www.echolink.org/download.htm',
    category: 'setup',
    categoryLabel: 'Software & Setup',
    description: 'Official EchoLink desktop software for Windows (User & Sysop RF interface modes) plus official iOS and Android mobile apps.',
  },
  {
    id: 'echolink-links',
    title: 'EchoLink Repeater & Link Status',
    organization: 'EchoLink Directory',
    domain: 'echolink.org',
    url: 'https://www.echolink.org/links.jsp',
    category: 'nodes',
    categoryLabel: 'Nodes & Status',
    description: 'Searchable live directory of active EchoLink repeaters (-R), simplex RF links (-L), and conference bridges by call sign or node number.',
  },
  {
    id: 'echolink-logins',
    title: 'Current Active EchoLink Logins',
    organization: 'EchoLink Network',
    domain: 'echolink.org',
    url: 'https://www.echolink.org/logins.jsp',
    category: 'nodes',
    categoryLabel: 'Nodes & Status',
    description: 'Real-time listing of stations, repeaters, and nodes currently logged into the global EchoLink directory with online/busy status.',
  },
  {
    id: 'echolink-faq',
    title: 'EchoLink Setup, Ports & DTMF FAQs',
    organization: 'EchoLink Support',
    domain: 'echolink.org',
    url: 'https://www.echolink.org/faq.htm',
    category: 'support',
    categoryLabel: 'Validation & FAQ',
    description: 'Technical reference covering UDP ports 5198–5199, TCP port 5200, router firewall rules, DTMF keypad commands, and Sysop audio setup.',
  },
];

export type PublicServiceAlertCategory = 'all' | 'psa-site' | 'weather' | 'emergency';

export interface PublicServiceAlertResource {
  id: string;
  title: string;
  organization: string;
  domain: string;
  url: string;
  category: Exclude<PublicServiceAlertCategory, 'all'>;
  categoryLabel: string;
  description: string;
}

export const PUBLIC_SERVICE_ALERT_LINKS: PublicServiceAlertResource[] = [
  {
    id: 'emo-ontario',
    title: 'Emergency Management Ontario',
    organization: 'Government of Ontario',
    domain: 'ontario.ca',
    url: 'https://www.ontario.ca/page/emergency-management-ontario#',
    category: 'emergency',
    categoryLabel: 'Emergency Management',
    description: 'Official Ontario Emergency Management resource covering emergency management sector areas, municipal programs, and provincial coordination.',
  },
  {
    id: 'psa-weather',
    title: 'Public Weather Alerts (Ontario)',
    organization: 'Public Service Alerts',
    domain: 'publicservicealerts.ca',
    url: 'http://publicservicealerts.ca/publicweatheralerts.php',
    category: 'weather',
    categoryLabel: 'Weather Alerts',
    description: 'Regional public weather alerts and severe weather advisories across Ontario and Northern Ontario.',
  },
  {
    id: 'psa-announcements',
    title: 'Public Service Announcements',
    organization: 'Public Service Alerts',
    domain: 'publicservicealerts.ca',
    url: 'http://publicservicealerts.ca/publicserviceannouncements.php',
    category: 'psa-site',
    categoryLabel: 'Announcements',
    description: 'Community notices, public safety updates, and amateur radio public service announcements.',
  },
  {
    id: 'psa-bulletins',
    title: 'Emergency Alert Bulletins',
    organization: 'Public Service Alerts',
    domain: 'publicservicealerts.ca',
    url: 'http://publicservicealerts.ca/emergencyalertbulletins.php',
    category: 'emergency',
    categoryLabel: 'Emergency Bulletins',
    description: 'Active emergency preparedness advisories and public safety alert bulletins.',
  },
  {
    id: 'alert-ready',
    title: 'Alert Ready — Canada National Alerting',
    organization: 'National Public Alerting System',
    domain: 'alertready.ca',
    url: 'https://www.alertready.ca/',
    category: 'emergency',
    categoryLabel: 'Emergency Bulletins',
    description: 'Canada’s official emergency alerting system delivering critical life-safety notifications across television, radio, and wireless networks.',
  },
  {
    id: 'ec-weather-alerts',
    title: 'Environment Canada Public Weather Alerts',
    organization: 'Government of Canada',
    domain: 'weather.gc.ca',
    url: 'https://weather.gc.ca/',
    category: 'weather',
    categoryLabel: 'Weather Alerts',
    description: 'Official 24/7 national weather warnings, watches, and special weather statements across Canada.',
  },
];

export interface RfTechnicalNote {
  id: string;
  title: string;
  organization: string;
  fileLabel: string;
  url: string;
  categoryLabel: string;
  description: string;
}

export const RF_TECHNICAL_NOTES: RfTechnicalNote[] = [
  {
    id: 'vswr-return-loss',
    title: 'VSWR & Return Loss Conversion Table',
    organization: 'RF Reference Chart',
    fileLabel: 'VSWR.pdf',
    url: '/VSWR.pdf',
    categoryLabel: 'Antennas & Feedlines · PDF',
    description:
      'Reference chart converting Voltage Standing Wave Ratio (1.01:1 to 3.50:1) to Return Loss in dB for tuning antennas, coaxial feedlines, and RF matching networks.',
  },
  {
    id: 'fm-tv-combiners',
    title: 'FM & TV RF Combining Systems',
    organization: 'Shively Labs Technical Note',
    fileLabel: 'FM-TV COMBINERS.pdf',
    url: '/FM-TV%20COMBINERS.pdf',
    categoryLabel: 'Combiners & Filters · PDF',
    description:
      'Engineering guide to combining multiple FM and TV transmitters onto a single antenna, covering balanced bandpass combiners, quadrature hybrids, isolators, and intermodulation control.',
  },
  {
    id: 'ric-3-amateur-radio',
    title: 'RIC-3 — Information Regarding Amateur Radio Service',
    organization: 'ISED Canada · Issue 4',
    fileLabel: 'Information Regarding Amateur Radio Service.pdf',
    url: '/Information%20Regarding%20Amateur%20Radio%20Service.pdf',
    categoryLabel: 'Canadian Regulations · PDF',
    description:
      'ISED Radiocommunication Information Circular (RIC-3) covering Canadian amateur radio operator qualifications, call sign assignments, operating privileges, and station guidelines.',
  },
  {
    id: 'rbr-4-amateur-standards',
    title: 'RBR-4 — Standards for the Operation of Radio Stations in the Amateur Radio Service',
    organization: 'ISED Canada · Issue 3',
    fileLabel: 'Standards for the Operation of Radio Stations in the Amateur Radio Service.pdf',
    url: '/Standards%20for%20the%20Operation%20of%20Radio%20Stations%20in%20the%20Amateur%20Radio%20Service.pdf',
    categoryLabel: 'Canadian Regulations · PDF',
    description:
      'ISED Regulation by Reference (RBR-4, July 2022) specifying permitted Canadian amateur frequency bands, maximum power limits, emission bandwidths, and station operating rules.',
  },
  {
    id: 'digital-modulation-training',
    title: 'Digital Modulation Training',
    organization: 'Rohde & Schwarz Canada',
    fileLabel: 'Digital_Modulation_Training.pdf',
    url: '/Digital_Modulation_Training.pdf',
    categoryLabel: 'Digital Modes & RF · PDF',
    description:
      'Training guide covering I/Q signals, ASK, FSK, MSK, GMSK, PSK, QAM, and OFDM modulation alongside symbol rate, bandwidth, eye diagrams, EVM, and BER measurements.',
  },
  {
    id: 'rs-rf-fundamentals-part-5',
    title: 'RF Fundamentals Seminar – Part 5 (Digital Modulation & Vector Signal Analysis)',
    organization: 'Rohde & Schwarz',
    fileLabel: 'cdn.rohde-schwarz.com',
    url: 'https://cdn.rohde-schwarz.com/ymkt/na/content/RF_fundamentals_seminar_materials/5_RF_Fun_-_Digital_Modulation.pdf',
    categoryLabel: 'External Link · PDF',
    description:
      'Rohde & Schwarz seminar presentation covering digital modulation fundamentals, I/Q constellation analysis, error vector magnitude (EVM), and vector signal analyzer measurements.',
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

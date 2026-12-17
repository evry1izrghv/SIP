import type {
  BankDirectoryEntry,
  FraudAssessment,
  FraudCategory,
  IncidentBriefInput,
  LanguageMode,
} from '../types';

export const INDEPENDENT_DISCLOSURE =
  'SurakshaVoice is an independent AI voice assistant and safety guide. It is not affiliated with RBI, NPCI, cybercrime.gov.in, or any bank, and it cannot directly freeze accounts, reverse transactions, or file official police/bank complaints on your behalf.';

export const INDIAN_BANKS_AND_APPS: BankDirectoryEntry[] = [
  {
    id: 'sbi',
    name: 'State Bank of India (SBI)',
    shortCode: 'SBI',
    category: 'bank',
    tollFree: '1800 1234',
    alternateNumber: '1800 2100',
    officialPortal: 'https://sbi.co.in',
    fraudActionNote:
      'Use official SBI toll-free numbers or YONO / net-banking card & UPI block options directly. Never dial numbers found in search ads.',
    accentColor: '#1D4ED8',
  },
  {
    id: 'hdfc',
    name: 'HDFC Bank',
    shortCode: 'HDFC',
    category: 'bank',
    tollFree: '1800 1600',
    alternateNumber: '1800 2600',
    officialPortal: 'https://www.hdfcbank.com',
    fraudActionNote:
      'Report unauthorised debit immediately via HDFC PhoneBanking or NetBanking / MobileBanking app to hotlist cards and block UPI.',
    accentColor: '#0F3D7A',
  },
  {
    id: 'icici',
    name: 'ICICI Bank',
    shortCode: 'ICICI',
    category: 'bank',
    tollFree: '1800 1080',
    officialPortal: 'https://www.icicibank.com',
    fraudActionNote:
      'Call 1800 1080 or use iMobile Pay to block your UPI ID, debit card, or net banking immediately.',
    accentColor: '#B45309',
  },
  {
    id: 'axis',
    name: 'Axis Bank',
    shortCode: 'AXIS',
    category: 'bank',
    tollFree: '1800 103 5577',
    alternateNumber: '1800 209 5577',
    officialPortal: 'https://www.axisbank.com',
    fraudActionNote:
      'Use the Axis Mobile app or official helpline to freeze UPI/card channels and obtain a bank reference number.',
    accentColor: '#9F1239',
  },
  {
    id: 'kotak',
    name: 'Kotak Mahindra Bank',
    shortCode: 'KOTAK',
    category: 'bank',
    tollFree: '1860 266 2666',
    officialPortal: 'https://www.kotak.com',
    fraudActionNote:
      'Report unauthorised UPI/card activity immediately inside the Kotak811 / Kotak Mobile Banking app or via official phone banking.',
    accentColor: '#DC2626',
  },
  {
    id: 'pnb',
    name: 'Punjab National Bank (PNB)',
    shortCode: 'PNB',
    category: 'bank',
    tollFree: '1800 180 2222',
    alternateNumber: '1800 103 2222',
    officialPortal: 'https://www.pnbindia.in',
    fraudActionNote:
      'Call PNB 24×7 helpline or use PNB One app to temporarily disable UPI / debit card channels.',
    accentColor: '#881337',
  },
  {
    id: 'bob',
    name: 'Bank of Baroda',
    shortCode: 'BOB',
    category: 'bank',
    tollFree: '1800 5700',
    officialPortal: 'https://www.bankofbaroda.in',
    fraudActionNote:
      'Disable UPI or debit card from bob World app and call 1800 5700 alongside 1930 cybercrime reporting.',
    accentColor: '#EA580C',
  },
  {
    id: 'canara',
    name: 'Canara Bank',
    shortCode: 'CANARA',
    category: 'bank',
    tollFree: '1800 1030',
    officialPortal: 'https://canarabank.com',
    fraudActionNote:
      'Contact Canara Bank toll-free 1800 1030 and file on 1930 / cybercrime.gov.in with the UTR number.',
    accentColor: '#0369A1',
  },
  {
    id: 'upi_apps',
    name: 'PhonePe · Google Pay · Paytm · BHIM (NPCI)',
    shortCode: 'NPCI / UPI',
    category: 'upi_app',
    tollFree: '1930 (Cyber Crime) · 14440 (RBI)',
    officialPortal: 'https://www.npci.org.in/what-we-do/upi/dispute-redressal-mechanism',
    fraudActionNote:
      'Raise a dispute inside the specific UPI app transaction history AND call 1930 + your linked bank immediately.',
    accentColor: '#047857',
  },
];

const CATEGORY_SIGNALS: Array<{category: FraudCategory; keywords: string[]}> = [
  {
    category: 'digital_arrest',
    keywords: [
      'digital arrest',
      'डिजिटल अरेस्ट',
      'cbi call',
      'police video call',
      'customs parcel',
      'fedex scam',
      'trai disconnect',
      'aadhaar block',
      'narcotics',
      'money laundering call',
    ],
  },
  {
    category: 'remote_access_scam',
    keywords: [
      'anydesk',
      'teamviewer',
      'quicksupport',
      'quick support',
      'rustdesk',
      'screen share',
      'screen sharing',
      'apk download',
      'remote app',
    ],
  },
  {
    category: 'qr_collect_scam',
    keywords: [
      'qr code',
      'scan qr',
      'receive money',
      'collect request',
      'paise lene ke liye',
      'olx scam',
      'approve request',
      'upi request',
    ],
  },
  {
    category: 'otp_pin_phishing',
    keywords: [
      'shared otp',
      'otp de diya',
      'otp bata diya',
      'pin bata diya',
      'kyc update',
      'kyc link',
      'pan update',
      'sim block',
      'phishing',
      'fake link',
    ],
  },
  {
    category: 'fake_helpline',
    keywords: [
      'fake customer care',
      'google number',
      'helpline scam',
      'refund agent',
      'customer care number',
      'farzi helpline',
    ],
  },
  {
    category: 'unauthorized_upi',
    keywords: [
      'fraud',
      'scam',
      'dhokha',
      'धोखा',
      'फ्रॉड',
      'स्कैम',
      'anjaan upi',
      'unknown upi',
      'upi debit',
      'debit ho gaya',
      'anjaan transaction',
      'unknown transaction',
      'paise kat',
      'paise cut',
      'paise chale',
      'paise gaye',
      'chale gaye',
      'kat gaye',
      'पैसे कट',
      'पैसे चले गए',
      'unauthorized',
      'unauthorised',
      'hacked',
      'upi fraud',
      'money deducted',
      'money stolen',
      'account block',
      'freeze account',
      'freeze my account',
      'block account',
      'transaction dispute',
      '1930',
      'cybercrime',
      'cyber crime',
    ],
  },
];

/**
 * Deterministic rule-based fraud intent classifier across English, Hindi, and Hinglish.
 * Kept strictly separate from generative LLM responses so protective triage is predictable.
 */
export function assessFraudIntent(text: string): FraudAssessment {
  const normalized = text.toLowerCase().trim();
  if (!normalized) {
    return {isFraud: false, category: 'none', urgency: 'none', matchedSignals: []};
  }

  for (const group of CATEGORY_SIGNALS) {
    const matched = group.keywords.filter((kw) => normalized.includes(kw));
    if (matched.length > 0) {
      return {
        isFraud: true,
        category: group.category,
        urgency: 'immediate',
        matchedSignals: matched,
      };
    }
  }

  return {isFraud: false, category: 'none', urgency: 'none', matchedSignals: []};
}

export interface DeterministicGuidance {
  title: string;
  goldenHourSummary: string;
  immediateSteps: string[];
  officialChannels: Array<{label: string; value: string; actionHref?: string}>;
  whatWeCannotDo: string;
}

export function getDeterministicGuidance(
  category: FraudCategory,
  language: LanguageMode = 'hinglish',
): DeterministicGuidance {
  const isHindi = language === 'hi-IN';

  const baseStepsEn = [
    'Call 1930 (National Cyber Crime Helpline) immediately — reporting within the first 60 minutes ("Golden Hour") gives banks the best chance to put suspected funds on hold.',
    'File an online complaint at cybercrime.gov.in (NCRP) and save your official acknowledgement number from that portal.',
    'Call your bank using ONLY the official toll-free number printed on your debit card, passbook, or official bank website — request to block UPI / cards / net-banking.',
    'Never share any OTP, UPI PIN, CVV, or password with anyone, and never install screen-sharing apps like AnyDesk or TeamViewer.',
  ];

  const baseStepsHi = [
    'तुरंत 1930 (राष्ट्रीय साइबर क्राइम हेल्पलाइन) पर कॉल करें — पहले 60 मिनट ("गोल्डन आवर") में रिपोर्ट करने पर बैंक संदिग्ध राशि होल्ड कर सकते हैं।',
    'cybercrime.gov.in (NCRP) पर ऑनलाइन शिकायत दर्ज करें और पोर्टल से मिलने वाला आधिकारिक एकनॉलेजमेंट नंबर सुरक्षित रखें।',
    'केवल अपने डेबिट कार्ड, पासबुक या बैंक की आधिकारिक वेबसाइट पर दिए गए नंबर पर कॉल करके UPI, कार्ड और नेट बैंकिंग ब्लॉक करवाएं।',
    'किसी को भी OTP, UPI PIN, CVV या पासवर्ड न बताएं, और AnyDesk या TeamViewer जैसे स्क्रीन-शेयरिंग ऐप तुरंत हटाएं।',
  ];

  const steps = isHindi ? [...baseStepsHi] : [...baseStepsEn];

  if (category === 'remote_access_scam') {
    steps.unshift(
      isHindi
        ? 'तुरंत फोन का इंटरनेट (Wi-Fi / मोबाइल डेटा) बंद करें और AnyDesk / TeamViewer / अज्ञात APK ऐप अनइंस्टॉल करें।'
        : 'Immediately turn off mobile data / Wi-Fi on the affected phone and uninstall AnyDesk, TeamViewer, QuickSupport, or unknown APK apps.',
    );
  } else if (category === 'digital_arrest') {
    steps.unshift(
      isHindi
        ? 'वीडियो कॉल तुरंत काट दें — भारतीय पुलिस, CBI या कस्टम कभी वीडियो कॉल पर "डिजिटल अरेस्ट" नहीं करती और न ही पैसे मांगती है।'
        : 'Disconnect the video call immediately — Indian police, CBI, or customs never conduct "digital arrests" or demand money transfers over video calls.',
    );
  } else if (category === 'qr_collect_scam') {
    steps.unshift(
      isHindi
        ? 'ध्यान रखें: पैसे प्राप्त करने (receive) के लिए कभी QR कोड स्कैन नहीं करना पड़ता और न ही UPI PIN डालना पड़ता है।'
        : 'Stop scanning any QR code or approving collect requests — you NEVER enter a UPI PIN or scan a QR code to receive money.',
    );
  }

  return {
    title:
      category === 'digital_arrest'
        ? 'Digital Arrest Scam Alert — Disconnect & Verify'
        : category === 'remote_access_scam'
          ? 'Remote Screen-Share Alert — Cut Access Now'
          : 'Golden Hour UPI Fraud Action Plan',
    goldenHourSummary: isHindi
      ? 'पहले 60 मिनट सबसे महत्वपूर्ण हैं। तुरंत 1930 पर कॉल करें और अपने बैंक से संपर्क करें।'
      : 'The first 60 minutes are critical. Call 1930 and your official bank helpline right away.',
    immediateSteps: steps,
    officialChannels: [
      {label: 'National Cyber Crime Helpline (24×7)', value: '1930', actionHref: 'tel:1930'},
      {label: 'National Cyber Crime Portal (NCRP)', value: 'cybercrime.gov.in', actionHref: 'https://cybercrime.gov.in'},
      {label: 'RBI Integrated Ombudsman (Sachet / CMS)', value: 'cms.rbi.org.in', actionHref: 'https://cms.rbi.org.in'},
      {label: 'Chakshu (Report Fraud Calls / SMS)', value: 'sancharsaathi.gov.in', actionHref: 'https://sancharsaathi.gov.in'},
    ],
    whatWeCannotDo:
      'SurakshaVoice does NOT have direct banking or NPCI API access. It cannot freeze your bank account, reverse a UPI transaction, or submit a 1930/NCRP complaint automatically. You must call 1930 or your bank directly.',
  };
}

export const FRAUD_CATEGORY_LABELS: Record<FraudCategory, string> = {
  none: 'General / Unspecified',
  unauthorized_upi: 'Unauthorized UPI Debit',
  otp_pin_phishing: 'OTP / KYC Phishing Link',
  remote_access_scam: 'Screen-Sharing / Remote App Scam',
  qr_collect_scam: 'QR Scan / Collect Request Scam',
  digital_arrest: 'Fake Police / Digital Arrest Call',
  fake_helpline: 'Fake Customer Care Number',
};

/**
 * Generates an accurate, user-provided plain-text incident brief for speaking on 1930
 * or pasting into cybercrime.gov.in. Never invents fake IDs, balances, or risk scores.
 */
export function buildIncidentBrief(input: IncidentBriefInput): string {
  const lines = [
    'INCIDENT READINESS BRIEF (USER-PROVIDED DETAILS)',
    `Suspected Scam Type: ${FRAUD_CATEGORY_LABELS[input.category] || 'UPI / Financial Fraud'}`,
    `Bank / UPI App: ${input.institutionName.trim() || 'Not specified yet'}`,
    `Approximate Amount: ${input.approximateAmount.trim() || 'Not specified yet'}`,
    `Approximate Date & Time: ${input.incidentTime.trim() || 'Not specified yet'}`,
    `Transaction Reference / UTR: ${input.utrOrRef.trim() || 'Check bank SMS / UPI app history'}`,
    `Remote Screen-Sharing App Used: ${input.screenShareUsed ? 'Yes — disconnect network & uninstall immediately' : 'No / Unknown'}`,
    `OTP / PIN / Link Shared: ${input.sharedCredential ? 'Yes — request immediate bank channel block (do NOT enter credentials here)' : 'No / Unknown'}`,
    '',
    'Next Official Actions:',
    '1. Call 1930 immediately with the details above.',
    '2. Submit official complaint at https://cybercrime.gov.in.',
    '3. Call your bank’s verified toll-free helpline to block compromised channels.',
  ];
  return lines.join('\n');
}

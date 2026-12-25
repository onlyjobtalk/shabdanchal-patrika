export type IssueCategory = 'all' | 'current' | 'inaugural' | 'special' | 'archive';

export interface IssueSectionItem {
  number: string;
  heading: string;
  description: string;
  discipline: string;
}

export interface JournalIssue {
  id: string;
  category: Exclude<IssueCategory, 'all'>;
  categoryLabel: string;
  title: string;
  subtitle: string;
  editionNote: string;
  publicationCycle: string;
  language: string;
  coverImage: string;
  coverAlt: string;
  isLead?: boolean;
  summary: string;
  focusThemes: string[];
  sections: IssueSectionItem[];
  pdfUrl?: string;
  externalUrl: string;
}

export interface PublishedHighlight {
  id: string;
  category: string;
  title: string;
  author: string;
  subtitle: string;
  image: string;
  imageAlt: string;
  imagePosition?: 'center' | 'top';
  url: string;
}

export interface EditorialMember {
  id: string;
  role: string;
  roleGroup: 'संपादन' | 'परामर्श मंडल' | 'समीक्षा एवं भाषा' | 'तकनीकी प्रबंधन';
  name: string;
  designation: string;
  institution: string;
  email?: string;
  phone?: string;
  note?: string;
  photo?: string;
  photoScale?: boolean;
}

export interface DisciplineItem {
  index: string;
  title: string;
  english: string;
  description: string;
}

export interface PolicyDocument {
  id: 'privacy' | 'disclaimer' | 'ethics' | 'ai';
  title: string;
  subtitle: string;
  sections: {
    heading: string;
    paragraphs: string[];
  }[];
}

export const JOURNAL_META = {
  title: 'शब्दांचल',
  fullTitle: 'शब्दांचल ई-पत्रिका',
  englishTitle: 'Shabdanchal Patrika',
  motto: 'शब्दों से समाज, विचारों से परिवर्तन',
  tagline: 'साहित्य, संस्कृति एवं शिक्षा की त्रैमासिक शोध ई-पत्रिका',
  nature: 'विशेषज्ञ-समीक्षित (Peer-Reviewed) · गैर-सरकारी एवं गैर-व्यावसायिक शोध मंच',
  websiteUrl: 'https://www.shabdanchapatrika.in/',
  email: 'shabdanchalpatrika@gmail.com',
  addressLine1: 'वैदिक एन्क्लेव, निजामपुर मल्हौर',
  addressLine2: 'लखनऊ, उत्तर प्रदेश - 226028',
  jurisdiction: 'सभी कानूनी विवादों का क्षेत्राधिकार लखनऊ, उत्तर प्रदेश होगा।',
  coEditorContactName: 'डॉ. आलोक सिंह (सह-संपादक)',
  coEditorPhone: '7308473440',
  coEditorEmail: 'aloksingh@nehu.ac.in',
  chiefEditorName: 'डॉ. रवि शंकर शुक्ल',
  chiefEditorPhone: '+91 9614889085',
  volumeLabel: 'वर्ष - 01, अंक - 01 (नवंबर से जनवरी 2026)',
  logoWordmark: '/src/assets/images/shabdanchal_nlogo.webp',
  logoEmblem: '/src/assets/images/shabdanchal_logo_emblem.png',
  praveshankCover: '/src/assets/images/praveshank_cover_opt.png',
  heroImage: '/src/assets/images/hero_journal_desk_1797777599643.jpg',
  heroImageAlt: 'शोध पांडुलिपि, साहित्यिक पत्रिकाएँ और फाउंटेन पेन की संपादकीय मेज',
};

export const KEY_FACTS = [
  { label: 'प्रकाशन आवृत्ति', value: 'त्रैमासिक', detail: 'वर्ष में चार नियमित अंक' },
  { label: 'वर्तमान संस्करण', value: 'वर्ष 01, अंक 01', detail: 'नवंबर से जनवरी 2026' },
  { label: 'भाषा एवं फ़ॉन्ट', value: 'हिंदी · यूनिकोड', detail: 'कोकिला 16 · लाइन स्पेसिंग 1.0' },
  { label: 'प्रकाशन केंद्र', value: 'लखनऊ, उ.प्र.', detail: 'विशेषज्ञ-समीक्षित (Peer-Reviewed)' },
];

export const PUBLISHED_HIGHLIGHTS: PublishedHighlight[] = [
  {
    id: 'shubham-thakur-gond',
    category: 'शोध आलेख',
    title: 'मध्य भारत की गोंड जनजाति की आजीविका पर जलवायु परिवर्तन का प्रभाव',
    author: 'प्रो. शुभम ठाकुर',
    subtitle: 'राजनीति विज्ञान · शासकीय स्नातकोत्तर महाविद्यालय, मुलताई (म.प्र.)',
    image: '/src/assets/images/shubham_thakur.jpg',
    imageAlt: 'प्रो. शुभम ठाकुर का छायाचित्र',
    imagePosition: 'top',
    url: '#/article/shubham-thakur-gond-tribe-climate-change',
  },
  {
    id: 'praveshank-cover-post',
    category: 'प्रवेशांक विशेष',
    title: 'प्रवेशांक कवर पेज — शब्दांचल ई-पत्रिका',
    author: 'संपादक: डॉ. रवि शंकर शुक्ल',
    subtitle: 'साहित्य, संस्कृति एवं शिक्षा से संबद्ध ऐतिहासिक प्रथम संस्करण',
    image: '/src/assets/images/praveshank_cover_opt.png',
    imageAlt: 'शब्दांचल ई-पत्रिका प्रवेशांक का वास्तविक कवर पेज',
    imagePosition: 'center',
    url: '#/article/praveshank-cover-page',
  },
  {
    id: 'dhananjay-mallik-poems',
    category: 'काव्य रचनाएँ',
    title: 'धनंजय मल्लिक की कविताएँ',
    author: 'धनंजय मल्लिक',
    subtitle: 'समकालीन संवेदना और मानवीय सरोकारों से जुड़ी चयनित कविताएँ',
    image: '/src/assets/images/dhananjay_mallik.jpg',
    imageAlt: 'कवि धनंजय मल्लिक का छायाचित्र',
    imagePosition: 'top',
    url: '#/article/dhananjay-mallik-poems',
  },
];

export const JOURNAL_ISSUES: JournalIssue[] = [
  {
    id: 'current-issue',
    category: 'current',
    categoryLabel: 'वर्तमान अंक',
    title: 'वर्ष 01, अंक 01 — साहित्य, संस्कृति एवं शिक्षा विमर्श',
    subtitle: 'नवंबर से जनवरी 2026 · प्रकाशित शोध-पत्र, कविताएँ एवं प्रवेशांक',
    editionNote: 'नियमित त्रैमासिक संस्करण',
    publicationCycle: 'नवंबर से जनवरी 2026',
    language: 'हिंदी (देवनागरी यूनिकोड)',
    coverImage: '/src/assets/images/cover_current_issue_1797777599976.jpg',
    coverAlt: 'शब्दांचल ई-पत्रिका वर्तमान अंक का नीला लिनेन आवरण',
    isLead: true,
    summary:
      'इस अंक में हिंदी साहित्य की समकालीन प्रवृत्तियों, जनजातीय आजीविका पर जलवायु परिवर्तन के प्रभाव, भारतीय सांस्कृतिक परंपराओं और उच्च शिक्षा से जुड़े शोध एवं सृजनात्मक रचनाओं को समाहित किया गया है।',
    focusThemes: ['जनजातीय अध्ययन', 'हिंदी कविता', 'संस्कृति विमर्श', 'उच्च शिक्षा'],
    sections: [
      {
        number: '01',
        heading: 'संपादकीय एवं प्रवेशांक आवरण',
        description: 'अंक की विषय-दृष्टि और ऐतिहासिक प्रथम संस्करण का आमुख।',
        discipline: 'संपादकीय',
      },
      {
        number: '02',
        heading: 'मध्य भारत की गोंड जनजाति पर शोध-पत्र',
        description: 'प्रो. शुभम ठाकुर का LVI-IPCC ढांचे पर आधारित पूर्ण शोध अध्ययन।',
        discipline: 'राजनीति विज्ञान एवं जनजातीय अध्ययन',
      },
      {
        number: '03',
        heading: 'चयनित समकालीन कविताएँ',
        description: 'धनंजय मल्लिक की तीन लोक-संवेदनशील कविताएँ।',
        discipline: 'हिंदी काव्य',
      },
    ],
    externalUrl: '#/articles',
  },
  {
    id: 'inaugural-issue',
    category: 'inaugural',
    categoryLabel: 'प्रवेशांक',
    title: 'प्रवेशांक — शब्दांचल की आधारशिला',
    subtitle: 'पत्रिका का ऐतिहासिक प्रथम संस्करण एवं मूल प्रवेशांक कवर',
    editionNote: 'प्रथम ऐतिहासिक संस्करण',
    publicationCycle: 'नवंबर से जनवरी 2026',
    language: 'हिंदी (देवनागरी यूनिकोड)',
    coverImage: '/src/assets/images/praveshank_cover_opt.png',
    coverAlt: 'शब्दांचल ई-पत्रिका प्रवेशांक का मूल आवरण पृष्ठ',
    summary:
      'प्रवेशांक ने शब्दांचल ई-पत्रिका की निष्पक्ष, गैर-व्यावसायिक और गुणवत्तापूर्ण शोध परंपरा की नींव रखी। इसमें देश के विभिन्न विश्वविद्यालयों एवं महाविद्यालयों के प्राध्यापकों व शोधार्थियों के वैचारिक योगदान शामिल रहे।',
    focusThemes: ['शोध परंपरा', 'आधुनिक हिंदी साहित्य', 'लोक एवं संस्कृति', 'समीक्षा दृष्टि'],
    sections: [
      {
        number: '01',
        heading: 'पत्रिका का उद्देश्य एवं संकल्प',
        description: 'निष्पक्ष, मौलिक और उच्च-स्तरीय अकादमिक मंच स्थापित करने की परिकल्पना।',
        discipline: 'संपादकीय',
      },
      {
        number: '02',
        heading: 'साहित्यिक एवं सांस्कृतिक आलेख',
        description: 'भारतीय साहित्य परंपरा, आधुनिक चेतना और सांस्कृतिक मूल्यों का अन्वेषण।',
        discipline: 'साहित्य एवं संस्कृति',
      },
    ],
    externalUrl: '#/article/praveshank-cover-page',
  },
  {
    id: 'tribal-special',
    category: 'special',
    categoryLabel: 'विशेषांक',
    title: 'विशेष अध्ययन — जनजातीय आजीविका एवं पर्यावरण',
    subtitle: 'जनजातीय साहित्य, आजीविका, जलवायु प्रभाव एवं लोक-संस्कृति पर केंद्रित संकलन',
    editionNote: 'केंद्रित विषयगत विशेष खंड',
    publicationCycle: 'विशेष अध्ययन श्रृंखला',
    language: 'हिंदी (देवनागरी यूनिकोड)',
    coverImage: '/src/assets/images/cover_tribal_special_1797777601973.jpg',
    coverAlt: 'भारतीय हस्तनिर्मित कागज और लोक वस्त्र परंपरा का विशेषांक चित्र',
    summary:
      'भारत की समृद्ध जनजातीय संस्कृति, गोंड समाज की आजीविका, महुआ वनोपज और जलवायु अनुकूलन रणनीतियों पर गंभीर शोध को समर्पित विशेष संकलन।',
    focusThemes: ['जनजातीय अध्ययन', 'जलवायु परिवर्तन', 'महुआ वनोपज', 'लोकसाहित्य'],
    sections: [
      {
        number: '01',
        heading: 'गोंड जनजाति की आजीविका एवं जलवायु प्रभाव',
        description: 'प्रो. शुभम ठाकुर का पूर्ण शोध-पत्र अब सीधे इस वेबसाइट पर उपलब्ध है।',
        discipline: 'जनजातीय अध्ययन',
      },
      {
        number: '02',
        heading: 'वाचिक परंपरा एवं लोकगीत',
        description: 'पीढ़ी-दर-पीढ़ी हस्तांतरित लोक कथाओं और सांस्कृतिक विरासत का अध्ययन।',
        discipline: 'लोकसाहित्य',
      },
    ],
    externalUrl: '#/article/shubham-thakur-gond-tribe-climate-change',
  },
  {
    id: 'archive-issues',
    category: 'archive',
    categoryLabel: 'पूर्व अंक',
    title: 'पूर्ण रचना संग्रह एवं अभिलेखागार',
    subtitle: 'सभी प्रकाशित शोध-पत्रों, कविताओं एवं आमुखों का स्थायी डिजिटल संग्रह',
    editionNote: 'स्थायी डिजिटल अभिलेखागार',
    publicationCycle: 'संपूर्ण संकलन',
    language: 'हिंदी (देवनागरी यूनिकोड)',
    coverImage: '/src/assets/images/cover_inaugural_issue_1797777601075.jpg',
    coverAlt: 'शब्दांचल पूर्व अंक अभिलेखागार ग्रंथ चित्र',
    summary:
      'शोधार्थियों, शिक्षकों और विद्यार्थियों के संदर्भ हेतु शब्दांचल ई-पत्रिका की सभी प्रकाशित रचनाएँ सीधे हमारे इसी पोर्टल पर उपलब्ध हैं—बिना किसी बाहरी वेबसाइट पर जाए पढ़ें।',
    focusThemes: ['इतिहास', 'राजनीति विज्ञान', 'समाजशास्त्र', 'साहित्य समीक्षा'],
    sections: [
      {
        number: '01',
        heading: 'सभी प्रकाशित शोध आलेख एवं कविताएँ',
        description: 'इस वेबसाइट के "रचनाएँ" पृष्ठ पर पूर्ण पाठ एवं संदर्भ कॉपी सुविधा के साथ उपलब्ध।',
        discipline: 'अभिलेखागार',
      },
    ],
    externalUrl: '#/articles',
  },
];

export const DISCIPLINES: DisciplineItem[] = [
  {
    index: '01',
    title: 'हिंदी साहित्य एवं भाषा',
    english: 'Hindi Literature & Linguistics',
    description: 'आधुनिक एवं मध्यकालीन काव्य, कथा साहित्य, भाषाविज्ञान, आलोचना और समकालीन विमर्श।',
  },
  {
    index: '02',
    title: 'भारतीय संस्कृति एवं लोकसाहित्य',
    english: 'Culture & Folk Studies',
    description: 'सांस्कृतिक विरासत, लोकगीत, वाचिक परंपरा, क्षेत्रीय संस्कृति और ज्ञान परंपरा।',
  },
  {
    index: '03',
    title: 'उच्च शिक्षा एवं शिक्षण शास्त्र',
    english: 'Higher Education & Pedagogy',
    description: 'शैक्षणिक नीतियाँ, पाठ्यक्रम विकास, मातृभाषा में शिक्षा और शोध गुणवत्ता।',
  },
  {
    index: '04',
    title: 'जनजातीय अध्ययन',
    english: 'Tribal Studies',
    description: 'जनजातीय समाज, अस्मिता विमर्श, पारंपरिक कला, पर्यावरण और विकास अध्ययन।',
  },
  {
    index: '05',
    title: 'इतिहास एवं समाजशास्त्र',
    english: 'History & Sociology',
    description: 'ऐतिहासिक परिप्रेक्ष्य, सामाजिक परिवर्तन, संस्थागत अध्ययन और सांस्कृतिक इतिहास।',
  },
  {
    index: '06',
    title: 'राजनीति विज्ञान एवं समकालीन विषय',
    english: 'Political Science & Contemporary Issues',
    description: 'लोक प्रशासन, संवैधानिक मूल्य, लोकतंत्र, कला समीक्षा और वैश्विक विमर्श।',
  },
];

export const FORMATTING_SPECS = [
  { parameter: 'शोध-पत्र भाषा', requirement: 'हिंदी (मानक देवनागरी)' },
  { parameter: 'फ़ॉन्ट एवं आकार', requirement: 'Unicode — Kokila (16 pt)' },
  { parameter: 'लाइन स्पेसिंग', requirement: '1.0 (सिंगल स्पेसिंग)' },
  { parameter: 'फ़ाइल प्रारूप', requirement: 'MS Word (.doc / .docx)' },
  { parameter: 'संदर्भ एवं उद्धरण शैली', requirement: 'MLA (9th Edition) अथवा APA (7th Edition)' },
  { parameter: 'सारांश (Abstract)', requirement: 'लगभग 150 शब्द (संक्षिप्त एवं सारगर्भित)' },
  { parameter: 'बीज शब्द (Keywords)', requirement: '5 से 7 मुख्य विषयगत शब्द' },
  { parameter: 'प्रेषण माध्यम', requirement: 'shabdanchalpatrika@gmail.com' },
];

export const MANDATORY_COMPONENTS = [
  {
    id: 'title',
    number: '01',
    title: 'स्पष्ट एवं विषय-केंद्रित शीर्षक',
    detail: 'शोध-पत्र का शीर्षक संक्षिप्त, सटीक और मुख्य शोध समस्या को स्पष्ट करने वाला होना चाहिए।',
  },
  {
    id: 'author',
    number: '02',
    title: 'पूर्ण लेखक परिचय',
    detail: 'लेखक का पूरा नाम, पद/संबद्धता (Affiliation), संस्थान का नाम, सक्रिय ईमेल आईडी एवं मोबाइल नंबर।',
  },
  {
    id: 'abstract',
    number: '03',
    title: 'सारांश (Abstract — लगभग 150 शब्द)',
    detail: 'शोध के उद्देश्य, पद्धति और प्रमुख निष्कर्षों का संक्षिप्त सार लगभग 150 शब्दों में।',
  },
  {
    id: 'keywords',
    number: '04',
    title: 'बीज शब्द (Keywords — 5 से 7 शब्द)',
    detail: 'शोध विषय की खोज और वर्गीकरण हेतु 5 से 7 सटीक मुख्य शब्द।',
  },
  {
    id: 'body',
    number: '05',
    title: 'व्यवस्थित मूल पाठ',
    detail: 'प्रस्तावना, शोध समस्या, उद्देश्य, शोध पद्धति, विषय विश्लेषण एवं सुस्पष्ट निष्कर्ष।',
  },
  {
    id: 'references',
    number: '06',
    title: 'मानक संदर्भ सूची',
    detail: 'आलेख के अंत में MLA (9th Edition) अथवा APA (7th Edition) मानक शैली में पूर्ण संदर्भ सूची।',
  },
];

export const REVIEW_STEPS = [
  {
    step: '01',
    title: 'प्रारंभिक प्राप्ति एवं प्रारूप जांच',
    detail: 'ईमेल द्वारा प्राप्त शोध-पत्र (.doc/.docx) की यूनिकोड फ़ॉन्ट (Kokila 16), आवश्यक घटकों और मानक शैली के अनुरूप जांच।',
  },
  {
    step: '02',
    title: 'मौलिकता एवं साहित्यिक चोरी परीक्षण',
    detail: 'यह सुनिश्चित करना कि प्रस्तुत रचना पूर्णतः मौलिक, अप्रकाशित एवं कॉपीराइट नियमों के अनुरूप है।',
  },
  {
    step: '03',
    title: 'गोपनीय विशेषज्ञ समीक्षा (Peer Review)',
    detail: 'रचना समीक्षा के दौरान पूर्णतः गोपनीय रखी जाती है और केवल संपादक मंडल एवं संबंधित विषय समीक्षकों के साथ साझा की जाती है।',
  },
  {
    step: '04',
    title: 'संपादन, प्रूफ रीडिंग एवं प्रकाशन निर्णय',
    detail: 'समीक्षकों की अनुशंसा, भाषा सुधार और प्रूफ रीडिंग के पश्चात संबंधित त्रैमासिक अंक में प्रकाशन की स्वीकृति।',
  },
];

export const EDITORIAL_BOARD: EditorialMember[] = [
  {
    id: 'ravi-shankar-shukla',
    role: 'संस्थापक एवं प्रधान संपादक',
    roleGroup: 'संपादन',
    name: 'डॉ. रवि शंकर शुक्ल',
    designation: 'सहायक प्राध्यापक, हिंदी',
    institution: 'उच्च शिक्षा विभाग, मध्य प्रदेश',
    email: 'shabdanchalpatrika@gmail.com',
    phone: '+91 9614889085',
    photo: '/src/assets/images/board_ravi_shankar.jpg',
    photoScale: true,
    note: 'शब्दांचल का सपना है कि हर नई कलम को मंच और हर पाठक को अच्छा साहित्य मिले।',
  },
  {
    id: 'shubham-thakur',
    role: 'सह-संपादक (Co-Editor)',
    roleGroup: 'संपादन',
    name: 'प्रो. शुभम ठाकुर',
    designation: 'सहायक प्राध्यापक, राजनीति विज्ञान',
    institution: 'शासकीय स्नातकोत्तर महाविद्यालय, मुलताई, जिला बैतूल (म.प्र.)',
    email: 'thakurshubham152@gmail.com',
    photo: '/src/assets/images/shubham_thakur.jpg',
    note: 'समाज विज्ञान एवं अंतर्विषयी शोध समन्वय।',
  },
  {
    id: 'alok-singh',
    role: 'सह-संपादक (Co-Editor)',
    roleGroup: 'संपादन',
    name: 'डॉ. आलोक सिंह',
    designation: 'सहायक आचार्य, हिन्दी विभाग',
    institution: 'पूर्वोत्तर पर्वतीय विश्वविद्यालय (NEHU), शिलांग (मेघालय)',
    email: 'aloksingh@nehu.ac.in',
    phone: '7308473440',
    photo: '/src/assets/images/board_alok_singh.jpg',
    note: 'शोध-पत्र समन्वय एवं संपादकीय सहयोग।',
  },
  {
    id: 'vinod-kumar-mishra',
    role: 'परामर्श एवं सलाहकार मंडल',
    roleGroup: 'परामर्श मंडल',
    name: 'प्रो. डॉ. विनोद कुमार मिश्र',
    designation: 'विभागाध्यक्ष, हिन्दी विभाग',
    institution: 'त्रिपुरा केंद्रीय विश्वविद्यालय',
    email: 'vkmgci@tripurauniv.ac.in',
    phone: '8470835403',
    photo: '/src/assets/images/board_vinod_mishra.jpg',
    note: 'वरिष्ठ शैक्षणिक मार्गदर्शन एवं शोध गुणवत्ता नीति सलाह।',
  },
  {
    id: 'rajesh-kumar-garg',
    role: 'परामर्श एवं सलाहकार मंडल',
    roleGroup: 'परामर्श मंडल',
    name: 'प्रो. राजेश कुमार गर्ग',
    designation: 'प्रोफेसर, हिन्दी विभाग',
    institution: 'इलाहाबाद विश्वविद्यालय, प्रयागराज - 211002 (उत्तर प्रदेश)',
    email: 'dr.rajeshkumargarg@gmail.com',
    phone: '9415613194',
    photo: '/src/assets/images/board_rajesh_garg.jpg',
    note: 'हिंदी साहित्य एवं अनुसंधान परामर्श।',
  },
  {
    id: 'rajeshwar-kumar',
    role: 'परामर्श एवं सलाहकार मंडल',
    roleGroup: 'परामर्श मंडल',
    name: 'डॉ. राजेश्वर कुमार',
    designation: 'प्रोफेसर, हिन्दी विभाग',
    institution: 'नालंदा विश्वविद्यालय, राजगीर, नालंदा',
    email: 'rajeshwar.kumar@nalandauniv.edu.in',
    phone: '9868498145',
    photo: '/src/assets/images/board_rajeshwar_kumar.jpg',
    note: 'अंतरराष्ट्रीय एवं बहुविषयी साहित्य विमर्श परामर्श।',
  },
  {
    id: 'aisha-khan',
    role: 'समीक्षा समिति (Review Committee)',
    roleGroup: 'समीक्षा एवं भाषा',
    name: 'प्रो. डॉ. आईशा खान',
    designation: 'विभागाध्यक्ष, हिंदी',
    institution: 'PMCOE महाराजा भोज शासकीय स्नातकोत्तर महाविद्यालय, धार (म.प्र.)',
    email: 'khanaishalatif1968@gmail.com',
    phone: '9131101932',
    photo: '/src/assets/images/board_aisha_khan.jpg',
    note: 'विशेषज्ञ समीक्षा एवं शैक्षणिक गुणवत्ता मूल्यांकन।',
  },
  {
    id: 'kumar-varun',
    role: 'समीक्षा समिति (Review Committee)',
    roleGroup: 'समीक्षा एवं भाषा',
    name: 'प्रो. डॉ. कुमार वरुण',
    designation: 'अध्यक्ष, हिन्दी विभाग',
    institution: 'अनुग्रह नारायण महाविद्यालय, पाटलिपुत्र विश्वविद्यालय, पटना',
    email: 'kumarvarun5340@gmail.com',
    phone: '9472615216',
    photo: '/src/assets/images/board_kumar_varun.jpg',
    note: 'शोध-पत्र मूल्यांकन एवं विषयगत समीक्षा।',
  },
  {
    id: 'anuj-kumar-doniwal',
    role: 'समीक्षा समिति (Review Committee)',
    roleGroup: 'समीक्षा एवं भाषा',
    name: 'डॉ. अनुज कुमार डोनीवाल',
    designation: 'सहायक प्राध्यापक, राजनीति विज्ञान',
    institution: 'शासकीय स्नातकोत्तर महाविद्यालय, मुलताई, जिला बैतूल (म.प्र.)',
    email: 'anujdoniwal@gmail.com',
    phone: '7000281329',
    photo: '/src/assets/images/board_anuj_doniwal.jpg',
    note: 'राजनीति विज्ञान एवं समाजशास्त्रीय शोध समीक्षा।',
  },
  {
    id: 'aman-rishi-sahu',
    role: 'प्रूफ रीडर (Proof Reader)',
    roleGroup: 'समीक्षा एवं भाषा',
    name: 'डॉ. अमन ऋषि साहू',
    designation: 'सहायक प्राध्यापक',
    institution: 'पांडिचेरी विश्वविद्यालय, कराईकल परिसर, पुदुच्चेरी',
    photo: '/src/assets/images/board_aman_sahu.jpg',
    note: 'भाषाई परिष्करण, वर्तनी एवं अंतिम प्रूफ परीक्षण।',
  },
  {
    id: 'vipin-bankhede',
    role: 'तकनीकी सहयोगी एवं वेबसाइट मैनेजर',
    roleGroup: 'तकनीकी प्रबंधन',
    name: 'श्री विपिन बनखेड़े',
    designation: 'वेबसाइट प्रबंधन एवं डिजिटल प्रकाशन',
    institution: 'Owner, onlyjobtalk.com',
    photo: '/assets/aistudio/image_ffb316ca.png',
    note: 'डिजिटल पोर्टल संचालन, होस्टिंग एवं तकनीकी रखरखाव।',
  },
];

export const POLICY_DOCUMENTS: PolicyDocument[] = [
  {
    id: 'privacy',
    title: 'गोपनीयता नीति (Privacy Policy)',
    subtitle: 'पाठकों, लेखकों एवं शोधकर्ताओं की व्यक्तिगत जानकारी की सुरक्षा संबंधी नियम',
    sections: [
      {
        heading: 'जानकारी का संग्रह',
        paragraphs: [
          'शब्दांचल ई-पत्रिका पाठकों, लेखकों और शोधकर्ताओं की निजता का सम्मान करती है। रचनाएँ जमा करते समय या संपर्क करते समय प्राप्त नाम, ईमेल पता, मोबाइल नंबर एवं संस्थान का नाम केवल संपादकीय और प्रकाशन प्रक्रिया के लिए उपयोग किया जाता है।',
          'वेबसाइट के सामान्य संचालन व सुरक्षा के दौरान तकनीकी विवरण (जैसे ब्राउज़र प्रकार या आईपी पता) होस्टिंग सर्वर द्वारा स्वतः संसाधित हो सकते हैं।',
        ],
      },
      {
        heading: 'समीक्षा के दौरान गोपनीयता',
        paragraphs: [
          'लेखकों द्वारा भेजी जाने वाली सभी पांडुलिपियाँ समीक्षा प्रक्रिया के दौरान पूर्णतः गोपनीय रखी जाती हैं और उन्हें केवल संपादक मंडल एवं संबंधित विषय समीक्षकों के साथ ही साझा किया जाता है।',
          'पत्रिका किसी भी लेखक या पाठक की व्यक्तिगत जानकारी को बाहरी व्यावसायिक संस्थाओं को विक्रय या साझा नहीं करती।',
        ],
      },
    ],
  },
  {
    id: 'disclaimer',
    title: 'अस्वीकरण (Disclaimer)',
    subtitle: 'सामग्री उत्तरदायित्व एवं कानूनी क्षेत्राधिकार',
    sections: [
      {
        heading: 'सामान्य सूचना एवं शोध विचार',
        paragraphs: [
          'वेबसाइट पर उपलब्ध सभी शैक्षणिक, शोध एवं सामान्य सामग्री पाठकों की जानकारी और अध्ययन के उद्देश्य से प्रस्तुत की जाती है। किसी शोध-पत्र अथवा आलेख में व्यक्त विचार, तथ्य और निष्कर्ष संबंधित लेखक के अपने होते हैं; संपादक मंडल या पत्रिका का उनसे सहमत होना आवश्यक नहीं है।',
        ],
      },
      {
        heading: 'साहित्यिक चोरी एवं कॉपीराइट',
        paragraphs: [
          'यदि किसी प्रकाशित या प्रस्तुत रचना में साहित्यिक चोरी (Plagiarism) अथवा कॉपीराइट उल्लंघन पाया जाता है, तो उसके लिए लेखक स्वयं पूर्णतः उत्तरदायी होंगे। पत्रिका के पास ऐसी रचना को किसी भी समय अस्वीकार करने या वेबसाइट से हटाने का अधिकार सुरक्षित है।',
        ],
      },
      {
        heading: 'कानूनी क्षेत्राधिकार',
        paragraphs: [
          'वेबसाइट का उपयोग करने वाले सभी उपयोगकर्ता इसकी शर्तों से बंधे होते हैं। सभी कानूनी विवादों का न्यायिक क्षेत्राधिकार लखनऊ, उत्तर प्रदेश (भारत) होगा।',
        ],
      },
    ],
  },
  {
    id: 'ethics',
    title: 'प्रकाशन नैतिकता एवं साहित्यिक चोरी नीति',
    subtitle: 'शोध की मौलिकता एवं अकादमिक शुचिता के मानक',
    sections: [
      {
        heading: 'मौलिकता की घोषणा',
        paragraphs: [
          'शब्दांचल ई-पत्रिका में केवल मौलिक, अप्रकाशित और कहीं अन्यत्र प्रकाशन हेतु विचाराधीन न होने वाले शोध-पत्र ही स्वीकार किए जाते हैं।',
          'किसी भी पूर्व प्रकाशित सामग्री, आंकड़े या विचार के उपयोग पर MLA (9th Edition) अथवा APA (7th Edition) शैली में स्पष्ट उद्धरण और संदर्भ देना अनिवार्य है।',
        ],
      },
      {
        heading: 'उल्लंघन पर कार्यवाही',
        paragraphs: [
          'साहित्यिक चोरी या तथ्यों से छेड़छाड़ की पुष्टि होने पर शोध-पत्र को तुरंत प्रक्रिया से निरस्त या प्रकाशित अभिलेखागार से हटाया जा सकता है तथा संबंधित लेखक को इसकी लिखित सूचना दी जाती है।',
        ],
      },
    ],
  },
  {
    id: 'ai',
    title: 'कृत्रिम बुद्धिमत्ता (AI) उपयोग नीति',
    subtitle: 'शोध लेखन में पारदर्शिता एवं नैतिक मानदंड',
    sections: [
      {
        heading: 'नैतिक एवं पारदर्शी उपयोग',
        paragraphs: [
          'शोध-पत्र की मूल कल्पना, विश्लेषण, निष्कर्ष और लेखन का उत्तरदायित्व पूर्णतः मानव लेखक का होता है। यदि लेखन प्रक्रिया में भाषा-शोधन या संदर्भ-व्यवस्थापन जैसे सहायक उद्देश्यों हेतु किसी डिजिटल/एआई उपकरण की सहायता ली गई हो, तो लेखक को उसकी पारदर्शी घोषणा करनी चाहिए।',
          'एआई द्वारा उत्पन्न अप्रमाणित तथ्यों, काल्पनिक संदर्भों या बिना सत्यापन के तैयार की गई सामग्री को शोध-पत्र में शामिल करना प्रकाशन नैतिकता का उल्लंघन माना जाएगा।',
        ],
      },
    ],
  },
];

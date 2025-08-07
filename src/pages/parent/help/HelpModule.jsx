import React, { useState, useEffect } from 'react';
import { HelpCircle, Mail, Phone, ChevronDown, ChevronUp, Search, X } from 'lucide-react';
import { useLanguage } from '../../../contexts/LanguageContext';

const HelpModule = () => {
  const { isEnglish } = useLanguage();
  const useIsMobile = () => {
    const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

    useEffect(() => {
      const handleResize = () => {
        setIsMobile(window.innerWidth <= 768);
      };

      window.addEventListener('resize', handleResize);
      return () => {
        window.removeEventListener('resize', handleResize);
      };
    }, []);

    return isMobile;
  };

  const isMobile = useIsMobile();
  const [activeCategory, setActiveCategory] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const content = {
    en: {
      title: 'Parent Help Center',
      searchPlaceholder: 'Search help articles...',
      noResults: (query) => `No results found for "${query}". Try different keywords or contact support for assistance.`,
      faqTitle: 'Frequently Asked Questions',
      account: 'My Account & Login',
      accountQ1: 'How do I reset my password?',
      accountA1: 'You can reset your password by clicking on "Forgot Password" on the login page. A reset link will be sent to your registered email address. If you don\'t receive the email, please check your spam folder or contact school IT support.',
      accountQ2: 'How do I update my contact information?',
      accountA2: 'Go to "My Profile" or "Account Settings". You can update your phone number, email address, and emergency contacts. Remember to click "Save Changes" after making any edits.',
      childProgress: 'Child\'s Academic Progress',
      childProgressQ1: 'How can I view my child\'s grades?',
      childProgressA1: 'Navigate to "My Children" and select your child\'s profile. You will find a "Grades" or "Academic Progress" section where all their scores, report cards, and overall performance are available.',
      childProgressQ2: 'Where can I see my child\'s attendance records?',
      childProgressA2: 'In your child\'s profile, look for the "Attendance" section. Here you can view daily, weekly, or monthly attendance records, including any absences or late marks.',
      childProgressQ3: 'How do I view upcoming assignments and homework?',
      childProgressA3: 'On your child\'s dashboard or within their class pages, there is usually an "Assignments" or "Homework" section listing all upcoming and past assignments, along with due dates and teacher instructions.',
      feesPayments: 'Fees & Payments',
      feesPaymentsQ1: 'How do I pay school fees online?',
      feesPaymentsA1: 'Go to the "Fees & Payments" section. You will see outstanding balances and options for online payment via credit/debit card or bank transfer. Follow the prompts to complete your transaction.',
      feesPaymentsQ2: 'Can I view my payment history?',
      feesPaymentsA2: 'Yes, in the "Fees & Payments" section, there is usually a "Payment History" or "Receipts" tab where you can see all past transactions and download receipts.',
      communication: 'Communication with School',
      communicationQ1: 'How do I send a message to my child\'s teacher?',
      communicationA1: 'Go to "Messages" or "Communication". You can compose a new message, select your child\'s teacher as the recipient, and send your inquiry. You can also view message history.',
      communicationQ2: 'Where can I find school announcements and notices?',
      communicationA2: 'Important school-wide announcements, circulars, and event notices are typically displayed on your main dashboard or in a dedicated "Announcements" section. Please check it regularly.',
      communicationQ3: 'How do I schedule a parent-teacher meeting?',
      communicationA3: 'You can request a meeting through the teacher\'s profile or via the "Communication" section. Some systems may have a direct "Book Meeting" feature, or you may need to send a message to arrange a time.',
      contactTitle: 'Contact Support',
      emailSupport: 'Email Support',
      emailDescription: 'Send us an email and we\'ll respond within 24 hours',
      phoneSupport: 'Phone Support',
      phoneDescription: 'Call our support team during business hours',
      contactVia: (method) => `Contact via ${method}`,
      systemInfoTitle: 'System Information',
      version: 'Version',
      lastUpdated: 'Last Updated',
      browserSupport: 'Browser Support',
      license: 'License',
      parentEdition: 'Parent Edition',
    },
    te: {
      title: 'తల్లిదండ్రుల సహాయ కేంద్రం',
      searchPlaceholder: 'సహాయ కథనాలను శోధించండి...',
      noResults: (query) => `"${query}" కోసం ఎటువంటి ఫలితాలు కనుగొనబడలేదు. వేరే కీలకపదాలను ప్రయత్నించండి లేదా సహాయం కోసం మమ్మల్ని సంప్రదించండి.`,
      faqTitle: 'తరచుగా అడిగే ప్రశ్నలు',
      account: 'నా ఖాతా & లాగిన్',
      accountQ1: 'నా పాస్‌వర్డ్‌ని ఎలా రీసెట్ చేయాలి?',
      accountA1: 'లాగిన్ పేజీలో "పాస్‌వర్డ్ మర్చిపోయారా" అనే బటన్‌ను నొక్కడం ద్వారా మీరు మీ పాస్‌వర్డ్‌ని రీసెట్ చేయవచ్చు. మీ నమోదిత ఇమెయిల్ చిరునామాకు రీసెట్ లింక్ పంపబడుతుంది. మీకు ఇమెయిల్ రాకపోతే, దయచేసి మీ స్పామ్ ఫోల్డర్‌ను తనిఖీ చేయండి లేదా పాఠశాల ఐటి సపోర్ట్‌ను సంప్రదించండి.',
      accountQ2: 'నా సంప్రదింపు సమాచారాన్ని ఎలా అప్‌డేట్ చేయాలి?',
      accountA2: '"నా ప్రొఫైల్" లేదా "ఖాతా సెట్టింగ్‌లు"కు వెళ్లండి. మీరు మీ ఫోన్ నంబర్, ఇమెయిల్ చిరునామా మరియు అత్యవసర సంప్రదింపులను అప్‌డేట్ చేయవచ్చు. ఏదైనా మార్పులు చేసిన తర్వాత "మార్పులను సేవ్ చేయండి" అని నొక్కడం మర్చిపోవద్దు.',
      childProgress: 'పిల్లల అకాడమిక్ ప్రోగ్రెస్',
      childProgressQ1: 'నా పిల్లల గ్రేడ్‌లను నేను ఎలా చూడగలను?',
      childProgressA1: '"నా పిల్లలు"కు వెళ్లి మీ పిల్లల ప్రొఫైల్‌ను ఎంచుకోండి. అక్కడ మీరు "గ్రేడ్లు" లేదా "అకాడమిక్ ప్రోగ్రెస్" విభాగంలో వారి అన్ని మార్కులు, రిపోర్ట్ కార్డులు మరియు మొత్తం పనితీరును చూడవచ్చు.',
      childProgressQ2: 'నా పిల్లల హాజరు రికార్డులను నేను ఎక్కడ చూడగలను?',
      childProgressA2: 'మీ పిల్లల ప్రొఫైల్‌లో, "హాజరు" విభాగం కోసం చూడండి. ఇక్కడ మీరు రోజువారీ, వారానికి లేదా నెలవారీ హాజరు రికార్డులను చూడవచ్చు, ఇందులో గైర్హాజరు లేదా ఆలస్య మార్కులు కూడా ఉంటాయి.',
      childProgressQ3: 'రాబోయే అసైన్‌మెంట్లు మరియు హోంవర్క్‌ను నేను ఎలా చూడాలి?',
      childProgressA3: 'మీ పిల్లల డాష్‌బోర్డ్‌లో లేదా వారి క్లాస్ పేజీలలో, సాధారణంగా అన్ని రాబోయే మరియు గత అసైన్‌మెంట్లు, గడువు తేదీలు మరియు ఉపాధ్యాయుల సూచనలతో "అసైన్‌మెంట్లు" లేదా "హోంవర్క్" విభాగం ఉంటుంది.',
      feesPayments: 'ఫీజులు & చెల్లింపులు',
      feesPaymentsQ1: 'ఆన్‌లైన్‌లో పాఠశాల ఫీజులను నేను ఎలా చెల్లించాలి?',
      feesPaymentsA1: '"ఫీజులు & చెల్లింపులు" విభాగానికి వెళ్లండి. మీరు చెల్లించాల్సిన బ్యాలెన్స్‌లు మరియు క్రెడిట్/డెబిట్ కార్డ్ లేదా బ్యాంక్ ట్రాన్స్‌ఫర్ ద్వారా ఆన్‌లైన్ చెల్లింపు కోసం ఎంపికలను చూస్తారు. మీ లావాదేవీని పూర్తి చేయడానికి సూచనలను అనుసరించండి.',
      feesPaymentsQ2: 'నా చెల్లింపు చరిత్రను నేను చూడగలనా?',
      feesPaymentsA2: 'అవును, "ఫీజులు & చెల్లింపులు" విభాగంలో, సాధారణంగా "చెల్లింపు చరిత్ర" లేదా "రసీదులు" ట్యాబ్ ఉంటుంది, అక్కడ మీరు గత లావాదేవీలన్నింటినీ చూడవచ్చు మరియు రసీదులను డౌన్‌లోడ్ చేసుకోవచ్చు.',
      communication: 'పాఠశాలతో కమ్యూనికేషన్',
      communicationQ1: 'నా పిల్లల ఉపాధ్యాయుడికి నేను ఎలా సందేశం పంపాలి?',
      communicationA1: '"సందేశాలు" లేదా "కమ్యూనికేషన్"కు వెళ్లండి. మీరు కొత్త సందేశం రాయవచ్చు, మీ పిల్లల ఉపాధ్యాయుడిని గ్రహీతగా ఎంచుకుని, మీ విచారణను పంపవచ్చు. మీరు సందేశ చరిత్రను కూడా చూడవచ్చు.',
      communicationQ2: 'పాఠశాల ప్రకటనలు మరియు నోటీసులు నేను ఎక్కడ కనుగొనగలను?',
      communicationA2: 'ముఖ్యమైన పాఠశాల-వ్యాప్త ప్రకటనలు, సర్క్యులర్లు మరియు ఈవెంట్ నోటీసులు సాధారణంగా మీ ప్రధాన డాష్‌బోర్డ్‌లో లేదా ఒక ప్రత్యేక "ప్రకటనలు" విభాగంలో ప్రదర్శించబడతాయి. దయచేసి దానిని క్రమం తప్పకుండా తనిఖీ చేయండి.',
      communicationQ3: 'నేను తల్లిదండ్రులు-ఉపాధ్యాయుల సమావేశాన్ని ఎలా షెడ్యూల్ చేయాలి?',
      communicationA3: 'మీరు ఉపాధ్యాయుడి ప్రొఫైల్ ద్వారా లేదా "కమ్యూనికేషన్" విభాగం ద్వారా సమావేశాన్ని అభ్యర్థించవచ్చు. కొన్ని సిస్టమ్‌లలో నేరుగా "సమావేశం బుక్ చేయండి" అనే ఫీచర్ ఉండవచ్చు, లేదా మీరు సమయాన్ని ఏర్పాటు చేయడానికి సందేశం పంపవలసి రావచ్చు.',
      contactTitle: 'సహాయాన్ని సంప్రదించండి',
      emailSupport: 'ఇమెయిల్ మద్దతు',
      emailDescription: 'మాకు ఇమెయిల్ పంపండి, మేము 24 గంటల్లో ప్రతిస్పందిస్తాము',
      phoneSupport: 'ఫోన్ మద్దతు',
      phoneDescription: 'పని గంటలలో మా సపోర్ట్ టీమ్‌కి కాల్ చేయండి',
      contactVia: (method) => `${method} ద్వారా సంప్రదించండి`,
      systemInfoTitle: 'సిస్టమ్ సమాచారం',
      version: 'వెర్షన్',
      lastUpdated: 'చివరిగా నవీకరించబడింది',
      browserSupport: 'బ్రౌజర్ మద్దతు',
      license: 'లైసెన్స్',
      parentEdition: 'తల్లిదండ్రుల ఎడిషన్',
    },
  };

  const t = (key, ...args) => {
    const text = content[isEnglish ? 'en' : 'te'][key];
    return typeof text === 'function' ? text(...args) : text;
  };

  const faqCategories = [
    {
      id: 'account',
      title: t('account'),
      questions: [
        { id: 'acc-1', question: t('accountQ1'), answer: t('accountA1') },
        { id: 'acc-2', question: t('accountQ2'), answer: t('accountA2') },
      ],
    },
    {
      id: 'child-progress',
      title: t('childProgress'),
      questions: [
        { id: 'cp-1', question: t('childProgressQ1'), answer: t('childProgressA1') },
        { id: 'cp-2', question: t('childProgressQ2'), answer: t('childProgressA2') },
        { id: 'cp-3', question: t('childProgressQ3'), answer: t('childProgressA3') },
      ],
    },
    {
      id: 'fees-payments',
      title: t('feesPayments'),
      questions: [
        { id: 'fp-1', question: t('feesPaymentsQ1'), answer: t('feesPaymentsA1') },
        { id: 'fp-2', question: t('feesPaymentsQ2'), answer: t('feesPaymentsA2') },
      ],
    },
    {
      id: 'communication',
      title: t('communication'),
      questions: [
        { id: 'com-1', question: t('communicationQ1'), answer: t('communicationA1') },
        { id: 'com-2', question: t('communicationQ2'), answer: t('communicationA2') },
        { id: 'com-3', question: t('communicationQ3'), answer: t('communicationA3') },
      ],
    },
  ];

  const filteredCategories = faqCategories.map((category) => ({
    ...category,
    questions: category.questions.filter(
      (q) =>
        q.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        q.answer.toLowerCase().includes(searchQuery.toLowerCase())
    ),
  })).filter((category) => category.questions.length > 0);

  const contactMethods = [
    {
      id: 'email',
      icon: <Mail size={isMobile ? 20 : 24} className="text-blue-600" />,
      title: t('emailSupport'),
      description: t('emailDescription'),
      details: 'support@schooladmin.edu',
      action: 'mailto:support@schooladmin.edu',
      contactText: t('contactVia', t('emailSupport').split(' ')[0]),
    },
    {
      id: 'phone',
      icon: <Phone size={isMobile ? 20 : 24} className="text-blue-600" />,
      title: t('phoneSupport'),
      description: t('phoneDescription'),
      details: '+1 (555) 123-4567',
      action: 'tel:+15551234567',
      contactText: t('contactVia', t('phoneSupport').split(' ')[0]),
    },
  ];

  return (
    <div className="px-0 sm:px-2 md:px-4 lg:p-6 flex flex-col gap-2 sm:gap-4 lg:gap-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div className="flex items-center gap-3">
          <HelpCircle size={isMobile ? 28 : 32} className="text-blue-600" />
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800">{t('title')}</h1>
        </div>

        <div className="relative w-full md:w-96">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search size={18} className="text-gray-400" />
          </div>
          <input
            type="text"
            placeholder={t('searchPlaceholder')}
            className="pl-10 pr-4 py-2.5 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute inset-y-0 right-0 pr-3 flex items-center"
            >
              <X size={18} className="text-gray-400 hover:text-gray-600" />
            </button>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* FAQ Section */}
        <div className="lg:col-span-2">
          <h2 className="text-xl font-semibold text-gray-800 mb-5">{t('faqTitle')}</h2>

          {filteredCategories.length > 0 ? (
            <div className="space-y-4">
              {filteredCategories.map((category) => (
                <div key={category.id} className="border border-gray-200 rounded-lg overflow-hidden shadow-sm">
                  <button
                    onClick={() => setActiveCategory(activeCategory === category.id ? null : category.id)}
                    className={`w-full flex justify-between items-center p-4 text-left font-semibold text-lg transition-all duration-300 ease-in-out ${
                      activeCategory === category.id ? 'bg-blue-50 text-blue-700' : 'bg-white text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    <span>{category.title}</span>
                    {activeCategory === category.id ? (
                      <ChevronUp size={22} className="text-blue-600" />
                    ) : (
                      <ChevronDown size={22} className="text-gray-500" />
                    )}
                  </button>

                  {activeCategory === category.id && (
                    <div className="border-t border-gray-200 divide-y divide-gray-200 bg-white shadow-inner">
                      {category.questions.map((faq) => (
                        <div key={faq.id} className="p-4 md:p-5">
                          <h3 className="font-medium text-gray-900 mb-2 text-base md:text-lg">{faq.question}</h3>
                          <p className="text-gray-700 text-sm md:text-base leading-relaxed">{faq.answer}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center bg-gray-50 rounded-lg shadow-inner">
              <p className="text-gray-500 text-lg italic">{t('noResults', searchQuery)}</p>
            </div>
          )}
        </div>

        {/* Contact Section */}
        <div>
          <h2 className="text-xl font-semibold text-gray-800 mb-5">{t('contactTitle')}</h2>
          <div className="space-y-4">
            {contactMethods.map((method) => (
              <a
                key={method.id}
                href={method.action}
                className="block border border-gray-200 rounded-lg p-5 transition-all duration-200 ease-in-out hover:border-blue-300 hover:bg-blue-50 hover:shadow-md"
                target={method.action.startsWith('http') || method.action.startsWith('mailto') ? '_blank' : '_self'}
                rel={method.action.startsWith('http') || method.action.startsWith('mailto') ? 'noopener noreferrer' : ''}
              >
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-blue-100 rounded-full flex-shrink-0">
                    {method.icon}
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900 text-lg">{method.title}</h3>
                    <p className="text-sm text-gray-600 mb-2">{method.description}</p>
                    <p className="text-base font-semibold text-blue-700">{method.details}</p>
                    <span className="inline-block mt-2 text-sm font-medium text-blue-600 hover:text-blue-800 underline">
                      {method.contactText}
                    </span>
                  </div>
                </div>
              </a>
            ))}
          </div>

          {/* System Information */}
          <div className="mt-8 border-t border-gray-200 pt-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-5">{t('systemInfoTitle')}</h2>
            <div className="bg-blue-50 rounded-lg p-5 shadow-sm">
              <div className="grid grid-cols-2 gap-y-4 gap-x-2 text-sm">
                <div>
                  <p className="text-gray-600">{t('version')}</p>
                  <p className="font-semibold text-gray-800">v2.4.1</p>
                </div>
                <div>
                  <p className="text-gray-600">{t('lastUpdated')}</p>
                  <p className="font-semibold text-gray-800">June 15, 2023</p>
                </div>
                <div>
                  <p className="text-gray-600">{t('browserSupport')}</p>
                  <p className="font-semibold text-gray-800">Chrome, Firefox, Edge</p>
                </div>
                <div>
                  <p className="text-gray-600">{t('license')}</p>
                  <p className="font-semibold text-gray-800">{t('parentEdition')}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HelpModule;
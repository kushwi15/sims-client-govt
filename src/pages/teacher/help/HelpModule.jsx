import React, { useState, useEffect } from 'react';
import { HelpCircle, Mail, Phone, ChevronDown, ChevronUp, Search, X } from 'lucide-react';
import { useLanguage } from '../../../contexts/LanguageContext';

const HelpModule = () => {
  // Custom hook for media query instead of react-responsive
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
  const { isEnglish } = useLanguage();

  const content = {
    en: {
      helpCenter: 'Teacher Help Center',
      searchPlaceholder: 'Search help articles...',
      faqTitle: 'Frequently Asked Questions',
      noResults: (query) => `No results found for "${query}". Try different keywords or contact support for assistance.`,
      contactSupport: 'Contact Support',
      emailSupport: 'Email Support',
      phoneSupport: 'Phone Support',
      contactVia: (method) => `Contact via ${method}`,
      systemInfo: 'System Information',
      version: 'Version',
      lastUpdated: 'Last Updated',
      browserSupport: 'Browser Support',
      license: 'License'
    },
    te: {
      helpCenter: 'ఉపాధ్యాయుల సహాయ కేంద్రం',
      searchPlaceholder: 'సహాయ కథనాల కోసం శోధించండి...',
      faqTitle: 'తరచుగా అడిగే ప్రశ్నలు',
      noResults: (query) => `"${query}" కోసం ఎటువంటి ఫలితాలు కనుగొనబడలేదు. విభిన్న కీలకపదాలను ప్రయత్నించండి లేదా సహాయం కోసం మద్దతును సంప్రదించండి.`,
      contactSupport: 'మద్దతును సంప్రదించండి',
      emailSupport: 'ఇమెయిల్ మద్దతు',
      phoneSupport: 'ఫోన్ మద్దతు',
      contactVia: (method) => `${method} ద్వారా సంప్రదించండి`,
      systemInfo: 'వ్యవస్థ సమాచారం',
      version: 'సంస్కరణ',
      lastUpdated: 'చివరిగా నవీకరించబడింది',
      browserSupport: 'బ్రౌజర్ మద్దతు',
      license: 'లైసెన్స్'
    }
  };

  const faqContent = {
    en: [
      {
        id: 'general',
        title: 'General Administration',
        questions: [
          {
            id: 'gen-1',
            question: 'How do I reset my password?',
            answer: 'You can reset your password by clicking on "Forgot Password" on the login module. A reset link will be sent to your registered email address. If you don\'t receive the email, please check your spam folder or contact IT support.'
          },
          {
            id: 'gen-2',
            question: 'How do I update my profile information?',
            answer: 'Navigate to your Profile Settings. You can modify personal details, contact information, and security settings. Remember to save your changes.'
          }
        ]
      },
      {
        id: 'students',
        title: 'Student Management',
        questions: [
          {
            id: 'stu-1',
            question: 'How do I view my student roster?',
            answer: 'Go to "My Classes" section. Select a class to view the full list of enrolled students, along with their basic details.'
          },
          {
            id: 'stu-2',
            question: 'How can I submit grades for my class?',
            answer: 'Navigate to "Grades" > "Submit Grades". Select the specific assignment or exam, then enter grades for each student. You can save drafts and submit final grades by the deadline.'
          },
          {
            id: 'stu-3',
            question: 'Where can I find student attendance records?',
            answer: 'Access "Attendance" from your dashboard. Select the class and date range to view attendance history for your students. You can also export these records.'
          }
        ]
      },
      {
        id: 'assignments',
        title: 'Assignment & Coursework',
        questions: [
          {
            id: 'ass-1',
            question: 'How do I create and assign new homework?',
            answer: 'Go to "Assignments" > "Create New". Fill in assignment details, attach resources, set due dates, and select the classes or individual students. Click "Assign" to publish.'
          },
          {
            id: 'ass-2',
            question: 'How do I review and provide feedback on submitted assignments?',
            answer: 'In the "Assignments" section, click on a submitted assignment. You can view the student\'s work, add comments directly, attach feedback files, and assign a grade. Use the "Save Feedback" button.'
          }
        ]
      },
      {
        id: 'attendance',
        title: 'Attendance Tracking',
        questions: [
          {
            id: 'att-1',
            question: 'How do I mark daily attendance for my class?',
            answer: 'Navigate to "Attendance" > "Mark Daily Attendance". Select your class and the current date. Mark students as present, absent, or late. The system automatically saves your entries.'
          },
          {
            id: 'att-2',
            question: 'What should I do if a student is absent with a valid reason?',
            answer: 'When marking attendance, you can select "Absent" and then provide a reason (e.g., "Sick", "Family Emergency"). This reason will be visible to administrators and parents.'
          }
        ]
      },
      {
        id: 'communication',
        title: 'Communication Tools',
        questions: [
          {
            id: 'com-1',
            question: 'How do I send messages to parents or students?',
            answer: 'Go to "Communication" > "Messages". You can compose a new message, select recipients (individual students/parents, a whole class, or specific groups), and send. You can also view message history.'
          },
          {
            id: 'com-2',
            question: 'How can I participate in class discussions?',
            answer: 'Access the "Class Discussions" forum for each of your classes. You can post new topics, reply to existing threads, and moderate discussions if you have the necessary permissions.'
          }
        ]
      }
    ],
    te: [
      {
        id: 'general',
        title: 'సాధారణ పరిపాలన',
        questions: [
          {
            id: 'gen-1',
            question: 'నా పాస్‌వర్డ్‌ను ఎలా రీసెట్ చేయాలి?',
            answer: 'మీరు లాగిన్ మాడ్యూల్‌లో "పాస్‌వర్డ్ మర్చిపోయారా" క్లిక్ చేయడం ద్వారా మీ పాస్‌వర్డ్‌ను రీసెట్ చేయవచ్చు. మీ నమోదిత ఇమెయిల్ చిరునామాకు రీసెట్ లింక్ పంపబడుతుంది. మీకు ఇమెయిల్ రాకపోతే, దయచేసి మీ స్పామ్ ఫోల్డర్‌ను తనిఖీ చేయండి లేదా IT మద్దతును సంప్రదించండి.'
          },
          {
            id: 'gen-2',
            question: 'నా ప్రొఫైల్ సమాచారాన్ని ఎలా నవీకరించాలి?',
            answer: 'మీ ప్రొఫైల్ సెట్టింగ్‌లకు నావిగేట్ చేయండి. మీరు వ్యక్తిగత వివరాలు, సంప్రదింపు సమాచారం మరియు భద్రతా సెట్టింగ్‌లను సవరించవచ్చు. మీ మార్పులను సేవ్ చేయడం మర్చిపోవద్దు.'
          }
        ]
      },
      {
        id: 'students',
        title: 'విద్యార్థి నిర్వహణ',
        questions: [
          {
            id: 'stu-1',
            question: 'నా విద్యార్థి జాబితాను నేను ఎలా చూడగలను?',
            answer: '"నా తరగతులు" విభాగానికి వెళ్ళండి. నమోదు చేసుకున్న విద్యార్థుల పూర్తి జాబితా మరియు వారి ప్రాథమిక వివరాలను చూడటానికి ఒక తరగతిని ఎంచుకోండి.'
          },
          {
            id: 'stu-2',
            question: 'నా తరగతికి గ్రేడ్‌లను నేను ఎలా సమర్పించాలి?',
            answer: '"గ్రేడ్‌లు" > "గ్రేడ్‌లను సమర్పించు" కు నావిగేట్ చేయండి. నిర్దిష్ట అసైన్‌మెంట్ లేదా పరీక్షను ఎంచుకుని, ఆపై ప్రతి విద్యార్థికి గ్రేడ్‌లను నమోదు చేయండి. మీరు డ్రాఫ్ట్‌లను సేవ్ చేయవచ్చు మరియు గడువులోపు తుది గ్రేడ్‌లను సమర్పించవచ్చు.'
          },
          {
            id: 'stu-3',
            question: 'విద్యార్థి హాజరు రికార్డులను నేను ఎక్కడ కనుగొనగలను?',
            answer: 'మీ డాష్‌బోర్డ్ నుండి "హాజరు" ను యాక్సెస్ చేయండి. మీ విద్యార్థుల హాజరు చరిత్రను చూడటానికి తరగతి మరియు తేదీ పరిధిని ఎంచుకోండి. మీరు ఈ రికార్డులను ఎగుమతి కూడా చేయవచ్చు.'
          }
        ]
      },
      {
        id: 'assignments',
        title: 'అసైన్‌మెంట్లు & కోర్స్‌వర్క్',
        questions: [
          {
            id: 'ass-1',
            question: 'నేను కొత్త హోంవర్క్‌ను ఎలా సృష్టించి, కేటాయించాలి?',
            answer: '"అసైన్‌మెంట్లు" > "కొత్తగా సృష్టించు" కు వెళ్ళండి. అసైన్‌మెంట్ వివరాలను పూరించండి, వనరులను జతచేయండి, గడువు తేదీలను సెట్ చేయండి మరియు తరగతులు లేదా వ్యక్తిగత విద్యార్థులను ఎంచుకోండి. ప్రచురించడానికి "కేటాయించు" క్లిక్ చేయండి.'
          },
          {
            id: 'ass-2',
            question: 'సమర్పించిన అసైన్‌మెంట్‌లను నేను ఎలా సమీక్షించి, ఫీడ్‌బ్యాక్ ఇవ్వాలి?',
            answer: '"అసైన్‌మెంట్లు" విభాగంలో, సమర్పించిన అసైన్‌మెంట్‌పై క్లిక్ చేయండి. మీరు విద్యార్థి పనిని చూడవచ్చు, నేరుగా వ్యాఖ్యలు జోడించవచ్చు, ఫీడ్‌బ్యాక్ ఫైళ్లను జతచేయవచ్చు మరియు గ్రేడ్ కేటాయించవచ్చు. "ఫీడ్‌బ్యాక్‌ను సేవ్ చేయి" బటన్‌ను ఉపయోగించండి.'
          }
        ]
      },
      {
        id: 'attendance',
        title: 'హాజరు ట్రాకింగ్',
        questions: [
          {
            id: 'att-1',
            question: 'నా తరగతికి రోజువారీ హాజరును నేను ఎలా గుర్తించాలి?',
            answer: '"హాజరు" > "రోజువారీ హాజరును గుర్తించు" కు నావిగేట్ చేయండి. మీ తరగతిని మరియు ప్రస్తుత తేదీని ఎంచుకోండి. విద్యార్థులను హాజరు, గైర్హాజరు లేదా ఆలస్యంగా గుర్తించండి. వ్యవస్థ మీ ఎంట్రీలను స్వయంచాలకంగా సేవ్ చేస్తుంది.'
          },
          {
            id: 'att-2',
            question: 'ఒక విద్యార్థి సరైన కారణంతో గైర్హాజరు అయితే నేను ఏమి చేయాలి?',
            answer: 'హాజరును గుర్తించేటప్పుడు, మీరు "గైర్హాజరు" ఎంచుకుని, ఆపై ఒక కారణాన్ని అందించవచ్చు (ఉదాహరణకు, "అనారోగ్యం", "కుటుంబ అత్యవసర పరిస్థితి"). ఈ కారణం నిర్వాహకులు మరియు తల్లిదండ్రులకు కనిపిస్తుంది.'
          }
        ]
      },
      {
        id: 'communication',
        title: 'కమ్యూనికేషన్ టూల్స్',
        questions: [
          {
            id: 'com-1',
            question: 'నేను తల్లిదండ్రులు లేదా విద్యార్థులకు సందేశాలను ఎలా పంపాలి?',
            answer: '"కమ్యూనికేషన్" > "సందేశాలు" కు వెళ్ళండి. మీరు కొత్త సందేశాన్ని కంపోజ్ చేయవచ్చు, గ్రహీతలను (వ్యక్తిగత విద్యార్థులు/తల్లిదండ్రులు, మొత్తం తరగతి లేదా నిర్దిష్ట సమూహాలు) ఎంచుకుని, పంపవచ్చు. మీరు సందేశ చరిత్రను కూడా చూడవచ్చు.'
          },
          {
            id: 'com-2',
            question: 'నేను తరగతి చర్చలలో ఎలా పాల్గొనగలను?',
            answer: 'మీ ప్రతి తరగతికి "క్లాస్ డిస్కషన్స్" ఫోరమ్‌ను యాక్సెస్ చేయండి. మీరు కొత్త అంశాలను పోస్ట్ చేయవచ్చు, ఇప్పటికే ఉన్న థ్రెడ్‌లకు ప్రత్యుత్తరం ఇవ్వవచ్చు మరియు మీకు అవసరమైన అనుమతులు ఉంటే చర్చలను నియంత్రించవచ్చు.'
          }
        ]
      }
    ]
  };

  const contactMethods = [
    {
      id: 'email',
      icon: <Mail size={isMobile ? 20 : 24} className="text-blue-600" />,
      title_en: 'Email Support',
      title_te: 'ఇమెయిల్ మద్దతు',
      description_en: 'Send us an email and we\'ll respond within 24 hours',
      description_te: 'మాకు ఇమెయిల్ పంపండి, మేము 24 గంటలలోపు ప్రతిస్పందిస్తాము',
      details: 'support@schooladmin.edu',
      action: 'mailto:support@schooladmin.edu'
    },
    {
      id: 'phone',
      icon: <Phone size={isMobile ? 20 : 24} className="text-blue-600" />,
      title_en: 'Phone Support',
      title_te: 'ఫోన్ మద్దతు',
      description_en: 'Call our support team during business hours',
      description_te: 'పని వేళల్లో మా మద్దతు బృందానికి కాల్ చేయండి',
      details: '+1 (555) 123-4567',
      action: 'tel:+15551234567'
    }
  ];

  const t = (key) => content[isEnglish ? 'en' : 'te'][key];

  const filteredCategories = faqContent[isEnglish ? 'en' : 'te'].map(category => ({
    ...category,
    questions: category.questions.filter(q =>
      q.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.answer.toLowerCase().includes(searchQuery.toLowerCase())
    )
  })).filter(category => category.questions.length > 0);

  return (
    <div className="px-0 sm:px-2 md:px-4 lg:p-6 flex flex-col gap-2 sm:gap-4 lg:gap-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div className="flex items-center gap-3">
          <HelpCircle size={isMobile ? 28 : 32} className="text-blue-600" />
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800">{t('helpCenter')}</h1>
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
              <p className="text-gray-500 text-lg italic">
                {t('noResults')(searchQuery)}
              </p>
            </div>
          )}
        </div>

        {/* Contact Section */}
        <div>
          <h2 className="text-xl font-semibold text-gray-800 mb-5">{t('contactSupport')}</h2>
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
                    <h3 className="font-medium text-gray-900 text-lg">{isEnglish ? method.title_en : method.title_te}</h3>
                    <p className="text-sm text-gray-600 mb-2">{isEnglish ? method.description_en : method.description_te}</p>
                    <p className="text-base font-semibold text-blue-700">{method.details}</p>
                    <span className="inline-block mt-2 text-sm font-medium text-blue-600 hover:text-blue-800 underline">
                      {t('contactVia')(isEnglish ? method.title_en.split(' ')[0] : method.title_te.split(' ')[0])}
                    </span>
                  </div>
                </div>
              </a>
            ))}
          </div>

          {/* System Information */}
          <div className="mt-8 border-t border-gray-200 pt-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-5">{t('systemInfo')}</h2>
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
                  <p className="font-semibold text-gray-800">Enterprise Edition</p>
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
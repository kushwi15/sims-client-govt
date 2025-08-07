import React, { useState, useEffect } from 'react';
import { HelpCircle, Mail, Phone, ChevronDown, ChevronUp, Search, X } from 'lucide-react';
import { useLanguage } from '../../../contexts/LanguageContext'; // Import the useLanguage hook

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
            title: 'Student Help Center',
            searchPlaceholder: 'Search help articles...',
            noResults: (query) => `No results found for "${query}". Try different keywords or contact support for assistance.`,
            faqTitle: 'Frequently Asked Questions',
            account: 'My Account & Login',
            accountQ1: 'How do I reset my password?',
            accountA1: 'You can reset your password by clicking on "Forgot Password" on the login page. A reset link will be sent to your registered school email address. If you don\'t receive the email, please check your spam folder or contact school IT support.',
            accountQ2: 'How do I update my personal information?',
            accountA2: 'Go to your "Profile Settings". You can update your contact details, emergency contacts, and other personal information. Remember to click "Save Changes" after making any edits.',
            coursesGrades: 'Courses & Grades',
            coursesGradesQ1: 'How can I view my grades for a course?',
            coursesGradesA1: 'Navigate to "My Courses" and select the specific course. You will find a "Grades" tab or section where all your scores and overall progress are listed.',
            coursesGradesQ2: 'Where can I find course materials and lecture notes?',
            coursesGradesA2: 'Within each course page, there should be a section like "Course Content" or "Materials" where teachers upload lecture slides, readings, and other resources.',
            coursesGradesQ3: 'How do I drop or add a course?',
            coursesGradesA3: 'Course enrollment changes are typically handled through the Registrar\'s office. Please contact your academic advisor or the school administration for guidance on adding or dropping courses.',
            assignments: 'Assignments & Submissions',
            assignmentsQ1: 'How do I submit an assignment online?',
            assignmentsA1: 'Go to the specific assignment within your course. There should be an "Upload Submission" or "Submit Assignment" button. Follow the instructions to attach your file(s) and confirm submission.',
            assignmentsQ2: 'Can I resubmit an assignment after the deadline?',
            assignmentsA2: 'Policies on late submissions and resubmissions vary by teacher and course. Please check the assignment instructions or contact your teacher directly to inquire about resubmission options.',
            assignmentsQ3: 'How do I view feedback on my submitted assignments?',
            assignmentsA3: 'After your teacher grades and provides feedback, you can usually find it on the same assignment page where you submitted your work. Look for comments, rubrics, or attached feedback files.',
            attendance: 'Attendance Records',
            attendanceQ1: 'How do I check my attendance record?',
            attendanceA1: 'You can view your daily and overall attendance history in the "Attendance" section of your student portal. It shows your presence, absence, and late marks.',
            attendanceQ2: 'What if there\'s an error in my attendance record?',
            attendanceA2: 'If you believe there\'s a mistake in your attendance, please contact your teacher or the school administration as soon as possible with details and any supporting documentation (e.g., doctor\'s note).',
            communication: 'Communication & Announcements',
            communicationQ1: 'How do I send a message to my teacher?',
            communicationA1: 'Most teachers can be contacted directly through the "Messages" or "Communication" section within the platform. Select "Compose New Message" and choose your teacher as the recipient.',
            communicationQ2: 'Where can I find school announcements?',
            communicationA2: 'Important school-wide and class-specific announcements are typically displayed on your dashboard or in a dedicated "Announcements" section. Make sure to check it regularly for updates.',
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
            studentEdition: 'Student Edition',
        },
        te: {
            title: 'విద్యార్థి సహాయ కేంద్రం',
            searchPlaceholder: 'సహాయ కథనాలను శోధించండి...',
            noResults: (query) => `"${query}" కోసం ఎటువంటి ఫలితాలు కనుగొనబడలేదు. వేరే కీలకపదాలను ప్రయత్నించండి లేదా సహాయం కోసం మమ్మల్ని సంప్రదించండి.`,
            faqTitle: 'తరచుగా అడిగే ప్రశ్నలు',
            account: 'నా ఖాతా & లాగిన్',
            accountQ1: 'నా పాస్‌వర్డ్‌ని ఎలా రీసెట్ చేయాలి?',
            accountA1: 'లాగిన్ పేజీలో "పాస్‌వర్డ్ మర్చిపోయారా" అనే బటన్‌ను నొక్కడం ద్వారా మీరు మీ పాస్‌వర్డ్‌ని రీసెట్ చేయవచ్చు. మీ నమోదిత పాఠశాల ఇమెయిల్ చిరునామాకు రీసెట్ లింక్ పంపబడుతుంది. మీకు ఇమెయిల్ రాకపోతే, దయచేసి మీ స్పామ్ ఫోల్డర్‌ను తనిఖీ చేయండి లేదా పాఠశాల ఐటి సపోర్ట్‌ను సంప్రదించండి.',
            accountQ2: 'నా వ్యక్తిగత సమాచారాన్ని ఎలా అప్‌డేట్ చేయాలి?',
            accountA2: 'మీ "ప్రొఫైల్ సెట్టింగ్‌లు"కు వెళ్లండి. మీరు మీ సంప్రదింపు వివరాలు, అత్యవసర సంప్రదింపులు మరియు ఇతర వ్యక్తిగత సమాచారాన్ని అప్‌డేట్ చేయవచ్చు. ఏదైనా మార్పులు చేసిన తర్వాత "మార్పులను సేవ్ చేయండి" అని నొక్కడం మర్చిపోవద్దు.',
            coursesGrades: 'కోర్సులు & గ్రేడ్లు',
            coursesGradesQ1: 'ఒక కోర్సుకి నా గ్రేడ్‌లను నేను ఎలా చూడగలను?',
            coursesGradesA1: '"నా కోర్సులు"కు వెళ్లి నిర్దిష్ట కోర్సును ఎంచుకోండి. అక్కడ మీరు "గ్రేడ్లు" ట్యాబ్ లేదా విభాగంలో మీ అన్ని మార్కులు మరియు మొత్తం పురోగతిని చూడవచ్చు.',
            coursesGradesQ2: 'కోర్సు మెటీరియల్‌లు మరియు లెక్చర్ నోట్స్ నేను ఎక్కడ కనుగొనగలను?',
            coursesGradesA2: 'ప్రతి కోర్సు పేజీలో, "కోర్సు కంటెంట్" లేదా "మెటీరియల్స్" వంటి విభాగం ఉంటుంది, ఇక్కడ ఉపాధ్యాయులు లెక్చర్ స్లైడ్‌లు, రీడింగ్‌లు మరియు ఇతర వనరులను అప్‌లోడ్ చేస్తారు.',
            coursesGradesQ3: 'ఒక కోర్సును ఎలా డ్రాప్ చేయాలి లేదా యాడ్ చేయాలి?',
            coursesGradesA3: 'కోర్సు నమోదు మార్పులు సాధారణంగా రిజిస్ట్రార్ కార్యాలయం ద్వారా నిర్వహించబడతాయి. కోర్సులను యాడ్ చేయడం లేదా డ్రాప్ చేయడం గురించి మార్గదర్శకత్వం కోసం దయచేసి మీ అకాడమిక్ సలహాదారుని లేదా పాఠశాల యాజమాన్యాన్ని సంప్రదించండి.',
            assignments: 'అసైన్‌మెంట్లు & సమర్పణలు',
            assignmentsQ1: 'నేను ఆన్‌లైన్‌లో ఒక అసైన్‌మెంట్‌ని ఎలా సమర్పించాలి?',
            assignmentsA1: 'మీ కోర్సులోని నిర్దిష్ట అసైన్‌మెంట్‌కు వెళ్లండి. అక్కడ "సమర్పణను అప్‌లోడ్ చేయండి" లేదా "అసైన్‌మెంట్‌ను సమర్పించండి" బటన్ ఉంటుంది. మీ ఫైల్‌లను జతచేయడానికి మరియు సమర్పణను నిర్ధారించడానికి సూచనలను అనుసరించండి.',
            assignmentsQ2: 'గడువు తర్వాత నేను ఒక అసైన్‌మెంట్‌ని తిరిగి సమర్పించవచ్చా?',
            assignmentsA2: 'ఆలస్య సమర్పణలు మరియు తిరిగి సమర్పణల విధానాలు ఉపాధ్యాయుడు మరియు కోర్సును బట్టి మారుతూ ఉంటాయి. దయచేసి అసైన్‌మెంట్ సూచనలను తనిఖీ చేయండి లేదా తిరిగి సమర్పణ ఎంపికల గురించి విచారించడానికి మీ ఉపాధ్యాయుడిని నేరుగా సంప్రదించండి.',
            assignmentsQ3: 'నేను నా సమర్పించిన అసైన్‌మెంట్‌లపై ఫీడ్‌బ్యాక్‌ని ఎలా చూడాలి?',
            assignmentsA3: 'మీ ఉపాధ్యాయుడు గ్రేడ్లు ఇచ్చి ఫీడ్‌బ్యాక్ అందించిన తర్వాత, మీరు మీ పనిని సమర్పించిన అదే అసైన్‌మెంట్ పేజీలో దానిని కనుగొనవచ్చు. వ్యాఖ్యలు, రూబ్రిక్‌లు లేదా జతచేయబడిన ఫీడ్‌బ్యాక్ ఫైల్‌ల కోసం చూడండి.',
            attendance: 'హాజరు రికార్డులు',
            attendanceQ1: 'నా హాజరు రికార్డును నేను ఎలా తనిఖీ చేయాలి?',
            attendanceA1: 'మీరు మీ విద్యార్థి పోర్టల్‌లోని "హాజరు" విభాగంలో మీ రోజువారీ మరియు మొత్తం హాజరు చరిత్రను చూడవచ్చు. ఇది మీ ఉనికి, గైర్హాజరు మరియు ఆలస్య మార్కులను చూపిస్తుంది.',
            attendanceQ2: 'నా హాజరు రికార్డులో ఏదైనా తప్పు ఉంటే ఏమి చేయాలి?',
            attendanceA2: 'మీ హాజరులో పొరపాటు ఉందని మీరు భావిస్తే, దయచేసి వీలైనంత త్వరగా మీ ఉపాధ్యాయుడిని లేదా పాఠశాల యాజమాన్యాన్ని సంప్రదించండి మరియు ఏదైనా సహాయక డాక్యుమెంటేషన్‌ను (ఉదా., డాక్టర్ నోట్) అందించండి.',
            communication: 'కమ్యూనికేషన్ & ప్రకటనలు',
            communicationQ1: 'నా ఉపాధ్యాయుడికి నేను ఎలా సందేశం పంపాలి?',
            communicationA1: 'చాలా మంది ఉపాధ్యాయులను ప్లాట్‌ఫారమ్‌లోని "సందేశాలు" లేదా "కమ్యూనికేషన్" విభాగం ద్వారా నేరుగా సంప్రదించవచ్చు. "కొత్త సందేశం రాయండి" అని ఎంచుకుని, మీ ఉపాధ్యాయుడిని గ్రహీతగా ఎంచుకోండి.',
            communicationQ2: 'పాఠశాల ప్రకటనలను నేను ఎక్కడ కనుగొనగలను?',
            communicationA2: 'ముఖ్యమైన పాఠశాల-వ్యాప్త మరియు తరగతి-నిర్దిష్ట ప్రకటనలు సాధారణంగా మీ డాష్‌బోర్డ్‌లో లేదా ఒక ప్రత్యేక "ప్రకటనలు" విభాగంలో ప్రదర్శించబడతాయి. నవీకరణల కోసం దానిని క్రమం తప్పకుండా తనిఖీ చేయడం నిర్ధారించుకోండి.',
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
            studentEdition: 'విద్యార్థి ఎడిషన్',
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
            ]
        },
        {
            id: 'courses-grades',
            title: t('coursesGrades'),
            questions: [
                { id: 'cg-1', question: t('coursesGradesQ1'), answer: t('coursesGradesA1') },
                { id: 'cg-2', question: t('coursesGradesQ2'), answer: t('coursesGradesA2') },
                { id: 'cg-3', question: t('coursesGradesQ3'), answer: t('coursesGradesA3') },
            ]
        },
        {
            id: 'assignments',
            title: t('assignments'),
            questions: [
                { id: 'assign-1', question: t('assignmentsQ1'), answer: t('assignmentsA1') },
                { id: 'assign-2', question: t('assignmentsQ2'), answer: t('assignmentsA2') },
                { id: 'assign-3', question: t('assignmentsQ3'), answer: t('assignmentsA3') },
            ]
        },
        {
            id: 'attendance',
            title: t('attendance'),
            questions: [
                { id: 'att-1', question: t('attendanceQ1'), answer: t('attendanceA1') },
                { id: 'att-2', question: t('attendanceQ2'), answer: t('attendanceA2') },
            ]
        },
        {
            id: 'communication',
            title: t('communication'),
            questions: [
                { id: 'com-1', question: t('communicationQ1'), answer: t('communicationA1') },
                { id: 'com-2', question: t('communicationQ2'), answer: t('communicationA2') },
            ]
        }
    ];

    const filteredCategories = faqCategories.map(category => ({
        ...category,
        questions: category.questions.filter(q =>
            q.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
            q.answer.toLowerCase().includes(searchQuery.toLowerCase())
        )
    })).filter(category => category.questions.length > 0);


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
        }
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
                            <p className="text-gray-500 text-lg italic">
                                {t('noResults', searchQuery)}
                            </p>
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
                                    <p className="font-semibold text-gray-800">{t('studentEdition')}</p>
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
import React, { useEffect, useState } from 'react';
import { BookOpen, Users, BarChart2, Briefcase, GraduationCap, ClipboardCheck, ChevronRight,
   X, Code, Cloud, Smartphone, Database, ExternalLink, Phone, Mail, MapPin } from 'lucide-react';
import Background from '../assets/landing.jpg';
import BDTS from '../assets/bdts.png';
import SIMSLogo from '../assets/sims-logo.png';
import AuthContainer from './AuthContainer';
import Preloader from './Preloader';

// Define content for both languages
const content = {
  en: {
    heroTitle: "Smart Institute Management System",
    heroSubtitle: "The all-in-one platform that simplifies administration, enhances learning, and connects your institute community.",
    heroInstitutes: "Institutes",
    heroStudents: "Students",
    heroSupport: "Support",
    getStarted: "Get Started",
    exploreFeatures: "Explore Features",
    featuresTitle: "Everything You Need in One Platform",
    featuresSubtitle: "Designed to streamline operations and enhance the educational experience for everyone.",
    featuresSectionTitle: "Powerful Features",
    studentManagementTitle: "Student Management",
    studentManagementDesc: "Comprehensive tools to manage student profiles, academic records, and behavioral tracking.",
    staffPortalTitle: "Staff Portal",
    staffPortalDesc: "Empower your faculty with grading tools, class management, and professional development tracking.",
    performanceAnalyticsTitle: "Performance Analytics",
    performanceAnalyticsDesc: "Real-time dashboards and predictive analytics to monitor and improve student outcomes.",
    admissionsSystemTitle: "Admissions System",
    admissionsSystemDesc: "Streamlined digital admissions with automated workflows and parent communication tools.",
    attendanceSchedulingTitle: "Attendance & Scheduling",
    attendanceSchedulingDesc: "Smart timetables and automated attendance with biometric and mobile check-in options.",
    parentEngagementTitle: "Parent Engagement",
    parentEngagementDesc: "Secure portals with real-time updates, messaging, and payment systems for school fees.",
    learnMore: "Learn more",
    testimonialsSectionTitle: "Trusted By Schools Worldwide",
    testimonialsTitle: "What Our Customers Say",
    testimonialsSubtitle: "Hear directly from the educators and administrators who love SIMS.",
    testimonial1: "SIMS transformed how we operate. Attendance tracking that used to take hours now happens automatically, and our parents love the real-time updates.",
    testimonial1Author: "Sarah Mitchell",
    testimonial1Role: "Principal, Greenfield Academy",
    testimonial2: "The analytics dashboard gives us insights we never had before. We've improved our graduation rates by 15% since implementing SIMS.",
    testimonial2Author: "David Johnson",
    testimonial2Role: "Superintendent, Metro School District",
    testimonial3: "As a teacher, I save at least 2 hours per week on administrative tasks. The gradebook interface is intuitive and the parent communication tools are fantastic.",
    testimonial3Author: "Emily Rodriguez",
    testimonial3Role: "Teacher, Hillside High School",
    pricingSectionTitle: "Simple Pricing",
    pricingTitle: "Flexible Plans For Every Institute",
    pricingSubtitle: "Affordable packages with enterprise-grade features for institutions of all sizes.",
    standardPlanTitle: "Standard Plan",
    standardPlanDesc: "Ideal for growing institutes seeking comprehensive features.",
    standardPlanStudents: "Up to 1,000 students",
    standardPlanFeatures: ["Advanced analytics & reporting", "Dedicated email & chat support", "Custom branding options"],
    monthly: "Monthly",
    chooseMonthly: "Choose Monthly",
    premiumPlanTitle: "Premium Plan",
    premiumPlanDesc: "Save more with our annual commitment, ideal for established institutions.",
    premiumPlanStudents: "Up to 5,000 students",
    premiumPlanFeatures: ["All Standard Plan features", "24/7 Phone & priority support", "Dedicated account manager"],
    bestValue: "Best Value",
    billedAnnually: "Billed annually",
    chooseYearly: "Choose Yearly",
    ctaTitle: "Ready to Transform Your Institute?",
    ctaSubtitle: "Join thousands of educators who are revolutionizing education with our platform. Start your free 30-day trial today - no credit card required.",
    scheduleDemo: "Schedule a Demo",
    requestDemo: "Request a Demo",
    fullName: "Full Name",
    institute: "Institute / Organization",
    email: "Email Address",
    message: "Your Message (Optional)",
    submitRequest: "Submit Request",
    bdtsTitle: "Basel Dynamic Tech Solutions",
    bdtsSubtitle: "The innovative force behind SIMS, delivering cutting-edge technology solutions for education.",
    visitWebsite: "Visit BDTS Website",
    bdtsDev: "Custom Development",
    bdtsCloud: "Cloud Solutions",
    bdtsMobile: "Mobile Apps",
    bdtsData: "Data Analytics",
    contactTitle: "Get In Touch",
    contactSubtitle: "Have questions? Our team is here to help you find the right solution.",
    phoneSupport: "Phone Support",
    phoneDesc: "Speak directly with our support team",
    emailUs: "Email Us",
    emailDesc: "Get answers to your questions",
    visitUs: "Visit Us",
    visitDesc: "Our headquarters",
    footerCompanyDesc: "The complete institute management solution for modern educational institutions.",
    product: "Product",
    features: "Features",
    pricing: "Pricing",
    integrations: "Integrations",
    updates: "Updates",
    roadmap: "Roadmap",
    resources: "Resources",
    blog: "Blog",
    guides: "Guides",
    webinars: "Webinars",
    helpCenter: "Help Center",
    apiDocs: "API Docs",
    company: "Company",
    aboutUs: "About Us",
    careers: "Careers",
    contact: "Contact",
    partners: "Partners",
    press: "Press",
    privacyPolicy: "Privacy Policy",
    termsOfService: "Terms of Service",
    cookiePolicy: "Cookie Policy",
    designedAndDeveloped: "Designed and Developed By",
    allRightsReserved: "All rights reserved"
  },
  te: {
    heroTitle: "స్మార్ట్ ఇన్‌స్టిట్యూట్ మేనేజ్‌మెంట్ సిస్టమ్",
    heroSubtitle: "అడ్మినిస్ట్రేషన్‌ను సులభతరం చేసే, అభ్యాసాన్ని మెరుగుపరిచే మరియు మీ ఇన్‌స్టిట్యూట్ కమ్యూనిటీని అనుసంధానించే ఆల్-ఇన్-వన్ ప్లాట్‌ఫారమ్.",
    heroInstitutes: "సంస్థలు",
    heroStudents: "విద్యార్థులు",
    heroSupport: "సహాయం",
    getStarted: "ప్రారంభించండి",
    exploreFeatures: "ఫీచర్‌లను అన్వేషించండి",
    featuresTitle: "మీకు కావాల్సినవన్నీ ఒకే ప్లాట్‌ఫారమ్‌లో",
    featuresSubtitle: "ప్రతి ఒక్కరికీ కార్యకలాపాలను సులభతరం చేయడానికి మరియు విద్యా అనుభవాన్ని మెరుగుపరచడానికి రూపొందించబడింది.",
    featuresSectionTitle: "శక్తివంతమైన ఫీచర్లు",
    studentManagementTitle: "విద్యార్థి నిర్వహణ",
    studentManagementDesc: "విద్యార్థి ప్రొఫైల్‌లు, విద్యా రికార్డులు మరియు ప్రవర్తనా ట్రాకింగ్‌ను నిర్వహించడానికి సమగ్ర సాధనాలు.",
    staffPortalTitle: "సిబ్బంది పోర్టల్",
    staffPortalDesc: "గ్రేడింగ్ సాధనాలు, క్లాస్ నిర్వహణ మరియు వృత్తిపరమైన అభివృద్ధి ట్రాకింగ్‌తో మీ అధ్యాపకులకు అధికారం ఇవ్వండి.",
    performanceAnalyticsTitle: "పనితీరు విశ్లేషణలు",
    performanceAnalyticsDesc: "విద్యార్థి ఫలితాలను పర్యవేక్షించడానికి మరియు మెరుగుపరచడానికి రియల్-టైమ్ డాష్‌బోర్డ్‌లు మరియు ప్రిడిక్టివ్ అనలిటిక్స్.",
    admissionsSystemTitle: "ప్రవేశ వ్యవస్థ",
    admissionsSystemDesc: "ఆటోమేటెడ్ వర్క్‌ఫ్లోలు మరియు పేరెంట్ కమ్యూనికేషన్ టూల్స్‌తో డిజిటల్ ప్రవేశాలను సులభతరం చేయడం.",
    attendanceSchedulingTitle: "హాజరు & షెడ్యూలింగ్",
    attendanceSchedulingDesc: "బయోమెట్రిక్ మరియు మొబైల్ చెక్-ఇన్ ఎంపికలతో స్మార్ట్ టైమ్‌టేబుల్స్ మరియు ఆటోమేటెడ్ హాజరు.",
    parentEngagementTitle: "తల్లిదండ్రుల భాగస్వామ్యం",
    parentEngagementDesc: "రియల్-టైమ్ అప్‌డేట్‌లు, మెసేజింగ్ మరియు పాఠశాల ఫీజుల కోసం చెల్లింపు వ్యవస్థలతో సురక్షిత పోర్టల్‌లు.",
    learnMore: "మరింత తెలుసుకోండి",
    testimonialsSectionTitle: "ప్రపంచవ్యాప్తంగా పాఠశాలలచే విశ్వసించబడింది",
    testimonialsTitle: "మా కస్టమర్‌లు ఏమి చెబుతున్నారు",
    testimonialsSubtitle: "SIMS ను ఇష్టపడే విద్యావేత్తలు మరియు నిర్వాహకుల నుండి నేరుగా వినండి.",
    testimonial1: "SIMS మా కార్యకలాపాలను మార్చేసింది. గంటలు పట్టే హాజరు ట్రాకింగ్ ఇప్పుడు ఆటోమేటిక్‌గా జరుగుతుంది, మరియు మా తల్లిదండ్రులు రియల్-టైమ్ అప్‌డేట్‌లను ఇష్టపడుతున్నారు.",
    testimonial1Author: "సారా మిచెల్",
    testimonial1Role: "ప్రిన్సిపల్, గ్రీన్‌ఫీల్డ్ అకాడమీ",
    testimonial2: "అనలిటిక్స్ డాష్‌బోర్డ్ మాకు ఇంతకు ముందు లేని అంతర్దృష్టులను ఇస్తుంది. SIMS ను అమలు చేసినప్పటి నుండి మేము మా గ్రాడ్యుయేషన్ రేట్లను 15% మెరుగుపరిచాము.",
    testimonial2Author: "డేవిడ్ జాన్సన్",
    testimonial2Role: "సూపరింటెండెంట్, మెట్రో స్కూల్ డిస్ట్రిక్ట్",
    testimonial3: "ఒక ఉపాధ్యాయుడిగా, నేను పరిపాలనా పనులపై వారానికి కనీసం 2 గంటలు ఆదా చేస్తాను. గ్రేడ్‌బుక్ ఇంటర్‌ఫేస్ స్పష్టంగా ఉంది మరియు తల్లిదండ్రుల కమ్యూనికేషన్ టూల్స్ అద్భుతంగా ఉన్నాయి.",
    testimonial3Author: "ఎమిలీ రోడ్రిగ్జ్",
    testimonial3Role: "ఉపాధ్యాయురాలు, హిల్ సైడ్ హై స్కూల్",
    pricingSectionTitle: "సులభమైన ధరలు",
    pricingTitle: "ప్రతి ఇన్‌స్టిట్యూట్‌కు అనువైన ప్లాన్‌లు",
    pricingSubtitle: "అన్ని పరిమాణాల సంస్థలకు ఎంటర్‌ప్రైజ్-గ్రేడ్ ఫీచర్లతో సరసమైన ప్యాకేజీలు.",
    standardPlanTitle: "ప్రామాణిక ప్లాన్",
    standardPlanDesc: "సమగ్ర ఫీచర్లను కోరుకునే అభివృద్ధి చెందుతున్న ఇన్‌స్టిట్యూట్‌లకు అనువైనది.",
    standardPlanStudents: "1,000 మంది విద్యార్థుల వరకు",
    standardPlanFeatures: ["అధునాతన విశ్లేషణలు & నివేదన", "ప్రత్యేకమైన ఇమెయిల్ & చాట్ సపోర్ట్", "అనుకూల బ్రాండింగ్ ఎంపికలు"],
    monthly: "నెలవారీ",
    chooseMonthly: "నెలవారీ ఎంచుకోండి",
    premiumPlanTitle: "ప్రీమియం ప్లాన్",
    premiumPlanDesc: "మా వార్షిక నిబద్ధతతో మరింత ఆదా చేసుకోండి, స్థాపించబడిన సంస్థలకు అనువైనది.",
    premiumPlanStudents: "5,000 మంది విద్యార్థుల వరకు",
    premiumPlanFeatures: ["అన్ని ప్రామాణిక ప్లాన్ ఫీచర్లు", "24/7 ఫోన్ & ప్రాధాన్యత సపోర్ట్", "ప్రత్యేక ఖాతా మేనేజర్"],
    bestValue: "ఉత్తమ విలువ",
    billedAnnually: "వార్షికంగా బిల్ చేయబడుతుంది",
    chooseYearly: "వార్షికంగా ఎంచుకోండి",
    ctaTitle: "మీ ఇన్‌స్టిట్యూట్‌ను మార్చడానికి సిద్ధంగా ఉన్నారా?",
    ctaSubtitle: "మా ప్లాట్‌ఫారంతో విద్యలో విప్లవాత్మక మార్పులు తెస్తున్న వేలాది మంది విద్యావేత్తలతో చేరండి. ఈరోజే మీ ఉచిత 30-రోజుల ట్రయల్‌ను ప్రారంభించండి - క్రెడిట్ కార్డ్ అవసరం లేదు.",
    scheduleDemo: "ఒక డెమోను షెడ్యూల్ చేయండి",
    requestDemo: "ఒక డెమోను అభ్యర్థించండి",
    fullName: "పూర్తి పేరు",
    institute: "ఇన్‌స్టిట్యూట్ / సంస్థ",
    email: "ఇమెయిల్ చిరునామా",
    message: "మీ సందేశం (ఐచ్ఛికం)",
    submitRequest: "అభ్యర్థనను సమర్పించండి",
    bdtsTitle: "బాసెల్ డైనమిక్ టెక్ సొల్యూషన్స్",
    bdtsSubtitle: "విద్య కోసం అత్యాధునిక సాంకేతిక పరిష్కారాలను అందిస్తూ, SIMS వెనుక ఉన్న వినూత్న శక్తి.",
    visitWebsite: "BDTS వెబ్‌సైట్‌ను సందర్శించండి",
    bdtsDev: "కస్టమ్ డెవలప్‌మెంట్",
    bdtsCloud: "క్లౌడ్ సొల్యూషన్స్",
    bdtsMobile: "మొబైల్ యాప్స్",
    bdtsData: "డేటా అనలిటిక్స్",
    contactTitle: "మమ్మల్ని సంప్రదించండి",
    contactSubtitle: "ఏమైనా ప్రశ్నలు ఉన్నాయా? సరైన పరిష్కారాన్ని కనుగొనడానికి మా బృందం మీకు సహాయం చేస్తుంది.",
    phoneSupport: "ఫోన్ సహాయం",
    phoneDesc: "మా సపోర్ట్ టీమ్‌తో నేరుగా మాట్లాడండి",
    emailUs: "మాకు ఇమెయిల్ చేయండి",
    emailDesc: "మీ ప్రశ్నలకు సమాధానాలు పొందండి",
    visitUs: "మమ్మల్ని సందర్శించండి",
    visitDesc: "మా ప్రధాన కార్యాలయం",
    footerCompanyDesc: "ఆధునిక విద్యా సంస్థల కోసం పూర్తి ఇన్‌స్టిట్యూట్ నిర్వహణ పరిష్కారం.",
    product: "ఉత్పత్తి",
    features: "ఫీచర్లు",
    pricing: "ధరలు",
    integrations: "అనుసంధానాలు",
    updates: "నవీకరణలు",
    roadmap: "రోడ్‌మ్యాప్",
    resources: "వనరులు",
    blog: "బ్లాగ్",
    guides: "గైడ్‌లు",
    webinars: "వెబ్‌నార్‌లు",
    helpCenter: "సహాయ కేంద్రం",
    apiDocs: "API డాక్యుమెంటేషన్",
    company: "కంపెనీ",
    aboutUs: "మా గురించి",
    careers: "ఉద్యోగాలు",
    contact: "సంప్రదించండి",
    partners: "భాగస్వాములు",
    press: "పత్రికా",
    privacyPolicy: "గోప్యతా విధానం",
    termsOfService: "సేవా నిబంధనలు",
    cookiePolicy: "కుకీ విధానం",
    designedAndDeveloped: "డిజైన్ చేసి మరియు అభివృద్ధి చేసింది",
    allRightsReserved: "అన్ని హక్కులు రిజర్వ్ చేయబడ్డాయి."
  },
};

const LandingPage = () => {
  const [isNavbarSolid, setIsNavbarSolid] = useState(false);
  const [isDemoModalOpen, setIsDemoModalOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isEnglish, setIsEnglish] = useState(false);

  const t = (key) => content[isEnglish ? 'en' : 'te'][key] || key;

  useEffect(() => {
    const backgroundImage = new Image();
    backgroundImage.src = Background;
    backgroundImage.onload = () => {
      setTimeout(() => {
        setIsLoading(false);
      }, 1500);
    };

    const handleScroll = () => {
      if (window.scrollY > 50) {
        setIsNavbarSolid(true);
      } else {
        setIsNavbarSolid(false);
      }

      if (window.scrollY > 300) {
        setShowScrollButton(true);
      } else {
        setShowScrollButton(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLoginClick = (e) => {
    e.preventDefault();
    setIsLoginModalOpen(true);
  };

  const closeLoginModal = () => {
    setIsLoginModalOpen(false);
  };

  const toggleLanguage = () => {
    setIsEnglish(!isEnglish);
  };

  return (
    <>
      {isLoading && <Preloader />}

      <div className={`min-h-screen bg-gray-50 font-sans antialiased text-gray-800 relative ${isLoading ? 'hidden' : ''}`}>
        {/* Floating Navbar */}
        <nav className={`fixed top-0 left-0 right-0 z-50 p-4 sm:p-6 md:p-8 flex justify-between items-center transition-all duration-300 ${isNavbarSolid ? 'backdrop-blur-md bg-white/80 shadow-lg' : 'bg-transparent'}`}>
          <div className="flex items-center space-x-2">
            <img src={SIMSLogo} alt="SIMS Logo" className="h-10 w-auto animate-fade-in-down" />
          </div>

          {/* Language Toggle Button */}
          <div className="flex items-center space-x-4">
            <button
              onClick={toggleLanguage}
              className="relative flex w-20 h-10 rounded-full bg-gray-200 transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
            >
              {/* Sliding background indicator */}
              <span
                className={`absolute left-0 top-0 h-full w-1/2 rounded-full bg-indigo-600 transition-transform duration-300 ease-in-out ${isEnglish ? 'translate-x-0' : 'translate-x-full'}`}
              ></span>

              {/* English text (left) */}
              <span
                className={`relative z-10 flex h-full w-1/2 items-center justify-center font-bold text-lg transition-colors duration-300 ${isEnglish ? 'text-white' : 'text-gray-700'}`}
              >
                En
              </span>

              {/* Telugu text (right) */}
              <span
                className={`relative z-10 flex h-full w-1/2 items-center justify-center font-bold text-lg transition-colors duration-300 ${isEnglish ? 'text-gray-700' : 'text-white'}`}
              >
                తె
              </span>
            </button>
          </div>
        </nav>

        {/* Hero Section */}
        <header
          className="relative h-screen flex items-center justify-center text-center px-4 overflow-hidden"
          style={{
            backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.3), rgba(0, 0, 0, 0.5)), url(${Background})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
          }}
        >
          <div className="relative z-20 flex flex-col items-center max-w-4xl mx-auto">
              <img src={SIMSLogo} alt="SIMS Logo" className="h-36 w-auto animate-fade-in-down" />
            <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold leading-tight mb-6 tracking-tight bg-gradient-to-r from-white to-gray-200 bg-clip-text text-transparent animate-fade-in-up delay-100">
              {t('heroTitle')}
            </h1>

            <p className="text-xl sm:text-2xl text-gray-200 mb-10 max-w-2xl animate-fade-in-up delay-200">
              The <strong>all-in-one platform</strong> {t('heroSubtitle')}
            </p>

            <div className="flex flex-col sm:flex-row gap-4 animate-fade-in-up delay-300">
              <button
                onClick={handleLoginClick}
                className="px-6 py-3 sm:px-8 sm:py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-full font-bold text-base sm:text-lg shadow-xl hover:shadow-indigo-400/50 transition-all duration-300 hover:scale-[1.02] flex items-center justify-center group w-full sm:w-auto"
              >
                {t('getStarted')} <ChevronRight className="ml-2 group-hover:translate-x-1 transition-transform" />
              </button>
              <a
                href="#features"
                className="px-6 py-3 sm:px-8 sm:py-4 bg-transparent border-2 border-white text-white rounded-full font-bold text-base sm:text-lg hover:bg-white/10 transition-all duration-300 flex items-center justify-center w-full sm:w-auto"
              >
                {t('exploreFeatures')}
              </a>
            </div>

            <div className="flex justify-center items-stretch gap-2 sm:gap-3 md:gap-4 mt-6 animate-fade-in-up delay-400">
              <div className="flex-1 max-w-[180px] backdrop-blur-sm bg-white/10 p-3 sm:p-4 rounded-xl border border-white/20 transform hover:scale-105 transition-transform duration-200 flex flex-col items-center justify-center">
                <p className="text-2xl sm:text-3xl font-bold text-white">500+</p>
                <p className="text-xs sm:text-sm md:text-base text-gray-200 text-center">{t('heroInstitutes')}</p>
              </div>

              <div className="flex-1 max-w-[180px] backdrop-blur-sm bg-white/10 p-3 sm:p-4 rounded-xl border border-white/20 transform hover:scale-105 transition-transform duration-200 flex flex-col items-center justify-center">
                <p className="text-2xl sm:text-3xl font-bold text-white">1M+</p>
                <p className="text-xs sm:text-sm md:text-base text-gray-200 text-center">{t('heroStudents')}</p>
              </div>

              <div className="flex-1 max-w-[180px] backdrop-blur-sm bg-white/10 p-3 sm:p-4 rounded-xl border border-white/20 transform hover:scale-105 transition-transform duration-200 flex flex-col items-center justify-center">
                <p className="text-2xl sm:text-3xl font-bold text-white">24/7</p>
                <p className="text-xs sm:text-sm md:text-base text-gray-200 text-center">{t('heroSupport')}</p>
              </div>
            </div>
          </div>
        </header>

        {/* Features Section */}
        <section id="features" className="py-20 px-6 bg-white">
          <div className="px-0 sm:px-2 md:px-4 lg:p-6 flex flex-col gap-2 sm:gap-4 lg:gap-8">
            <div className="text-center mb-16">
              <span className="inline-block px-4 py-2 bg-indigo-100 text-indigo-600 rounded-full font-medium mb-4 animate-fade-in">
                {t('featuresSectionTitle')}
              </span>
              <h2 className="text-4xl font-extrabold text-gray-900 mb-4 animate-fade-in delay-100">
                {t('featuresTitle')}
              </h2>
              <p className="text-xl text-gray-600 max-w-2xl mx-auto animate-fade-in delay-200">
                {t('featuresSubtitle')}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {/* Feature Card 1 */}
              <div className="group relative overflow-hidden bg-white rounded-2xl shadow-xl border border-gray-100 hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 animate-fade-in-up">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-100 to-purple-100 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <div className="relative p-8">
                  <div className="w-16 h-16 bg-indigo-500 rounded-xl flex items-center justify-center mb-6 text-white transform group-hover:scale-110 transition-transform duration-300">
                    <BookOpen size={32} />
                  </div>
                  <h3 className="text-2xl font-bold mb-3 text-gray-900">{t('studentManagementTitle')}</h3>
                  <p className="text-gray-700">
                    {t('studentManagementDesc')}
                  </p>
                  <div className="mt-6">
                    <a href="#" className="inline-flex items-center text-indigo-600 font-medium group-hover:text-indigo-800 transition-colors">
                      {t('learnMore')} <ChevronRight className="ml-1 h-4 w-4 transform group-hover:translate-x-1 transition-transform" />
                    </a>
                  </div>
                </div>
              </div>

              {/* Feature Card 2 */}
              <div className="group relative overflow-hidden bg-white rounded-2xl shadow-xl border border-gray-100 hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 animate-fade-in-up delay-100">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-100 to-cyan-100 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <div className="relative p-8">
                  <div className="w-16 h-16 bg-blue-500 rounded-xl flex items-center justify-center mb-6 text-white transform group-hover:scale-110 transition-transform duration-300">
                    <Users size={32} />
                  </div>
                  <h3 className="text-2xl font-bold mb-3 text-gray-900">{t('staffPortalTitle')}</h3>
                  <p className="text-gray-700">
                    {t('staffPortalDesc')}
                  </p>
                  <div className="mt-6">
                    <a href="#" className="inline-flex items-center text-blue-600 font-medium group-hover:text-blue-800 transition-colors">
                      {t('learnMore')} <ChevronRight className="ml-1 h-4 w-4 transform group-hover:translate-x-1 transition-transform" />
                    </a>
                  </div>
                </div>
              </div>

              {/* Feature Card 3 */}
              <div className="group relative overflow-hidden bg-white rounded-2xl shadow-xl border border-gray-100 hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 animate-fade-in-up delay-200">
                <div className="absolute inset-0 bg-gradient-to-br from-red-100 to-pink-100 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <div className="relative p-8">
                  <div className="w-16 h-16 bg-red-500 rounded-xl flex items-center justify-center mb-6 text-white transform group-hover:scale-110 transition-transform duration-300">
                    <BarChart2 size={32} />
                  </div>
                  <h3 className="text-2xl font-bold mb-3 text-gray-900">{t('performanceAnalyticsTitle')}</h3>
                  <p className="text-gray-700">
                    {t('performanceAnalyticsDesc')}
                  </p>
                  <div className="mt-6">
                    <a href="#" className="inline-flex items-center text-red-600 font-medium group-hover:text-red-800 transition-colors">
                      {t('learnMore')} <ChevronRight className="ml-1 h-4 w-4 transform group-hover:translate-x-1 transition-transform" />
                    </a>
                  </div>
                </div>
              </div>

              {/* Feature Card 4 */}
              <div className="group relative overflow-hidden bg-white rounded-2xl shadow-xl border border-gray-100 hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 animate-fade-in-up delay-300">
                <div className="absolute inset-0 bg-gradient-to-br from-green-100 to-teal-100 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <div className="relative p-8">
                  <div className="w-16 h-16 bg-green-500 rounded-xl flex items-center justify-center mb-6 text-white transform group-hover:scale-110 transition-transform duration-300">
                    <Briefcase size={32} />
                  </div>
                  <h3 className="text-2xl font-bold mb-3 text-gray-900">{t('admissionsSystemTitle')}</h3>
                  <p className="text-gray-700">
                    {t('admissionsSystemDesc')}
                  </p>
                  <div className="mt-6">
                    <a href="#" className="inline-flex items-center text-green-600 font-medium group-hover:text-green-800 transition-colors">
                      {t('learnMore')} <ChevronRight className="ml-1 h-4 w-4 transform group-hover:translate-x-1 transition-transform" />
                    </a>
                  </div>
                </div>
              </div>

              {/* Feature Card 5 */}
              <div className="group relative overflow-hidden bg-white rounded-2xl shadow-xl border border-gray-100 hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 animate-fade-in-up delay-400">
                <div className="absolute inset-0 bg-gradient-to-br from-orange-100 to-amber-100 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <div className="relative p-8">
                  <div className="w-16 h-16 bg-orange-500 rounded-xl flex items-center justify-center mb-6 text-white transform group-hover:scale-110 transition-transform duration-300">
                    <ClipboardCheck size={32} />
                  </div>
                  <h3 className="text-2xl font-bold mb-3 text-gray-900">{t('attendanceSchedulingTitle')}</h3>
                  <p className="text-gray-700">
                    {t('attendanceSchedulingDesc')}
                  </p>
                  <div className="mt-6">
                    <a href="#" className="inline-flex items-center text-orange-600 font-medium group-hover:text-orange-800 transition-colors">
                      {t('learnMore')} <ChevronRight className="ml-1 h-4 w-4 transform group-hover:translate-x-1 transition-transform" />
                    </a>
                  </div>
                </div>
              </div>

              {/* Feature Card 6 */}
              <div className="group relative overflow-hidden bg-white rounded-2xl shadow-xl border border-gray-100 hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 animate-fade-in-up delay-500">
                <div className="absolute inset-0 bg-gradient-to-br from-purple-100 to-violet-100 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <div className="relative p-8">
                  <div className="w-16 h-16 bg-purple-500 rounded-xl flex items-center justify-center mb-6 text-white transform group-hover:scale-110 transition-transform duration-300">
                    <BookOpen size={32} />
                  </div>
                  <h3 className="text-2xl font-bold mb-3 text-gray-900">{t('parentEngagementTitle')}</h3>
                  <p className="text-gray-700">
                    {t('parentEngagementDesc')}
                  </p>
                  <div className="mt-6">
                    <a href="#" className="inline-flex items-center text-purple-600 font-medium group-hover:text-purple-800 transition-colors">
                      {t('learnMore')} <ChevronRight className="ml-1 h-4 w-4 transform group-hover:translate-x-1 transition-transform" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Testimonials Section */}
        <section className="py-20 px-6 bg-gray-50">
          <div className="px-0 sm:px-2 md:px-4 lg:p-6 flex flex-col gap-2 sm:gap-4 lg:gap-8">
            <div className="text-center mb-16">
              <span className="inline-block px-4 py-2 bg-indigo-100 text-indigo-600 rounded-full font-medium mb-4 animate-fade-in">
                {t('testimonialsSectionTitle')}
              </span>
              <h2 className="text-4xl font-extrabold text-gray-900 mb-4 animate-fade-in delay-100">
                {t('testimonialsTitle')}
              </h2>
              <p className="text-xl text-gray-600 max-w-2xl mx-auto animate-fade-in delay-200">
                {t('testimonialsSubtitle')}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Testimonial 1 */}
              <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100 transform hover:scale-105 transition-transform duration-300 animate-fade-in-up">
                <div className="flex items-center mb-4">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <svg key={star} className="w-5 h-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <p className="text-gray-700 mb-6 italic">
                  "{t('testimonial1')}"
                </p>
                <div className="flex items-center">
                  <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center mr-4 text-indigo-600 font-bold text-lg border border-indigo-200">
                    SM
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900">{t('testimonial1Author')}</h4>
                    <p className="text-gray-600 text-sm">{t('testimonial1Role')}</p>
                  </div>
                </div>
              </div>

              {/* Testimonial 2 */}
              <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100 transform hover:scale-105 transition-transform duration-300 animate-fade-in-up delay-100">
                <div className="flex items-center mb-4">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <svg key={star} className="w-5 h-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <p className="text-gray-700 mb-6 italic">
                  "{t('testimonial2')}"
                </p>
                <div className="flex items-center">
                  <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center mr-4 text-blue-600 font-bold text-lg border border-blue-200">
                    DJ
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900">{t('testimonial2Author')}</h4>
                    <p className="text-gray-600 text-sm">{t('testimonial2Role')}</p>
                  </div>
                </div>
              </div>

              {/* Testimonial 3 */}
              <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100 transform hover:scale-105 transition-transform duration-300 animate-fade-in-up delay-200">
                <div className="flex items-center mb-4">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <svg key={star} className="w-5 h-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <p className="text-gray-700 mb-6 italic">
                  "{t('testimonial3')}"
                </p>
                <div className="flex items-center">
                  <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center mr-4 text-purple-600 font-bold text-lg border border-purple-200">
                    ER
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900">{t('testimonial3Author')}</h4>
                    <p className="text-gray-600 text-sm">{t('testimonial3Role')}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section className="py-20 px-6 bg-white">
          <div className="px-0 sm:px-2 md:px-4 lg:p-6 flex flex-col gap-2 sm:gap-4 lg:gap-8">
            <div className="text-center mb-16">
              <span className="inline-block px-4 py-2 bg-indigo-100 text-indigo-600 rounded-full font-medium mb-4 animate-fade-in">
                {t('pricingSectionTitle')}
              </span>
              <h2 className="text-4xl font-extrabold text-gray-900 mb-4 animate-fade-in delay-100">
                {t('pricingTitle')}
              </h2>
              <p className="text-xl text-gray-600 max-w-2xl mx-auto animate-fade-in delay-200">
                {t('pricingSubtitle')}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
              {/* Monthly Plan */}
              <div className="relative bg-gray-50 rounded-2xl p-8 border border-gray-200 hover:border-indigo-300 transition-all duration-300 transform hover:-translate-y-1 group animate-fade-in-up">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">{t('standardPlanTitle')}</h3>
                <p className="text-gray-600 mb-6">{t('standardPlanDesc')}</p>
                <div className="mb-8">
                  <span className="text-5xl font-extrabold text-gray-900">₹X0,000</span>
                  <span className="text-gray-600">/{t('monthly')}</span>
                </div>
                <ul className="space-y-3 mb-8">
                  <li className="flex items-center">
                    <svg className="w-5 h-5 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                    </svg>
                    <span>{t('standardPlanStudents')}</span>
                  </li>
                  {t('standardPlanFeatures').map((feature, index) => (
                    <li key={index} className="flex items-center">
                      <svg className="w-5 h-5 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                      </svg>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <button className="w-full py-3 px-6 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors duration-300">
                  {t('chooseMonthly')}
                </button>
              </div>

              {/* Yearly Plan - Highlighted */}
              <div className="relative bg-white rounded-2xl p-8 border-2 border-indigo-500 shadow-xl transform scale-105 z-10 animate-fade-in-up delay-100">
                <div className="absolute top-0 right-0 bg-indigo-600 text-white px-4 py-1 rounded-bl-lg rounded-tr-lg text-sm font-medium">
                  {t('bestValue')}
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">{t('premiumPlanTitle')}</h3>
                <p className="text-gray-600 mb-6">{t('premiumPlanDesc')}</p>
                <div className="mb-8">
                  <span className="text-5xl font-extrabold text-gray-900">₹X,000</span>
                  <span className="text-gray-600">/{t('monthly')}</span>
                  <p className="text-sm text-gray-500 mt-1">{t('billedAnnually')} (₹XX,000)</p>
                </div>
                <ul className="space-y-3 mb-8">
                  <li className="flex items-center">
                    <svg className="w-5 h-5 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                    </svg>
                    <span>{t('premiumPlanStudents')}</span>
                  </li>
                  {t('premiumPlanFeatures').map((feature, index) => (
                    <li key={index} className="flex items-center">
                      <svg className="w-5 h-5 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                      </svg>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <button className="w-full py-3 px-6 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg font-medium hover:from-indigo-700 hover:to-purple-700 transition-colors duration-300 shadow-lg">
                  {t('chooseYearly')}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 px-6 bg-gradient-to-br from-indigo-600 to-purple-700 text-white">
          <div className="container mx-auto text-center">
            <h2 className="text-4xl font-extrabold mb-6 animate-fade-in">{t('ctaTitle')}</h2>
            <p className="text-xl opacity-90 mb-10 max-w-3xl mx-auto animate-fade-in delay-100">
              {t('ctaSubtitle')}
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4 animate-fade-in-up delay-200">
              <button
                onClick={() => setIsDemoModalOpen(true)}
                className="px-10 py-4 bg-transparent border-2 border-white text-white rounded-full font-bold text-lg hover:bg-white/10 transition-all duration-300"
              >
                {t('scheduleDemo')}
              </button>
            </div>
          </div>
        </section>

        {/* Demo Request Modal */}
        {isDemoModalOpen && (
          <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50">
            <div className="bg-white rounded-xl shadow-2xl p-8 w-full max-w-md relative animate-zoom-in">
              <button
                onClick={() => setIsDemoModalOpen(false)}
                className="absolute top-4 right-4 text-gray-500 hover:text-gray-800 transition-colors"
              >
                <X size={24} />
              </button>
              <h3 className="text-3xl font-bold text-gray-900 mb-6 text-center">{t('requestDemo')}</h3>
              <form className="space-y-4 sm:space-y-5">
                <div>
                  <label htmlFor="name" className="block text-gray-700 text-sm font-medium mb-2">
                    {t('fullName')}
                  </label>
                  <input
                    type="text"
                    id="name"
                    className="w-full px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors"
                    placeholder={t('fullName')}
                  />
                </div>
                <div>
                  <label htmlFor="institute" className="block text-gray-700 text-sm font-medium mb-2">
                    {t('institute')}
                  </label>
                  <input
                    type="text"
                    id="institute"
                    className="w-full px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors"
                    placeholder="e.g., Springdale Institute"
                  />
                </div>
                <div>
                  <label htmlFor="email" className="block text-gray-700 text-sm font-medium mb-2">
                    {t('email')}
                  </label>
                  <input
                    type="email"
                    id="email"
                    className="w-full px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors"
                    placeholder="you@example.com"
                  />
                </div>
                <div>
                  <label htmlFor="message" className="block text-gray-700 text-sm font-medium mb-2">
                    {t('message')}
                  </label>
                  <textarea
                    id="message"
                    rows="4"
                    className="w-full px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors"
                    placeholder="Tell us about your needs..."
                  ></textarea>
                </div>
                <button
                  type="submit"
                  className="w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg font-bold text-base sm:text-lg hover:from-indigo-700 hover:to-purple-700 transition-all duration-300 shadow-md hover:shadow-lg"
                >
                  {t('submitRequest')}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Login/Forgot Password Modal */}
        {isLoginModalOpen && (
          <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50">
            <div className="bg-white rounded-xl shadow-2xl p-8 w-full max-w-sm relative animate-zoom-in">
              <button
                onClick={closeLoginModal}
                className="absolute top-4 right-4 text-gray-500 hover:text-gray-800 transition-colors"
              >
                <X size={24} />
              </button>
              <AuthContainer onClose={closeLoginModal} />
            </div>
          </div>
        )}

        {/* BDTS Promotion Section */}
        <section className="py-16 px-6 bg-gray-800 text-white">
          <div className="container mx-auto">
            <div className="flex flex-col md:flex-row items-center justify-between max-w-6xl mx-auto">
              <div className="md:w-1/2 mb-8 md:mb-0">
                <div className="flex items-center mb-6">
                  <img src={BDTS} alt="BDTS Logo" className="h-12 w-auto mr-4" />
                  <h2 className="text-2xl font-bold">{t('bdtsTitle')}</h2>
                </div>
                <p className="text-lg text-gray-300 mb-6">
                  {t('bdtsSubtitle')}
                </p>
                <a 
                  href="https://baseldtsolutions.com" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center px-6 py-3 bg-indigo-600 hover:bg-indigo-700 rounded-lg font-medium transition-colors duration-300"
                >
                  {t('visitWebsite')} <ExternalLink className="ml-2 h-4 w-4" />
                </a>
              </div>
              <div className="md:w-1/2 grid grid-cols-2 gap-6">
                {[
                  { icon: <Code size={24} className="text-indigo-400" />, text: t('bdtsDev') },
                  { icon: <Cloud size={24} className="text-blue-400" />, text: t('bdtsCloud') },
                  { icon: <Smartphone size={24} className="text-green-400" />, text: t('bdtsMobile') },
                  { icon: <Database size={24} className="text-purple-400" />, text: t('bdtsData') }
                ].map((item, index) => (
                  <div key={index} className="flex items-center">
                    <div className="mr-3">
                      {item.icon}
                    </div>
                    <span className="text-gray-300">{item.text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Contact Section */}
        <section className="py-20 px-6 bg-white">
          <div className="container mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-extrabold text-gray-900 mb-4">{t('contactTitle')}</h2>
              <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                {t('contactSubtitle')}
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
              <div className="bg-gray-50 p-8 rounded-xl text-center">
                <div className="flex justify-center mb-4">
                  <Phone size={48} className="text-indigo-600" />
                </div>
                <h3 className="text-xl font-bold mb-2">{t('phoneSupport')}</h3>
                <p className="text-gray-600 mb-4">{t('phoneDesc')}</p>
                <a href="tel:+18005551234" className="text-indigo-600 font-medium hover:underline">+1 (800) 555-1234</a>
              </div>
              
              <div className="bg-gray-50 p-8 rounded-xl text-center">
                <div className="flex justify-center mb-4">
                  <Mail size={48} className="text-indigo-600" />
                </div>
                <h3 className="text-xl font-bold mb-2">{t('emailUs')}</h3>
                <p className="text-gray-600 mb-4">{t('emailDesc')}</p>
                <a href="mailto:support@sims.edu" className="text-indigo-600 font-medium hover:underline">support@sims.edu</a>
              </div>
              
              <div className="bg-gray-50 p-8 rounded-xl text-center">
                <div className="flex justify-center mb-4">
                  <MapPin size={48} className="text-indigo-600" />
                </div>
                <h3 className="text-xl font-bold mb-2">{t('visitUs')}</h3>
                <p className="text-gray-600 mb-4">{t('visitDesc')}</p>
                <address className="not-italic text-indigo-600 font-medium">
                  123 Education Blvd, Suite 100<br />
                  San Francisco, CA 94107
                </address>
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="bg-gray-900 text-white py-16 px-6">
          <div className="container mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
              <div>
                <div className="flex items-center space-x-2 mb-6">
                  <img src={SIMSLogo} alt="SIMS Logo" className="h-10 w-auto animate-fade-in-down" />
                </div>
                <p className="text-gray-400 mb-6">
                  {t('footerCompanyDesc')}
                </p>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-6">{t('product')}</h3>
                <ul className="space-y-3">
                  <li><a href="#" className="text-gray-400 hover:text-white transition-colors">{t('features')}</a></li>
                  <li><a href="#" className="text-gray-400 hover:text-white transition-colors">{t('pricing')}</a></li>
                  <li><a href="#" className="text-gray-400 hover:text-white transition-colors">{t('integrations')}</a></li>
                  <li><a href="#" className="text-gray-400 hover:text-white transition-colors">{t('updates')}</a></li>
                  <li><a href="#" className="text-gray-400 hover:text-white transition-colors">{t('roadmap')}</a></li>
                </ul>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-6">{t('resources')}</h3>
                <ul className="space-y-3">
                  <li><a href="" className="text-gray-400 hover:text-white transition-colors">{t('blog')}</a></li>
                  <li><a href="" className="text-gray-400 hover:text-white transition-colors">{t('guides')}</a></li>
                  <li><a href="" className="text-gray-400 hover:text-white transition-colors">{t('webinars')}</a></li>
                  <li><a href="" className="text-gray-400 hover:text-white transition-colors">{t('helpCenter')}</a></li>
                  <li><a href="" className="text-gray-400 hover:text-white transition-colors">{t('apiDocs')}</a></li>
                </ul>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-6">{t('company')}</h3>
                <ul className="space-y-3">
                  <li><a href="aboutus" className="text-gray-400 hover:text-white transition-colors">{t('aboutUs')}</a></li>
                  <li><a href="" className="text-gray-400 hover:text-white transition-colors">{t('careers')}</a></li>
                  <li><a href="" className="text-gray-400 hover:text-white transition-colors">{t('contact')}</a></li>
                  <li><a href="" className="text-gray-400 hover:text-white transition-colors">{t('partners')}</a></li>
                  <li><a href="" className="text-gray-400 hover:text-white transition-colors">{t('press')}</a></li>
                </ul>
              </div>
            </div>

            <div className="border-t border-gray-800 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center text-center md:text-left">
              <p className="text-gray-400 mb-4 md:mb-0">
                &copy; {new Date().getFullYear()} SIMS. {t('allRightsReserved')}
              </p>
              <div className="flex space-x-6">
                <a href="/privacypolicy" className="text-gray-400 hover:text-white transition-colors">{t('privacyPolicy')}</a>
                <a href="#" className="text-gray-400 hover:text-white transition-colors">{t('termsOfService')}</a>
                <a href="#" className="text-gray-400 hover:text-white transition-colors">{t('cookiePolicy')}</a>
              </div>
            </div>

            <div className="flex justify-center items-center mt-8 mb-4">
              <span className="text-gray-400 mr-2">{t('designedAndDeveloped')}</span>
              <img 
                src={BDTS} 
                alt="BDTS" 
                className="h-6 w-auto" 
              />
              <span className="text-gray-400 ml-2">BDTS</span>
            </div>
          </div>
        </footer>

        {/* Floating Scroll-to-Top Button */}
        {showScrollButton && (
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="fixed bottom-8 right-8 z-50 w-14 h-14 rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 shadow-xl hover:shadow-2xl transition-all duration-300 group flex items-center justify-center"
            style={{ animation: 'float 3s ease-in-out infinite' }}
            aria-label="Scroll to top"
          >
            <div className="relative w-full h-full flex items-center justify-center">
              <div className="absolute inset-0 rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 group-hover:from-indigo-700 group-hover:to-purple-700 transition-colors"></div>
              
              <div className="absolute inset-0 rounded-full border-2 border-white/30 group-hover:border-white/50 transition-all duration-300 animate-ping opacity-0 group-hover:opacity-100"></div>
              
              <svg 
                className="relative z-10 w-6 h-6 text-white transform group-hover:-translate-y-1 transition-transform"
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 15l7-7 7 7"></path>
              </svg>
              
              <span className="absolute right-full mr-2 px-2 py-1 bg-gray-900 text-white text-xs rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                Back to top
              </span>
            </div>
          </button>
        )}

        {/* Add the float animation to your global styles */}
        <style>
          {`
            @keyframes float {
              0% { transform: translateY(0px); }
              50% { transform: translateY(-10px); }
              100% { transform: translateY(0px); }
            }
          `}
        </style>
      </div>
    </>
  );
};

export default LandingPage;
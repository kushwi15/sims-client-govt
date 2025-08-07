import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Send, Inbox, Trash, Filter, X, Search, ChevronDown, ChevronUp, Paperclip, Star as StarIcon, Undo2, MessageSquare } from 'lucide-react';
import Select from 'react-select';
import ComposeMessage from './ComposeMessage';
import { useMessages } from './MessageProvider';
import { useLanguage } from '../../../contexts/LanguageContext';

// Helper function to format date for display
const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

// Helper function to calculate days since deletion
const getDaysSinceDeletion = (deletedAt) => {
  if (!deletedAt) return null;
  const now = new Date();
  const deletedDate = new Date(deletedAt);
  const diffTime = Math.abs(now - deletedDate);
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24)); // Days
};

const TRASH_RETENTION_DAYS = 30; // Constant for 30 days

function MessageModule() {
  const { isEnglish } = useLanguage();
  const content = {
    en: {
      messages: 'Messages',
      search: 'Search',
      filters: 'Filters',
      clearAll: 'Clear all filters',
      status: 'Status',
      dateRange: 'Date Range',
      selectStatus: 'Select status...',
      selectDateRange: 'Select date range...',
      inbox: 'Inbox',
      sent: 'Sent',
      drafts: 'Drafts',
      starred: 'Starred',
      trash: 'Trash',
      compose: 'Compose',
      composeNew: 'Compose New Message',
      loading: 'Loading messages...',
      loadingMsg: 'Please wait while we fetch your messages.',
      error: 'Error loading messages',
      tryAgain: 'Try Again',
      noMessages: 'No messages found',
      noMatch: 'No messages match your current view or filters',
      emptyMsg: 'Your message center is empty. Start by composing a new message!',
      noTabMsg: (tab) => `No messages found in ${tab}. Try clearing your filters or selecting a different tab.`,
      reply: 'Reply',
      delete: 'Delete',
      deletePermanently: 'Delete Permanently',
      undoDelete: 'Undo Delete',
      collapse: 'Collapse',
      expand: 'Expand',
      view: 'View',
      attachments: 'Attachments:',
      deletesIn: (days) => `Deletes in ${days} ${days === 1 ? 'day' : 'days'}`,
      to: 'To:',
      noSubject: '(No Subject)',
    },
    te: {
      messages: 'సందేశాలు',
      search: 'శోధించండి',
      filters: 'ఫిల్టర్లు',
      clearAll: 'అన్ని ఫిల్టర్లను క్లియర్ చేయండి',
      status: 'స్థితి',
      dateRange: 'తేదీ పరిధి',
      selectStatus: 'స్థితిని ఎంచుకోండి...',
      selectDateRange: 'తేదీ పరిధిని ఎంచుకోండి...',
      inbox: 'ఇన్బాక్స్',
      sent: 'పంపినవి',
      drafts: 'డ్రాఫ్ట్స్',
      starred: 'స్టార్ చేసినవి',
      trash: 'ట్రాష్',
      compose: 'రచించండి',
      composeNew: 'కొత్త సందేశాన్ని రాయండి',
      loading: 'సందేశాలు లోడ్ అవుతున్నాయి...',
      loadingMsg: 'దయచేసి వేచి ఉండండి, మీ సందేశాలను తీసుకుంటున్నాము.',
      error: 'సందేశాలను లోడ్ చేయడంలో లోపం',
      tryAgain: 'మళ్లీ ప్రయత్నించండి',
      noMessages: 'సందేశాలు లభ్యం కావు',
      noMatch: 'మీ ప్రస్తుత వీక్షణ లేదా ఫిల్టర్లకు సరిపడే సందేశాలు లేవు',
      emptyMsg: 'మీ సందేశ కేంద్రం ఖాళీగా ఉంది. కొత్త సందేశాన్ని రాయడం ప్రారంభించండి!',
      noTabMsg: (tab) => `${tab}లో సందేశాలు లేవు. దయచేసి ఫిల్టర్లను క్లియర్ చేయండి లేదా వేరే ట్యాబ్ ఎంచుకోండి.`,
      reply: 'ప్రత్యుత్తరం',
      delete: 'తొలగించండి',
      deletePermanently: 'శాశ్వతంగా తొలగించండి',
      undoDelete: 'తొలగింపును రద్దు చేయండి',
      collapse: 'కుదించండి',
      expand: 'విస్తరించండి',
      view: 'చూడండి',
      attachments: 'అటాచ్మెంట్లు:',
      deletesIn: (days) => `${days} రోజుల్లో తొలగించబడుతుంది`,
      to: 'గ్రహీతలు:',
      noSubject: '(విషయం లేదు)',
    },
  };
  const t = (key, ...args) => typeof content[isEnglish ? 'en' : 'te'][key] === 'function' ? content[isEnglish ? 'en' : 'te'][key](...args) : content[isEnglish ? 'en' : 'te'][key];
  // Get messages and handlers from context
  const {
    messages,
    loading,
    error,
    activeTab,
    setActiveTab,
    filters,
    setFilters,
    handleSendMessage,
    handleSaveDraft,
    handleDeleteMessage,
    handleUndoDelete,
    handlePermanentDelete,
    handleMarkAsRead,
    handleToggleStar,
  } = useMessages();

  const [showComposeModal, setShowComposeModal] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [expandedMessage, setExpandedMessage] = useState(null);
  const [showMobileSearch, setShowMobileSearch] = useState(false);

  // Filter options
  const statusOptions = [
    { value: 'read', label: isEnglish ? 'Read' : 'చదివినవి' },
    { value: 'unread', label: isEnglish ? 'Unread' : 'చదవనివి' },
    { value: 'sent', label: t('sent') },
    { value: 'draft', label: t('drafts') },
  ];

  const dateOptions = [
    { value: 'today', label: isEnglish ? 'Today' : 'ఈ రోజు' },
    { value: 'week', label: isEnglish ? 'This Week' : 'ఈ వారం' },
    { value: 'month', label: isEnglish ? 'This Month' : 'ఈ నెల' },
    { value: 'year', label: isEnglish ? 'This Year' : 'ఈ సంవత్సరం' },
  ];

  // Memoized filtered messages for performance
  const filteredMessages = useMemo(() => {
    console.log('Filtering messages. Total messages:', messages.length);
    console.log('Active tab:', activeTab);
    console.log('Filters:', filters);
    console.log('Sample message:', messages[0]);
    
    return messages.filter(message => {
      console.log('Processing message:', message);
      
      // Filter by tab
      if (activeTab === 'inbox') {
        console.log('Inbox filter - message status:', message.status, 'sender:', message.sender);
        // For inbox, show messages where user is a recipient and status is not draft/trash
        if (message.status === 'draft' || message.status === 'trash') {
          console.log('Excluding message - draft or trash status');
          return false; // Exclude drafts and trash
        }
      }

      if (activeTab === 'sent') {
        console.log('Sent filter - checking if user is sender');
        // For sent, show messages where user is the sender and status is sent
        if (message.status !== 'sent') {
          console.log('Sent filter - excluding non-sent message');
          return false;
        }
      }
      
      if (activeTab === 'drafts' && message.status !== 'draft') {
        console.log('Drafts filter - excluding message');
        return false;
      }

      // Trash logic: only show messages with status 'trash' and within the retention period
      if (activeTab === 'trash') {
        if (message.status !== 'trash') {
          console.log('Trash filter - excluding non-trash message');
          return false;
        }
        if (message.deletedAt) {
          const days = getDaysSinceDeletion(message.deletedAt);
          if (days > TRASH_RETENTION_DAYS) {
            console.log('Trash filter - excluding expired message');
            return false; // Hide if past retention
          }
        } else {
          // Fallback: if status is trash but no deletedAt, assume it's current trash
          // In a real app, deletedAt should always be set.
        }
      }

      // Starred logic: show messages that are starred AND NOT in trash
      if (activeTab === 'starred' && (!message.starred || message.status === 'trash')) {
        console.log('Starred filter - excluding message');
        return false;
      }

      // Apply search query
      if (filters.search) {
        const query = filters.search.toLowerCase();
        const searchFields = [
          message.subject.toLowerCase(),
          message.content.toLowerCase(),
          message.sender.toLowerCase(), // Include sender in search
          ...(message.recipients ? message.recipients.map(r => r.toLowerCase()) : []), // Include recipients in search
        ];
        const matches = searchFields.some(field => field.includes(query));
        if (!matches) {
          console.log('Search filter - excluding message');
          return false;
        }
      }

      // Apply status filter (only relevant for inbox/sent/drafts, not trash)
      if (filters.status) {
        if (filters.status.value === 'read' && !message.read) {
          console.log('Status filter - excluding unread message');
          return false;
        }
        if (filters.status.value === 'unread' && message.read) {
          console.log('Status filter - excluding read message');
          return false;
        }
        if (filters.status.value === 'sent' && message.status !== 'sent') {
          console.log('Status filter - excluding non-sent message');
          return false;
        }
        if (filters.status.value === 'draft' && message.status !== 'draft') {
          console.log('Status filter - excluding non-draft message');
          return false;
        }
      }

      // Apply date range filter (simplified for example, would need more complex logic for actual date comparison)
      if (filters.dateRange) {
        const messageDate = new Date(message.date);
        const now = new Date();
        let startDate, endDate;

        switch (filters.dateRange.value) {
          case 'today':
            startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
            endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
            break;
          case 'week':
            startDate = new Date(now.setDate(now.getDate() - now.getDay())); // Start of current week (Sunday)
            startDate.setHours(0, 0, 0, 0);
            endDate = new Date(now.setDate(now.getDate() - now.getDay() + 7)); // End of current week (Next Sunday)
            endDate.setHours(0, 0, 0, 0);
            break;
          case 'month':
            startDate = new Date(now.getFullYear(), now.getMonth(), 1);
            endDate = new Date(now.getFullYear(), now.getMonth() + 1, 1);
            break;
          case 'year':
            startDate = new Date(now.getFullYear(), 0, 1);
            endDate = new Date(now.getFullYear() + 1, 0, 1);
            break;
          default:
            break;
        }
        if (messageDate < startDate || messageDate >= endDate) {
          console.log('Date filter - excluding message');
          return false;
        }
      }

      console.log('Message passed all filters');
      return true;
    });
  }, [messages, activeTab, filters]);

  // Memoized counts for performance
  const unreadCount = useMemo(() => {
    const count = messages.filter(m => !m.read && m.status === 'sent' && m.status !== 'trash').length;
    console.log('Unread count calculation:', count, 'Total messages:', messages.length);
    console.log('Messages for unread count:', messages.filter(m => !m.read && m.status === 'sent' && m.status !== 'trash'));
    return count;
  }, [messages]);
  
  const draftsCount = useMemo(() => messages.filter(m => m.status === 'draft').length, [messages]);
  const starredCount = useMemo(() => messages.filter(m => m.starred && m.status !== 'trash').length, [messages]);
  const trashCount = useMemo(() => messages.filter(m =>
    m.status === 'trash' && getDaysSinceDeletion(m.deletedAt) <= TRASH_RETENTION_DAYS
  ).length, [messages, TRASH_RETENTION_DAYS]);


  const handleFilterChange = (name, value) => {
    if (name === 'searchQuery') {
      setFilters(prev => ({ ...prev, search: value }));
    } else {
      setFilters(prev => ({ ...prev, [name]: value }));
    }
  };

  const clearFilters = () => {
    setFilters({
      search: '',
      status: '',
      dateRange: ''
    });
  };

  return (
    <div className="px-0 sm:px-2 md:px-4 lg:p-6 flex flex-col gap-2 sm:gap-4 lg:gap-8">
      {/* Header */}

      <div>
        <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
          <MessageSquare size={32} className="text-indigo-600" />
          {t('messages')}
        </h1>
      </div>
      <div className='flex justify-between mb-4'>

        {/* Search Bar */}
        <div className='hidden md:flex items-center gap-2 text-xs rounded-full ring-[1.5px] ring-gray-300 px-3 w-full md:w-[400px]'>
          <Search size={16} className="text-gray-400 shrink-0" />
          <input
            type="text"
            placeholder={t('search') + ' ' + t('messages') + '...'}
            className="p-2 bg-transparent outline-none flex-1 min-w-0"
            value={filters.search}
            onChange={(e) => handleFilterChange('search', e.target.value)}
          />
          {filters.search && (
            <button
              onClick={() => handleFilterChange('search', '')}
              className="text-gray-400 hover:text-gray-600 shrink-0"
            >
              <X size={16} />
            </button>
          )}
        </div>

        {/* Buttons */}
        <div className='flex gap-2'>
            {/* Mobile Search Button */}
            <button
              className='md:hidden flex items-center gap-1 px-3 py-2 bg-gray-100 rounded-md text-sm'
              onClick={() => setShowMobileSearch(!showMobileSearch)}
            >
              <Search size={16} />
              {t('search')}
            </button>

          {/* Filters Button */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-1 px-3 py-2 rounded-md text-sm ${
              showFilters || Object.values(filters).some(f => f && (typeof f !== 'object' || (f && f.value)))
                ? 'bg-blue-100 text-blue-600'
                : 'bg-gray-100'
            }`}
          >
            {showFilters ? <X size={16} /> : <Filter size={16} />}
            <span className="hidden md:inline">{t('filters')}</span>
          </button>

          {/* Compose Button */}
          <button
            onClick={() => setShowComposeModal(true)}
            className='bg-blue-500 text-white px-4 py-2 rounded-md flex items-center gap-1'
          >
            <Send size={16} />
            <span>{t('compose')}</span>
          </button>

          {/* Test Button - Remove in production */}
          {/* <button
            onClick={async () => {
              try {
                const response = await fetch('http://localhost:5000/api/messages/users?group=all_students', {
                  headers: {
                    'Authorization': `Bearer ${JSON.parse(localStorage.getItem('authToken'))}`
                  }
                });
                const data = await response.json();
                console.log('Test - All Students:', data);
                alert(`Found ${data.length} students`);
              } catch (error) {
                console.error('Test failed:', error);
                alert('Test failed - check console');
              }
            }}
            className='bg-green-500 text-white px-4 py-2 rounded-md flex items-center gap-1'
          >
            Test API
          </button> */}
        </div>
      </div>

      {/* Mobile Search Input */}
      {showMobileSearch && (
        <div className='md:hidden flex items-center gap-2 text-xs rounded-full ring-[1.5px] ring-gray-300 px-3 w-full mb-4 animate-fade-in'>
          <Search size={16} className="text-gray-400 shrink-0" />
          <input
            type="text"
            placeholder={t('search') + ' ' + t('messages') + '...'}
            className="p-2 bg-transparent outline-none flex-1 min-w-0"
            value={filters.search}
            onChange={(e) => handleFilterChange('search', e.target.value)}
          />
          {filters.search && (
            <button
              onClick={() => handleFilterChange('search', '')}
              className="text-gray-400 hover:text-gray-600 shrink-0"
            >
              <X size={16} />
            </button>
          )}
        </div>
      )}

      {/* Filters Section */}
      {showFilters && (
        <div className='mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200 animate-fade-in'>
          <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
            <div>
              <label className='block text-sm font-medium text-gray-700 mb-1'>{t('status')}</label>
              <Select
                options={statusOptions}
                value={filters.status}
                onChange={(selected) => handleFilterChange('status', selected)}
                placeholder={t('selectStatus')}
                isClearable
                className="basic-select"
                classNamePrefix="select"
              />
            </div>

            <div>
              <label className='block text-sm font-medium text-gray-700 mb-1'>{t('dateRange')}</label>
              <Select
                options={dateOptions}
                value={filters.dateRange}
                onChange={(selected) => handleFilterChange('dateRange', selected)}
                placeholder={t('selectDateRange')}
                isClearable
                className="basic-select"
                classNamePrefix="select"
              />
            </div>
          </div>
          <div className='flex justify-end mt-4'>
            <button
              onClick={clearFilters}
              className='text-sm font-medium text-blue-600 hover:text-blue-800 px-3 py-1 rounded hover:bg-blue-50 transition-colors duration-200'
            >
              {t('clearAll')}
            </button>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-4 md:space-x-8 justify-around md:justify-start"> {/* Adjusted spacing for mobile */}
          <button
            onClick={() => { setActiveTab('inbox'); setExpandedMessage(null); }}
            className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-all duration-200 ${activeTab === 'inbox' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
          >
            <div className="flex flex-col md:flex-row items-center gap-1 md:gap-2">
              <Inbox size={16} />
              <span className="hidden md:inline">{t('inbox')}</span>
              {unreadCount > 0 && (
                <span className="ml-0 md:ml-1 inline-flex items-center px-1.5 py-0.5 md:px-2.5 md:py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                  {unreadCount}
                </span>
              )}
            </div>
          </button>
          <button
            onClick={() => { setActiveTab('sent'); setExpandedMessage(null); }}
            className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-all duration-200 ${activeTab === 'sent' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
          >
            <div className="flex flex-col md:flex-row items-center gap-1 md:gap-2">
              <Send size={16} />
              <span className="hidden md:inline">{t('sent')}</span>
            </div>
          </button>
          <button
            onClick={() => { setActiveTab('drafts'); setExpandedMessage(null); }}
            className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-all duration-200 ${activeTab === 'drafts' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
          >
            <div className="flex flex-col md:flex-row items-center gap-1 md:gap-2">
              {t('drafts')}
              <span className="hidden md:inline"></span>
              {draftsCount > 0 && (
                <span className="ml-0 md:ml-1 inline-flex items-center px-1.5 py-0.5 md:px-2.5 md:py-0.5 rounded-full text-xs font-medium bg-gray-200 text-gray-800">
                  {draftsCount}
                </span>
              )}
            </div>
          </button>
          <button
            onClick={() => { setActiveTab('starred'); setExpandedMessage(null); }}
            className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-all duration-200 ${activeTab === 'starred' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
          >
            <div className="flex flex-col md:flex-row items-center gap-1 md:gap-2">
              <StarIcon size={16} />
              <span className="hidden md:inline">{t('starred')}</span>
              {starredCount > 0 && (
                <span className="ml-0 md:ml-1 inline-flex items-center px-1.5 py-0.5 md:px-2.5 md:py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                  {starredCount}
                </span>
              )}
            </div>
          </button>
          <button
            onClick={() => { setActiveTab('trash'); setExpandedMessage(null); }}
            className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-all duration-200 ${activeTab === 'trash' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
          >
            <div className="flex flex-col md:flex-row items-center gap-1 md:gap-2">
              <Trash size={16} />
              <span className="hidden md:inline">{t('trash')}</span>
              {trashCount > 0 && (
                <span className="ml-0 md:ml-1 inline-flex items-center px-1.5 py-0.5 md:px-2.5 md:py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                  {trashCount}
                </span>
              )}
            </div>
          </button>
        </nav>
      </div>

      {/* Messages List */}
      <div className="overflow-hidden rounded-lg border border-gray-200 shadow-xs">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="px-6 py-12 text-center bg-white">
              <div className='flex flex-col items-center justify-center text-gray-500'>
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-3"></div>
                <h3 className='text-lg font-semibold mb-1'>Loading messages...</h3>
                <p className='text-sm mt-1 text-gray-600'>Please wait while we fetch your messages.</p>
              </div>
            </div>
          ) : error ? (
            <div className="px-6 py-12 text-center bg-white">
              <div className='flex flex-col items-center justify-center text-gray-500'>
                <h3 className='text-lg font-semibold mb-1 text-red-600'>Error loading messages</h3>
                <p className='text-sm mt-1 text-gray-600'>{error}</p>
                <button
                  onClick={() => window.location.reload()}
                  className='mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700'
                >
                  Try Again
                </button>
              </div>
            </div>
          ) : filteredMessages.length > 0 ? (
            <ul className="divide-y divide-gray-200">
              {filteredMessages.map((message) => {
                const daysLeftInTrash = message.status === 'trash' && message.deletedAt
                  ? TRASH_RETENTION_DAYS - getDaysSinceDeletion(message.deletedAt)
                  : null;

                return (
                  <li
                    key={message.id}
                    className={`
                      ${!message.read && activeTab === 'inbox' ? 'bg-blue-50' : 'bg-white'}
                      hover:bg-gray-50 transition-colors duration-150
                      ${expandedMessage === message.id ? 'bg-gray-100' : ''}
                    `}
                  >
                    <div className="px-4 py-4 sm:px-6 cursor-pointer" onClick={() => {
                      if (expandedMessage === message.id) {
                        setExpandedMessage(null);
                      } else {
                        setExpandedMessage(message.id);
                        if (activeTab === 'inbox' && !message.read) handleMarkAsRead(message.id);
                      }
                    }}>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center min-w-0 flex-grow">
                          <div className="min-w-0 flex-1">
                            <div className="flex justify-between items-center">
                              <p className={`text-sm font-medium truncate ${!message.read && activeTab === 'inbox' ? 'text-blue-700' : 'text-gray-800'}`}>
                                {activeTab === 'inbox' || activeTab === 'trash' ? message.sender : `${t('to')} ${message.recipients.join(', ')}`}
                              </p>
                              <div className="ml-2 flex-shrink-0 flex items-center gap-2">
                                {/* Star icon (not visible in trash tab) */}
                                {activeTab !== 'trash' && (
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleToggleStar(message.id);
                                    }}
                                    className="p-1 rounded-full hover:bg-gray-100 transition-colors duration-200"
                                    title={message.starred ? (isEnglish ? 'Unstar message' : 'స్టార్ తొలగించండి') : (isEnglish ? 'Star message' : 'స్టార్ చేయండి')}
                                  >
                                    {message.starred ? (
                                      <StarIcon size={16} className="text-yellow-500 fill-current" />
                                    ) : (
                                      <StarIcon size={16} className="text-gray-400" />
                                    )}
                                  </button>
                                )}
                                {message.attachments.length > 0 && (
                                  <Paperclip size={14} className="flex-shrink-0 text-gray-400" title={t('attachments')} />
                                )}
                                <p className="text-xs text-gray-500">
                                  {formatDate(message.date)}
                                </p>
                              </div>
                            </div>
                            <div className="mt-1">
                              <p className={`text-sm truncate ${!message.read && activeTab === 'inbox' ? 'font-semibold text-gray-900' : 'text-gray-600'}`}>
                                {message.subject || t('noSubject')}
                              </p>
                            </div>
                            {activeTab === 'trash' && daysLeftInTrash !== null && (
                              <p className="text-xs text-red-500 mt-1">
                                {t('deletesIn', daysLeftInTrash)}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="ml-4 flex-shrink-0 flex items-center">
                          <button
                            onClick={(e) => {
                              e.stopPropagation(); // Prevent message expansion
                              if (expandedMessage === message.id) {
                                setExpandedMessage(null);
                              } else {
                                setExpandedMessage(message.id);
                                if (activeTab === 'inbox' && !message.read) handleMarkAsRead(message.id);
                              }
                            }}
                            className="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-100 transition-colors duration-200"
                            title={expandedMessage === message.id ? t('collapse') : t('expand')}
                          >
                            {expandedMessage === message.id ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                          </button>
                          {activeTab !== 'trash' && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation(); // Prevent message expansion
                                handleDeleteMessage(message.id);
                              }}
                              className="text-red-500 hover:text-red-700 ml-2 p-1 rounded-full hover:bg-red-50 transition-colors duration-200"
                              title="Delete"
                            >
                              <Trash size={18} />
                            </button>
                          )}
                        </div>
                      </div>
                      {expandedMessage === message.id && (
                        <div className="mt-4 border-t border-gray-200 pt-4 animate-fade-in">
                          <div className="text-sm text-gray-800 whitespace-pre-line leading-relaxed">
                            {message.content}
                          </div>
                          {message.attachments.length > 0 && (
                            <div className="mt-3">
                              <h4 className="text-xs font-semibold text-gray-600 mb-1">Attachments:</h4>
                              <div className="flex flex-wrap gap-2">
                                {message.attachments.map((file, index) => (
                                  <a
                                    key={index}
                                    href="#"
                                    className="inline-flex items-center px-3 py-1 rounded-md text-xs font-medium bg-blue-50 text-blue-800 hover:bg-blue-100 transition-colors duration-200"
                                    onClick={(e) => e.stopPropagation()} // Prevent message collapse on attachment click
                                  >
                                    <Paperclip size={12} className="mr-1" /> {file}
                                  </a>
                                ))}
                              </div>
                            </div>
                          )}
                          <div className="mt-4 flex justify-end space-x-3">
                            {activeTab === 'trash' && (
                              <>
                                {daysLeftInTrash > 0 && ( // Only show undo if within retention
                                  <button
                                    onClick={(e) => { e.stopPropagation(); handleUndoDelete(message.id); }}
                                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-green-700 bg-green-100 hover:bg-green-200 transition-colors duration-200"
                                  >
                                    <Undo2 size={16} className='mr-1' /> {t('undoDelete')}
                                  </button>
                                )}
                                <button
                                  onClick={(e) => { e.stopPropagation(); handlePermanentDelete(message.id); }}
                                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-red-700 bg-red-100 hover:bg-red-200 transition-colors duration-200"
                                >
                                  <Trash size={16} className='mr-1' /> {t('deletePermanently')}
                                </button>
                              </>
                            )}
                            {activeTab === 'inbox' && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedMessage(message);
                                  setShowComposeModal(true);
                                }}
                                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-blue-700 bg-blue-100 hover:bg-blue-200 transition-colors duration-200"
                              >
                                {t('reply')}
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="px-6 py-12 text-center bg-white">
              <div className='flex flex-col items-center justify-center text-gray-500'>
                <Inbox size={40} className='mb-3 text-gray-400' />
                <h3 className='text-lg font-semibold mb-1'>
                  {messages.length === 0 ?
                    t('noMessages') :
                    t('noMatch')}
                </h3>
                <p className='text-sm mt-1 text-gray-600'>
                  {messages.length === 0 ?
                    t('emptyMsg') :
                    t('noTabMsg')(t(activeTab))}
                </p>
                {messages.length === 0 && (
                  <button
                    onClick={() => setShowComposeModal(true)}
                    className='mt-6 inline-flex items-center px-5 py-2.5 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-200'
                  >
                    <Send size={20} className='mr-2' />
                    {t('composeNew')}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      {showComposeModal && (
        <ComposeMessage
          onClose={() => setShowComposeModal(false)}
          onSend={handleSendMessage}
          onSaveDraft={handleSaveDraft}
          replyTo={selectedMessage}
        />
      )}
    </div>
  );
}

export default MessageModule;
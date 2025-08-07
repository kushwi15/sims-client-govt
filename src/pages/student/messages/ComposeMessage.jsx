import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import CreatableSelect from 'react-select/creatable';
import Select from 'react-select';
import { X, Paperclip, Send, Save } from 'lucide-react';
import { fetchUsers, fetchUserById, groupOptions } from './MessageData'; // Assuming MessageData is correctly defined and accessible
import axios from 'axios';
import { useLanguage } from '../../../contexts/LanguageContext'; // Adjust path as needed

// Access API_BASE_URL from environment variables
const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'; // Fallback for development
const API_BASE_URL = `${API_URL}/api/messages`; // Use the base URL for the API endpoint

// Helper to get auth headers
const getAuthHeaders = () => {
  const token = JSON.parse(localStorage.getItem('authToken'));
  return token ? { Authorization: `Bearer ${token}` } : {};
};

// Helper function to debounce an API call
const debounce = (func, delay) => {
  let timeout;
  return function(...args) {
    const context = this;
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(context, args), delay);
  };
};

// **Language Content Object**
const content = {
  en: {
    newMessage: 'New Message',
    messageType: 'Message Type',
    individualRecipients: 'Individual Recipients',
    groupMessage: 'Group Message',
    to: 'To *',
    searchUsersPlaceholder: 'Type to search users by name, email, or user ID...',
    addUser: (inputValue) => `Add user: "${inputValue}"`,
    noUsersFound: 'No users found. Type to search...',
    loadingUsers: 'Loading users...',
    invalidUserId: (id) => `User ID "${id}" not found.`,
    didYouMean: (suggestions) => `Did you mean: ${suggestions.join(', ')}?`,
    checkIdOrSelect: 'Please check the ID or select from suggestions.',
    availableIds: 'Available IDs:',
    selectGroup: 'Select Group *',
    loadingGroups: 'Loading groups...',
    selectAGroup: 'Select a group...',
    groupMessageInfo: 'Group messages will be sent to all users in the selected category',
    subject: 'Subject *',
    subjectPlaceholder: 'Message subject',
    content: 'Message *',
    contentPlaceholder: 'Write your message here...',
    attachments: 'Attachments',
    addFiles: 'Add Files',
    maxFileSize: 'Max 5MB per file',
    saveDraft: 'Save Draft',
    cancel: 'Cancel',
    send: 'Send',
    sending: 'Sending...',
    subjectRequired: 'Subject is required',
    contentRequired: 'Message content is required',
    recipientRequired: 'At least one recipient is required',
    groupRequired: 'Please select a group',
    submissionFailed: 'Failed to send message',
    invalidRecipient: 'Invalid recipient selection. Please check your recipients and try again.',
    authFailed: 'Authentication failed. Please log in again.',
    serverError: 'Server error. Please try again later.',
  },
  te: {
    newMessage: 'కొత్త సందేశం',
    messageType: 'సందేశ రకం',
    individualRecipients: 'వ్యక్తిగత గ్రహీతలు',
    groupMessage: 'గ్రూప్ సందేశం',
    to: 'కు *',
    searchUsersPlaceholder: 'పేరు, ఇమెయిల్ లేదా యూజర్ ఐడి ద్వారా వినియోగదారులను శోధించండి...',
    addUser: (inputValue) => `యూజర్‌ను జోడించండి: "${inputValue}"`,
    noUsersFound: 'వినియోగదారులు కనుగొనబడలేదు. శోధించడానికి టైప్ చేయండి...',
    loadingUsers: 'వినియోగదారులు లోడ్ అవుతున్నారు...',
    invalidUserId: (id) => `యూజర్ ఐడి "${id}" కనుగొనబడలేదు.`,
    didYouMean: (suggestions) => `మీరు దీనిని ఉద్దేశించారా: ${suggestions.join(', ')}?`,
    checkIdOrSelect: 'దయచేసి ఐడిని తనిఖీ చేయండి లేదా సూచనల నుండి ఎంచుకోండి.',
    availableIds: 'అందుబాటులో ఉన్న ఐడిలు:',
    selectGroup: 'గ్రూప్‌ను ఎంచుకోండి *',
    loadingGroups: 'గ్రూప్‌లు లోడ్ అవుతున్నాయి...',
    selectAGroup: 'ఒక గ్రూప్‌ను ఎంచుకోండి...',
    groupMessageInfo: 'గ్రూప్ సందేశాలు ఎంచుకున్న వర్గంలోని వినియోగదారులందరికీ పంపబడతాయి',
    subject: 'విషయం *',
    subjectPlaceholder: 'సందేశ విషయం',
    content: 'సందేశం *',
    contentPlaceholder: 'మీ సందేశాన్ని ఇక్కడ వ్రాయండి...',
    attachments: 'అటాచ్‌మెంట్‌లు',
    addFiles: 'ఫైళ్లను జోడించండి',
    maxFileSize: 'ప్రతి ఫైల్‌కు గరిష్టంగా 5MB',
    saveDraft: 'డ్రాఫ్ట్‌ను సేవ్ చేయండి',
    cancel: 'రద్దు చేయండి',
    send: 'పంపండి',
    sending: 'పంపుతోంది...',
    subjectRequired: 'విషయం తప్పనిసరి',
    contentRequired: 'సందేశ కంటెంట్ తప్పనిసరి',
    recipientRequired: 'కనీసం ఒక గ్రహీత తప్పనిసరి',
    groupRequired: 'దయచేసి ఒక గ్రూప్‌ను ఎంచుకోండి',
    submissionFailed: 'సందేశాన్ని పంపడంలో విఫలమైంది',
    invalidRecipient: 'చెల్లని గ్రహీత ఎంపిక. దయచేసి మీ గ్రహీతలను తనిఖీ చేసి మళ్లీ ప్రయత్నించండి.',
    authFailed: 'ప్రామాణీకరణ విఫలమైంది. దయచేసి మళ్లీ లాగిన్ చేయండి.',
    serverError: 'సర్వర్ లోపం. దయచేసి తర్వాత మళ్లీ ప్రయత్నించండి.',
  },
};

function ComposeMessage({ onClose, onSend, onSaveDraft, replyTo }) {
  const { isEnglish } = useLanguage();
  const currentContent = useMemo(() => (isEnglish ? content.en : content.te), [isEnglish]);

  const [formData, setFormData] = useState({
    subject: replyTo ? `Re: ${replyTo.subject}` : '',
    content: replyTo ? `\n\n---- Original Message ----\n${replyTo.content}` : '',
    recipients: replyTo
      ? [{ value: replyTo.sender, label: replyTo.sender }]
      : [],
    attachments: [],
    group: null, // For group messaging
  });

  const [errors, setErrors] = useState({});
  const [isSending, setIsSending] = useState(false);
  const [individualRecipientOptions, setIndividualRecipientOptions] = useState([]);
  const [isLoadingOptions, setIsLoadingOptions] = useState(false);
  const [messageType, setMessageType] = useState('individual'); // 'individual' or 'group'
  const [groupCounts, setGroupCounts] = useState({});
  const [isLoadingGroupCounts, setIsLoadingGroupCounts] = useState(false);
  const [availableUserIds, setAvailableUserIds] = useState([]);
  const [validUserIds, setValidUserIds] = useState(new Set());

  // Helper function to check if a user ID is valid
  const isValidUserId = useCallback((userId) => {
    return validUserIds.has(userId) ||
           Array.from(validUserIds).some(id =>
             id.toLowerCase() === userId.toLowerCase()
           );
  }, [validUserIds]);

  // Helper function to check if input looks like a user ID
  const looksLikeUserId = useCallback((input) => {
    return /[A-Za-z].*\d|\d.*[A-Za-z]/.test(input);
  }, []);

  // Fetch group counts
  const fetchGroupCounts = useCallback(async () => {
    setIsLoadingGroupCounts(true);
    try {
      const counts = {};
      for (const group of ['all_students', 'all_teachers', 'all']) {
        const users = await fetchUsers('', group);
        counts[group] = users.length;
      }
      setGroupCounts(counts);
    } catch (error) {
      console.error('Error fetching group counts:', error);
    } finally {
      setIsLoadingGroupCounts(false);
    }
  }, []);

  // Load group counts and available user IDs on component mount
  useEffect(() => {
    fetchGroupCounts();

    // Fetch available user IDs and valid user IDs for validation
    const fetchUserData = async () => {
      try {
        const users = await fetchUsers('');

        const userIds = users.map(user => user.user_id).filter(Boolean);
        setAvailableUserIds(userIds);
        setValidUserIds(new Set(userIds));

        // Also set initial recipient options
        const options = users.map(user => ({
          value: user.id,
          label: `${user.name} (${user.user_id}) - ${user.type}`,
          user_id: user.user_id,
          type: user.type
        }));
        setIndividualRecipientOptions(options);
      } catch (error) {
        console.error('Error fetching user data:', error);
      }
    };

    fetchUserData();
  }, [fetchGroupCounts]);

  // Debounced function for loading individual recipients
  const loadIndividualRecipients = useCallback(
    debounce(async (inputValue, callback) => {
      setIsLoadingOptions(true);
      try {
        const users = await fetchUsers(inputValue);
        const options = users.map(user => ({
          value: user.id,
          label: `${user.name} (${user.user_id}) - ${user.type}`,
          user_id: user.user_id,
          type: user.type
        }));
        setIndividualRecipientOptions(options);
        callback(options);
      } catch (error) {
        console.error('Error loading recipients:', error);
        setIndividualRecipientOptions([]);
        callback([]);
      } finally {
        setIsLoadingOptions(false);
      }
    }, 500),
    []
  );

  const validateForm = useCallback(() => {
    const newErrors = {};
    if (!formData.subject.trim()) newErrors.subject = currentContent.subjectRequired;
    if (!formData.content.trim()) newErrors.content = currentContent.contentRequired;

    if (messageType === 'individual' && formData.recipients.length === 0) {
      newErrors.recipients = currentContent.recipientRequired;
    }
    if (messageType === 'group' && !formData.group) {
      newErrors.group = currentContent.groupRequired;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData, messageType, currentContent]);

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setErrors(prev => ({ ...prev, [name]: '' }));
  }, []);

  const handleRecipientsChange = useCallback(async (selectedOptions, actionMeta) => {
    if (actionMeta.action === 'create-option') {
      const newInputValue = actionMeta.option.value;

      // Check if the input looks like a user ID
      if (looksLikeUserId(newInputValue)) {
        // If it looks like a user ID, check if it exists in our valid user IDs
        if (!isValidUserId(newInputValue)) {
          console.error(`Invalid User ID: "${newInputValue}". User ID not found in system.`);

          // Provide helpful suggestions
          const suggestions = availableUserIds
            .filter(id => id.toLowerCase().includes(newInputValue.toLowerCase()))
            .slice(0, 3);

          let errorMessage = currentContent.invalidUserId(newInputValue);
          if (suggestions.length > 0) {
            errorMessage += ` ${currentContent.didYouMean(suggestions)}`;
          } else {
            errorMessage += ` ${currentContent.checkIdOrSelect}`;
          }

          setErrors(prev => ({
            ...prev,
            recipients: errorMessage
          }));
          setFormData(prev => ({
            ...prev,
            recipients: selectedOptions.filter(opt => opt.value !== newInputValue)
          }));
          return;
        }
      }

      const foundUser = await fetchUserById(newInputValue);

      if (foundUser) {
        const newRecipient = {
          value: foundUser.id,
          label: `${foundUser.name} (${foundUser.user_id}) - ${foundUser.type}`,
          user_id: foundUser.user_id,
          type: foundUser.type
        };
        setFormData(prev => ({
          ...prev,
          recipients: [...selectedOptions.filter(opt => opt.value !== newInputValue), newRecipient]
        }));
        setErrors(prev => ({ ...prev, recipients: '' }));
      } else {
        console.error(`User ID not found: "${newInputValue}". Please check the ID or select from suggestions.`);

        // Provide helpful suggestions
        const suggestions = availableUserIds
          .filter(id => id.toLowerCase().includes(newInputValue.toLowerCase()))
          .slice(0, 3);

        let errorMessage = currentContent.invalidUserId(newInputValue);
        if (suggestions.length > 0) {
          errorMessage += ` ${currentContent.didYouMean(suggestions)}`;
        } else {
          errorMessage += ` ${currentContent.checkIdOrSelect}`;
        }

        setErrors(prev => ({
          ...prev,
          recipients: errorMessage
        }));
        setFormData(prev => ({
          ...prev,
          recipients: selectedOptions.filter(opt => opt.value !== newInputValue)
        }));
      }
    } else {
      setFormData(prev => ({ ...prev, recipients: selectedOptions }));
      setErrors(prev => ({ ...prev, recipients: '' }));
    }
  }, [looksLikeUserId, isValidUserId, availableUserIds, currentContent]);

  const handleGroupChange = useCallback((selectedOption) => {
    setFormData(prev => ({
      ...prev,
      group: selectedOption ? selectedOption.value : null,
      recipients: [], // Clear individual recipients when group is selected
    }));
    setErrors(prev => ({ ...prev, group: '' }));
  }, []);

  const handleFileChange = useCallback((e) => {
    const files = Array.from(e.target.files);
    setFormData(prev => ({
      ...prev,
      attachments: [...prev.attachments, ...files],
    }));
  }, []);

  const removeAttachment = useCallback((index) => {
    setFormData(prev => ({
      ...prev,
      attachments: prev.attachments.filter((_, i) => i !== index),
    }));
  }, []);

  const handleSubmit = useCallback(async (asDraft = false) => {
    if (!asDraft && !validateForm()) return;

    setIsSending(true);

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('subject', formData.subject);
      formDataToSend.append('content', formData.content);
      formDataToSend.append('status', asDraft ? 'draft' : 'sent');

      if (messageType === 'group' && formData.group) {
        formDataToSend.append('group', formData.group);
      } else if (messageType === 'individual' && formData.recipients.length > 0) {
        formData.recipients.forEach(recipient => {
          formDataToSend.append('recipients[]', recipient.value);
        });
      }

      if (formData.attachments.length > 0) {
        formData.attachments.forEach(file => {
          formDataToSend.append('attachments', file);
        });
      }

      const response = await axios.post(`${API_BASE_URL}/under-my-admin-for-student`, formDataToSend, {
        headers: {
          ...getAuthHeaders(),
          'Content-Type': 'multipart/form-data',
        },
      });

      if (asDraft) {
        onSaveDraft && onSaveDraft(response.data);
      } else {
        onSend && onSend(response.data);
      }

      onClose();
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage = error.response?.data?.message || currentContent.submissionFailed;
      setErrors(prev => ({
        ...prev,
        submit: errorMessage
      }));

      if (error.response?.status === 400) {
        setErrors(prev => ({
          ...prev,
          submit: currentContent.invalidRecipient
        }));
      } else if (error.response?.status === 401) {
        setErrors(prev => ({
          ...prev,
          submit: currentContent.authFailed
        }));
      } else if (error.response?.status === 500) {
        setErrors(prev => ({
          ...prev,
          submit: currentContent.serverError
        }));
      }
    } finally {
      setIsSending(false);
    }
  }, [formData, messageType, validateForm, onSaveDraft, onSend, onClose, currentContent]);

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <h2 className="text-lg font-medium text-gray-900">{currentContent.newMessage}</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-500"
            aria-label={currentContent.cancel}
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-4 overflow-y-auto flex-1">
          {/* Message Type Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">{currentContent.messageType}</label>
            <div className="flex space-x-4">
              <label className="flex items-center">
                <input
                  type="radio"
                  name="messageType"
                  value="individual"
                  checked={messageType === 'individual'}
                  onChange={(e) => setMessageType(e.target.value)}
                  className="mr-2"
                />
                {currentContent.individualRecipients}
              </label>
              {/* <label className="flex items-center">
                <input
                  type="radio"
                  name="messageType"
                  value="group"
                  checked={messageType === 'group'}
                  onChange={(e) => setMessageType(e.target.value)}
                  className="mr-2"
                />
                {currentContent.groupMessage}
              </label> */}
            </div>
          </div>

          {/* Recipients Selection */}
          {messageType === 'individual' ? (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{currentContent.to}</label>
              <CreatableSelect
                isMulti
                options={individualRecipientOptions}
                value={formData.recipients}
                onChange={handleRecipientsChange}
                placeholder={currentContent.searchUsersPlaceholder}
                className={`basic-select ${errors.recipients ? 'border-red-500' : ''}`}
                classNamePrefix="select"
                formatCreateLabel={(inputValue) => currentContent.addUser(inputValue)}
                loadOptions={loadIndividualRecipients}
                isValidNewOption={(inputValue, selectValue, selectOptions) => {
                  if (!inputValue) return false;

                  const exists = selectOptions.some(option =>
                    option.value.toLowerCase() === inputValue.toLowerCase()
                  );
                  if (exists) return false;

                  if (looksLikeUserId(inputValue)) {
                    return isValidUserId(inputValue);
                  }

                  return true;
                }}
                isLoading={isLoadingOptions}
                noOptionsMessage={() => currentContent.noUsersFound}
                loadingMessage={() => currentContent.loadingUsers}
                cacheOptions={false}
              />
              {errors.recipients && (
                <div className="mt-1 p-2 bg-red-50 border border-red-200 rounded-md">
                  <p className="text-sm text-red-600 flex items-center">
                    <span className="mr-1">⚠️</span>
                    {errors.recipients}
                  </p>
                </div>
              )}
              <p className="mt-1 text-xs text-gray-500">
                💡 {currentContent.searchUsersPlaceholder}. {currentContent.invalidUserId('')}
                {availableUserIds.length > 0 && (
                  <span className="block mt-1">
                    {currentContent.availableIds} {availableUserIds.slice(0, 5).join(', ')}{availableUserIds.length > 5 ? '...' : ''}
                  </span>
                )}
              </p>
            </div>
          ) : (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{currentContent.selectGroup}</label>
              <CreatableSelect
                isClearable
                isLoading={isLoadingGroupCounts}
                options={groupOptions.map(option => ({
                  ...option,
                  label: groupCounts[option.value] !== undefined
                    ? `${option.label} (${groupCounts[option.value]} users)`
                    : option.label
                }))}
                value={groupOptions.find(option => option.value === formData.group)}
                onChange={handleGroupChange}
                placeholder={isLoadingGroupCounts ? currentContent.loadingGroups : currentContent.selectAGroup}
                className={`basic-select ${errors.group ? 'border-red-500' : ''}`}
                classNamePrefix="select"
              />
              {errors.group && <p className="mt-1 text-sm text-red-600">{errors.group}</p>}
              <p className="mt-1 text-xs text-gray-500">
                💡 {currentContent.groupMessageInfo}
              </p>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{currentContent.subject}</label>
            <input
              name="subject"
              value={formData.subject}
              onChange={handleChange}
              className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${errors.subject ? 'border-red-500' : 'border-gray-300'}`}
              placeholder={currentContent.subjectPlaceholder}
            />
            {errors.subject && <p className="mt-1 text-sm text-red-600">{errors.subject}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{currentContent.content}</label>
            <textarea
              name="content"
              value={formData.content}
              onChange={handleChange}
              rows={10}
              className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${errors.content ? 'border-red-500' : 'border-gray-300'}`}
              placeholder={currentContent.contentPlaceholder}
            />
            {errors.content && <p className="mt-1 text-sm text-red-600">{errors.content}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{currentContent.attachments}</label>
            <div className="flex items-center">
              <label className="inline-flex items-center px-4 py-2 bg-white border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 cursor-pointer">
                <Paperclip size={16} className="mr-2" />
                {currentContent.addFiles}
                <input type="file" className="sr-only" onChange={handleFileChange} multiple />
              </label>
              <span className="ml-2 text-sm text-gray-500">{currentContent.maxFileSize}</span>
            </div>

            {formData.attachments.length > 0 && (
              <div className="mt-2 space-y-2">
                {formData.attachments.map((file, index) => (
                  <div key={index} className="flex items-center justify-between bg-gray-50 px-3 py-2 rounded">
                    <span className="text-sm font-medium text-gray-700 truncate max-w-xs">
                      {file.name || file}
                    </span>
                    <button
                      onClick={() => removeAttachment(index)}
                      className="text-gray-400 hover:text-gray-500"
                      aria-label={currentContent.fileRemoved}
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {errors.submit && (
            <div className="text-sm text-red-600 bg-red-50 p-3 rounded">
              {errors.submit}
            </div>
          )}
        </div>

        <div className="flex justify-between items-center border-t border-gray-200 px-6 py-4 bg-gray-50">
          <div className="flex space-x-3">
            <button
              onClick={() => handleSubmit(true)}
              className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <Save size={16} className="mr-2" />
              {currentContent.saveDraft}
            </button>
          </div>
          <div className="flex space-x-3">
            <button
              onClick={onClose}
              className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              {currentContent.cancel}
            </button>
            <button
              onClick={() => handleSubmit(false)}
              disabled={isSending}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-75"
            >
              {isSending ? currentContent.sending : (
                <>
                  <Send size={16} className="mr-2" />
                  {currentContent.send}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ComposeMessage;
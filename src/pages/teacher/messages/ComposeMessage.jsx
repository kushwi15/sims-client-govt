import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import CreatableSelect from 'react-select/creatable';
import { X, Paperclip, Send, Save } from 'lucide-react';
import { fetchUsers, fetchUserById, groupOptions } from './MessageData';
import axios from 'axios';
import { useLanguage } from '../../../contexts/LanguageContext';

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

// Content for language translation
const content = {
  en: {
    newMessage: 'New Message',
    messageType: 'Message Type',
    individualRecipients: 'Individual Recipients',
    groupMessage: 'Group Message',
    toLabel: 'To *',
    searchPlaceholder: 'Type to search users by name, email, or user ID (e.g., S001, T001, P001)...',
    searchHint: '💡 You can search by name, email, or user ID. User IDs follow the format: S001 (Student), T001 (Teacher), P001 (Parent)',
    addUserInput: (inputValue) => `Add user: "${inputValue}"`,
    selectGroup: 'Select Group *',
    groupHint: '💡 Group messages will be sent to all users in the selected category',
    subject: 'Subject *',
    subjectPlaceholder: 'Message subject',
    message: 'Message *',
    messagePlaceholder: 'Write your message here...',
    attachments: 'Attachments',
    addFiles: 'Add Files',
    fileSizeLimit: 'Max 5MB per file',
    saveDraft: 'Save Draft',
    cancel: 'Cancel',
    send: 'Send',
    sending: 'Sending...',
    loadingGroups: 'Loading groups...',
    validation: {
      subjectRequired: 'Subject is required',
      contentRequired: 'Message content is required',
      recipientsRequired: 'At least one recipient is required',
      groupRequired: 'Please select a group',
    },
    errors: {
      failedToSend: 'Failed to send message',
      invalidRecipient: 'Invalid recipient selection. Please check your recipients and try again.',
      authFailed: 'Authentication failed. Please log in again.',
      serverError: 'Server error. Please try again later.',
    },
    groupCountsLabel: (label, count) => `${label} (${count} users)`
  },
  te: {
    newMessage: 'కొత్త సందేశం',
    messageType: 'సందేశ రకం',
    individualRecipients: 'వ్యక్తిగత గ్రహీతలు',
    groupMessage: 'సమూహ సందేశం',
    toLabel: 'కు *',
    searchPlaceholder: 'పేరు, ఇమెయిల్ లేదా యూజర్ ఐడి (ఉదా. S001, T001, P001) ద్వారా వినియోగదారులను శోధించండి...',
    searchHint: '💡 మీరు పేరు, ఇమెయిల్ లేదా యూజర్ ఐడి ద్వారా శోధించవచ్చు. యూజర్ ఐడిలు ఈ ఫార్మాట్‌లో ఉంటాయి: S001 (విద్యార్థి), T001 (ఉపాధ్యాయుడు), P001 (తల్లిదండ్రులు)',
    addUserInput: (inputValue) => `వినియోగదారుని జోడించండి: "${inputValue}"`,
    selectGroup: 'సమూహాన్ని ఎంచుకోండి *',
    groupHint: '💡 సమూహ సందేశాలు ఎంచుకున్న వర్గంలోని వినియోగదారులందరికీ పంపబడతాయి',
    subject: 'సబ్జెక్టు *',
    subjectPlaceholder: 'సందేశ సబ్జెక్టు',
    message: 'సందేశం *',
    messagePlaceholder: 'మీ సందేశాన్ని ఇక్కడ రాయండి...',
    attachments: 'జోడింపులు',
    addFiles: 'ఫైళ్లను జోడించండి',
    fileSizeLimit: 'ఒక ఫైల్‌కు గరిష్టంగా 5MB',
    saveDraft: 'డ్రాఫ్ట్ సేవ్ చేయండి',
    cancel: 'రద్దు చేయండి',
    send: 'పంపండి',
    sending: 'పంపుతోంది...',
    loadingGroups: 'సమూహాలను లోడ్ చేస్తోంది...',
    validation: {
      subjectRequired: 'సబ్జెక్టు తప్పనిసరి',
      contentRequired: 'సందేశం తప్పనిసరి',
      recipientsRequired: 'కనీసం ఒక గ్రహీత తప్పనిసరి',
      groupRequired: 'దయచేసి ఒక సమూహాన్ని ఎంచుకోండి',
    },
    errors: {
      failedToSend: 'సందేశాన్ని పంపడంలో విఫలమైంది',
      invalidRecipient: 'చెల్లని గ్రహీత ఎంపిక. దయచేసి మీ గ్రహీతలను తనిఖీ చేసి మళ్ళీ ప్రయత్నించండి.',
      authFailed: 'అథెంటికేషన్ విఫలమైంది. దయచేసి మళ్ళీ లాగిన్ అవ్వండి.',
      serverError: 'సర్వర్ లోపం. దయచేసి తర్వాత మళ్ళీ ప్రయత్నించండి.',
    },
    groupCountsLabel: (label, count) => `${label} (${count} వినియోగదారులు})`
  }
};

function ComposeMessage({ onClose, onSend, onSaveDraft, replyTo }) {
  const { isEnglish } = useLanguage();
  const currentContent = useMemo(() => isEnglish ? content.en : content.te, [isEnglish]);

  const [formData, setFormData] = useState({
    subject: replyTo ? `Re: ${replyTo.subject}` : '',
    content: replyTo ? `\n\n---- Original Message ----\n${replyTo.content}` : '',
    recipients: replyTo
      ? [{ value: replyTo.sender, label: replyTo.sender }]
      : [],
    attachments: [],
    group: null // For group messaging
  });

  const [errors, setErrors] = useState({});
  const [isSending, setIsSending] = useState(false);
  const [individualRecipientOptions, setIndividualRecipientOptions] = useState([]);
  const [isLoadingOptions, setIsLoadingOptions] = useState(false);
  const [messageType, setMessageType] = useState('individual'); // 'individual' or 'group'
  const [groupCounts, setGroupCounts] = useState({});
  const [isLoadingGroupCounts, setIsLoadingGroupCounts] = useState(false);

  // Fetch group counts
  const fetchGroupCounts = useCallback(async () => {
    setIsLoadingGroupCounts(true);
    try {
      const counts = {};
      for (const group of ['all_students', 'all_teachers', 'all_parents', 'all']) {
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

  // Load group counts on component mount
  useEffect(() => {
    fetchGroupCounts();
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
        callback(options);
      } catch (error) {
        console.error('Error loading recipients:', error);
        callback([]);
      } finally {
        setIsLoadingOptions(false);
      }
    }, 500),
    []
  );

  const validateForm = () => {
    const newErrors = {};
    if (!formData.subject.trim()) newErrors.subject = currentContent.validation.subjectRequired;
    if (!formData.content.trim()) newErrors.content = currentContent.validation.contentRequired;

    if (messageType === 'individual' && formData.recipients.length === 0) {
      newErrors.recipients = currentContent.validation.recipientsRequired;
    }
    if (messageType === 'group' && !formData.group) {
      newErrors.group = currentContent.validation.groupRequired;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleRecipientsChange = async (selectedOptions, actionMeta) => {
    if (actionMeta.action === 'create-option') {
      const newInputValue = actionMeta.option.value;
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
      } else {
        console.error(`Invalid User ID: "${newInputValue}". Please enter a valid ID or select from suggestions.`);
        setFormData(prev => ({
          ...prev,
          recipients: selectedOptions.filter(opt => opt.value !== newInputValue)
        }));
      }
    } else {
      setFormData(prev => ({ ...prev, recipients: selectedOptions }));
    }
    setErrors(prev => ({ ...prev, recipients: '' }));
  };

  const handleGroupChange = (selectedOption) => {
    setFormData(prev => ({
      ...prev,
      group: selectedOption ? selectedOption.value : null,
      recipients: [] // Clear individual recipients when group is selected
    }));
    setErrors(prev => ({ ...prev, group: '' }));
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    setFormData(prev => ({
      ...prev,
      attachments: [...prev.attachments, ...files]
    }));
  };

  const removeAttachment = (index) => {
    setFormData(prev => ({
      ...prev,
      attachments: prev.attachments.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (asDraft = false) => {
    if (!asDraft && !validateForm()) return;

    setIsSending(true);

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('subject', formData.subject);
      formDataToSend.append('content', formData.content);
      formDataToSend.append('status', asDraft ? 'draft' : 'sent');

      if (messageType === 'group' && formData.group) {
        formDataToSend.append('group', formData.group);
        console.log(`Sending ${asDraft ? 'draft' : 'message'} to group: ${formData.group}`);
      } else if (messageType === 'individual' && formData.recipients.length > 0) {
        formData.recipients.forEach(recipient => {
          formDataToSend.append('recipients[]', recipient.value);
        });
        console.log(`Sending ${asDraft ? 'draft' : 'message'} to ${formData.recipients.length} individual recipients`);
      }

      // Handle attachments
      if (formData.attachments.length > 0) {
        formData.attachments.forEach(file => {
          formDataToSend.append('attachments', file);
        });
        console.log(`Including ${formData.attachments.length} attachments`);
      }

      const response = await axios.post(`${API_BASE_URL}/under-my-admin`, formDataToSend, {
        headers: {
          ...getAuthHeaders(),
          'Content-Type': 'multipart/form-data',
        },
      });

      console.log('Message sent successfully:', response.data);

      if (asDraft) {
        onSaveDraft && onSaveDraft(response.data);
      } else {
        onSend && onSend(response.data);
      }

      onClose();
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage = error.response?.data?.message || currentContent.errors.failedToSend;
      setErrors(prev => ({
        ...prev,
        submit: errorMessage
      }));

      // Show a more user-friendly error message
      if (error.response?.status === 400) {
        setErrors(prev => ({
          ...prev,
          submit: currentContent.errors.invalidRecipient
        }));
      } else if (error.response?.status === 401) {
        setErrors(prev => ({
          ...prev,
          submit: currentContent.errors.authFailed
        }));
      } else if (error.response?.status === 500) {
        setErrors(prev => ({
          ...prev,
          submit: currentContent.errors.serverError
        }));
      }
    } finally {
      setIsSending(false);
    }
  };

  const translatedGroupOptions = useMemo(() => {
    return groupOptions.map(option => ({
      ...option,
      label: currentContent[option.value] || option.label,
    }));
  }, [currentContent]);

  const groupSelectOptions = useMemo(() => {
    return translatedGroupOptions.map(option => ({
      ...option,
      label: groupCounts[option.value] !== undefined
        ? currentContent.groupCountsLabel(option.label, groupCounts[option.value])
        : option.label
    }));
  }, [translatedGroupOptions, groupCounts, currentContent]);

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <h2 className="text-lg font-medium text-gray-900">{currentContent.newMessage}</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-500"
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
              <label className="flex items-center">
                <input
                  type="radio"
                  name="messageType"
                  value="group"
                  checked={messageType === 'group'}
                  onChange={(e) => setMessageType(e.target.value)}
                  className="mr-2"
                />
                {currentContent.groupMessage}
              </label>
            </div>
          </div>

          {/* Recipients Selection */}
          {messageType === 'individual' ? (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{currentContent.toLabel}</label>
              <CreatableSelect
                isMulti
                options={individualRecipientOptions}
                value={formData.recipients}
                onChange={handleRecipientsChange}
                placeholder={currentContent.searchPlaceholder}
                className={`basic-select ${errors.recipients ? 'border-red-500' : ''}`}
                classNamePrefix="select"
                formatCreateLabel={(inputValue) => currentContent.addUserInput(inputValue)}
                loadOptions={loadIndividualRecipients}
                isValidNewOption={(inputValue, selectValue, selectOptions) => {
                  if (!inputValue) return false;
                  const exists = selectOptions.some(option =>
                    option.value.toLowerCase() === inputValue.toLowerCase()
                  );
                  return !exists;
                }}
                isLoading={isLoadingOptions}
              />
              {errors.recipients && <p className="mt-1 text-sm text-red-600">{errors.recipients}</p>}
              <p className="mt-1 text-xs text-gray-500">
                {currentContent.searchHint}
              </p>
            </div>
          ) : (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{currentContent.selectGroup}</label>
              <CreatableSelect
                isClearable
                isLoading={isLoadingGroupCounts}
                options={groupSelectOptions}
                value={groupSelectOptions.find(option => option.value === formData.group)}
                onChange={handleGroupChange}
                placeholder={isLoadingGroupCounts ? currentContent.loadingGroups : "Select a group..."}
                className={`basic-select ${errors.group ? 'border-red-500' : ''}`}
                classNamePrefix="select"
              />
              {errors.group && <p className="mt-1 text-sm text-red-600">{errors.group}</p>}
              <p className="mt-1 text-xs text-gray-500">
                {currentContent.groupHint}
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
            <label className="block text-sm font-medium text-gray-700 mb-1">{currentContent.message}</label>
            <textarea
              name="content"
              value={formData.content}
              onChange={handleChange}
              rows={10}
              className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${errors.content ? 'border-red-500' : 'border-gray-300'}`}
              placeholder={currentContent.messagePlaceholder}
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
              <span className="ml-2 text-sm text-gray-500">{currentContent.fileSizeLimit}</span>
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
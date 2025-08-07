import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  PlusCircle,
  Pencil,
  Trash2,
  Banknote,
  Building,
  QrCode, // Keep QrCode for the display
  Save,
  XCircle,
  Info,
  BadgeInfo,
  CheckCircle,
  X,
} from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';
import { useLanguage } from '../../../contexts/LanguageContext';

// Access API_BASE_URL from environment variables
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

const BankModule = () => {
  const { user } = useAuth();
  const { isEnglish } = useLanguage();
  const [banks, setBanks] = useState([]);
  const [currentBank, setCurrentBank] = useState({
    id: null,
    bankName: '',
    accountHolderName: '',
    accountNumber: '',
    ifscCode: '',
    upiId: '',
    qrFileName: '',
    admin_id: user?.profile?._id || user?.profile?.userId || user?.profile?.user_id || '', // Add admin ID
  });
  const [qrPreview, setQrPreview] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [alert, setAlert] = useState({ message: '', type: '' });

  const MAX_BANKS = 5;

  const content = {
    en: {
      moduleTitle: 'Manage Bank Details',
      addBankBtn: (count, max) => `Add New Bank (${count}/${max})`,
      maxBanksAdded: (max) => `Maximum of ${max} banks added. Please manage existing entries.`,
      formTitleAdd: 'Add New Bank',
      formTitleEdit: 'Edit Bank Details',
      bankNameLabel: 'Bank Name',
      accountHolderNameLabel: 'Account Holder Name',
      accountNumberLabel: 'Account Number',
      ifscCodeLabel: 'IFSC Code',
      upiIdLabel: 'UPI ID (Optional)',
      qrCodeLabel: 'QR Code Image (Optional)',
      bankNamePlaceholder: 'e.g., HDFC Bank',
      accountHolderNamePlaceholder: 'Account Holder Name',
      accountNumberPlaceholder: 'e.g., 50100XXXXXXX',
      ifscCodePlaceholder: 'e.g., HDFC000XXXX',
      upiIdPlaceholder: 'e.g., schoolname@upi',
      qrCodeUploaded: 'QR Code image uploaded successfully!',
      qrCodeFailed: 'Failed to upload QR code image.',
      qrCodePreview: 'QR Code Preview',
      qrCodeAvailable: 'QR Code already set. Upload new image to replace.',
      required: '*',
      cancelBtn: 'Cancel',
      saveChangesBtn: 'Save Changes',
      addBankBtnForm: 'Add Bank',
      existingBanks: 'Existing Banks',
      noBanks: 'No banks added yet. Click "Add New Bank" to get started.',
      accountHolderName: 'Account holder name:',
      account: 'Account:',
      ifsc: 'IFSC:',
      upi: 'UPI:',
      qrCodeAvailableText: 'QR Code available',
      editBank: 'Edit Bank',
      deleteBank: 'Delete Bank',
      confirmDelete: 'Are you sure you want to delete this bank?',
      alertAuthRequired: 'Authentication required. Please log in.',
      alertFetchFailed: 'Failed to load bank details.',
      alertRequiredFields: 'Bank Name, Account Holder Name, Account Number, and IFSC Code are required.',
      alertMaxBanks: (max) => `You can add a maximum of ${max} banks.`,
      alertUpdateSuccess: 'Bank details updated successfully!',
      alertAddSuccess: 'New bank added successfully!',
      alertSaveFailed: (message) => `Failed to save bank details: ${message}`,
      alertDeleteRequired: 'Authentication required to delete.',
      alertDeleteSuccess: 'Bank record deleted successfully!',
      alertDeleteFailed: (message) => `Failed to delete bank: ${message}`,
      alertQrCleared: 'QR Code image cleared.',
      alertLoading: 'Loading...',
    },
    te: {
      moduleTitle: 'బ్యాంక్ వివరాలను నిర్వహించండి',
      addBankBtn: (count, max) => `కొత్త బ్యాంక్ జోడించండి (${count}/${max})`,
      maxBanksAdded: (max) => `${max} బ్యాంక్‌లు గరిష్టంగా జోడించబడ్డాయి. దయచేసి ఇప్పటికే ఉన్న ఎంట్రీలను నిర్వహించండి.`,
      formTitleAdd: 'కొత్త బ్యాంక్ జోడించండి',
      formTitleEdit: 'బ్యాంక్ వివరాలను సవరించండి',
      bankNameLabel: 'బ్యాంక్ పేరు',
      accountHolderNameLabel: 'ఖాతాదారుని పేరు',
      accountNumberLabel: 'ఖాతా సంఖ్య',
      ifscCodeLabel: 'IFSC కోడ్',
      upiIdLabel: 'UPI ID (ఐచ్ఛికం)',
      qrCodeLabel: 'QR కోడ్ చిత్రం (ఐచ్ఛికం)',
      bankNamePlaceholder: 'ఉదా., HDFC బ్యాంక్',
      accountHolderNamePlaceholder: 'ఖాతాదారుని పేరు',
      accountNumberPlaceholder: 'ఉదా., 50100XXXXXXX',
      ifscCodePlaceholder: 'ఉదా., HDFC000XXXX',
      upiIdPlaceholder: 'ఉదా., schoolname@upi',
      qrCodeUploaded: 'QR కోడ్ చిత్రం విజయవంతంగా అప్‌లోడ్ చేయబడింది!',
      qrCodeFailed: 'QR కోడ్ చిత్రాన్ని అప్‌లోడ్ చేయడంలో విఫలమైంది.',
      qrCodePreview: 'QR కోడ్ ప్రివ్యూ',
      qrCodeAvailable: 'QR కోడ్ ఇప్పటికే సెట్ చేయబడింది. భర్తీ చేయడానికి కొత్త చిత్రాన్ని అప్‌లోడ్ చేయండి.',
      required: '*',
      cancelBtn: 'రద్దు చేయండి',
      saveChangesBtn: 'మార్పులను సేవ్ చేయండి',
      addBankBtnForm: 'బ్యాంక్ జోడించండి',
      existingBanks: 'ఇప్పటికే ఉన్న బ్యాంక్‌లు',
      noBanks: 'ఇంకా బ్యాంక్‌లు జోడించబడలేదు. ప్రారంభించడానికి "కొత్త బ్యాంక్ జోడించండి" పై క్లిక్ చేయండి.',
      accountHolderName: 'ఖాతాదారుని పేరు:',
      account: 'ఖాతా:',
      ifsc: 'IFSC:',
      upi: 'UPI:',
      qrCodeAvailableText: 'QR కోడ్ అందుబాటులో ఉంది',
      editBank: 'బ్యాంక్‌ను సవరించండి',
      deleteBank: 'బ్యాంక్‌ను తొలగించండి',
      confirmDelete: 'మీరు ఈ బ్యాంక్‌ను తొలగించాలనుకుంటున్నారా?',
      alertAuthRequired: 'ప్రామాణీకరణ అవసరం. దయచేసి లాగిన్ చేయండి.',
      alertFetchFailed: 'బ్యాంక్ వివరాలను లోడ్ చేయడంలో విఫలమైంది.',
      alertRequiredFields: 'బ్యాంక్ పేరు, ఖాతాదారుని పేరు, ఖాతా సంఖ్య, మరియు IFSC కోడ్ అవసరం.',
      alertMaxBanks: (max) => `మీరు గరిష్టంగా ${max} బ్యాంక్‌లను జోడించవచ్చు.`,
      alertUpdateSuccess: 'బ్యాంక్ వివరాలు విజయవంతంగా అప్‌డేట్ చేయబడ్డాయి!',
      alertAddSuccess: 'కొత్త బ్యాంక్ విజయవంతంగా జోడించబడింది!',
      alertSaveFailed: (message) => `బ్యాంక్ వివరాలను సేవ్ చేయడంలో విఫలమైంది: ${message}`,
      alertDeleteRequired: 'తొలగించడానికి ప్రామాణీకరణ అవసరం.',
      alertDeleteSuccess: 'బ్యాంక్ రికార్డు విజయవంతంగా తొలగించబడింది!',
      alertDeleteFailed: (message) => `బ్యాంక్‌ను తొలగించడంలో విఫలమైంది: ${message}`,
      alertQrCleared: 'QR కోడ్ చిత్రం క్లియర్ చేయబడింది.',
      alertLoading: 'లోడ్ అవుతోంది...',
    },
  };

  const t = (key, ...args) => {
    const value = content[isEnglish ? 'en' : 'te'][key];
    if (typeof value === 'function') {
      return value(...args);
    }
    return value;
  };

  useEffect(() => {
    const fetchBankDetails = async () => {
      const token = JSON.parse(localStorage.getItem('authToken'));
      if (!token) {
        console.error('No authentication token found');
        setAlert({ message: t('alertAuthRequired'), type: 'error' });
        return;
      }
      try {
        const res = await axios.get(`${API_BASE_URL}/api/bank/`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const fetchedData = res.data;
        if (Array.isArray(fetchedData)) {
          setBanks(fetchedData);
        } else if (fetchedData) {
          setBanks([fetchedData]);
        } else {
          setBanks([]);
        }
        console.log('Fetched banks:', res.data);
      } catch (e) {
        console.error('Failed to fetch banks:', e);
        setAlert({ message: t('alertFetchFailed'), type: 'error' });
        setBanks([]);
      }
    };

    fetchBankDetails();
  }, [t]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCurrentBank(prev => ({ ...prev, [name]: value }));
  };

  const handleQrCodeChange = async (e) => {
    const file = e.target.files[0];

    if (!file) {
      setQrPreview(null);
      setCurrentBank(prev => ({ ...prev, qrFileName: '' }));
      setAlert({ message: t('alertQrCleared'), type: 'info' });
      return;
    }

    const uploadFile = new FormData();
    uploadFile.append("file", file);
    uploadFile.append("upload_preset", "sims_development");
    uploadFile.append("cloud_name", "duxyycuty");

    try {
      const response = await axios.post('https://api.cloudinary.com/v1_1/duxyycuty/image/upload', uploadFile);
      const qrFileUrl = response.data.url;
      console.log('qrFile URL is :', qrFileUrl);
      setCurrentBank(prev => ({ ...prev, qrFileName: qrFileUrl }));
      setQrPreview(qrFileUrl);
      setAlert({ message: t('qrCodeUploaded'), type: 'success' });
    } catch (error) {
      console.error('Error uploading QR code:', error);
      setAlert({ message: t('qrCodeFailed'), type: 'error' });
      setQrPreview(null);
      setCurrentBank(prev => ({ ...prev, qrFileName: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = JSON.parse(localStorage.getItem('authToken'));
    if (!token) {
      setAlert({ message: t('alertAuthRequired'), type: 'error' });
      return;
    }

    if (!currentBank.bankName || !currentBank.accountHolderName || !currentBank.accountNumber || !currentBank.ifscCode) {
      setAlert({ message: t('alertRequiredFields'), type: 'error' });
      return;
    }

    try {
      if (currentBank.id) {
        await axios.put(`${API_BASE_URL}/api/bank/${currentBank.id}`, currentBank, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setAlert({ message: t('alertUpdateSuccess'), type: 'success' });
      } else {
        if (banks.length >= MAX_BANKS) {
          setAlert({ message: t('alertMaxBanks', MAX_BANKS), type: 'error' });
          return;
        }
        await axios.post(`${API_BASE_URL}/api/bank/`, currentBank, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setAlert({ message: t('alertAddSuccess'), type: 'success' });
      }
      const res = await axios.get(`${API_BASE_URL}/api/bank/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setBanks(res.data || []);
      resetForm();
    } catch (err) {
      console.error('Error saving bank details:', err);
      setAlert({ message: t('alertSaveFailed', err.response?.data?.message || err.message), type: 'error' });
    }
  };

  const handleEditClick = (bank) => {
    setCurrentBank({
      id: bank._id,
      bankName: bank.bankName,
      accountHolderName: bank.accountHolderName,
      accountNumber: bank.accountNumber,
      ifscCode: bank.ifscCode,
      upiId: bank.upiId,
      qrFileName: bank.qrFileName,
      admin_id: user?.profile?._id || user?.profile?.userId || user?.profile?.user_id || '',
    });
    setQrPreview(bank.qrFileName);
    setShowForm(true);
    setAlert({ message: '', type: '' });
  };

  const handleDelete = async (id) => {
    if (window.confirm(t('confirmDelete'))) {
      const token = JSON.parse(localStorage.getItem('authToken'));
      if (!token) {
        setAlert({ message: t('alertDeleteRequired'), type: 'error' });
        return;
      }
      try {
        await axios.delete(`${API_BASE_URL}/api/bank/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setBanks(banks.filter(bank => bank._id !== id));
        if (currentBank.id === id) {
          resetForm();
        }
        setAlert({ message: t('alertDeleteSuccess'), type: 'success' });
      } catch (error) {
        console.error('Error deleting bank:', error);
        setAlert({ message: t('alertDeleteFailed', error.response?.data?.message || error.message), type: 'error' });
      }
    }
  };

  const resetForm = () => {
    setCurrentBank({
      id: null,
      bankName: '',
      accountHolderName: '',
      accountNumber: '',
      ifscCode: '',
      upiId: '',
      qrFileName: '',
      admin_id: user?.profile?._id || user?.profile?.userId || user?.profile?.user_id || '',
    });
    setQrPreview(null);
    setShowForm(false);
  };

  return (
    <div className="px-0 sm:px-2 md:px-4 lg:p-6 flex flex-col gap-2 sm:gap-4 lg:gap-8">
      {/* Header */}
      <div className="flex items-center mb-8 pb-4 border-b border-gray-200">
        <Banknote className="mr-4 text-indigo-600" size={36} />
        <h1 className="text-3xl lg:text-4xl font-extrabold text-gray-900 leading-tight">{t('moduleTitle')}</h1>
      </div>

      {/* Alert Message */}
      {alert.message && (
        <div className={`flex items-center justify-between p-4 mb-6 rounded-lg shadow-md ${alert.type === 'success' ? 'bg-green-100 text-green-800 border border-green-200' :
          alert.type === 'error' ? 'bg-red-100 text-red-800 border border-red-200' :
            'bg-blue-100 text-blue-800 border border-blue-200'
          }`} role="alert">
          <div className="flex items-center">
            {alert.type === 'success' && <CheckCircle className="mr-3" size={20} />}
            {alert.type === 'error' && <XCircle className="mr-3" size={20} />}
            {alert.type === 'info' && <Info className="mr-3" size={20} />}
            <span className="text-sm font-medium">{alert.message}</span>
          </div>
          <button
            onClick={() => setAlert({ message: '', type: '' })}
            className={`p-1 rounded-full transition-colors ${alert.type === 'success' ? 'hover:bg-green-200' :
              alert.type === 'error' ? 'hover:bg-red-200' :
                'hover:bg-blue-200'
              }`}
            aria-label="Dismiss alert"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* Add New Bank Button */}
      <div className="mb-6">
        {!showForm && (
          <button
            onClick={() => { resetForm(); setShowForm(true); setAlert({ message: '', type: '' }); }}
            disabled={banks.length >= MAX_BANKS}
            className="w-full flex items-center justify-center px-6 py-3 border border-transparent text-base font-semibold rounded-lg shadow-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-500 focus:ring-opacity-50 disabled:opacity-60 disabled:cursor-not-allowed transition transform hover:-translate-y-0.5"
          >
            <PlusCircle className="mr-2" size={22} />
            {t('addBankBtn', banks.length, MAX_BANKS)}
          </button>
        )}
        {banks.length >= MAX_BANKS && !showForm && (
          <p className="mt-4 text-sm text-yellow-800 bg-yellow-50 border-l-4 border-yellow-400 p-3 rounded-md shadow-sm flex items-center">
            <BadgeInfo className="inline mr-2 text-yellow-500" size={18} /> {t('maxBanksAdded', MAX_BANKS)}
          </p>
        )}
      </div>

      {/* Bank Form (Add/Edit) */}
      {showForm && (
        <div className="bg-white p-6 md:p-8 rounded-xl border border-gray-200 shadow-lg mb-8 transition-all duration-300 ease-in-out transform scale-100 opacity-100">
          <h2 className="text-2xl font-bold mb-6 text-gray-900">{currentBank.id ? t('formTitleEdit') : t('formTitleAdd')}</h2>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="bankName" className="block text-sm font-medium text-gray-700 mb-1">
                {t('bankNameLabel')} <span className="text-red-500">{t('required')}</span>
              </label>
              <input
                type="text"
                id="bankName"
                name="bankName"
                value={currentBank.bankName}
                onChange={handleChange}
                className="mt-1 block w-full border border-gray-300 rounded-lg shadow-sm py-2.5 px-4 focus:ring-indigo-500 focus:border-indigo-500 text-gray-900 placeholder-gray-400 text-base transition-colors"
                placeholder={t('bankNamePlaceholder')}
                required
              />
            </div>
            <div>
              <label htmlFor="accountHolderName" className="block text-sm font-medium text-gray-700 mb-1">
                {t('accountHolderNameLabel')} <span className="text-red-500">{t('required')}</span>
              </label>
              <input
                type="text"
                id="accountHolderName"
                name="accountHolderName"
                value={currentBank.accountHolderName}
                onChange={handleChange}
                className="mt-1 block w-full border border-gray-300 rounded-lg shadow-sm py-2.5 px-4 focus:ring-indigo-500 focus:border-indigo-500 text-gray-900 placeholder-gray-400 text-base transition-colors"
                placeholder={t('accountHolderNamePlaceholder')}
                required
              />
            </div>
            <div>
              <label htmlFor="accountNumber" className="block text-sm font-medium text-gray-700 mb-1">
                {t('accountNumberLabel')} <span className="text-red-500">{t('required')}</span>
              </label>
              <input
                type="text"
                id="accountNumber"
                name="accountNumber"
                value={currentBank.accountNumber}
                onChange={handleChange}
                className="mt-1 block w-full border border-gray-300 rounded-lg shadow-sm py-2.5 px-4 focus:ring-indigo-500 focus:border-indigo-500 text-gray-900 placeholder-gray-400 text-base transition-colors"
                placeholder={t('accountNumberPlaceholder')}
                required
              />
            </div>
            <div>
              <label htmlFor="ifscCode" className="block text-sm font-medium text-gray-700 mb-1">
                {t('ifscCodeLabel')} <span className="text-red-500">{t('required')}</span>
              </label>
              <input
                type="text"
                id="ifscCode"
                name="ifscCode"
                value={currentBank.ifscCode}
                onChange={handleChange}
                className="mt-1 block w-full border border-gray-300 rounded-lg shadow-sm py-2.5 px-4 focus:ring-indigo-500 focus:border-indigo-500 text-gray-900 placeholder-gray-400 text-base transition-colors"
                placeholder={t('ifscCodePlaceholder')}
                required
              />
            </div>
            <div>
              <label htmlFor="upiId" className="block text-sm font-medium text-gray-700 mb-1">{t('upiIdLabel')}</label>
              <input
                type="text"
                id="upiId"
                name="upiId"
                value={currentBank.upiId}
                onChange={handleChange}
                className="mt-1 block w-full border border-gray-300 rounded-lg shadow-sm py-2.5 px-4 focus:ring-indigo-500 focus:border-indigo-500 text-gray-900 placeholder-gray-400 text-base transition-colors"
                placeholder={t('upiIdPlaceholder')}
              />
            </div>
            <div>
              <label htmlFor="qrCode" className="block text-sm font-medium text-gray-700 mb-2">{t('qrCodeLabel')}</label>
              <input
                type="file"
                id="qrCode"
                name="qrCode"
                accept="image/png, image/jpeg, image/webp"
                onChange={handleQrCodeChange}
                className="block w-full text-sm text-gray-900 border border-gray-300 rounded-lg cursor-pointer bg-gray-50 focus:outline-none file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-indigo-100 file:text-indigo-700 hover:file:bg-indigo-200 transition-colors"
              />
              {qrPreview && (
                <div className="mt-4 p-3 border border-gray-200 rounded-md bg-gray-50 flex items-center justify-center flex-col sm:flex-row gap-3">
                  <img src={qrPreview} alt={t('qrCodePreview')} className="max-w-[100px] max-h-[100px] object-contain rounded-sm shadow-sm" />
                  <span className="text-sm text-gray-700 font-medium">{t('qrCodePreview')}</span>
                </div>
              )}
              {currentBank.qrFileName && !qrPreview && (
                <p className="mt-2 text-sm text-gray-600 flex items-center bg-blue-50 border-l-4 border-blue-400 p-2 rounded-md">
                  <Info size={16} className="mr-2 text-blue-500" /> {t('qrCodeAvailable')}
                </p>
              )}
            </div>
            <div className="flex justify-end space-x-3 pt-4 border-t border-gray-100">
              <button
                type="button"
                onClick={() => { resetForm(); setAlert({ message: '', type: '' }); }}
                className="flex items-center px-5 py-2.5 border border-gray-300 rounded-lg shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-4 focus:ring-gray-300 focus:ring-opacity-50 transition-colors"
              >
                <XCircle className="mr-2" size={20} />
                {t('cancelBtn')}
              </button>
              <button
                type="submit"
                className="flex items-center px-5 py-2.5 border border-transparent text-sm font-medium rounded-lg shadow-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-500 focus:ring-opacity-50 transition-colors"
              >
                <Save className="mr-2" size={20} />
                {currentBank.id ? t('saveChangesBtn') : t('addBankBtnForm')}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* List of Added Banks */}
      <div className="bg-white p-6 md:p-8 rounded-xl shadow-lg border border-gray-200">
        <h2 className="text-2xl font-bold mb-6 text-gray-900">{t('existingBanks')}</h2>
        {banks.length === 0 ? (
          <p className="text-gray-500 text-center py-4">{t('noBanks')}</p>
        ) : (
          <ul className="space-y-4">
            {banks.map((bank) => (
              <li key={bank._id} className="border border-gray-200 rounded-lg p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center bg-gray-50 hover:shadow-lg transition-shadow duration-200">
                <div className="flex-grow mb-4 sm:mb-0">
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center mb-1">
                    <Building size={20} className="mr-2 text-indigo-600" />
                    {bank.bankName}
                  </h3>
                  <p className="text-sm text-gray-700 ml-7"><span className="font-medium">{t('accountHolderName')}:</span> {bank.accountHolderName}</p>
                  <p className="text-sm text-gray-700 ml-7"><span className="font-medium">{t('account')}:</span> {bank.accountNumber}</p>
                  <p className="text-sm text-gray-700 ml-7"><span className="font-medium">{t('ifsc')}:</span> {bank.ifscCode}</p>
                  {bank.upiId && <p className="text-sm text-gray-700 ml-7"><span className="font-medium">{t('upi')}:</span> {bank.upiId}</p>}
                  {bank.qrFileName && (
                    <div className="mt-2 ml-7 flex items-center text-gray-600">
                      <QrCode size={18} className="mr-2 text-gray-500" />
                      <span className="text-sm">{t('qrCodeAvailableText')}</span>
                    </div>
                  )}
                </div>
                <div className="flex space-x-2 mt-3 sm:mt-0">
                  <button
                    onClick={() => handleEditClick(bank)}
                    className="p-2.5 rounded-full text-indigo-600 bg-indigo-50 hover:bg-indigo-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
                    title={t('editBank')}
                  >
                    <Pencil size={20} />
                  </button>
                  <button
                    onClick={() => handleDelete(bank._id)}
                    className="p-2.5 rounded-full text-red-600 bg-red-50 hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors"
                    title={t('deleteBank')}
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default BankModule;
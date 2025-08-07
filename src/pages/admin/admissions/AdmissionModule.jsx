import React, { useState, useEffect, useMemo, useCallback } from 'react';
import axios from 'axios';
import Select from 'react-select';
import {
  User, Mail, Phone, Home, Key, Image, Users, FileText, Plus, X, Calendar, Venus, Briefcase, School, Paperclip, Hash, BookOpen, IdCard, CheckCircle, Info
} from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext';
import { useLanguage } from '../../../contexts/LanguageContext';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

const api = axios.create({ baseURL: `${API_BASE_URL}/api` });

api.interceptors.request.use(
  (config) => {
    const token = JSON.parse(localStorage.getItem('authToken'));
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    config.headers['Content-Type'] = 'application/json';
    return config;
  },
  (error) => Promise.reject(error)
);

const content = {
  en: {
    admissionForm: 'Admission Form',
    existingParent: 'Existing Parent',
    newAdmission: 'New Admission',
    existingParentDetails: 'Existing Parent Details',
    enterExistingParentId: 'Enter Existing Parent ID',
    enterExistingParentIdPlaceholder: 'Enter Existing Parent ID (e.g., P001, P002)',
    parentIdNotFound: 'Parent ID not found.',
    parentName: 'Parent Name',
    parentNamePlaceholder: 'Parent Name will appear here',
    parentId: 'Parent ID',
    parentIdPlaceholder: 'Parent ID will appear here',
    parentPassword: 'Parent Password',
    parentPasswordPlaceholder: 'Enter a password for the parent',
    parentDetails: 'Parent Details',
    parentNameLabel: 'Parent Name',
    parentEmail: 'Parent Email',
    parentPhone: 'Parent Phone',
    parentAddress: 'Parent Address',
    parentAddressPlaceholder: 'Enter parent address',
    parentImage: 'Parent Image',
    uploadParentImage: 'Upload Parent Image',
    childDetails: 'Child Details',
    addChild: 'Add Child',
    noChildrenAdded: 'No children added yet.',
    studentDetails: (index) => `Student Details #${index + 1}`,
    studentId: 'Student ID',
    studentIdPlaceholder: 'Enter Student ID',
    studentPassword: 'Student Password',
    studentPasswordPlaceholder: 'Enter a password for the student',
    studentName: 'Student Name',
    studentNamePlaceholder: 'Enter student name',
    dateOfBirth: 'Date of Birth',
    selectGender: 'Select Gender',
    selectClass: 'Select Class',
    studentType: 'Student Type',
    uploadAvatar: 'Upload Avatar',
    uploadDocuments: 'Upload Documents',
    migratedStudentInfo: 'Migrated Student Information',
    previousSchoolName: 'Previous School Name',
    previousSchoolAddress: 'Previous School Address',
    previousSchoolPhone: 'Previous School Phone',
    previousSchoolStartDate: 'Previous School Start Date',
    previousSchoolEndDate: 'Previous School End Date',
    saveAdmission: 'Save Admission',
    admissionAddedSuccess: 'The Admission has been added successfully!',
    errorOccurred: 'An error occurred during admission. Please try again.',
    formErrors: 'Please correct the errors in the form.',
    adminIdMissing: 'Admin ID is missing. Please log in again.',
    selectGenderLabel: 'Select Gender',
    genderOptions: [
      { value: 'Male', label: 'Male' },
      { value: 'Female', label: 'Female' },
      { value: 'Other', label: 'Other' },
    ],
    selectStudentType: 'Select Student Type',
    studentTypeOptions: [
      { value: 'Current Student', label: 'Current Student' },
      { value: 'Migrated Student', label: 'Migrated Student' },
    ],
    validation: {
      parentIdRequired: 'Parent ID is required',
      passwordRequired: 'Password is required',
      nameRequired: 'Name is required',
      emailRequired: 'Email is required',
      invalidEmail: 'Email format is invalid',
      phoneRequired: 'Phone number is required',
      invalidPhone: 'Phone number must be 10 digits',
      addressRequired: 'Address is required',
      studentIdRequired: 'Student ID is required',
      dobRequired: 'Date of Birth is required',
      studentAge: 'Student must be at least 3 years old',
      genderRequired: 'Gender is required',
      classRequired: 'Class is required',
      studentTypeRequired: 'Student Type is required',
      prevSchoolNameRequired: 'Previous School Name is required',
      prevSchoolAddressRequired: 'Previous School Address is required',
      prevSchoolPhoneRequired: 'Previous School Phone is required',
      prevSchoolStartDateRequired: 'Start Date is required',
      prevSchoolEndDateRequired: 'End Date is required',
      oneChildRequired: 'Please add at least one child.',
      selectExistingParent: 'Please select an existing parent.',
      enterValidParentId: 'Please enter a valid Parent ID to proceed.',
    },
  },
  te: {
    admissionForm: 'ప్రవేశ పత్రం',
    existingParent: 'ఇప్పటికే ఉన్న తల్లిదండ్రులు',
    newAdmission: 'కొత్త ప్రవేశం',
    existingParentDetails: 'ఇప్పటికే ఉన్న తల్లిదండ్రుల వివరాలు',
    enterExistingParentId: 'ఇప్పటికే ఉన్న తల్లిదండ్రుల ఐడిని నమోదు చేయండి',
    enterExistingParentIdPlaceholder: 'ఇప్పటికే ఉన్న తల్లిదండ్రుల ఐడిని నమోదు చేయండి (ఉదా. P001, P002)',
    parentIdNotFound: 'తల్లిదండ్రుల ఐడి దొరకలేదు.',
    parentName: 'తల్లిదండ్రుల పేరు',
    parentNamePlaceholder: 'తల్లిదండ్రుల పేరు ఇక్కడ కనిపిస్తుంది',
    parentId: 'తల్లిదండ్రుల ఐడి',
    parentIdPlaceholder: 'తల్లిదండ్రుల ఐడి ఇక్కడ కనిపిస్తుంది',
    parentPassword: 'తల్లిదండ్రుల పాస్‌వర్డ్',
    parentPasswordPlaceholder: 'తల్లిదండ్రులకు ఒక పాస్‌వర్డ్ నమోదు చేయండి',
    parentDetails: 'తల్లిదండ్రుల వివరాలు',
    parentNameLabel: 'తల్లిదండ్రుల పేరు',
    parentEmail: 'తల్లిదండ్రుల ఈమెయిల్',
    parentPhone: 'తల్లిదండ్రుల ఫోన్',
    parentAddress: 'తల్లిదండ్రుల చిరునామా',
    parentAddressPlaceholder: 'తల్లిదండ్రుల చిరునామాను నమోదు చేయండి',
    parentImage: 'తల్లిదండ్రుల చిత్రం',
    uploadParentImage: 'తల్లిదండ్రుల చిత్రాన్ని అప్‌లోడ్ చేయండి',
    childDetails: 'పిల్లల వివరాలు',
    addChild: 'పిల్లలను చేర్చండి',
    noChildrenAdded: 'ఇంకా పిల్లలను చేర్చలేదు.',
    studentDetails: (index) => `విద్యార్థి వివరాలు #${index + 1}`,
    studentId: 'విద్యార్థి ఐడి',
    studentIdPlaceholder: 'విద్యార్థి ఐడిని నమోదు చేయండి',
    studentPassword: 'విద్యార్థి పాస్‌వర్డ్',
    studentPasswordPlaceholder: 'విద్యార్థికి ఒక పాస్‌వర్డ్ నమోదు చేయండి',
    studentName: 'విద్యార్థి పేరు',
    studentNamePlaceholder: 'విద్యార్థి పేరును నమోదు చేయండి',
    dateOfBirth: 'పుట్టిన తేది',
    selectGender: 'లింగాన్ని ఎంచుకోండి',
    selectClass: 'తరగతిని ఎంచుకోండి',
    studentType: 'విద్యార్థి రకం',
    uploadAvatar: 'అవతార్ అప్‌లోడ్ చేయండి',
    uploadDocuments: 'పత్రాలు అప్‌లోడ్ చేయండి',
    migratedStudentInfo: 'వచ్చి చేరిన విద్యార్థి సమాచారం',
    previousSchoolName: 'మునుపటి పాఠశాల పేరు',
    previousSchoolAddress: 'మునుపటి పాఠశాల చిరునామా',
    previousSchoolPhone: 'మునుపటి పాఠశాల ఫోన్',
    previousSchoolStartDate: 'మునుపటి పాఠశాల ప్రారంభ తేది',
    previousSchoolEndDate: 'మునుపటి పాఠశాల ముగింపు తేది',
    saveAdmission: 'ప్రవేశం సేవ్ చేయండి',
    admissionAddedSuccess: 'ప్రవేశం విజయవంతంగా చేర్చబడింది!',
    errorOccurred: 'ప్రవేశం సమయంలో లోపం సంభవించింది. దయచేసి మళ్ళీ ప్రయత్నించండి.',
    formErrors: 'దయచేసి ఫారంలో ఉన్న లోపాలను సరిచేయండి.',
    adminIdMissing: 'అడ్మిన్ ఐడి లేదు. దయచేసి మళ్ళీ లాగిన్ చేయండి.',
    selectGenderLabel: 'లింగాన్ని ఎంచుకోండి',
    genderOptions: [
      { value: 'Male', label: 'పురుషుడు' },
      { value: 'Female', label: 'స్త్రీ' },
      { value: 'Other', label: 'ఇతర' },
    ],
    selectStudentType: 'విద్యార్థి రకాన్ని ఎంచుకోండి',
    studentTypeOptions: [
      { value: 'Current Student', label: 'ప్రస్తుత విద్యార్థి' },
      { value: 'Migrated Student', label: 'వచ్చి చేరిన విద్యార్థి' },
    ],
    validation: {
      parentIdRequired: 'తల్లిదండ్రుల ఐడి తప్పనిసరి',
      passwordRequired: 'పాస్‌వర్డ్ తప్పనిసరి',
      nameRequired: 'పేరు తప్పనిసరి',
      emailRequired: 'ఈమెయిల్ తప్పనిసరి',
      invalidEmail: 'ఈమెయిల్ ఫార్మాట్ సరికాదు',
      phoneRequired: 'ఫోన్ నెంబరు తప్పనిసరి',
      invalidPhone: 'ఫోన్ నెంబరు 10 అంకెలు ఉండాలి',
      addressRequired: 'చిరునామా తప్పనిసరి',
      studentIdRequired: 'విద్యార్థి ఐడి తప్పనిసరి',
      dobRequired: 'పుట్టిన తేది తప్పనిసరి',
      studentAge: 'విద్యార్థికి కనీసం 3 సంవత్సరాలు ఉండాలి',
      genderRequired: 'లింగం తప్పనిసరి',
      classRequired: 'తరగతి తప్పనిసరి',
      studentTypeRequired: 'విద్యార్థి రకం తప్పనిసరి',
      prevSchoolNameRequired: 'మునుపటి పాఠశాల పేరు తప్పనిసరి',
      prevSchoolAddressRequired: 'మునుపటి పాఠశాల చిరునామా తప్పనిసరి',
      prevSchoolPhoneRequired: 'మునుపటి పాఠశాల ఫోన్ తప్పనిసరి',
      prevSchoolStartDateRequired: 'ప్రారంభ తేది తప్పనిసరి',
      prevSchoolEndDateRequired: 'మునుపటి పాఠశాల ముగింపు తేది తప్పనిసరి',
      oneChildRequired: 'దయచేసి కనీసం ఒక పిల్లవాడిని చేర్చండి.',
      selectExistingParent: 'దయచేసి ఇప్పటికే ఉన్న తల్లిదండ్రులను ఎంచుకోండి.',
      enterValidParentId: 'కొనసాగడానికి దయచేసి సరైన తల్లిదండ్రుల ఐడిని నమోదు చేయండి.',
    },
  },
};

const initialParentData = {
  parentId: '',
  password: '',
  name: '',
  email: '',
  phone: '',
  address: '',
  image: null,
};

const createInitialStudentData = () => ({
  id: Date.now(),
  studentId: '',
  password: '',
  name: '',
  dateOfBirth: '',
  gender: null,
  class: null,
  studentType: null,
  avatar: null,
  documents: [],
  studentDocumentsFiles: [],
  showPassword: false,
  previousSchoolName: '',
  previousSchoolAddress: '',
  previousSchoolPhone: '',
  previousSchoolStartDate: '',
  previousSchoolEndDate: '',
});

function AdmissionModule() {
  const { isEnglish } = useLanguage();
  const currentContent = useMemo(() => isEnglish ? content.en : content.te, [isEnglish]);
  const { user } = useAuth();

  const [admissionMode, setAdmissionMode] = useState('newAdmission');
  const [parentData, setParentData] = useState(initialParentData);
  const [studentsData, setStudentsData] = useState([]);
  const [parentErrors, setParentErrors] = useState({});
  const [studentsErrors, setStudentsErrors] = useState([]);
  const [submissionMessage, setSubmissionMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [showParentPassword, setShowParentPassword] = useState(false);
  const [existingParentIdInput, setExistingParentIdInput] = useState('');
  const [selectedExistingParent, setSelectedExistingParent] = useState(null);
  const [foundExistingChildren, setFoundExistingChildren] = useState([]);
  const [existingParentError, setExistingParentError] = useState('');
  const [classOptions, setClassOptions] = useState([]);
  const [existingParents, setExistingParents] = useState([]);

  const GENDER_OPTIONS = useMemo(() => [
    { value: '', label: currentContent.selectGender },
    ...currentContent.genderOptions,
  ], [currentContent]);

  const STUDENT_TYPE_OPTIONS = useMemo(() => [
    { value: 'Current Student', label: currentContent.studentTypeOptions[0].label },
    { value: 'Migrated Student', label: currentContent.studentTypeOptions[1].label },
  ], [currentContent]);

  // Fetches initial data on component mount.
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const [classesRes, parentsRes] = await Promise.all([
          api.get('/classes/names/all'),
          api.get('/parents'),
        ]);
        setClassOptions(classesRes.data.map(item => ({ label: item.class_name, value: item.class_name })));
        setExistingParents(parentsRes.data);
      } catch (error) {
        console.error("Error fetching initial data:", error);
      }
    };
    fetchInitialData();
  }, []);

  // Resets form state when admission mode changes.
  useEffect(() => {
    setParentData(initialParentData);
    setStudentsData([]);
    setParentErrors({});
    setStudentsErrors([]);
    setSubmissionMessage('');
    setSelectedExistingParent(null);
    setFoundExistingChildren([]);
    setExistingParentIdInput('');
    setExistingParentError('');
  }, [admissionMode]);

  // Adjusts studentsErrors array length when studentsData changes.
  useEffect(() => {
    setStudentsErrors(prevErrors => Array(studentsData.length).fill(null).map((_, i) => prevErrors[i] || {}));
  }, [studentsData.length]);

  const uploadFileToCloudinary = useCallback(async (file, preset = "sims_development") => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", preset);
    formData.append("cloud_name", "duxyycuty");
    try {
      const response = await axios.post('https://api.cloudinary.com/v1_1/duxyycuty/image/upload', formData);
      return response.data.url;
    } catch (error) {
      console.error('Error uploading file to Cloudinary:', error);
      throw error;
    }
  }, []);

  // --- Validation Functions ---
  const validateParentForm = useCallback(() => {
    if (admissionMode === 'existingParent' && !selectedExistingParent) {
      setParentErrors({ parentId: currentContent.validation.selectExistingParent });
      return false;
    }

    if (admissionMode === 'newAdmission') {
      const errors = {};
      if (!parentData.parentId) errors.parentId = currentContent.validation.parentIdRequired;
      if (!parentData.password) errors.password = currentContent.validation.passwordRequired;
      if (!parentData.name) errors.name = currentContent.validation.nameRequired;
      if (!parentData.email) {
        errors.email = currentContent.validation.emailRequired;
      } else if (!/\S+@\S+\.\S+/.test(parentData.email)) {
        errors.email = currentContent.validation.invalidEmail;
      }
      if (!parentData.phone) {
        errors.phone = currentContent.validation.phoneRequired;
      } else if (!/^\d{10}$/.test(parentData.phone)) {
        errors.phone = currentContent.validation.invalidPhone;
      }
      if (!parentData.address) errors.address = currentContent.validation.addressRequired;
      setParentErrors(errors);
      return Object.keys(errors).length === 0;
    }

    setParentErrors({});
    return true;
  }, [admissionMode, parentData, selectedExistingParent, currentContent]);

  const validateStudentForm = useCallback((student, index) => {
    const errors = {};
    if (!student.studentId) errors.studentId = currentContent.validation.studentIdRequired;
    if (!student.password) errors.password = currentContent.validation.passwordRequired;
    if (!student.name) errors.name = currentContent.validation.nameRequired;

    if (!student.dateOfBirth) {
      errors.dateOfBirth = currentContent.validation.dobRequired;
    } else {
      const dob = new Date(student.dateOfBirth);
      const threeYearsAgo = new Date(new Date().setFullYear(new Date().getFullYear() - 3));
      if (dob > threeYearsAgo) {
        errors.dateOfBirth = currentContent.validation.studentAge;
      }
    }

    if (!student.gender) errors.gender = currentContent.validation.genderRequired;
    if (!student.class) errors.class = currentContent.validation.classRequired;
    if (!student.studentType) errors.studentType = currentContent.validation.studentTypeRequired;

    if (student.studentType?.value === 'Migrated Student') {
      if (!student.previousSchoolName) errors.previousSchoolName = currentContent.validation.prevSchoolNameRequired;
      if (!student.previousSchoolAddress) errors.previousSchoolAddress = currentContent.validation.prevSchoolAddressRequired;
      if (!student.previousSchoolPhone) {
        errors.previousSchoolPhone = currentContent.validation.prevSchoolPhoneRequired;
      } else if (!/^\d{10}$/.test(student.previousSchoolPhone)) {
        errors.previousSchoolPhone = currentContent.validation.invalidPhone;
      }
      if (!student.previousSchoolStartDate) errors.previousSchoolStartDate = currentContent.validation.prevSchoolStartDateRequired;
      if (!student.previousSchoolEndDate) errors.previousSchoolEndDate = currentContent.validation.prevSchoolEndDateRequired;
    }

    setStudentsErrors(prevErrors => {
      const newErrors = [...prevErrors];
      newErrors[index] = errors;
      return newErrors;
    });
    return Object.keys(errors).length === 0;
  }, [currentContent]);

  const validateAllForms = useCallback(() => {
    const isParentFormValid = validateParentForm();
    let allStudentsValid = true;

    if (studentsData.length === 0) {
      setSubmissionMessage(currentContent.validation.oneChildRequired);
      setTimeout(() => setSubmissionMessage(''), 3000);
      return false;
    }

    studentsData.forEach((student, index) => {
      if (!validateStudentForm(student, index)) {
        allStudentsValid = false;
      }
    });

    return isParentFormValid && allStudentsValid;
  }, [studentsData, currentContent, validateParentForm, validateStudentForm]);


  // --- Event Handlers ---
  const handleParentInputChange = (e) => {
    const { name, value } = e.target;
    setParentData(prev => ({ ...prev, [name]: value }));
    setParentErrors(prev => ({ ...prev, [name]: undefined }));
  };

  const handleParentImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    // Show preview immediately
    const localUrl = URL.createObjectURL(file);
    setParentData(prev => ({ ...prev, image: localUrl, imageUploading: true }));
    try {
      const imageUrl = await uploadFileToCloudinary(file);
      setParentData(prev => ({ ...prev, image: imageUrl, imageUploading: false }));
      URL.revokeObjectURL(localUrl);
    } catch (error) {
      setParentData(prev => ({ ...prev, imageUploading: false }));
      // Error handling is done in uploadFileToCloudinary
    }
  };

  const handleExistingParentIdChange = async (e) => {
    const { value } = e.target;
    setExistingParentIdInput(value);
    setExistingParentError('');
    setSelectedExistingParent(null);
    setFoundExistingChildren([]);
    setParentData(initialParentData);

    if (value.trim() === '') return;

    const foundParent = existingParents.find(p => p.user_id === value);
    if (foundParent) {
      setSelectedExistingParent(foundParent);
      setParentData({
        ...initialParentData,
        parentId: foundParent.user_id,
        name: foundParent.full_name,
        email: foundParent.email,
        phone: foundParent.phone,
        address: foundParent.address,
        image: foundParent.image || null,
      });
      try {
        const res = await api.get(`/parents/${foundParent._id}`);
        setFoundExistingChildren(res.data?.children || res.data?.linkedStudents || []);
      } catch (err) {
        setFoundExistingChildren([]);
      }
    } else {
      setExistingParentError(currentContent.parentIdNotFound);
    }
  };

  const handleAddChild = () => {
    setStudentsData(prev => [...prev, createInitialStudentData()]);
  };

  const handleRemoveChild = (idToRemove) => {
    setStudentsData(prev => prev.filter(student => student.id !== idToRemove));
  };

  const handleStudentInputChange = (index, e) => {
    const { name, value } = e.target;
    setStudentsData(prev => prev.map((s, i) => i === index ? { ...s, [name]: value } : s));
    setStudentsErrors(prev => prev.map((err, i) => i === index ? { ...err, [name]: undefined } : err));
  };

  const handleStudentSelectChange = (index, name, selectedOption) => {
    setStudentsData(prev => prev.map((s, i) => i === index ? { ...s, [name]: selectedOption } : s));
    setStudentsErrors(prev => prev.map((err, i) => i === index ? { ...err, [name]: undefined } : err));
  };

  const handleStudentAvatarChange = async (index, e) => {
    const file = e.target.files[0];
    if (!file) return;
    // Show preview immediately
    const localUrl = URL.createObjectURL(file);
    setStudentsData(prev => prev.map((s, i) => i === index ? { ...s, avatar: localUrl, avatarUploading: true } : s));
    try {
      const imageUrl = await uploadFileToCloudinary(file);
      setStudentsData(prev => prev.map((s, i) => i === index ? { ...s, avatar: imageUrl, avatarUploading: false } : s));
      URL.revokeObjectURL(localUrl);
    } catch (error) {
      setStudentsData(prev => prev.map((s, i) => i === index ? { ...s, avatarUploading: false } : s));
      // Error handling done in uploadFileToCloudinary
    }
  };

  const handleStudentDocumentUpload = async (index, e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;
    try {
      const urls = await Promise.all(files.map(file => uploadFileToCloudinary(file, "sims_development")));
      setStudentsData(prev => prev.map((s, i) => i === index ? {
        ...s,
        documents: [...(s.documents || []), ...urls],
        studentDocumentsFiles: [...(s.studentDocumentsFiles || []), ...files.map(f => ({ name: f.name }))]
      } : s));
    } catch (error) {
      console.error("Error uploading documents:", error);
    }
  };

  const handleRemoveDocumentStudent = (studentIndex, docIndex) => {
    setStudentsData(prev => prev.map((s, i) => i === studentIndex ? {
      ...s,
      studentDocumentsFiles: s.studentDocumentsFiles.filter((_, j) => j !== docIndex),
      documents: s.documents.filter((_, j) => j !== docIndex),
    } : s));
  };


  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmissionMessage('');
    setLoading(true);

    if (admissionMode === 'existingParent' && !selectedExistingParent) {
      setExistingParentError(currentContent.validation.enterValidParentId);
      setSubmissionMessage(currentContent.formErrors);
      setLoading(false);
      return;
    }

    if (!validateAllForms()) {
      setSubmissionMessage(currentContent.formErrors);
      setLoading(false);
      return;
    }

    if (!user?.profile?._id) {
      setSubmissionMessage(currentContent.adminIdMissing);
      setLoading(false);
      return;
    }

    try {
      let parentObjId = selectedExistingParent?._id;
      let parentUserId = selectedExistingParent?.user_id;

      if (admissionMode === 'newAdmission') {
        const parentPayload = {
          user_id: parentData.parentId,
          full_name: parentData.name,
          email: parentData.email,
          password: parentData.password,
          phone: parentData.phone,
          address: parentData.address,
          childrenCount: studentsData.length,
          profileImage: parentData.image,
          admin_id: user.profile._id,
        };
        const parentRes = await api.post('/parents', parentPayload);
        parentObjId = parentRes.data.parent._id;
        parentUserId = parentRes.data.parent.user_id;
      } else {
        const totalChildrenCount = (foundExistingChildren.length || 0) + studentsData.length;
        await api.put(`/parents/${parentObjId}`, { childrenCount: totalChildrenCount });
      }

      await Promise.all(studentsData.map(student => {
        const studentPayload = {
          user_id: student.studentId,
          password: student.password,
          role: "student",
          full_name: student.name,
          admission_number: student.studentId,
          date_of_birth: student.dateOfBirth,
          gender: student.gender?.value,
          parent_id: [parentObjId],
          class_id: student.class?.value,
          section: 'A',
          profile_image: student.avatar || '',
          student_type: student.studentType?.value,
          previous_school_name: student.previousSchoolName,
          previous_school_address: student.previousSchoolAddress,
          previous_school_phone_number: student.previousSchoolPhone,
          previous_school_start_date: student.previousSchoolStartDate,
          previous_school_end_date: student.previousSchoolEndDate,
          documents: student.documents.map(url => ({ url, name: "" })),
          admin_id: user.profile._id,
        };
        return api.post('/students', studentPayload);
      }));

      setSubmissionMessage(currentContent.admissionAddedSuccess);
      setTimeout(() => setSubmissionMessage(''), 5000);
      setParentData(initialParentData);
      setStudentsData([]);
      setParentErrors({});
      setStudentsErrors([]);
      setSelectedExistingParent(null);
      setFoundExistingChildren([]);
      setExistingParentIdInput('');
      setExistingParentError('');
    } catch (error) {
      console.error("Submission error:", error);
      setSubmissionMessage(currentContent.errorOccurred);
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="px-0 sm:px-2 md:px-4 lg:p-6 flex flex-col gap-2 sm:gap-4 lg:gap-8">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold text-gray-900">{currentContent.admissionForm}</h2>
        <button
          type="button"
          onClick={() => setAdmissionMode(admissionMode === 'newAdmission' ? 'existingParent' : 'newAdmission')}
          className={`flex items-center gap-2 px-6 py-2 rounded-lg shadow-lg transition-colors duration-300 ease-in-out text-lg font-medium ${
            admissionMode === 'newAdmission'
              ? 'bg-purple-600 text-white hover:bg-purple-700 transform hover:scale-105'
              : 'bg-indigo-600 text-white hover:bg-indigo-700 transform hover:scale-105'
          }`}
        >
          {admissionMode === 'newAdmission' ? (
            <>
              <Users size={20} /> {currentContent.existingParent}
            </>
          ) : (
            <>
              <Plus size={20} /> {currentContent.newAdmission}
            </>
          )}
        </button>
      </div>
      <form className="space-y-10" onSubmit={handleSubmit}>
        {admissionMode === 'newAdmission' && (
          <section className="border border-indigo-200 rounded-lg p-6 bg-indigo-50 shadow-sm">
            <h3 className="text-2xl font-bold text-indigo-800 mb-6 border-b-2 border-indigo-300 pb-4 flex items-center gap-2">
              <User size={28} /> {currentContent.parentDetails}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Parent ID */}
              <div>
                <label htmlFor="parentId" className="block text-sm font-medium text-gray-700">
                  {currentContent.parentId} <span className="text-red-500">*</span>
                </label>
                <div className="mt-1 relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Hash size={20} className="text-gray-400" />
                  </div>
                  <input
                    type="text"
                    name="parentId"
                    id="parentId"
                    value={parentData.parentId}
                    onChange={handleParentInputChange}
                    className={`pl-10 pr-3 py-2 block w-full border ${parentErrors.parentId ? 'border-red-500' : 'border-gray-300'} rounded-md focus:ring-indigo-500 focus:border-indigo-500 transition duration-150 ease-in-out`}
                    placeholder={currentContent.parentIdPlaceholder}
                  />
                </div>
                {parentErrors.parentId && <p className="mt-1 text-sm text-red-600">{parentErrors.parentId}</p>}
              </div>

              {/* Parent Password */}
              <div>
                <label htmlFor="parentPassword" className="block text-sm font-medium text-gray-700">
                  {currentContent.parentPassword} <span className="text-red-500">*</span>
                </label>
                <div className="mt-1 relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Key size={20} className="text-gray-400" />
                  </div>
                  <input
                    type={showParentPassword ? "text" : "password"}
                    name="password"
                    id="parentPassword"
                    value={parentData.password}
                    onChange={handleParentInputChange}
                    className={`pl-10 pr-10 py-2 block w-full border ${parentErrors.password ? 'border-red-500' : 'border-gray-300'} rounded-md focus:ring-indigo-500 focus:border-indigo-500 transition duration-150 ease-in-out`}
                    placeholder={currentContent.parentPasswordPlaceholder}
                  />
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                    <button type="button" onClick={() => setShowParentPassword(!showParentPassword)} className="focus:outline-none text-sm text-gray-500 hover:text-indigo-600">
                      {showParentPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                </div>
                {parentErrors.password && <p className="mt-1 text-sm text-red-600">{parentErrors.password}</p>}
              </div>

              {/* Parent Name */}
              <div>
                <label htmlFor="parentName" className="block text-sm font-medium text-gray-700">
                  {currentContent.parentNameLabel} <span className="text-red-500">*</span>
                </label>
                <div className="mt-1 relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <User size={20} className="text-gray-400" />
                  </div>
                  <input
                    type="text"
                    name="name"
                    id="parentName"
                    value={parentData.name}
                    onChange={handleParentInputChange}
                    className={`pl-10 pr-3 py-2 block w-full border ${parentErrors.name ? 'border-red-500' : 'border-gray-300'} rounded-md focus:ring-indigo-500 focus:border-indigo-500 transition duration-150 ease-in-out`}
                    placeholder={currentContent.parentNamePlaceholder}
                  />
                </div>
                {parentErrors.name && <p className="mt-1 text-sm text-red-600">{parentErrors.name}</p>}
              </div>

              {/* Parent Email */}
              <div>
                <label htmlFor="parentEmail" className="block text-sm font-medium text-gray-700">
                  {currentContent.parentEmail} <span className="text-red-500">*</span>
                </label>
                <div className="mt-1 relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail size={20} className="text-gray-400" />
                  </div>
                  <input
                    type="email"
                    name="email"
                    id="parentEmail"
                    value={parentData.email}
                    onChange={handleParentInputChange}
                    className={`pl-10 pr-3 py-2 block w-full border ${parentErrors.email ? 'border-red-500' : 'border-gray-300'} rounded-md focus:ring-indigo-500 focus:border-indigo-500 transition duration-150 ease-in-out`}
                    placeholder="e.g., john.doe@example.com"
                  />
                </div>
                {parentErrors.email && <p className="mt-1 text-sm text-red-600">{parentErrors.email}</p>}
              </div>

              {/* Parent Phone */}
              <div>
                <label htmlFor="parentPhone" className="block text-sm font-medium text-gray-700">
                  {currentContent.parentPhone} <span className="text-red-500">*</span>
                </label>
                <div className="mt-1 relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Phone size={20} className="text-gray-400" />
                  </div>
                  <input
                    type="tel"
                    name="phone"
                    id="parentPhone"
                    value={parentData.phone}
                    onChange={handleParentInputChange}
                    className={`pl-10 pr-3 py-2 block w-full border ${parentErrors.phone ? 'border-red-500' : 'border-gray-300'} rounded-md focus:ring-indigo-500 focus:border-indigo-500 transition duration-150 ease-in-out`}
                    placeholder="e.g., 9876543210"
                    maxLength="10"
                  />
                </div>
                {parentErrors.phone && <p className="mt-1 text-sm text-red-600">{parentErrors.phone}</p>}
              </div>

              {/* Address */}
              <div>
                <label htmlFor="address" className="block text-sm font-medium text-gray-700">
                  {currentContent.parentAddress} <span className="text-red-500">*</span>
                </label>
                <div className="mt-1 relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Home size={20} className="text-gray-400" />
                  </div>
                  <input
                    type="text"
                    name="address"
                    id="address"
                    value={parentData.address}
                    onChange={handleParentInputChange}
                    className={`pl-10 pr-3 py-2 block w-full border ${parentErrors.address ? 'border-red-500' : 'border-gray-300'} rounded-md focus:ring-indigo-500 focus:border-indigo-500 transition duration-150 ease-in-out`}
                    placeholder={currentContent.parentAddressPlaceholder}
                  />
                </div>
                {parentErrors.address && <p className="mt-1 text-sm text-red-600">{parentErrors.address}</p>}
              </div>

              <div className="lg:col-span-3">
                <label htmlFor="parentImage" className="block text-sm font-medium text-gray-700">
                  {currentContent.uploadParentImage} (Optional)
                </label>
                <div className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-gray-400 rounded-md cursor-pointer bg-gray-50 hover:bg-gray-100 text-center min-h-[120px] transition duration-150 ease-in-out relative group"
                  onClick={() => document.getElementById('parentImage').click()}>
                  <div className="space-y-2 text-center w-full flex flex-col items-center justify-center">
                    {parentData.image ? (
                      <div className="flex flex-col items-center mb-2 relative">
                        <img
                          src={parentData.image}
                          alt="Parent Preview"
                          className="h-24 w-24 rounded-full object-cover border-2 border-indigo-400 shadow-md mx-auto transition-transform duration-200 group-hover:scale-105"
                        />
                        <button
                          type="button"
                          className="absolute top-0 right-0 bg-white rounded-full p-1 shadow hover:bg-red-100 border border-gray-200"
                          style={{ transform: 'translate(40%, -40%)' }}
                          onClick={e => { e.stopPropagation(); setParentData(prev => ({ ...prev, image: null })); }}
                          tabIndex={-1}
                        >
                          <X size={18} className="text-red-500" />
                        </button>
                        {parentData.imageUploading && (
                          <span className="text-xs text-gray-500 mt-1">Uploading...</span>
                        )}
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center">
                        <Image size={44} className="mx-auto text-indigo-300 mb-2" />
                        <span className="text-gray-400 text-xs">No image selected</span>
                      </div>
                    )}
                    <div className="flex text-sm text-gray-600 justify-center">
                      <span className="relative cursor-pointer rounded-md font-medium text-indigo-600 hover:text-indigo-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-indigo-500">
                        <span>Drag & drop or click to upload</span>
                        <input id="parentImage" name="parentImage" type="file" className="sr-only" accept="image/*" onChange={handleParentImageChange} />
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {admissionMode === 'existingParent' && (
          <section className="border border-purple-200 rounded-lg p-6 bg-purple-50 shadow-sm">
            <h3 className="text-2xl font-bold text-purple-800 mb-6 border-b-2 border-purple-300 pb-4 flex items-center gap-2">
              <Users size={28} /> {currentContent.existingParentDetails}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-1">
                <label htmlFor="existingParentId" className="block text-sm font-medium text-gray-700">
                  {currentContent.enterExistingParentId} <span className="text-red-500">*</span>
                </label>
                <div className="mt-1 relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <IdCard size={20} className="text-gray-400" />
                  </div>
                  <input
                    type="text"
                    name="existingParentId"
                    id="existingParentId"
                    value={existingParentIdInput}
                    onChange={handleExistingParentIdChange}
                    className={`pl-10 pr-3 py-2 block w-full border ${existingParentError ? 'border-red-500' : 'border-gray-300'} rounded-md focus:ring-purple-500 focus:border-purple-500 transition duration-150 ease-in-out`}
                    placeholder={currentContent.enterExistingParentIdPlaceholder}
                  />
                </div>
                {existingParentError && <p className="mt-1 text-sm text-red-600">{existingParentError}</p>}
              </div>

              {selectedExistingParent && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">{currentContent.parentName}</label>
                    <div className="mt-1 relative rounded-md shadow-sm">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <User size={20} className="text-gray-400" />
                      </div>
                      <input
                        type="text"
                        value={parentData.name || ''}
                        className="pl-10 pr-3 py-2 block w-full border border-gray-300 rounded-md bg-gray-100 cursor-not-allowed"
                        readOnly
                        placeholder={currentContent.parentNamePlaceholder}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">{currentContent.parentId}</label>
                    <div className="mt-1 relative rounded-md shadow-sm">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <IdCard size={20} className="text-gray-400" />
                      </div>
                      <input
                        type="text"
                        value={parentData.parentId || ''}
                        className="pl-10 pr-3 py-2 block w-full border border-gray-300 rounded-md bg-gray-100 cursor-not-allowed"
                        readOnly
                        placeholder={currentContent.parentIdPlaceholder}
                      />
                    </div>
                  </div>
                </>
              )}
            </div>
          </section>
        )}

        {admissionMode === 'newAdmission' || (admissionMode === 'existingParent' && selectedExistingParent) ? (
          <section>
            <div className="flex items-center gap-4 mb-4 pb-4 border-b border-green-300">
              <BookOpen size={28} className="text-green-600" />
              <h3 className="text-2xl font-bold text-green-800">{currentContent.childDetails}</h3>
            </div>

            {admissionMode === 'existingParent' && foundExistingChildren.length > 0 && (
              <div className="mb-8 p-6 bg-blue-50 border border-blue-300 rounded-lg">
                <h4 className="text-xl font-bold text-blue-800 flex items-center gap-2 mb-4 pb-2 border-b border-blue-200">
                  <Users size={22} /> Previously Added Children ({foundExistingChildren.length})
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {foundExistingChildren.map((child, index) => (
                    <div key={index} className="flex items-center gap-4 p-4 bg-white rounded-lg shadow-sm border border-gray-200">
                      <div className="flex-shrink-0">
                        <img
                          className="h-12 w-12 rounded-full object-cover border border-gray-300"
                          src={child.profile_image || 'https://via.placeholder.com/150'}
                          alt={child.full_name}
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-gray-900 truncate">{child.full_name}</p>
                        <p className="text-xs text-gray-500">ID: {child.user_id}</p>
                        <p className="text-xs text-gray-500">Class: {child.class_id}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {studentsData.length === 0 && (!foundExistingChildren || foundExistingChildren.length === 0) ? (
              <div className="flex flex-col items-center justify-center py-12">
                <p className="text-gray-500 italic mb-4">{currentContent.noChildrenAdded}</p>
                <button
                  type="button"
                  onClick={handleAddChild}
                  className="flex items-center gap-2 px-8 py-3 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors shadow-lg text-lg font-medium transform hover:scale-105"
                >
                  <Plus size={24} /> {currentContent.addChild}
                </button>
              </div>
            ) : (
              <>
                {studentsData.map((student, index) => (
                  <div key={student.id} className="relative mt-8 p-6 border-2 border-green-300 rounded-lg bg-green-50 shadow-md">
                    <div className="flex justify-between items-center mb-4">
                      <h4 className="text-xl font-bold text-green-800">{currentContent.studentDetails(index)}</h4>
                      <button
                        type="button"
                        onClick={() => handleRemoveChild(student.id)}
                        className="text-red-500 hover:text-red-700 transition-colors duration-200"
                      >
                        <X size={24} />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {/* Student ID */}
                      <div>
                        <label htmlFor={`studentId-${index}`} className="block text-sm font-medium text-gray-700">
                          {currentContent.studentId} <span className="text-red-500">*</span>
                        </label>
                        <div className="mt-1 relative rounded-md shadow-sm">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <IdCard size={20} className="text-gray-400" />
                          </div>
                          <input
                            type="text"
                            name="studentId"
                            id={`studentId-${index}`}
                            value={student.studentId}
                            onChange={(e) => handleStudentInputChange(index, e)}
                            className={`pl-10 pr-3 py-2 block w-full border ${studentsErrors[index]?.studentId ? 'border-red-500' : 'border-gray-300'} rounded-md focus:ring-green-500 focus:border-green-500 transition duration-150 ease-in-out`}
                            placeholder={currentContent.studentIdPlaceholder}
                          />
                        </div>
                        {studentsErrors[index]?.studentId && <p className="mt-1 text-sm text-red-600">{studentsErrors[index].studentId}</p>}
                      </div>
                      {/* Student Password */}
                      <div>
                        <label htmlFor={`studentPassword-${index}`} className="block text-sm font-medium text-gray-700">
                          {currentContent.studentPassword} <span className="text-red-500">*</span>
                        </label>
                        <div className="mt-1 relative rounded-md shadow-sm">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Key size={20} className="text-gray-400" />
                          </div>
                          <input
                            type={student.showPassword ? "text" : "password"}
                            name="password"
                            id={`studentPassword-${index}`}
                            value={student.password}
                            onChange={(e) => handleStudentInputChange(index, e)}
                            className={`pl-10 pr-10 py-2 block w-full border ${studentsErrors[index]?.password ? 'border-red-500' : 'border-gray-300'} rounded-md focus:ring-green-500 focus:border-green-500 transition duration-150 ease-in-out`}
                            placeholder={currentContent.studentPasswordPlaceholder}
                          />
                          <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                            <button type="button" onClick={() => setStudentsData(prev => prev.map((s, i) => i === index ? { ...s, showPassword: !s.showPassword } : s))} className="focus:outline-none text-sm text-gray-500 hover:text-green-600">
                              {student.showPassword ? "Hide" : "Show"}
                            </button>
                          </div>
                        </div>
                        {studentsErrors[index]?.password && <p className="mt-1 text-sm text-red-600">{studentsErrors[index].password}</p>}
                      </div>
                      {/* Student Name */}
                      <div>
                        <label htmlFor={`studentName-${index}`} className="block text-sm font-medium text-gray-700">
                          {currentContent.studentName} <span className="text-red-500">*</span>
                        </label>
                        <div className="mt-1 relative rounded-md shadow-sm">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <User size={20} className="text-gray-400" />
                          </div>
                          <input
                            type="text"
                            name="name"
                            id={`studentName-${index}`}
                            value={student.name}
                            onChange={(e) => handleStudentInputChange(index, e)}
                            className={`pl-10 pr-3 py-2 block w-full border ${studentsErrors[index]?.name ? 'border-red-500' : 'border-gray-300'} rounded-md focus:ring-green-500 focus:border-green-500 transition duration-150 ease-in-out`}
                            placeholder={currentContent.studentNamePlaceholder}
                          />
                        </div>
                        {studentsErrors[index]?.name && <p className="mt-1 text-sm text-red-600">{studentsErrors[index].name}</p>}
                      </div>
                      {/* Date of Birth */}
                      <div>
                        <label htmlFor={`dateOfBirth-${index}`} className="block text-sm font-medium text-gray-700">
                          {currentContent.dateOfBirth} <span className="text-red-500">*</span>
                        </label>
                        <div className="mt-1 relative rounded-md shadow-sm">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Calendar size={20} className="text-gray-400" />
                          </div>
                          <input
                            type="date"
                            name="dateOfBirth"
                            id={`dateOfBirth-${index}`}
                            value={student.dateOfBirth}
                            onChange={(e) => handleStudentInputChange(index, e)}
                            className={`pl-10 pr-3 py-2 block w-full border ${studentsErrors[index]?.dateOfBirth ? 'border-red-500' : 'border-gray-300'} rounded-md focus:ring-green-500 focus:border-green-500 transition duration-150 ease-in-out`}
                          />
                        </div>
                        {studentsErrors[index]?.dateOfBirth && <p className="mt-1 text-sm text-red-600">{studentsErrors[index].dateOfBirth}</p>}
                      </div>
                      {/* Gender */}
                      <div>
                        <label htmlFor={`gender-${index}`} className="block text-sm font-medium text-gray-700">
                          {currentContent.selectGender} <span className="text-red-500">*</span>
                        </label>
                        <div className="mt-1 relative rounded-md shadow-sm">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Venus size={20} className="text-gray-400" />
                          </div>
                          <Select
                            id={`gender-${index}`}
                            name="gender"
                            value={student.gender}
                            onChange={(selectedOption) => handleStudentSelectChange(index, 'gender', selectedOption)}
                            options={GENDER_OPTIONS}
                            className="react-select-container"
                            classNamePrefix="react-select"
                            placeholder={currentContent.selectGender}
                          />
                        </div>
                        {studentsErrors[index]?.gender && <p className="mt-1 text-sm text-red-600">{studentsErrors[index].gender}</p>}
                      </div>
                      {/* Class */}
                      <div>
                        <label htmlFor={`class-${index}`} className="block text-sm font-medium text-gray-700">
                          {currentContent.selectClass} <span className="text-red-500">*</span>
                        </label>
                        <div className="mt-1 relative rounded-md shadow-sm">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <School size={20} className="text-gray-400" />
                          </div>
                          <Select
                            id={`class-${index}`}
                            name="class"
                            value={student.class}
                            onChange={(selectedOption) => handleStudentSelectChange(index, 'class', selectedOption)}
                            options={classOptions}
                            className="react-select-container"
                            classNamePrefix="react-select"
                            placeholder={currentContent.selectClass}
                          />
                        </div>
                        {studentsErrors[index]?.class && <p className="mt-1 text-sm text-red-600">{studentsErrors[index].class}</p>}
                      </div>
                      {/* Student Type */}
                      <div>
                        <label htmlFor={`studentType-${index}`} className="block text-sm font-medium text-gray-700">
                          {currentContent.studentType} <span className="text-red-500">*</span>
                        </label>
                        <div className="mt-1 relative rounded-md shadow-sm">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <User size={20} className="text-gray-400" />
                          </div>
                          <Select
                            id={`studentType-${index}`}
                            name="studentType"
                            value={student.studentType}
                            onChange={(selectedOption) => handleStudentSelectChange(index, 'studentType', selectedOption)}
                            options={STUDENT_TYPE_OPTIONS}
                            className="react-select-container"
                            classNamePrefix="react-select"
                            placeholder={currentContent.selectStudentType}
                          />
                        </div>
                        {studentsErrors[index]?.studentType && <p className="mt-1 text-sm text-red-600">{studentsErrors[index].studentType}</p>}
                      </div>
                      {/* Avatar Upload */}
                      <div className="lg:col-span-3">
                        <label className="block text-sm font-medium text-gray-700">
                          {currentContent.uploadAvatar} (Optional)
                        </label>
                        <div className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-gray-400 rounded-md cursor-pointer bg-gray-50 hover:bg-gray-100 text-center min-h-[120px] transition duration-150 ease-in-out relative group"
                          onClick={() => document.getElementById(`studentAvatar-${index}`).click()}>
                          <div className="space-y-2 text-center w-full flex flex-col items-center justify-center">
                            {student.avatar ? (
                              <div className="flex flex-col items-center mb-2 relative">
                                <img
                                  src={student.avatar}
                                  alt="Student Avatar Preview"
                                  className="h-24 w-24 rounded-full object-cover border-2 border-green-400 shadow-md mx-auto transition-transform duration-200 group-hover:scale-105"
                                />
                                <button
                                  type="button"
                                  className="absolute top-0 right-0 bg-white rounded-full p-1 shadow hover:bg-red-100 border border-gray-200"
                                  style={{ transform: 'translate(40%, -40%)' }}
                                  onClick={e => { e.stopPropagation(); setStudentsData(prev => prev.map((s, i2) => i2 === index ? { ...s, avatar: null } : s)); }}
                                  tabIndex={-1}
                                >
                                  <X size={18} className="text-red-500" />
                                </button>
                                {student.avatarUploading && (
                                  <span className="text-xs text-gray-500 mt-1">Uploading...</span>
                                )}
                              </div>
                            ) : (
                              <div className="flex flex-col items-center justify-center">
                                <Image size={44} className="mx-auto text-green-200 mb-2" />
                                <span className="text-gray-400 text-xs">No image selected</span>
                              </div>
                            )}
                            <div className="flex text-sm text-gray-600 justify-center">
                              <span className="relative cursor-pointer rounded-md font-medium text-green-600 hover:text-green-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-green-500">
                                <span>Drag & drop or click to upload</span>
                                <input id={`studentAvatar-${index}`} name="studentAvatar" type="file" className="sr-only" accept="image/*" onChange={(e) => handleStudentAvatarChange(index, e)} />
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    {student.studentType?.value === 'Migrated Student' && (
                      <div className="mt-8 border-t-2 border-green-300 pt-6">
                        <h5 className="text-lg font-semibold text-green-700 flex items-center gap-2">
                          <Briefcase size={20} /> {currentContent.migratedStudentInfo}
                        </h5>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-4">
                          {/* Previous School Name */}
                          <div>
                            <label htmlFor={`previousSchoolName-${index}`} className="block text-sm font-medium text-gray-700">
                              {currentContent.previousSchoolName} <span className="text-red-500">*</span>
                            </label>
                            <div className="mt-1 relative rounded-md shadow-sm">
                              <input
                                type="text"
                                name="previousSchoolName"
                                id={`previousSchoolName-${index}`}
                                value={student.previousSchoolName}
                                onChange={(e) => handleStudentInputChange(index, e)}
                                className={`pl-3 pr-3 py-2 block w-full border ${studentsErrors[index]?.previousSchoolName ? 'border-red-500' : 'border-gray-300'} rounded-md focus:ring-green-500 focus:border-green-500 transition duration-150 ease-in-out`}
                              />
                            </div>
                            {studentsErrors[index]?.previousSchoolName && <p className="mt-1 text-sm text-red-600">{studentsErrors[index].previousSchoolName}</p>}
                          </div>
                          {/* Previous School Address */}
                          <div>
                            <label htmlFor={`previousSchoolAddress-${index}`} className="block text-sm font-medium text-gray-700">
                              {currentContent.previousSchoolAddress} <span className="text-red-500">*</span>
                            </label>
                            <div className="mt-1 relative rounded-md shadow-sm">
                              <input
                                type="text"
                                name="previousSchoolAddress"
                                id={`previousSchoolAddress-${index}`}
                                value={student.previousSchoolAddress}
                                onChange={(e) => handleStudentInputChange(index, e)}
                                className={`pl-3 pr-3 py-2 block w-full border ${studentsErrors[index]?.previousSchoolAddress ? 'border-red-500' : 'border-gray-300'} rounded-md focus:ring-green-500 focus:border-green-500 transition duration-150 ease-in-out`}
                              />
                            </div>
                            {studentsErrors[index]?.previousSchoolAddress && <p className="mt-1 text-sm text-red-600">{studentsErrors[index].previousSchoolAddress}</p>}
                          </div>
                          {/* Previous School Phone */}
                          <div>
                            <label htmlFor={`previousSchoolPhone-${index}`} className="block text-sm font-medium text-gray-700">
                              {currentContent.previousSchoolPhone} <span className="text-red-500">*</span>
                            </label>
                            <div className="mt-1 relative rounded-md shadow-sm">
                              <input
                                type="tel"
                                name="previousSchoolPhone"
                                id={`previousSchoolPhone-${index}`}
                                value={student.previousSchoolPhone}
                                onChange={(e) => handleStudentInputChange(index, e)}
                                className={`pl-3 pr-3 py-2 block w-full border ${studentsErrors[index]?.previousSchoolPhone ? 'border-red-500' : 'border-gray-300'} rounded-md focus:ring-green-500 focus:border-green-500 transition duration-150 ease-in-out`}
                                maxLength="10"
                              />
                            </div>
                            {studentsErrors[index]?.previousSchoolPhone && <p className="mt-1 text-sm text-red-600">{studentsErrors[index].previousSchoolPhone}</p>}
                          </div>
                          {/* Previous School Start Date */}
                          <div>
                            <label htmlFor={`previousSchoolStartDate-${index}`} className="block text-sm font-medium text-gray-700">
                              {currentContent.previousSchoolStartDate} <span className="text-red-500">*</span>
                            </label>
                            <div className="mt-1 relative rounded-md shadow-sm">
                              <input
                                type="date"
                                name="previousSchoolStartDate"
                                id={`previousSchoolStartDate-${index}`}
                                value={student.previousSchoolStartDate}
                                onChange={(e) => handleStudentInputChange(index, e)}
                                className={`pl-3 pr-3 py-2 block w-full border ${studentsErrors[index]?.previousSchoolStartDate ? 'border-red-500' : 'border-gray-300'} rounded-md focus:ring-green-500 focus:border-green-500 transition duration-150 ease-in-out`}
                              />
                            </div>
                            {studentsErrors[index]?.previousSchoolStartDate && <p className="mt-1 text-sm text-red-600">{studentsErrors[index].previousSchoolStartDate}</p>}
                          </div>
                          {/* Previous School End Date */}
                          <div>
                            <label htmlFor={`previousSchoolEndDate-${index}`} className="block text-sm font-medium text-gray-700">
                              {currentContent.previousSchoolEndDate} <span className="text-red-500">*</span>
                            </label>
                            <div className="mt-1 relative rounded-md shadow-sm">
                              <input
                                type="date"
                                name="previousSchoolEndDate"
                                id={`previousSchoolEndDate-${index}`}
                                value={student.previousSchoolEndDate}
                                onChange={(e) => handleStudentInputChange(index, e)}
                                className={`pl-3 pr-3 py-2 block w-full border ${studentsErrors[index]?.previousSchoolEndDate ? 'border-red-500' : 'border-gray-300'} rounded-md focus:ring-green-500 focus:border-green-500 transition duration-150 ease-in-out`}
                              />
                            </div>
                            {studentsErrors[index]?.previousSchoolEndDate && <p className="mt-1 text-sm text-red-600">{studentsErrors[index].previousSchoolEndDate}</p>}
                          </div>
                          {/* Documents Upload */}
                          <div className="lg:col-span-3">
                            <label className="block text-sm font-medium text-gray-700">
                              {currentContent.uploadDocuments} (Optional)
                            </label>
                            <div className="flex items-center justify-center p-4 border-2 border-dashed border-gray-400 rounded-md cursor-pointer bg-gray-50 hover:bg-gray-100 text-center min-h-[80px] transition duration-150 ease-in-out"
                              onClick={() => document.getElementById(`studentDocuments-${index}`).click()}>
                              <div className="space-y-1 text-center">
                                <FileText size={40} className="mx-auto text-gray-400" />
                                <div className="flex text-sm text-gray-600">
                                  <span className="relative cursor-pointer rounded-md font-medium text-green-600 hover:text-green-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-green-500">
                                    <span>Drag & drop or click to upload</span>
                                    <input id={`studentDocuments-${index}`} name="studentDocuments" type="file" multiple className="sr-only" onChange={(e) => handleStudentDocumentUpload(index, e)} />
                                  </span>
                                </div>
                              </div>
                            </div>
                            <div className="mt-2 text-sm text-gray-600">
                              {student.studentDocumentsFiles?.map((doc, docIndex) => (
                                <div key={docIndex} className="flex items-center gap-2 mt-1">
                                  <Paperclip size={16} />
                                  <span>{doc.name}</span>
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveDocumentStudent(index, docIndex)}
                                    className="text-red-500 hover:text-red-700 ml-auto"
                                  >
                                    <X size={16} />
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
                <div className="flex justify-center mt-8">
                  <button
                    type="button"
                    onClick={handleAddChild}
                    className="flex items-center gap-2 px-8 py-3 bg-green-600 text-white rounded-lg shadow-lg hover:bg-green-700 transition duration-200 ease-in-out transform hover:scale-105"
                  >
                    <Plus size={22} /> {currentContent.addChild}
                  </button>
                </div>
              </>
            )}
          </section>
        ) : (
          <div className="text-center py-12 px-6 bg-gray-50 border border-gray-200 rounded-lg shadow-sm">
            <p className="text-lg text-gray-600 font-medium">{currentContent.validation.enterValidParentId}</p>
            <p className="mt-2 text-sm text-gray-500">Please enter a valid Parent ID above to view children and add new ones.</p>
          </div>
        )}

        <div className="flex justify-end gap-4 mt-8">
          <button
            type="submit"
            className="flex items-center justify-center gap-2 px-8 py-3 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition duration-300 ease-in-out transform hover:scale-105"
            disabled={loading}
          >
            {loading ? (
              <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            ) : (
              <CheckCircle size={24} />
            )}
            {currentContent.saveAdmission}
          </button>
        </div>
        {submissionMessage && (
          <div className={`mt-4 p-4 rounded-md text-white font-medium text-center ${
            submissionMessage.includes('successfully') ? 'bg-green-500' : 'bg-red-500'
          }`}>
            {submissionMessage}
          </div>
        )}
      </form>
    </div>
  );
}

export default AdmissionModule;
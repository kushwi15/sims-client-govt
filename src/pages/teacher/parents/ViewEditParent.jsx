// ViewEditParent.jsx
import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { useLanguage } from '../../../contexts/LanguageContext';

const content = {
    en: {
        editParentDetails: 'Edit Parent Details',
        parentDetails: 'Parent Details',
        noImage: 'No Image',
        parentIdPlaceholder: 'Parent ID',
        passwordPlaceholder: 'New Password',
        namePlaceholder: 'Name',
        emailPlaceholder: 'Email',
        phonePlaceholder: 'Phone',
        addressPlaceholder: 'Address',
        childrenIdsPlaceholder: 'Children IDs (comma-separated)',
        currentChildren: 'Current Children:',
        noChildrenLinked: 'No children linked',
        close: 'Close',
        save: 'Save',
        uploading: 'Uploading...',
        errorUploading: 'Error uploading image. Please try again.',
        validation: {
            parentIdRequired: 'Parent ID is required',
            nameRequired: 'Name is required',
            emailInvalid: 'Only Gmail addresses are allowed',
            phoneInvalid: 'Phone number must be exactly 10 digits',
            duplicateParentId: 'Duplicate Parent ID found',
            duplicateEmail: 'Duplicate Gmail ID found',
            duplicatePhone: 'Duplicate phone number found',
        },
    },
    te: {
        editParentDetails: 'తల్లిదండ్రుల వివరాలను సవరించండి',
        parentDetails: 'తల్లిదండ్రుల వివరాలు',
        noImage: 'చిత్రం లేదు',
        parentIdPlaceholder: 'తల్లిదండ్రుల ఐడి',
        passwordPlaceholder: 'కొత్త పాస్‌వర్డ్',
        namePlaceholder: 'పేరు',
        emailPlaceholder: 'ఇమెయిల్',
        phonePlaceholder: 'ఫోన్',
        addressPlaceholder: 'చిరునామా',
        childrenIdsPlaceholder: 'పిల్లల ఐడిలు (కామా-విడదీయబడినవి)',
        currentChildren: 'ప్రస్తుత పిల్లలు:',
        noChildrenLinked: 'పిల్లలు అనుసంధానం కాలేదు',
        close: 'మూసివేయండి',
        save: 'సేవ్ చేయండి',
        uploading: 'అప్‌లోడ్ అవుతోంది...',
        errorUploading: 'చిత్రాన్ని అప్‌లోడ్ చేయడంలో లోపం. దయచేసి మళ్ళీ ప్రయత్నించండి.',
        validation: {
            parentIdRequired: 'తల్లిదండ్రుల ఐడి అవసరం',
            nameRequired: 'పేరు అవసరం',
            emailInvalid: 'Gmail చిరునామాలు మాత్రమే అనుమతించబడతాయి',
            phoneInvalid: 'ఫోన్ నంబర్ సరిగ్గా 10 అంకెలు ఉండాలి',
            duplicateParentId: 'నకిలీ తల్లిదండ్రుల ఐడి కనుగొనబడింది',
            duplicateEmail: 'నకిలీ Gmail ఐడి కనుగొనబడింది',
            duplicatePhone: 'నకిలీ ఫోన్ నంబర్ కనుగొనబడింది',
        },
    },
};

function ViewEditParent({ data, editable = false, onClose, onUpdate, existingParents = [] }) {
    const { isEnglish } = useLanguage();
    const currentContent = useMemo(() => isEnglish ? content.en : content.te, [isEnglish]);
    
    const [formData, setFormData] = useState({
        ...data,
        childrenIds: [],
        password: '',
    });
    const [errors, setErrors] = useState({});
    const [showPassword, setShowPassword] = useState(false);
    const [imageFile, setImageFile] = useState(null);
    const [uploadingImage, setUploadingImage] = useState(false);

    useEffect(() => {
        if (data) {
            setFormData({
                ...data,
                childrenIds: Array.isArray(data.children)
                    ? data.children.map(child => child.user_id)
                    : data.childrenIds || [],
                password: data.password || '',
            });
        }
    }, [data]);

    const validateForm = () => {
        const newErrors = {};
        const { parentId, name, email, phone } = formData;
        const trimmedParentId = parentId?.trim();
        const trimmedName = name?.trim();
        const trimmedEmail = email?.trim().toLowerCase();
        const trimmedPhone = phone?.trim();

        if (!trimmedParentId) newErrors.parentId = currentContent.validation.parentIdRequired;
        if (!trimmedName) newErrors.name = currentContent.validation.nameRequired;

        const gmailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;
        if (trimmedEmail && !gmailRegex.test(trimmedEmail)) {
            newErrors.email = currentContent.validation.emailInvalid;
        }

        const phoneRegex = /^[0-9]{10}$/;
        if (trimmedPhone && !phoneRegex.test(trimmedPhone)) {
            newErrors.phone = currentContent.validation.phoneInvalid;
        }

        if (existingParents) {
            existingParents
                .filter((p) => p.parentId !== data.parentId)
                .forEach((p) => {
                    if (p.parentId?.toLowerCase() === trimmedParentId?.toLowerCase()) {
                        newErrors.parentId = currentContent.validation.duplicateParentId;
                    }
                    if (trimmedEmail && p.email?.toLowerCase() === trimmedEmail) {
                        newErrors.email = currentContent.validation.duplicateEmail;
                    }
                    if (trimmedPhone && p.phone === trimmedPhone) {
                        newErrors.phone = currentContent.validation.duplicatePhone;
                    }
                });
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        setErrors((prev) => ({ ...prev, [name]: '' }));
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file && file.type.startsWith('image/')) {
            setImageFile(file);
            setFormData((prev) => ({ ...prev, image: URL.createObjectURL(file) }));
        }
    };

    const handleUploadImage = async (file) => {
        if (!file) return formData.image;
        setUploadingImage(true);
        const uploadFile = new FormData();
        uploadFile.append("file", file);
        uploadFile.append("upload_preset", "sims_development");
        uploadFile.append("cloud_name", "duxyycuty");
        try {
            const response = await axios.post('https://api.cloudinary.com/v1_1/duxyycuty/image/upload', uploadFile);
            setUploadingImage(false);
            return response.data.url;
        } catch (error) {
            setUploadingImage(false);
            console.error('Error uploading image:', error);
            alert(currentContent.errorUploading);
            return null;
        }
    };

    const handleSubmit = async () => {
        if (!validateForm()) return;

        let imageUrl = formData.image;
        if (imageFile) {
            imageUrl = await handleUploadImage(imageFile);
            if (!imageUrl) return;
        }

        const updatedData = {
            ...formData,
            image: imageUrl,
            parentId: formData.parentId?.trim(),
            name: formData.name?.trim(),
            email: formData.email?.trim().toLowerCase(),
            phone: formData.phone?.trim(),
            childrenIds: Array.isArray(formData.childrenIds) ? formData.childrenIds : [],
            address: formData.address?.trim() || '',
        };

        onUpdate(updatedData);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-[90%] md:w-[450px] max-h-[90vh] overflow-y-auto">
                <h2 className="text-xl font-semibold mb-4">
                    {editable ? currentContent.editParentDetails : currentContent.parentDetails}
                </h2>

                <div className="flex flex-col gap-3">
                    {/* Profile Image Section */}
                    <div className="flex flex-col items-center mb-4">
                        <div className="w-24 h-24 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center border-2 border-gray-300">
                            {formData.image ? (
                                <img src={formData.image} alt="Profile" className="w-full h-full object-cover" />
                            ) : (
                                <span className="text-gray-500 text-xs text-center p-2">{currentContent.noImage}</span>
                            )}
                        </div>
                        {editable && (
                            <div className="mt-2">
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleImageChange}
                                    className="text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                                />
                            </div>
                        )}
                    </div>

                    {/* Parent ID field (always rendered) */}
                    <div>
                        <input
                            name="parentId"
                            value={formData.parentId}
                            onChange={handleChange}
                            disabled={!editable || (editable && data.parentId)}
                            placeholder={`${currentContent.parentIdPlaceholder} *`}
                            className={`p-2 border rounded w-full ${
                                errors.parentId ? 'border-red-500' : 'border-gray-300'
                            }`}
                        />
                        {errors.parentId && (
                            <p className="text-red-500 text-sm mt-1">{errors.parentId}</p>
                        )}
                    </div>

                    {/* Password Field (only in editable mode) */}
                    {editable && (
                        <div className="relative">
                            <input
                                type={showPassword ? 'text' : 'password'}
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder={currentContent.passwordPlaceholder}
                                className={`p-2 border rounded w-full ${
                                    errors.password ? 'border-red-500' : 'border-gray-300'
                                }`}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword((prev) => !prev)}
                                className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-600"
                            >
                                {showPassword ? '🙈' : '👁️'}
                            </button>
                            {errors.password && (
                                <p className="text-red-500 text-sm mt-1">{errors.password}</p>
                            )}
                        </div>
                    )}

                    {/* Other fields (name, email, phone, address) */}
                    {['name', 'email', 'phone', 'address'].map((field) => (
                        <div key={field}>
                            <input
                                name={field}
                                value={formData[field]}
                                onChange={handleChange}
                                disabled={!editable}
                                placeholder={
                                    `${currentContent[`${field}Placeholder`]} ${
                                        ['name'].includes(field) ? '*' : ''
                                    }`
                                }
                                className={`p-2 border rounded w-full ${
                                    errors[field] ? 'border-red-500' : 'border-gray-300'
                                }`}
                            />
                            {errors[field] && (
                                <p className="text-red-500 text-sm mt-1">{errors[field]}</p>
                            )}
                        </div>
                    ))}

                    {/* Children IDs field */}
                    <div>
                        {editable ? (
                            <>
                                <input
                                    name="childrenIds"
                                    value={Array.isArray(formData.childrenIds) ? formData.childrenIds.join(', ') : ''}
                                    onChange={handleChange}
                                    placeholder={currentContent.childrenIdsPlaceholder}
                                    className={`p-2 border rounded w-full ${errors.childrenIds ? 'border-red-500' : 'border-gray-300'}`}
                                    disabled={true}
                                />
                                {errors.childrenIds && (
                                    <p className="text-red-500 text-sm mt-1">{errors.childrenIds}</p>
                                )}
                                {Array.isArray(data.children) && data.children.length > 0 && (
                                    <div className="mt-2 text-xs text-gray-600">
                                        <span>{currentContent.currentChildren} </span>
                                        {data.children.map(child => (
                                            <span key={child.user_id} className="inline-block mr-2 bg-gray-100 px-2 py-1 rounded">
                                                {child.user_id}{child.name ? ` (${child.name})` : ''}
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </>
                        ) : (
                            <div className="text-sm text-gray-700">
                                {Array.isArray(data.children) && data.children.length > 0
                                    ? data.children.map(child => (
                                        <span key={child.user_id} className="inline-block mr-2 bg-gray-100 px-2 py-1 rounded">
                                            {child.user_id}{child.name ? ` (${child.name})` : ''}
                                        </span>
                                    ))
                                    : <span className="text-gray-400">{currentContent.noChildrenLinked}</span>}
                            </div>
                        )}
                    </div>
                </div>

                {/* Buttons */}
                <div className="flex justify-end gap-2 mt-4">
                    <button onClick={onClose} className="px-4 py-2 bg-gray-300 rounded">{currentContent.close}</button>
                    {editable && (
                        <button
                            onClick={handleSubmit}
                            className="px-4 py-2 bg-blue-600 text-white rounded disabled:bg-blue-300"
                            disabled={uploadingImage}
                        >
                            {uploadingImage ? currentContent.uploading : currentContent.save}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}

export default ViewEditParent;
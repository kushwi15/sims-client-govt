import React from 'react';
import { User, Clipboard, GraduationCap, Download, CheckCircle, Banknote } from 'lucide-react';
import { FaCheckCircle } from 'react-icons/fa';

const StudentFeeDatails = ({
    parentInfo,
    selectedChildId,
    handleChildSelect,
    studentData,
    feeDetails,
    selectedTerms,
    handleTermSelect,
    totalAmountToPay,
    downloadPaymentReceipt
}) => {
    return (
        <>
            {/* Children Selector */}
            <div className="bg-white p-4 rounded-xl shadow-md border border-gray-200 mb-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {parentInfo.children.map(child => (
                        <div
                            key={child.id}
                            className={`flex items-center p-3 rounded-lg border-2 cursor-pointer transition-all duration-300 ease-in-out ${
                                selectedChildId === child.id
                                    ? 'border-indigo-500 bg-indigo-50 shadow-md'
                                    : 'border-gray-200 bg-white hover:border-gray-400 hover:shadow-sm'
                            }`}
                            onClick={() => handleChildSelect(child.id)}
                        >
                            <img
                                src={child.profilePic}
                                alt={child.name}
                                className="rounded-full mr-3 border border-gray-200"
                                style={{ width: '50px', height: '50px', objectFit: 'cover' }}
                            />
                            <div className="flex-grow">
                                <h6 className="mb-0 font-semibold text-gray-800 text-base">{child.name}</h6>
                                <small className="text-gray-500 text-xs sm:text-sm">
                                    {child.grade} {child.rollNumber && `• Roll No: ${child.rollNumber}`}
                                </small>
                            </div>
                            {selectedChildId === child.id && (
                                <FaCheckCircle className="text-indigo-500 ml-auto" size={20} />
                            )}
                        </div>
                    ))}
                </div>
            </div>

            {selectedChildId && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
                    {/* Left Section: Student Information & Fee Details */}
                    <div>
                        {/* Student Information */}
                        <div className="bg-white p-4 sm:p-6 rounded-xl border border-gray-200 mb-6 shadow-md">
                            <h2 className="text-lg sm:text-xl font-bold mb-4 sm:mb-5 text-gray-800 flex items-center">
                                <User className="mr-2 text-blue-600 size-5 sm:size-6" /> Student Information
                            </h2>
                            <div className="space-y-3 sm:space-y-4">
                                <div className="flex items-center bg-gray-50 p-2 rounded-md border border-gray-200">
                                    <span className="text-sm sm:text-base text-gray-900 font-medium">{studentData.name}</span>
                                </div>
                                <div className="flex items-center bg-gray-50 p-2 rounded-md border border-gray-200">
                                    <Clipboard className="text-gray-500 mr-2 size-4 sm:size-5" />
                                    <span className="text-sm sm:text-base text-gray-900">ID: <span className="font-medium">{studentData.studentId}</span></span>
                                </div>
                                <div className="flex items-center bg-gray-50 p-2 rounded-md border border-gray-200">
                                    <GraduationCap className="text-gray-500 mr-2 size-4 sm:size-5" />
                                    <span className="text-sm sm:text-base text-gray-900">Class: <span className="font-medium">{studentData.class}-{studentData.section}</span></span>
                                </div>
                            </div>
                        </div>

                        {/* Selected Terms Summary */}
                        {selectedTerms.length > 0 && (
                            <div className="bg-white p-4 sm:p-6 rounded-xl shadow-md border border-gray-200 mb-4">
                                <h3 className="text-lg font-semibold mb-3 flex items-center text-indigo-700">
                                    <CheckCircle className="mr-2 size-5" /> Selected Terms for Payment
                                </h3>
                                <div className="space-y-2">
                                    {selectedTerms.map(termName => {
                                        const termData = feeDetails.find(fee => fee.term === termName);
                                        return (
                                            <div key={termName} className="flex justify-between items-center p-2 bg-indigo-50 rounded-lg">
                                                <span className="font-medium text-indigo-800">{termName}</span>
                                                <span className="font-bold text-indigo-900">₹{termData?.amount.toLocaleString() || 0}</span>
                                            </div>
                                        );
                                    })}
                                    <div className="border-t border-indigo-200 pt-2 mt-3">
                                        <div className="flex justify-between items-center">
                                            <span className="font-bold text-lg text-indigo-800">Total Amount:</span>
                                            <span className="font-bold text-xl text-indigo-900">₹{totalAmountToPay.toLocaleString()}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Fee Details List */}
                        <div className="bg-white p-4 sm:p-6 rounded-xl shadow-md border border-gray-200">
                            <div className="flex justify-between items-center mb-4">
                                <h2 className="text-lg sm:text-xl font-semibold flex items-center">
                                    <Banknote className="mr-2 text-green-600 size-5 sm:size-6" /> Fee Details
                                </h2>
                                {feeDetails.filter(fee => fee.status === 'Due' || fee.status === 'Overdue').length > 0 && (
                                    <div className="flex items-center gap-3">
                                        <span className="text-xs text-gray-500">
                                            {selectedTerms.length} of {feeDetails.filter(fee => fee.status === 'Due' || fee.status === 'Overdue').length} terms selected
                                        </span>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => {
                                                    const selectableTerms = feeDetails
                                                        .filter(fee => fee.status === 'Due' || fee.status === 'Overdue')
                                                        .map(fee => fee.term);
                                                    handleTermSelect(selectableTerms);
                                                }}
                                                className="px-3 py-1 text-xs bg-indigo-600 text-white rounded hover:bg-indigo-700 transition-colors"
                                            >
                                                Select All Due
                                            </button>
                                            <button
                                                onClick={() => handleTermSelect([])}
                                                className="px-3 py-1 text-xs bg-gray-200 text-gray-700 rounded hover:bg-gray-300 transition-colors"
                                            >
                                                Clear
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                            <div className="space-y-4">
                                {feeDetails.length === 0 ? (
                                    <div className="text-center text-gray-500 py-8">
                                        <p>No fee details available for this student.</p>
                                    </div>
                                ) : (
                                    feeDetails.map(fee => (
                                        <div
                                            key={`${fee.term}-${fee.status}`}
                                            className={`p-4 rounded-xl border-2 transition-all duration-200 ease-in-out ${
                                                selectedTerms.includes(fee.term)
                                                    ? 'border-indigo-500 bg-indigo-50'
                                                    : 'border-gray-200 bg-white'
                                            }`}
                                        >
                                            <div className="flex items-center justify-between mb-2">
                                                <div className="flex items-center gap-2">
                                                    {fee.status === 'Due' && (
                                                        <input
                                                            type="checkbox"
                                                            checked={selectedTerms.includes(fee.term)}
                                                            onChange={() => handleTermSelect(fee.term)}
                                                            className="h-5 w-5 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                                                        />
                                                    )}
                                                    <h4 className="font-semibold text-lg text-gray-800">{fee.term}</h4>
                                                </div>
                                                <span className={`px-2 py-1 text-xs font-bold rounded-full ${
                                                    fee.status === 'Paid'
                                                        ? 'bg-green-100 text-green-800'
                                                        : fee.status === 'Pending'
                                                            ? 'bg-yellow-100 text-yellow-800'
                                                            : fee.status === 'Overdue'
                                                                ? 'bg-red-100 text-red-800'
                                                                : 'bg-blue-100 text-blue-800'
                                                }`}>
                                                    {fee.status}
                                                </span>
                                            </div>
                                            <div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
                                                <p>
                                                    <span className="font-medium">Amount:</span>
                                                    <span className="font-bold text-gray-900 ml-1">₹{fee.amount.toLocaleString()}</span>
                                                </p>
                                                <p>
                                                    <span className="font-medium">Due Date:</span>
                                                    <span className="ml-1">{fee.dueDate || 'N/A'}</span>
                                                </p>
                                            </div>
                                            {(fee.status === 'Paid' || fee.status === 'Pending') && (
                                                <div className="mt-2 text-sm text-gray-600">
                                                    <p>
                                                        <span className="font-medium">Payment Date:</span>
                                                        <span className="ml-1">{fee.paymentDate}</span>
                                                    </p>
                                                    <p className="mt-1">
                                                        <span className="font-medium">Method:</span>
                                                        <span className="ml-1">{fee.paymentMethod}</span>
                                                    </p>
                                                </div>
                                            )}
                                            {fee.status === 'Paid' && fee.receiptUrl && (
                                                <div className="mt-3 flex justify-end">
                                                    <a href={fee.receiptUrl} target="_blank" rel="noopener noreferrer"
                                                       className="flex items-center gap-1 px-3 py-1 text-xs font-medium text-indigo-700 bg-indigo-100 rounded-full hover:bg-indigo-200 transition-colors">
                                                        <Download size={14} />
                                                        Download Receipt
                                                    </a>
                                                </div>
                                            )}
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default StudentFeeDatails;
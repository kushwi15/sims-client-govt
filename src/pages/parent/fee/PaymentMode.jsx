import React, { useRef } from 'react';
import { CreditCard, Banknote, QrCode, Loader2, CheckCircle, IndianRupee, Clipboard, Download } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { useAuth } from '../../../contexts/AuthContext';
import axios from 'axios';
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

const PaymentMode = ({
    selectedTerms,
    totalAmountToPay,
    paymentMethod,
    setPaymentMethod,
    selectedBank,
    setSelectedBank,
    transactionId,
    setTransactionId,
    transactionIdSubmitted,
    setTransactionIdSubmitted,
    showReceipt,
    setShowReceipt,
    isProcessing,
    setIsProcessing,
    paymentSuccess,
    setPaymentSuccess,
    amountPaidForReceipt,
    setAmountPaidForReceipt,
    randomUpiBank,
    copiedText,
    setCopiedText,
    generateInvoiceId,
    invoiceId,
    setInvoiceId,
    termsPaidInCurrentTransaction,
    setTermsPaidInCurrentTransaction,
    studentData,
    submitPaymentToBackend,
    parentInfo,
    downloadPaymentReceipt,
    getAuthHeaders
}) => {
    const receiptRef = useRef(); // Ref for the receipt preview

    const handleTransactionIdSubmit = async (e) => {
        e.preventDefault();
        if (totalAmountToPay === 0) {
            alert('Please select terms to pay first.');
            return;
        }
        if (!transactionId || transactionId.trim() === '') {
            alert('Please enter a valid transaction ID.');
            return;
        }

        try {
            setIsProcessing(true);
            const generatedInvoiceId = generateInvoiceId();
            setInvoiceId(generatedInvoiceId);

            // Get selected terms' data for the receipt
            const termsForReceipt = selectedTerms.map(termName => {
                const termData = feeDetails.find(fee => fee.term === termName);
                return {
                    term: termName,
                    feeType: termData.feeType,
                    amount: termData.amount
                };
            });

            setTermsPaidInCurrentTransaction(termsForReceipt);
            setAmountPaidForReceipt(totalAmountToPay);

            const paymentData = {
                amount: totalAmountToPay,
                paymentMethod: paymentMethod,
                transactionId: transactionId,
                invoiceId: generatedInvoiceId,
                studentId: studentData.studentId,
                studentName: studentData.name,
                paymentDate: new Date().toISOString(),
                termsPaid: termsForReceipt,
            };

            await submitPaymentToBackend(paymentData);

            setTransactionIdSubmitted(true);
            setPaymentSuccess(true);
            setShowReceipt(true);
        } catch (error) {
            console.error('Payment submission error:', error);
            alert(`Payment submission failed: ${error.message}`);
            setPaymentSuccess(false);
            setTransactionIdSubmitted(false);
            setShowReceipt(false);
        } finally {
            setIsProcessing(false);
        }
    };

    const copyToClipboard = (text, identifier) => {
        navigator.clipboard.writeText(text).then(() => {
            setCopiedText(identifier);
            setTimeout(() => setCopiedText(''), 2000); // Clear feedback after 2 seconds
        }).catch(err => {
            console.error('Failed to copy: ', err);
            alert('Failed to copy text. Please copy manually.');
        });
    };

    const generateUpiDeepLink = () => {
        if (totalAmountToPay === 0) {
            alert('Please select terms to pay before generating UPI link.');
            return '#';
        }
        const payeeUpiId = randomUpiBank ? randomUpiBank.upiId : 'schoolname@upi';
        const payeeName = encodeURIComponent('School Name Fees');
        const transactionRef = `FEE${studentData.studentId}${Date.now()}`;
        const transactionNote = encodeURIComponent(`Fee Payment for ${studentData.name} - Terms: ${selectedTerms.join(', ')}`);
        const upiLink = `upi://pay?pa=${payeeUpiId}&pn=${payeeName}&am=${totalAmountToPay}.00&cu=INR&tr=${transactionRef}&tn=${transactionNote}`;
        return upiLink;
    };


    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            {/* Right Section: Payment Options */}
            <div>
                {selectedTerms.length > 0 && (
                    <div className="bg-white p-4 sm:p-6 rounded-xl shadow-md border border-gray-200">
                        <h2 className="text-lg sm:text-xl font-bold mb-4 sm:mb-5 text-gray-800 flex items-center">
                            <CreditCard className="mr-2 text-indigo-600 size-5 sm:size-6" /> Payment Options
                        </h2>

                        <div className="mb-4">
                            <h3 className="font-semibold text-gray-700 mb-2">Select Payment Method</h3>
                            <div className="flex gap-4 flex-wrap">
                                <button
                                    className={`flex-1 min-w-[120px] text-sm sm:text-base px-4 py-3 rounded-lg border-2 transition-colors duration-200 ${
                                        paymentMethod === 'Bank Transfer' ? 'border-indigo-500 bg-indigo-50' : 'border-gray-300'
                                    }`}
                                    onClick={() => setPaymentMethod('Bank Transfer')}
                                >
                                    <Banknote className="inline-block mr-2" size={18} />
                                    Bank Transfer
                                </button>
                                <button
                                    className={`flex-1 min-w-[120px] text-sm sm:text-base px-4 py-3 rounded-lg border-2 transition-colors duration-200 ${
                                        paymentMethod === 'UPI' ? 'border-indigo-500 bg-indigo-50' : 'border-gray-300'
                                    }`}
                                    onClick={() => setPaymentMethod('UPI')}
                                >
                                    <QrCode className="inline-block mr-2" size={18} />
                                    UPI
                                </button>
                            </div>
                        </div>

                        {paymentMethod === 'Bank Transfer' && (
                            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                                <h4 className="font-semibold text-gray-800 mb-3 flex items-center">
                                    Bank Transfer Details
                                </h4>
                                <div className="space-y-3 text-sm">
                                    <div className="flex justify-between items-center bg-white p-3 rounded-md border border-gray-200">
                                        <div className="flex-1">
                                            <p className="text-xs text-gray-500">Account Name</p>
                                            <p className="font-medium text-gray-900">School Name</p>
                                        </div>
                                        <button onClick={() => copyToClipboard('School Name', 'accountName')}
                                            className="ml-2 p-2 rounded hover:bg-gray-200 transition-colors">
                                            <Clipboard size={16} className={`text-gray-500 ${copiedText === 'accountName' && 'text-green-600'}`} />
                                        </button>
                                    </div>
                                    <div className="flex justify-between items-center bg-white p-3 rounded-md border border-gray-200">
                                        <div className="flex-1">
                                            <p className="text-xs text-gray-500">Account Number</p>
                                            <p className="font-medium text-gray-900">1234567890</p>
                                        </div>
                                        <button onClick={() => copyToClipboard('1234567890', 'accountNumber')}
                                            className="ml-2 p-2 rounded hover:bg-gray-200 transition-colors">
                                            <Clipboard size={16} className={`text-gray-500 ${copiedText === 'accountNumber' && 'text-green-600'}`} />
                                        </button>
                                    </div>
                                    <div className="flex justify-between items-center bg-white p-3 rounded-md border border-gray-200">
                                        <div className="flex-1">
                                            <p className="text-xs text-gray-500">IFSC Code</p>
                                            <p className="font-medium text-gray-900">SCHL0000123</p>
                                        </div>
                                        <button onClick={() => copyToClipboard('SCHL0000123', 'ifscCode')}
                                            className="ml-2 p-2 rounded hover:bg-gray-200 transition-colors">
                                            <Clipboard size={16} className={`text-gray-500 ${copiedText === 'ifscCode' && 'text-green-600'}`} />
                                        </button>
                                    </div>
                                    <p className="text-xs text-gray-500 italic mt-3">
                                        Note: Please make sure to include the Student ID as the reference in your payment.
                                    </p>
                                </div>
                                <form onSubmit={handleTransactionIdSubmit} className="mt-4">
                                    <label htmlFor="transactionId" className="block text-sm font-medium text-gray-700">
                                        Enter Transaction ID / Reference Number
                                    </label>
                                    <div className="mt-1 flex gap-2">
                                        <input
                                            type="text"
                                            id="transactionId"
                                            name="transactionId"
                                            value={transactionId}
                                            onChange={(e) => setTransactionId(e.target.value)}
                                            className="flex-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                            placeholder="e.g., UTR1234567890"
                                            required
                                        />
                                        <button
                                            type="submit"
                                            disabled={isProcessing}
                                            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
                                        >
                                            {isProcessing ? <Loader2 size={16} className="animate-spin mr-2" /> : 'Submit'}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        )}

                        {paymentMethod === 'UPI' && (
                            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                                <h4 className="font-semibold text-gray-800 mb-3 flex items-center">
                                    UPI Details
                                </h4>
                                <div className="flex flex-col items-center">
                                    <div className="w-40 h-40 bg-white p-2 rounded-lg border border-gray-200">
                                        {randomUpiBank?.qrCode ? (
                                            <img
                                                src={`${API_BASE_URL}/uploads/${randomUpiBank.qrCode}`}
                                                alt="UPI QR Code"
                                                className="w-full h-full object-contain"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-xs text-gray-500">
                                                No QR Code found
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-2 mt-4 bg-white p-3 rounded-md border border-gray-200">
                                        <p className="font-medium text-lg text-gray-900">{randomUpiBank?.upiId || 'schoolname@upi'}</p>
                                        <button onClick={() => copyToClipboard(randomUpiBank?.upiId || 'schoolname@upi', 'upiId')}
                                            className="p-2 rounded hover:bg-gray-200 transition-colors">
                                            <Clipboard size={16} className={`text-gray-500 ${copiedText === 'upiId' && 'text-green-600'}`} />
                                        </button>
                                    </div>
                                    <a
                                        href={generateUpiDeepLink()}
                                        className="mt-4 inline-flex items-center px-6 py-3 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50"
                                        disabled={totalAmountToPay === 0}
                                    >
                                        Pay with UPI App
                                    </a>
                                </div>
                                <form onSubmit={handleTransactionIdSubmit} className="mt-6">
                                    <label htmlFor="upiTransactionId" className="block text-sm font-medium text-gray-700">
                                        Enter Transaction ID from your UPI App
                                    </label>
                                    <div className="mt-1 flex gap-2">
                                        <input
                                            type="text"
                                            id="upiTransactionId"
                                            name="upiTransactionId"
                                            value={transactionId}
                                            onChange={(e) => setTransactionId(e.target.value)}
                                            className="flex-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                            placeholder="e.g., 2024101859012"
                                            required
                                        />
                                        <button
                                            type="submit"
                                            disabled={isProcessing}
                                            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
                                        >
                                            {isProcessing ? <Loader2 size={16} className="animate-spin mr-2" /> : 'Submit'}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        )}

                        {/* Confirmation and Receipt */}
                        {showReceipt && paymentSuccess && (
                            <div className="mt-6">
                                <div className="bg-green-50 p-4 rounded-lg text-green-800 flex items-center justify-center mb-4 shadow-sm text-sm sm:text-base">
                                    <CheckCircle className="mr-2 text-green-600" size={20} />
                                    <span className="font-semibold">Payment Initiated!</span>
                                </div>
                                <div className="p-4 sm:p-6 bg-white rounded-xl border border-gray-200 shadow-md">
                                    <h3 className="text-xl font-bold text-center text-gray-800 mb-4">
                                        Payment Under Verification
                                    </h3>
                                    <p className="text-center text-gray-600 mb-4">
                                        Your payment of ₹{amountPaidForReceipt.toLocaleString()} for the selected terms has been submitted for verification. Please allow some time for the school administration to confirm the payment.
                                    </p>

                                    {/* Receipt Preview */}
                                    <div className="border border-dashed border-gray-300 rounded-lg p-4 mb-4" ref={receiptRef}>
                                        <h4 className="font-semibold text-gray-800 mb-2">Receipt Details:</h4>
                                        <p className="text-sm"><strong>Invoice ID:</strong> {invoiceId}</p>
                                        <p className="text-sm"><strong>Terms:</strong> {termsPaidInCurrentTransaction.map(t => t.term).join(', ')}</p>
                                        <p className="text-sm"><strong>Total Amount:</strong> ₹{amountPaidForReceipt.toLocaleString()}</p>
                                        <p className="text-sm"><strong>Transaction ID:</strong> {transactionId}</p>
                                    </div>

                                    <div className="flex justify-center">
                                        <button
                                            onClick={() => {
                                                const paymentData = {
                                                    invoiceId,
                                                    studentName: studentData.name,
                                                    studentId: studentData.studentId,
                                                    class: studentData.class,
                                                    section: studentData.section,
                                                    paymentDate: new Date().toISOString(),
                                                    paymentMethod,
                                                    transactionId,
                                                    termsPaid: termsPaidInCurrentTransaction,
                                                    amount: amountPaidForReceipt,
                                                };
                                                downloadPaymentReceipt(paymentData);
                                            }}
                                            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                        >
                                            <Download size={18} className="mr-2" /> Download Receipt
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default PaymentMode;
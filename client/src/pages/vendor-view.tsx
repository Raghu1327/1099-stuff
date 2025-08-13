import React, { useState, useEffect } from 'react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Upload, FileText, CheckCircle, AlertCircle, MessageCircle, Send } from 'lucide-react';

interface VendorResponseData {
  w9File?: File;
  message?: string;
}

export default function VendorView() {
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [chatMessage, setChatMessage] = useState('');
  const [vendorResponse, setVendorResponse] = useState<VendorResponseData>({
    w9File: undefined,
    message: ''
  });

  // Success state for form submission
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [submissionSuccess, setSubmissionSuccess] = useState(false);

  // Submission mode: 'upload' | 'fill'
  const [submissionMode, setSubmissionMode] = useState<'upload' | 'fill'>('upload');
  const [w9Info, setW9Info] = useState({
    entityType: '',
    tin: '',
    email: '',
    mailingAddress: ''
  });

  // Get vendor info from URL params
  const urlParams = new URLSearchParams(window.location.search);
  const vendorName = urlParams.get('vendorName') || 'Creative Design Studio';
  const vendorEmail = urlParams.get('vendorEmail') || 'creative@example.com';
  const requestId = urlParams.get('requestId') || '';

  const findVendorRequest = (history: any[], vendorName: string, vendorEmail: string, requestId?: string) => {
    // Check if this is a client request (from client asking vendor)
    const isClientRequest = urlParams.get('clientRequest') === 'true';
    
    if (isClientRequest && requestId) {
      // Find the client request that has vendor information
      const clientRequest = history.find((request: any) => 
        request.id === parseInt(requestId) && 
        request.outreachType === 'client+vendor'
      );
      
      if (clientRequest) {
        // Create a vendor request object from the client request data
        const stableMessageId = `client-vendor-${clientRequest.id}`;
        const stableTimestamp = new Date(clientRequest.contactedAt);
        
        return {
          ...clientRequest,
          outreachType: 'vendor',
          chatMessages: [{
            id: stableMessageId,
            sender: 'accountant',
            message: clientRequest.vendorMessage || `Hi ${vendorName}, please provide your W-9 form.`,
            timestamp: stableTimestamp
          }],
          infoTypes: ['w9']
        };
      }
    }
    
    // Regular vendor request lookup
    return history.find((request: any) => 
      request.vendorName === vendorName && 
      request.vendorEmail === vendorEmail &&
      (!requestId || request.id === parseInt(requestId))
    );
  };

  // Function to generate vendor message
  const generateVendorMessage = (vendorRequest: any) => {
    if (!vendorRequest || !vendorRequest.chatMessages || vendorRequest.chatMessages.length === 0) {
      return `Hi ${vendorName},\n\nWe need your W-9 form to complete our tax filing requirements. The W-9 form is required for tax reporting purposes and helps us prepare your 1099 forms accurately.\n\nPlease upload your W-9 form using the secure form below. This will help us manage your tax forms and get your 1099s ready as soon as possible.\n\nThank you for your prompt attention to this matter!`;
    }

    const accountantMessage = vendorRequest.chatMessages.find((msg: any) => msg.sender === 'accountant');
    if (accountantMessage) {
      return accountantMessage.message;
    }

    return `Hi ${vendorName},\n\nWe need your W-9 form to complete our tax filing requirements. The W-9 form is required for tax reporting purposes and helps us prepare your 1099 forms accurately.\n\nPlease upload your W-9 form using the secure form below. This will help us manage your tax forms and get your 1099s ready as soon as possible.\n\nThank you for your prompt attention to this matter!`;
  };

  useEffect(() => {
    // Load initial chat message from outreach history
    const outreachHistory = JSON.parse(localStorage.getItem('outreachHistory') || '[]');
    const vendorRequest = findVendorRequest(outreachHistory, vendorName, vendorEmail, requestId);

    if (vendorRequest && vendorRequest.chatMessages && vendorRequest.chatMessages.length > 0) {
      setChatMessages(vendorRequest.chatMessages);
    } else {
      const dynamicMessage = generateVendorMessage(vendorRequest);
      const initialMessage = {
        id: Math.floor(Date.now() + Math.random() * 1000),
        sender: 'accountant',
        message: dynamicMessage,
        timestamp: new Date(),
        attachments: []
      };
      setChatMessages([initialMessage]);
      
      if (vendorRequest && (!vendorRequest.chatMessages || vendorRequest.chatMessages.length === 0)) {
        vendorRequest.chatMessages = [initialMessage];
        localStorage.setItem('outreachHistory', JSON.stringify(outreachHistory));
      }
    }
  }, [vendorName, vendorEmail, requestId]);

  // Poll for updates from accountant
  useEffect(() => {
    const interval = setInterval(() => {
      const outreachHistory = JSON.parse(localStorage.getItem('outreachHistory') || '[]');
      
      // Check if this is a client request to avoid duplicate message creation
      const isClientRequest = urlParams.get('clientRequest') === 'true';
      
      if (isClientRequest && requestId) {
        // For client requests, find the original client request and check for new messages
        const clientRequest = outreachHistory.find((request: any) => 
          request.id === parseInt(requestId) && 
          request.outreachType === 'client+vendor'
        );
        
        if (clientRequest && clientRequest.chatMessages) {
          const newMessages = clientRequest.chatMessages.filter((msg: any) => {
            const existing = chatMessages.find(existing => existing.id === msg.id);
            return !existing;
          });
          
          if (newMessages.length > 0) {
            setChatMessages(prev => [...prev, ...newMessages]);
          }
        }
      } else {
        // Regular vendor request polling
        const vendorRequest = findVendorRequest(outreachHistory, vendorName, vendorEmail, requestId);
        
        if (vendorRequest && vendorRequest.chatMessages) {
          const newMessages = vendorRequest.chatMessages.filter((msg: any) => {
            const existing = chatMessages.find(existing => existing.id === msg.id);
            return !existing;
          });
          
          if (newMessages.length > 0) {
            setChatMessages(prev => [...prev, ...newMessages]);
          }
        }
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [vendorName, vendorEmail, requestId, chatMessages.length]);

  const sendChatMessage = () => {
    if (!chatMessage.trim()) return;

    const newMessage = {
      id: Math.floor(Date.now() + Math.random() * 1000),
      sender: 'vendor',
      message: chatMessage.trim(),
      timestamp: new Date(),
      attachments: []
    };

    setChatMessages(prev => [...prev, newMessage]);
    setChatMessage('');

    // Update outreach history
    const outreachHistory = JSON.parse(localStorage.getItem('outreachHistory') || '[]');
    const vendorRequest = findVendorRequest(outreachHistory, vendorName, vendorEmail, requestId);
    
    if (vendorRequest) {
      vendorRequest.chatMessages = vendorRequest.chatMessages || [];
      vendorRequest.chatMessages.push(newMessage);
      vendorRequest.status = 'ready-for-review';
      localStorage.setItem('outreachHistory', JSON.stringify(outreachHistory));
    }
  };

  const submitW9Form = () => {
    // Check if W-9 was provided
    if (!vendorResponse.w9File) {
      alert('Please upload your W-9 document before submitting.');
      return;
    }

    const newMessage = {
      id: Math.floor(Date.now() + Math.random() * 1000),
      sender: 'vendor',
      message: 'W-9 Form Submitted',
      timestamp: new Date(),
      attachments: [{
        name: vendorResponse.w9File.name,
        type: vendorResponse.w9File.type,
        size: vendorResponse.w9File.size
      }],
      responseData: {
        w9File: vendorResponse.w9File
      }
    };

    setChatMessages(prev => [...prev, newMessage]);
    
    // Reset form
    setVendorResponse({
      w9File: undefined,
      message: ''
    });

    // Update outreach history
    const outreachHistory = JSON.parse(localStorage.getItem('outreachHistory') || '[]');
    const vendorRequest = findVendorRequest(outreachHistory, vendorName, vendorEmail, requestId);
    
    if (vendorRequest) {
      vendorRequest.chatMessages = vendorRequest.chatMessages || [];
      vendorRequest.chatMessages.push(newMessage);
      vendorRequest.status = 'ready-for-review';
      localStorage.setItem('outreachHistory', JSON.stringify(outreachHistory));
    }
    
    // Show success feedback
    setSubmissionSuccess(true);
    setShowSuccessMessage(true);
    
    // Hide success message after 5 seconds
    setTimeout(() => {
      setShowSuccessMessage(false);
    }, 5000);
  };

  const submitW9Info = () => {
    // Basic validation: require at least entity type and TIN
    if (!w9Info.entityType || !w9Info.tin) {
      alert('Please provide at least Entity Type and TIN/SSN.');
      return;
    }

    const newMessage = {
      id: Math.floor(Date.now() + Math.random() * 1000),
      sender: 'vendor',
      message: 'W-9 Information Submitted',
      timestamp: new Date(),
      formData: {
        entityType: w9Info.entityType,
        tin: w9Info.tin,
        email: w9Info.email,
        mailingAddress: w9Info.mailingAddress
      }
    };

    setChatMessages(prev => [...prev, newMessage]);

    // Reset form
    setW9Info({ entityType: '', tin: '', email: '', mailingAddress: '' });

    // Update outreach history
    const outreachHistory = JSON.parse(localStorage.getItem('outreachHistory') || '[]');
    const vendorRequest = findVendorRequest(outreachHistory, vendorName, vendorEmail, requestId);

    if (vendorRequest) {
      vendorRequest.chatMessages = vendorRequest.chatMessages || [];
      vendorRequest.chatMessages.push(newMessage);
      vendorRequest.status = 'ready-for-review';
      localStorage.setItem('outreachHistory', JSON.stringify(outreachHistory));
    }

    // Show success feedback
    setSubmissionSuccess(true);
    setShowSuccessMessage(true);
    setTimeout(() => setShowSuccessMessage(false), 5000);
  };

  const renderMessage = (message: any) => {
    const isVendor = message.sender === 'vendor';

    if (message.responseData && message.responseData.w9File) {
      return (
        <div className={`flex ${isVendor ? 'justify-end' : 'justify-start'} mb-6`}>
          <div className={`max-w-md ${isVendor ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg' : 'bg-white text-gray-900 shadow-md border border-gray-100'} rounded-2xl p-4`}>
            <div className="flex items-center gap-3 mb-3">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center ${isVendor ? 'bg-white/20' : 'bg-green-100'}`}>
                <FileText className="h-4 w-4" />
              </div>
              <div className="text-sm font-medium">W-9 Form Submitted</div>
            </div>
            <div className="space-y-2 text-sm">
              <div><span className="font-medium">W-9 Form:</span> <span>{message.responseData.w9File.name}</span></div>
            </div>
            <div className="text-xs opacity-75 mt-2">
              {message.timestamp.toLocaleTimeString()}
            </div>
          </div>
        </div>
      );
    }

    if (message.formData) {
      return (
        <div className={`flex ${isVendor ? 'justify-end' : 'justify-start'} mb-6`}>
          <div className={`max-w-md ${isVendor ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg' : 'bg-white text-gray-900 shadow-md border border-gray-100'} rounded-2xl p-4`}>
            <div className="flex items-center gap-3 mb-3">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center ${isVendor ? 'bg-white/20' : 'bg-green-100'}`}>
                <FileText className="h-4 w-4" />
              </div>
              <div className="text-sm font-medium">W-9 Information Submitted</div>
            </div>
            <div className="space-y-2 text-sm">
              {message.formData.entityType && (
                <div><span className="font-medium">Entity Type:</span> <span>{message.formData.entityType}</span></div>
              )}
              {message.formData.tin && (
                <div><span className="font-medium">TIN/SSN:</span> <span>{message.formData.tin}</span></div>
              )}
              {message.formData.email && (
                <div><span className="font-medium">Email:</span> <span>{message.formData.email}</span></div>
              )}
              {message.formData.mailingAddress && (
                <div className="whitespace-pre-line"><span className="font-medium">Mailing Address:</span> <span>{message.formData.mailingAddress}</span></div>
              )}
            </div>
            <div className="text-xs opacity-75 mt-2">
              {message.timestamp.toLocaleTimeString()}
            </div>
          </div>
        </div>
      );
    }

    if (message.attachments && message.attachments.length > 0) {
      return (
        <div className={`flex ${isVendor ? 'justify-end' : 'justify-start'} mb-6`}>
          <div className={`max-w-md ${isVendor ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg' : 'bg-white text-gray-900 shadow-md border border-gray-100'} rounded-2xl p-4`}>
            <div className="flex items-center gap-3 mb-3">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center ${isVendor ? 'bg-white/20' : 'bg-blue-100'}`}>
                <Upload className="h-4 w-4" />
              </div>
              <div className="text-sm font-medium">File Uploaded</div>
            </div>
            {message.attachments.map((attachment: any, index: number) => (
              <div key={index} className={`rounded-lg p-3 mb-2 ${isVendor ? 'bg-white/20' : 'bg-blue-50 border border-blue-100'}`}>
                <div className="font-medium">{attachment.name}</div>
                <div className="text-xs opacity-75">Type: {attachment.type}</div>
              </div>
            ))}
            <div className="text-xs opacity-75 mt-2">
              {new Date(message.timestamp).toLocaleTimeString()}
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className={`flex ${isVendor ? 'justify-end' : 'justify-start'} mb-6`}>
        <div className={`max-w-md ${isVendor ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg' : 'bg-white text-gray-900 shadow-md border border-gray-100'} rounded-2xl p-4`}>
          <div className="text-sm leading-relaxed whitespace-pre-line">{message.message}</div>
          <div className="text-xs opacity-75 mt-2">
            {new Date(message.timestamp).toLocaleTimeString()}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="container mx-auto px-4 py-8">
        <Card className="max-w-7xl mx-auto shadow-xl border-0 bg-white/80 backdrop-blur-sm">
          <CardHeader className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-t-2xl">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                <MessageCircle className="h-6 w-6" />
              </div>
              <div>
                <CardTitle className="text-xl font-bold">
                  {urlParams.get('clientRequest') === 'true' ? 'Client Request Portal' : 'Vendor W-9 Portal'}
                </CardTitle>
                <p className="text-blue-100 text-sm">
                  {urlParams.get('clientRequest') === 'true' 
                    ? `W-9 requested by client for ${vendorName}` 
                    : `Upload your W-9 form for ${vendorName}`
                  }
                </p>
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-0">
            <div className="flex h-[700px]">
              {/* Left Side - Chat Interface */}
              <div className="flex-1 border-r border-gray-200">
                <div className="h-full flex flex-col">
                  {/* Chat Messages */}
                  <div className="flex-1 overflow-y-auto p-6 bg-gradient-to-b from-gray-50 to-white">
                    {chatMessages.length === 0 ? (
                      <div className="text-center text-gray-500 py-12">
                        <div className="w-16 h-16 bg-gradient-to-r from-blue-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                          <MessageCircle className="h-8 w-8 text-gray-400" />
                        </div>
                        <p className="text-gray-600 font-medium">Loading request...</p>
                        <p className="text-sm text-gray-400 mt-1">Please wait while we load your information</p>
                      </div>
                    ) : (
                      <div className="space-y-6">
                        {chatMessages.map((message) => (
                          <div key={message.id}>
                            {renderMessage(message)}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Chat Input */}
                  <div className="border-t border-gray-200 p-4 bg-white">
                    <div className="flex gap-2">
                      <input
                        value={chatMessage}
                        onChange={(e) => setChatMessage(e.target.value)}
                        placeholder="Type your message..."
                        className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        onKeyPress={(e) => e.key === 'Enter' && sendChatMessage()}
                      />
                      <Button onClick={sendChatMessage} disabled={!chatMessage.trim()}>
                        Send
                      </Button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Side - W-9 Submission */}
              <div className="w-96 bg-gray-50 overflow-y-auto">
                <div className="p-6">
                  {/* Mode Toggle */}
                  <div className="flex gap-2 mb-4">
                    <Button
                      variant={submissionMode === 'upload' ? 'default' : 'outline'}
                      onClick={() => setSubmissionMode('upload')}
                    >
                      Upload W-9
                    </Button>
                    <Button
                      variant={submissionMode === 'fill' ? 'default' : 'outline'}
                      onClick={() => setSubmissionMode('fill')}
                    >
                      Fill W-9 Info
                    </Button>
                  </div>

                  {/* Upload Section */}
                  {submissionMode === 'upload' && (
                    <div className="space-y-6">
                      <div className="bg-white rounded-lg p-6 border border-gray-200">
                        <div className="flex items-center gap-3 mb-4">
                          <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                            <Upload className="h-5 w-5 text-white" />
                          </div>
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900">Upload W-9 Form</h3>
                            <p className="text-sm text-gray-600">Required for tax reporting</p>
                          </div>
                        </div>
                        
                        <div className="space-y-4">
                          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                            <input
                              type="file"
                              id="w9-upload"
                              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                              onChange={(e) => setVendorResponse(prev => ({ ...prev, w9File: e.target.files?.[0] }))}
                              className="hidden"
                            />
                            <label htmlFor="w9-upload" className="cursor-pointer">
                              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Upload className="h-8 w-8 text-blue-600" />
                              </div>
                              <p className="text-sm text-gray-600 mb-2">
                                {vendorResponse.w9File ? `Selected: ${vendorResponse.w9File.name}` : 'Click to upload W-9 form'}
                              </p>
                              <p className="text-xs text-gray-400">PDF, DOC, DOCX, JPG, or PNG files</p>
                            </label>
                          </div>
                          
                          {vendorResponse.w9File && (
                            <div className="flex items-center gap-2 text-sm text-green-600 bg-green-50 p-3 rounded-lg">
                              <CheckCircle className="h-4 w-4" />
                              <span>W-9 form selected: {vendorResponse.w9File.name}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Submit Button */}
                      <div className="bg-white rounded-lg p-4 border border-gray-200">
                        <Button 
                          onClick={submitW9Form}
                          className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 transform hover:scale-105 shadow-lg"
                          disabled={submissionSuccess || !vendorResponse.w9File}
                        >
                          {submissionSuccess ? (
                            <div className="flex items-center gap-2">
                              <CheckCircle className="h-5 w-5" />
                              W-9 Submitted Successfully!
                            </div>
                          ) : (
                            <div className="flex items-center gap-2">
                              <Upload className="h-5 w-5" />
                              Submit W-9 Form
                            </div>
                          )}
                        </Button>
                      </div>
                    </div>
                  )}

                  {/* Fill-in Section */}
                  {submissionMode === 'fill' && (
                    <div className="space-y-6">
                      <div className="bg-white rounded-lg p-6 border border-gray-200">
                        <div className="flex items-center gap-3 mb-4">
                          <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                            <FileText className="h-5 w-5 text-white" />
                          </div>
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900">Fill W-9 Information</h3>
                            <p className="text-sm text-gray-600">Provide details if you don't have the file</p>
                          </div>
                        </div>

                        <div className="space-y-4">
                          <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700">Entity Type</label>
                            <select
                              value={w9Info.entityType}
                              onChange={(e) => setW9Info(prev => ({ ...prev, entityType: e.target.value }))}
                              className="h-10 border border-gray-300 rounded-md px-3 focus:border-blue-500 focus:ring-blue-500"
                            >
                              <option value="">Select entity type</option>
                              <option value="Corporation">Corporation</option>
                              <option value="LLC">LLC</option>
                              <option value="Sole Proprietor">Sole Proprietor</option>
                              <option value="Partnership">Partnership</option>
                              <option value="Individual">Individual</option>
                            </select>
                          </div>

                          <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700">TIN/SSN</label>
                            <input
                              value={w9Info.tin}
                              onChange={(e) => setW9Info(prev => ({ ...prev, tin: e.target.value }))}
                              placeholder="Enter your TIN/SSN"
                              className="h-10 border border-gray-300 rounded-md px-3 focus:border-blue-500 focus:ring-blue-500 w-full"
                            />
                          </div>

                          <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700">Email</label>
                            <input
                              type="email"
                              value={w9Info.email}
                              onChange={(e) => setW9Info(prev => ({ ...prev, email: e.target.value }))}
                              placeholder="Enter your email address"
                              className="h-10 border border-gray-300 rounded-md px-3 focus:border-blue-500 focus:ring-blue-500 w-full"
                            />
                          </div>

                          <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700">Mailing Address</label>
                            <textarea
                              value={w9Info.mailingAddress}
                              onChange={(e) => setW9Info(prev => ({ ...prev, mailingAddress: e.target.value }))}
                              placeholder="Enter your complete mailing address"
                              rows={3}
                              className="border border-gray-300 rounded-md px-3 py-2 focus:border-blue-500 focus:ring-blue-500 w-full resize-none"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Submit Button */}
                      <div className="bg-white rounded-lg p-4 border border-gray-200">
                        <Button 
                          onClick={submitW9Info}
                          className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 transform hover:scale-105 shadow-lg"
                        >
                          <div className="flex items-center gap-2">
                            <FileText className="h-5 w-5" />
                            Submit W-9 Information
                          </div>
                        </Button>
                      </div>

                      {/* Success Message */}
                      {showSuccessMessage && (
                        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                          <div className="flex items-center gap-2">
                            <CheckCircle className="h-5 h-5 text-green-600" />
                            <span className="text-green-800 font-medium">W-9 information submitted successfully!</span>
                          </div>
                          <p className="text-green-700 text-sm mt-1">Your accountant has been notified and will review your submission.</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
} 
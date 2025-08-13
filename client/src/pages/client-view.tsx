import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Upload, FileText, CheckCircle, AlertCircle, MessageCircle, Send } from 'lucide-react';

interface ClientRequestData {
  w9File?: File;
  message?: string;
}

export default function ClientView() {
  const [chatMessage, setChatMessage] = useState('');
  const [selectedRequest, setSelectedRequest] = useState<any>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [lastMessageCount, setLastMessageCount] = useState(0);
  const [clientResponse, setClientResponse] = useState<ClientRequestData>({
    w9File: undefined,
    message: ''
  });
  // Submission mode: 'upload' | 'fill'
  const [submissionMode, setSubmissionMode] = useState<'upload' | 'fill'>('upload');
  const [w9Info, setW9Info] = useState({
    entityType: '',
    tin: '',
    email: '',
    mailingAddress: ''
  });
  const [showConfirmationModal, setShowConfirmationModal] = useState(false);
  const [confirmationData, setConfirmationData] = useState<{
    clientSubmissions: string[];
    vendorRequests: string[];
  }>({ clientSubmissions: [], vendorRequests: [] });
  const [clientRequests, setClientRequests] = useState<Array<{
    id: number;
    vendorName: string;
    vendorEmail: string;
    outreachType: 'vendor' | 'client' | 'client+vendor';
    contactedAt: Date;
    status: 'requested' | 'ready-for-review' | 'ready-to-file';
    notes?: string;
    vendorRequestedInfo?: string[];
    vendorMessage?: string;
    chatMessages: Array<{
      id: number;
      sender: 'accountant' | 'vendor' | 'client';
      message: string;
      timestamp: Date;
      attachments?: Array<{
        name: string;
        type: string;
        url: string;
      }>;
    }>;
  }>>([]);

  // Load client requests from localStorage and poll for updates
  useEffect(() => {
    const loadClientRequests = () => {
      const saved = localStorage.getItem('outreachHistory');
      if (saved) {
        const parsed = JSON.parse(saved);
        // Filter for only client outreach requests that are not done and convert dates
        const clientOnly = parsed
          .filter((item: any) => (item.outreachType === 'client' || item.outreachType === 'client+vendor') && item.status !== 'done')
          .map((item: any) => ({
            ...item,
            contactedAt: new Date(item.contactedAt),
            chatMessages: item.chatMessages.map((msg: any) => ({
              ...msg,
              timestamp: new Date(msg.timestamp)
            }))
          }));
        setClientRequests(clientOnly);
        
        // Update selected request if it's currently open
        if (selectedRequest) {
          const updatedRequest = clientOnly.find((req: any) => req.id === selectedRequest.id);
          if (updatedRequest) {
            // Check if there are new messages
            if (updatedRequest.chatMessages.length > lastMessageCount) {
              setLastMessageCount(updatedRequest.chatMessages.length);
              // Auto-scroll to bottom after a short delay
              setTimeout(() => {
                const chatContainer = document.getElementById('chat-messages');
                if (chatContainer) {
                  chatContainer.scrollTop = chatContainer.scrollHeight;
                }
              }, 100);
            }
            setSelectedRequest(updatedRequest);
          }
        }
      }
    };

    // Load initially
    loadClientRequests();

    // Poll for updates every second
    const interval = setInterval(loadClientRequests, 1000);

    return () => clearInterval(interval);
  }, [selectedRequest]);

  // Function to send a message from client
  const sendClientMessage = () => {
    if (chatMessage.trim() && selectedRequest) {
      const newMessage = {
        id: Date.now() + Math.random(),
        sender: 'client' as const,
        message: chatMessage.trim(),
        timestamp: new Date(),
        attachments: selectedFile ? [{
          name: selectedFile.name,
          type: selectedFile.type,
          url: URL.createObjectURL(selectedFile) // In a real app, this would be uploaded to a server
        }] : undefined
      };

      // Update localStorage with the new message
      const saved = localStorage.getItem('outreachHistory');
      if (saved) {
        const parsed = JSON.parse(saved);
        const updated = parsed.map((item: any) => 
          item.id === selectedRequest.id 
            ? {
                ...item,
                chatMessages: [...item.chatMessages, newMessage],
                contactedAt: new Date(),
                status: 'ready-for-review'
              }
            : item
        );
        localStorage.setItem('outreachHistory', JSON.stringify(updated));
        
        // Update local state
        setClientRequests((prev: any) => prev.map((req: any) => 
          req.id === selectedRequest.id 
            ? {
                ...req,
                chatMessages: [...req.chatMessages, newMessage],
                contactedAt: new Date(),
                status: 'ready-for-review'
              }
            : req
        ));
      }

      // Clear input
      setChatMessage('');
      setSelectedFile(null);
      
      // Auto-scroll to bottom after sending message
      setTimeout(() => {
        const chatContainer = document.getElementById('chat-messages');
        if (chatContainer) {
          chatContainer.scrollTop = chatContainer.scrollHeight;
        }
      }, 100);
    }
  };

  // Function to submit W-9 form
  const submitW9Form = () => {
    if (!selectedRequest) return;

    // Check if W-9 was provided
    if (!clientResponse.w9File) {
      alert('Please upload your W-9 document before submitting.');
      return;
    }

    const newMessage = {
      id: Date.now() + Math.random(),
      sender: 'client' as const,
      message: 'W-9 Form Submitted',
      timestamp: new Date(),
      attachments: [{
        name: clientResponse.w9File.name,
        type: clientResponse.w9File.type,
        url: URL.createObjectURL(clientResponse.w9File)
      }]
    };

    // Update localStorage with the new message
    const saved = localStorage.getItem('outreachHistory');
    if (saved) {
      const parsed = JSON.parse(saved);
      const updated = parsed.map((item: any) => 
        item.id === selectedRequest.id 
          ? {
              ...item,
              chatMessages: [...item.chatMessages, newMessage],
              contactedAt: new Date(),
              status: 'ready-for-review'
            }
          : item
      );
      localStorage.setItem('outreachHistory', JSON.stringify(updated));
      
      // Update local state
      setClientRequests(prev => prev.map(req => 
        req.id === selectedRequest.id 
          ? {
              ...req,
              chatMessages: [...req.chatMessages, newMessage],
              contactedAt: new Date(),
              status: 'ready-for-review'
            }
          : req
      ));
    }

    // Reset form
    setClientResponse({
      w9File: undefined,
      message: ''
    });

    // Auto-scroll to bottom
    setTimeout(() => {
      const chatContainer = document.getElementById('chat-messages');
      if (chatContainer) {
        chatContainer.scrollTop = chatContainer.scrollHeight;
      }
    }, 100);
  };

  // Function to submit filled W-9 information
  const submitW9Info = () => {
    if (!selectedRequest) return;

    // Require at least one field to be provided
    if (!w9Info.entityType && !w9Info.tin && !w9Info.email && !w9Info.mailingAddress) {
      alert('Please provide at least one W-9 detail before submitting.');
      return;
    }

    const newMessage = {
      id: Date.now() + Math.random(),
      sender: 'client' as const,
      message: 'W-9 Information Submitted',
      timestamp: new Date(),
      formData: {
        entityType: w9Info.entityType,
        tin: w9Info.tin,
        email: w9Info.email,
        mailingAddress: w9Info.mailingAddress
      }
    };

    const saved = localStorage.getItem('outreachHistory');
    if (saved) {
      const parsed = JSON.parse(saved);
      const updated = parsed.map((item: any) => 
        item.id === selectedRequest.id 
          ? {
              ...item,
              chatMessages: [...item.chatMessages, newMessage],
              contactedAt: new Date(),
              status: 'ready-for-review'
            }
          : item
      );
      localStorage.setItem('outreachHistory', JSON.stringify(updated));

      setClientRequests(prev => prev.map(req => 
        req.id === selectedRequest.id 
          ? {
              ...req,
              chatMessages: [...req.chatMessages, newMessage],
              contactedAt: new Date(),
              status: 'ready-for-review'
            }
          : req
      ));
    }

    // Reset fill-in form
    setW9Info({ entityType: '', tin: '', email: '', mailingAddress: '' });

    setTimeout(() => {
      const chatContainer = document.getElementById('chat-messages');
      if (chatContainer) {
        chatContainer.scrollTop = chatContainer.scrollHeight;
      }
    }, 100);
  };

  // Function to handle file selection
  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setClientResponse(prev => ({ ...prev, w9File: file }));
    }
  };

  // Function to select a vendor request
  const selectVendorRequest = (request: any) => {
    setSelectedRequest(request);
    setClientResponse({
      w9File: undefined,
      message: ''
    });
    setChatMessage('');
    setSelectedFile(null);
  };

  // Function to ask vendor for W-9
  const askVendorForW9 = (request: any) => {
    const vendorMessage = `Hi ${request.vendorName},

We need your W-9 form to complete our tax filing requirements. The W-9 form is required for tax reporting purposes and helps us prepare your 1099 forms accurately.

Please upload your W-9 form using the secure form below. This will help us manage your tax forms and get your 1099s ready as soon as possible.

Thank you for your prompt attention to this matter.

Best regards,
Your Accounting Team`;

    // Create a client message to show in the chat
    const clientMessage = {
      id: Date.now() + Math.random(),
      sender: 'client' as const,
      message: `I've asked ${request.vendorName} to provide their W-9 form.`,
      timestamp: new Date()
    };

    // Get current outreach history
    const saved = localStorage.getItem('outreachHistory');
    if (saved) {
      const parsed = JSON.parse(saved);
      
      // Update the existing client request to indicate client + vendor outreach
      const updated = parsed.map((item: any) => 
        item.id === request.id 
          ? {
              ...item,
              outreachType: 'client+vendor' as const,
              vendorRequestedInfo: ['w9'], // Store what was requested from vendor
              vendorMessage: vendorMessage, // Store the vendor message
              chatMessages: [...item.chatMessages, clientMessage], // Add client message to chat
              contactedAt: new Date(),
              status: 'new-response'
            }
          : item
      );
      
      localStorage.setItem('outreachHistory', JSON.stringify(updated));
      
      // Update local state
      setClientRequests((prev: any) => prev.map((req: any) => 
        req.id === request.id 
          ? {
              ...req,
              outreachType: 'client+vendor',
              vendorRequestedInfo: ['w9'],
              vendorMessage: vendorMessage,
              chatMessages: [...req.chatMessages, clientMessage], // Add client message to chat
              contactedAt: new Date(),
              status: 'ready-for-review'
            }
          : req
      ));

      // Update selected request if it's the current one
      if (selectedRequest && selectedRequest.id === request.id) {
        setSelectedRequest((prev: any) => prev ? {
          ...prev,
          outreachType: 'client+vendor',
          vendorRequestedInfo: ['w9'],
          vendorMessage: vendorMessage,
          chatMessages: [...prev.chatMessages, clientMessage],
          contactedAt: new Date(),
          status: 'ready-for-review'
        } : null);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="h-screen flex flex-col">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Client W-9 Portal</h1>
              <p className="text-gray-600">Upload W-9 forms and request them from vendors</p>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span className="text-sm text-gray-600">Connected</span>
            </div>
          </div>
        </div>

        {/* Main Content - 3 Panel Layout */}
        <div className="flex-1 flex overflow-hidden">
          {/* Left Panel - Vendor List */}
          <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
            <div className="p-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">W-9 Requests</h2>
              <p className="text-sm text-gray-600 mt-1">{clientRequests.length} pending requests</p>
            </div>
            
            <div className="flex-1 overflow-y-auto">
              {clientRequests.length === 0 ? (
                <div className="p-8 text-center">
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <CheckCircle className="h-6 w-6 text-green-600" />
                  </div>
                  <p className="text-gray-600">No pending requests</p>
                  <p className="text-gray-500 text-sm mt-1">You're all caught up!</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-200">
                  {clientRequests.map((request) => (
                    <div 
                      key={request.id} 
                      className={`p-4 cursor-pointer transition-colors ${
                        selectedRequest?.id === request.id 
                          ? 'bg-blue-50 border-r-2 border-blue-500' 
                          : 'hover:bg-gray-50'
                      }`}
                      onClick={() => selectVendorRequest(request)}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-gray-900 truncate">{request.vendorName}</h3>
                          <p className="text-sm text-gray-500 mt-1">
                            {new Date(request.contactedAt).toLocaleDateString()}
                          </p>
                          <div className="flex flex-wrap gap-1 mt-2">
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                              W-9 Form
                            </span>
                          </div>
                        </div>
                        <div className="ml-3 flex-shrink-0">
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                            <AlertCircle className="h-3 w-3 mr-1" />
                            Pending
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Middle Panel - Chat */}
          <div className="flex-1 bg-gray-50 flex flex-col">
            {selectedRequest ? (
              <>
                {/* Chat Header */}
                <div className="bg-white border-b border-gray-200 px-6 py-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-xl font-semibold text-gray-900">{selectedRequest.vendorName}</h2>
                      <p className="text-sm text-gray-600">W-9 Form Request</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                        <AlertCircle className="h-3 w-3 mr-1" />
                        Pending
                      </span>
                    </div>
                  </div>
                </div>

                {/* Chat Messages */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4" id="chat-messages">
                  {selectedRequest.chatMessages.map((message: any) => (
                    <div key={message.id} className="flex items-start space-x-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        message.sender === 'accountant' ? 'bg-gradient-to-r from-blue-500 to-blue-600' : 'bg-gradient-to-r from-green-500 to-green-600'
                      }`}>
                        <span className="text-white text-sm font-medium">
                          {message.sender === 'accountant' ? 'A' : 'C'}
                        </span>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <span className="font-medium text-gray-900">
                            {message.sender === 'accountant' ? 'Accountant' : 'Client'}
                          </span>
                          <span className="text-xs text-gray-500">
                            {new Date(message.timestamp).toLocaleString()}
                          </span>
                        </div>
                        <div className="bg-white rounded-lg p-3 shadow-sm border border-gray-200">
                          <p className="text-sm text-gray-900 whitespace-pre-line">
                            {message.message}
                          </p>

                          {/* Render W-9 filled info if present */}
                          {message.formData && (
                            <div className="mt-3 space-y-1 text-sm">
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
                          )}

                          {message.attachments && message.attachments.length > 0 && (
                            <div className="mt-2 space-y-1">
                              {message.attachments.map((attachment: any, index: number) => (
                                <div key={index} className="flex items-center space-x-2 text-xs text-blue-600">
                                  <span>📎</span>
                                  <a href={attachment.url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                                    {attachment.name}
                                  </a>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Chat Input */}
                <div className="bg-white border-t border-gray-200 p-4">
                  <div className="flex items-center space-x-3">
                    <input
                      type="text"
                      placeholder="Type a message..."
                      value={chatMessage}
                      onChange={(e) => setChatMessage(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && sendClientMessage()}
                      className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <Button 
                      onClick={sendClientMessage}
                      className="px-6 py-3 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <MessageCircle className="h-8 w-8 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Select a vendor</h3>
                  <p className="text-gray-600">Choose a vendor from the list to view their chat and provide W-9 forms</p>
                </div>
              </div>
            )}
          </div>

          {/* Right Panel - W-9 Submission */}
          <div className="w-96 bg-white border-l border-gray-200 flex flex-col">
            {selectedRequest ? (
              <>
                <div className="p-4 border-b border-gray-200">
                  <h2 className="text-lg font-semibold text-gray-900">W-9 Submission</h2>
                  <p className="text-sm text-gray-600 mt-1">Upload your W-9 or fill in the details</p>
                </div>
                
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {/* Mode Toggle */}
                  <div className="flex gap-2">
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

                  {/* Upload Mode */}
                  {submissionMode === 'upload' && (
                    <Card>
                      <CardHeader className="pb-3">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full flex items-center justify-center">
                            <Upload className="h-4 w-4 text-white" />
                          </div>
                          <div>
                            <CardTitle className="text-lg">W-9 Document</CardTitle>
                            <p className="text-sm text-gray-600">Upload if available</p>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <input
                          type="file"
                          accept=".pdf,.jpg,.jpeg,.png"
                          onChange={handleFileSelect}
                          className="w-full p-3 border border-gray-200 rounded-lg focus:border-blue-500 focus:ring-blue-500"
                        />
                        {clientResponse.w9File && (
                          <div className="mt-2 flex items-center space-x-2 text-sm text-green-600">
                            <CheckCircle className="h-4 w-4" />
                            <span>{clientResponse.w9File.name} selected</span>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  )}

                  {/* Fill-in Mode */}
                  {submissionMode === 'fill' && (
                    <Card>
                      <CardHeader className="pb-3">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full flex items-center justify-center">
                            <FileText className="h-4 w-4 text-white" />
                          </div>
                          <div>
                            <CardTitle className="text-lg">W-9 Information</CardTitle>
                            <p className="text-sm text-gray-600">Provide details if you don't have the file</p>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div>
                            <label className="text-sm font-medium text-gray-700">Entity Type</label>
                            <select
                              value={w9Info.entityType}
                              onChange={(e) => setW9Info(prev => ({ ...prev, entityType: e.target.value }))}
                              className="mt-1 h-10 border border-gray-200 rounded-md px-3 focus:border-blue-500 focus:ring-blue-500 w-full"
                            >
                              <option value="">Select entity type</option>
                              <option value="Corporation">Corporation</option>
                              <option value="LLC">LLC</option>
                              <option value="Sole Proprietor">Sole Proprietor</option>
                              <option value="Partnership">Partnership</option>
                              <option value="Individual">Individual</option>
                            </select>
                          </div>
                          <div>
                            <label className="text-sm font-medium text-gray-700">TIN/SSN</label>
                            <Input
                              placeholder="Enter your TIN/SSN"
                              value={w9Info.tin}
                              onChange={(e) => setW9Info(prev => ({ ...prev, tin: e.target.value }))}
                            />
                          </div>
                          <div>
                            <label className="text-sm font-medium text-gray-700">Email</label>
                            <Input
                              type="email"
                              placeholder="Enter your email"
                              value={w9Info.email}
                              onChange={(e) => setW9Info(prev => ({ ...prev, email: e.target.value }))}
                            />
                          </div>
                          <div>
                            <label className="text-sm font-medium text-gray-700">Mailing Address</label>
                            <textarea
                              placeholder="Enter your complete mailing address"
                              value={w9Info.mailingAddress}
                              onChange={(e) => setW9Info(prev => ({ ...prev, mailingAddress: e.target.value }))}
                              rows={3}
                              className="mt-1 w-full border border-gray-200 rounded-md px-3 py-2 focus:border-blue-500 focus:ring-blue-500 resize-none"
                            />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {/* Action Buttons */}
                  <div className="space-y-3">
                    {submissionMode === 'upload' ? (
                      <Button 
                        onClick={submitW9Form}
                        className="w-full h-12 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold"
                        disabled={!clientResponse.w9File}
                      >
                        Submit W-9 Form
                      </Button>
                    ) : (
                      <Button 
                        onClick={submitW9Info}
                        className="w-full h-12 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold"
                      >
                        Submit W-9 Information
                      </Button>
                    )}
                    
                    <Button 
                      variant="outline"
                      onClick={() => askVendorForW9(selectedRequest)}
                      className="w-full h-12 border-gray-300 text-gray-700 hover:bg-gray-50"
                    >
                      Ask Vendor for W-9
                    </Button>
                    
                    {selectedRequest?.outreachType === 'client+vendor' && (
                      <Button 
                        variant="outline"
                        onClick={() => {
                          // Navigate to vendor view with the vendor request data
                          const vendorViewUrl = `/vendor-view?vendorName=${encodeURIComponent(selectedRequest.vendorName)}&vendorEmail=${encodeURIComponent(selectedRequest.vendorEmail)}&requestId=${selectedRequest.id}&clientRequest=true`;
                          window.open(vendorViewUrl, '_blank');
                        }}
                        className="w-full h-12 border-gray-300 text-gray-700 hover:bg-gray-50"
                      >
                        View Vendor Request
                      </Button>
                    )}
                  </div>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FileText className="h-8 w-8 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Select a vendor</h3>
                  <p className="text-gray-600">Choose a vendor to upload W-9 forms</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
} 
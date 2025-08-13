import { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { cn } from "@/lib/utils";
import { 
  ChevronDown, 
  ChevronRight, 
  Info, 
  Building,
  AlertCircle,
  Search,
  Check,
  CheckCircle,
  MessageCircle,
  X,
  Upload,
  Mail,
  Settings,
  Beaker,
  User
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function BooksReview() {
  const [activeTab, setActiveTab] = useState("transaction-review");
  const [expandedSections, setExpandedSections] = useState<string[]>([]);

  const [selectedVendors, setSelectedVendors] = useState<string[]>([]);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [showInfoSelectionModal, setShowInfoSelectionModal] = useState(false);
  const [showClientInfoSelectionModal, setShowClientInfoSelectionModal] = useState(false);
  const [selectedVendorForInfo, setSelectedVendorForInfo] = useState<any>(null);
  const [selectedInfoTypes, setSelectedInfoTypes] = useState<string[]>([]);
  const [selectedClientInfoTypes, setSelectedClientInfoTypes] = useState<string[]>([]);
  const [selectedOption, setSelectedOption] = useState<'w9' | 'specific' | null>(null);
  const [selectedClientOption, setSelectedClientOption] = useState<'w9' | 'specific' | null>(null);
  const [emailModalData, setEmailModalData] = useState<{
    isBulk: boolean;
    vendors: Array<{ name: string; email: string }>;
    type: 'vendor' | 'client';
    ccEmails?: string;
  } | null>(null);

  
  // User testing toggles
  const [showTestingToggles, setShowTestingToggles] = useState(false);
  const [tableLayoutVersion, setTableLayoutVersion] = useState<'separate-columns' | 'stacked-columns'>('separate-columns');
  const [showP1Features, setShowP1Features] = useState({
    exemptionExplanations: false,
    file1099: false,
    atAGlanceSummary: false,
    confirmInformation: false
  });
  const [showP2Features, setShowP2Features] = useState({
    informationSelectionWorkflow: true
  });
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('eligible-spend');
  const [missingInfoFilter, setMissingInfoFilter] = useState<string[]>([]);
  const [showAdvancedSorting, setShowAdvancedSorting] = useState<boolean>(false);
  const testingTogglesRef = useRef<HTMLDivElement>(null);
  const [expandedAddresses, setExpandedAddresses] = useState<Set<string>>(new Set());
  const [showW9Modal, setShowW9Modal] = useState(false);
  const [selectedW9Vendor, setSelectedW9Vendor] = useState<string | null>(null);
  const [showInfoModal, setShowInfoModal] = useState(false);
  const [selectedInfoVendor, setSelectedInfoVendor] = useState<any>(null);
  const [lastContacted, setLastContacted] = useState<Record<string, Date>>({});
  const [reminderThreshold, setReminderThreshold] = useState(7); // days
  
  // Vendor removal functionality
  const [showRemoveModal, setShowRemoveModal] = useState(false);
  const [softExcludedVendors, setSoftExcludedVendors] = useState<Set<string>>(new Set());
  const [hardExcludedVendors, setHardExcludedVendors] = useState<Set<string>>(new Set());
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showViewRequests, setShowViewRequests] = useState(false);
  const [showChatThread, setShowChatThread] = useState(false);
  const [selectedChatRequest, setSelectedChatRequest] = useState<any>(null);
  const [chatInputMessage, setChatInputMessage] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  
  // Bulk approval modal state for P2
  const [showBulkApprovalModal, setShowBulkApprovalModal] = useState(false);
  const [showBulkClientApprovalModal, setShowBulkClientApprovalModal] = useState(false);
  const [showClientApprovalModal, setShowClientApprovalModal] = useState(false);
  const [bulkVendors, setBulkVendors] = useState<Array<{ name: string; email: string }>>([]);
  
  // Vendor progress modal state
  const [showVendorProgressModal, setShowVendorProgressModal] = useState(false);
  const [selectedVendorForProgress, setSelectedVendorForProgress] = useState<any>(null);
  
  // Editable email template state for P2 bulk vendor outreach
  const [bulkEmailSubject, setBulkEmailSubject] = useState<string>("Raghu's Brownies Needs some Information for 1099s");
  const [bulkEmailContent, setBulkEmailContent] = useState<string>(`Hi [Vendor Name],

We need the following information from you:

• [Missing Information]

Please provide this information at your earliest convenience. This is required for our tax filing requirements.

Thank you for your prompt attention to this matter.

Best regards,
Your Accounting Team`);

  // Handle clicking outside testing toggles to close it
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (testingTogglesRef.current && !testingTogglesRef.current.contains(event.target as Node)) {
        setShowTestingToggles(false);
      }
    }

    if (showTestingToggles) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showTestingToggles]);
  

  
  // Define available status options
  const statusOptions = [
    { value: 'missing-info', label: 'Missing Info', color: 'bg-red-100 text-red-800' },
    { value: 'requested', label: 'Requested/Waiting', color: 'bg-yellow-100 text-yellow-800' },
    { value: 'ready-to-file', label: 'Ready to File', color: 'bg-green-100 text-green-800' },
    { value: 'filed', label: 'Filed/1099 Sent', color: 'bg-purple-100 text-purple-800' },
    { value: 'likely-excluded', label: 'Likely Excluded', color: 'bg-gray-100 text-gray-800' },
  ];

  // Define missing info filter options
  const missingInfoOptions = [
    { value: 'entity-type', label: 'Entity Type' },
    { value: 'email', label: 'Email' },
    { value: 'mailing-address', label: 'Mailing Address' },
    { value: 'tin', label: 'TIN/SSN' },
    { value: 'w9', label: 'W-9' },
  ];

  // Define sorting options
  const sortOptions = [
    { value: 'eligible-spend', label: 'Eligible Spend (High to Low)' },
    { value: 'total-spend', label: 'Total Spend (High to Low)' },
    { value: 'vendor-name', label: 'Vendor Name (A-Z)' },
    { value: 'entity-type', label: 'Entity Type (A-Z)' },
  ];

  // All vendor data by YTD eligible spend (highest to lowest)
  const allVendors = [
    {
      name: 'Michael Rodriguez',
      entityType: 'Individual',
      email: 'michael.rodriguez@email.com',
      totalSpend: '$25,000.00',
      eligibleSpend: '$20,000.00',
      address: '123 Oak Street',
      cityState: 'New York, NY 10001',
      tin: '***-**-1234',
      tinType: 'SSN',
      w9Status: 'View W-9',
      w9Icon: 'CheckCircle',
      w9Color: 'text-green-500'
    },
    {
      name: 'Sarah Williams',
      entityType: 'Individual',
      email: 'sarah.williams@email.com',
      totalSpend: '$22,800.00',
      eligibleSpend: '$18,500.00',
      address: '321 Maple Avenue',
      cityState: 'Austin, TX 78701',
      tin: '',
      tinType: '',
      w9Status: 'No W-9',
      w9Icon: 'AlertCircle',
      w9Color: 'text-red-500'
    },
    {
      name: 'James Thompson',
      entityType: 'Unknown',
      email: '',
      totalSpend: '$21,000.00',
      eligibleSpend: '$18,000.00',
      address: '456 Pine Street',
      cityState: 'Boston, MA 02101',
      tin: '***-**-5678',
      tinType: 'SSN',
      w9Status: 'No W-9',
      w9Icon: 'AlertCircle',
      w9Color: 'text-red-500'
    },
    {
      name: 'Emily Davis',
      entityType: 'Individual',
      email: 'emily.davis@email.com',
      totalSpend: '$19,500.00',
      eligibleSpend: '$16,500.00',
      address: '',
      cityState: '',
      tin: '***-**-9012',
      tinType: 'SSN',
      w9Status: 'No W-9',
      w9Icon: 'AlertCircle',
      w9Color: 'text-red-500'
    },
    {
      name: 'Christopher Lee',
      entityType: 'Individual',
      email: 'christopher.lee@email.com',
      totalSpend: '$18,000.00',
      eligibleSpend: '$15,000.00',
      address: '456 Elm Boulevard',
      cityState: 'Boston, MA 02101',
      tin: '***-**-3456',
      tinType: 'SSN',
      w9Status: 'No W-9',
      w9Icon: 'AlertCircle',
      w9Color: 'text-red-500'
    },
    {
      name: 'Amanda Johnson',
      entityType: 'Individual',
      email: 'amanda.johnson@email.com',
      totalSpend: '$17,500.00',
      eligibleSpend: '$14,500.00',
      address: '789 Cedar Avenue',
      cityState: 'Chicago, IL 60601',
      tin: '',
      tinType: '',
      w9Status: 'No W-9',
      w9Icon: 'AlertCircle',
      w9Color: 'text-red-500'
    },
    {
      name: 'Digital Solutions LLC',
      entityType: 'LLC',
      email: 'info@digitalsolutionsllc.com',
      totalSpend: '$17,000.00',
      eligibleSpend: '$17,000.00',
      address: '321 Innovation Way',
      cityState: 'Austin, TX 78701',
      tin: '***-***7890',
      tinType: 'EIN',
      w9Status: 'No W-9',
      w9Icon: 'AlertCircle',
      w9Color: 'text-red-500'
    },
    {
      name: 'Robert Martinez',
      entityType: 'Individual',
      email: 'robert.martinez@email.com',
      totalSpend: '$16,500.00',
      eligibleSpend: '$15,500.00',
      address: '789 Washington Street',
      cityState: 'Chicago, IL 60601',
      tin: '***-**-1234',
      tinType: 'SSN',
      w9Status: 'View W-9',
      w9Icon: 'CheckCircle',
      w9Color: 'text-green-500'
    },
    {
      name: 'Premier Accounting Services Inc',
      entityType: 'Corporation',
      email: 'contact@premieraccounting.com',
      totalSpend: '$16,000.00',
      eligibleSpend: '$16,000.00',
      address: '987 Financial Boulevard',
      cityState: 'Boston, MA 02101',
      tin: '***-***5678',
      tinType: 'EIN',
      w9Status: 'No W-9',
      w9Icon: 'AlertCircle',
      w9Color: 'text-red-500'
    },
    {
      name: 'Tech Consulting Group Inc',
      entityType: 'Unknown',
      email: 'contact@techconsultinggroup.com',
      totalSpend: '$15,200.00',
      eligibleSpend: '$12,800.00',
      address: '',
      cityState: '',
      tin: '',
      tinType: '',
      w9Status: 'No W-9',
      w9Icon: 'AlertCircle',
      w9Color: 'text-red-500'
    },
    {
      name: 'ABC Marketing Solutions',
      entityType: 'Corporation',
      email: 'info@abcmarketing.com',
      totalSpend: '$12,500.00',
      eligibleSpend: '$12,500.00',
      address: '123 Business Avenue',
      cityState: 'New York, NY 10001',
      tin: '***-***3456',
      tinType: 'EIN',
      w9Status: 'View W-9',
      w9Icon: 'CheckCircle',
      w9Color: 'text-green-500'
    },
    {
      name: 'Phoenix IT Solutions Inc',
      entityType: 'Corporation',
      email: 'contact@phoenixit.com',
      totalSpend: '$11,200.00',
      eligibleSpend: '$9,800.00',
      address: '852 Desert View Drive',
      cityState: 'Phoenix, AZ 85001',
      tin: '***-***5678',
      tinType: 'EIN',
      w9Status: 'View W-9',
      w9Icon: 'CheckCircle',
      w9Color: 'text-green-500'
    },
    {
      name: 'Jennifer Chen',
      entityType: 'Individual',
      email: 'jennifer.chen@email.com',
      totalSpend: '$7,300.00',
      eligibleSpend: '$7,300.00',
      address: '147 Pine Street',
      cityState: 'Seattle, WA 98101',
      tin: '***-**-4567',
      tinType: 'SSN',
      w9Status: 'View W-9',
      w9Icon: 'CheckCircle',
      w9Color: 'text-green-500'
    },
    {
      name: 'Sarah Mitchell',
      entityType: 'Individual',
      email: 'sarah.mitchell@email.com',
      totalSpend: '$5,850.00',
      eligibleSpend: '$5,850.00',
      address: '',
      cityState: '',
      tin: '***-**-5432',
      tinType: 'SSN',
      w9Status: 'No W-9',
      w9Icon: 'AlertCircle',
      w9Color: 'text-red-500'
    },
    {
      name: 'Mike Rodriguez',
      entityType: 'Individual',
      email: '',
      totalSpend: '$4,200.00',
      eligibleSpend: '$4,200.00',
      address: '654 Oak Street',
      cityState: 'Miami, FL 33101',
      tin: '',
      tinType: '',
      w9Status: 'No W-9',
      w9Icon: 'AlertCircle',
      w9Color: 'text-red-500'
    },
    {
      name: 'Johnson Web Design',
      entityType: 'Unknown',
      email: '',
      totalSpend: '$8,750.00',
      eligibleSpend: '$450.00',
      address: '456 Design Street',
      cityState: 'Los Angeles, CA 90210',
      tin: '***-**-6789',
      tinType: 'SSN',
      w9Status: 'No W-9',
      w9Icon: 'AlertCircle',
      w9Color: 'text-red-500'
    },
    {
      name: 'Creative Design Studio LLC',
      entityType: 'LLC',
      email: 'hello@creativedesignstudio.com',
      totalSpend: '$9,200.00',
      eligibleSpend: '$8,800.00',
      address: '789 Creative Lane',
      cityState: 'Portland, OR 97201',
      tin: '',
      tinType: '',
      w9Status: 'No W-9',
      w9Icon: 'AlertCircle',
      w9Color: 'text-red-500'
    },
    {
      name: 'Robert Thompson',
      entityType: 'Individual',
      email: 'robert.thompson@email.com',
      totalSpend: '$7,800.00',
      eligibleSpend: '$7,800.00',
      address: '',
      cityState: '',
      tin: '***-**-9876',
      tinType: 'SSN',
      w9Status: 'No W-9',
      w9Icon: 'AlertCircle',
      w9Color: 'text-red-500'
    },
    {
      name: 'Global Logistics Inc',
      entityType: 'Corporation',
      email: 'logistics@globallogistics.com',
      totalSpend: '$12,300.00',
      eligibleSpend: '$10,500.00',
      address: '456 Logistics Way',
      cityState: 'Chicago, IL 60601',
      tin: '***-***2345',
      tinType: 'EIN',
      w9Status: 'View W-9',
      w9Icon: 'CheckCircle',
      w9Color: 'text-green-500'
    },
    {
      name: 'Maria Garcia',
      entityType: 'Individual',
      email: 'maria.garcia@email.com',
      totalSpend: '$6,500.00',
      eligibleSpend: '$6,500.00',
      address: '321 Elm Street',
      cityState: 'San Antonio, TX 78201',
      tin: '',
      tinType: '',
      w9Status: 'No W-9',
      w9Icon: 'AlertCircle',
      w9Color: 'text-red-500'
    },
    {
      name: 'Advanced Software Solutions Inc',
      entityType: 'Unknown',
      email: '',
      totalSpend: '$14,700.00',
      eligibleSpend: '$12,200.00',
      address: '654 Tech Boulevard',
      cityState: 'Denver, CO 80201',
      tin: '***-***4567',
      tinType: 'EIN',
      w9Status: 'No W-9',
      w9Icon: 'AlertCircle',
      w9Color: 'text-red-500'
    },
    {
      name: 'David Wilson',
      entityType: 'Individual',
      email: 'david.wilson@email.com',
      totalSpend: '$8,900.00',
      eligibleSpend: '$8,900.00',
      address: '147 Maple Avenue',
      cityState: 'Nashville, TN 37201',
      tin: '',
      tinType: '',
      w9Status: 'No W-9',
      w9Icon: 'AlertCircle',
      w9Color: 'text-red-500'
    },
    {
      name: 'Elite Consulting Group LLC',
      entityType: 'LLC',
      email: 'info@eliteconsulting.com',
      totalSpend: '$11,800.00',
      eligibleSpend: '$9,600.00',
      address: '',
      cityState: '',
      tin: '***-***7890',
      tinType: 'EIN',
      w9Status: 'No W-9',
      w9Icon: 'AlertCircle',
      w9Color: 'text-red-500'
    },
    {
      name: 'Lisa Anderson',
      entityType: 'Individual',
      email: '',
      totalSpend: '$7,200.00',
      eligibleSpend: '$7,200.00',
      address: '852 Pine Street',
      cityState: 'Minneapolis, MN 55401',
      tin: '***-**-3456',
      tinType: 'SSN',
      w9Status: 'No W-9',
      w9Icon: 'AlertCircle',
      w9Color: 'text-red-500'
    },
    {
      name: 'Innovation Technologies Inc',
      entityType: 'Unknown',
      email: 'contact@innovationtech.com',
      totalSpend: '$16,500.00',
      eligibleSpend: '$13,800.00',
      address: '987 Innovation Drive',
      cityState: 'Atlanta, GA 30301',
      tin: '',
      tinType: '',
      w9Status: 'No W-9',
      w9Icon: 'AlertCircle',
      w9Color: 'text-red-500'
    },
    {
      name: 'Complete Solutions Inc',
      entityType: 'Corporation',
      email: 'info@completesolutions.com',
      totalSpend: '$15,200.00',
      eligibleSpend: '$12,800.00',
      address: '555 Complete Street',
      cityState: 'Boston, MA 02101',
      tin: '***-***5678',
      tinType: 'EIN',
      w9Status: 'View W-9',
      w9Icon: 'CheckCircle',
      w9Color: 'text-green-500'
    },
    {
      name: 'Ready to File LLC',
      entityType: 'LLC',
      email: 'contact@readytofile.com',
      totalSpend: '$13,500.00',
      eligibleSpend: '$11,200.00',
      address: '789 Ready Avenue',
      cityState: 'Austin, TX 73301',
      tin: '***-***9012',
      tinType: 'EIN',
      w9Status: 'No W-9',
      w9Icon: 'AlertCircle',
      w9Color: 'text-red-500'
    },
    {
      name: 'All Info Present Corp',
      entityType: 'Corporation',
      email: 'info@allinfopresent.com',
      totalSpend: '$14,800.00',
      eligibleSpend: '$12,500.00',
      address: '321 Info Boulevard',
      cityState: 'Seattle, WA 98101',
      tin: '***-***3456',
      tinType: 'EIN',
      w9Status: 'View W-9',
      w9Icon: 'CheckCircle',
      w9Color: 'text-green-500'
    },
    {
      name: 'Thomas Brown',
      entityType: 'Individual',
      email: 'thomas.brown@email.com',
      totalSpend: '$9,500.00',
      eligibleSpend: '$9,500.00',
      address: '456 Complete Lane',
      cityState: 'Miami, FL 33101',
      tin: '***-**-7890',
      tinType: 'SSN',
      w9Status: 'No W-9',
      w9Icon: 'AlertCircle',
      w9Color: 'text-red-500'
    },
    {
      name: 'Jessica Taylor',
      entityType: 'Individual',
      email: 'jessica.taylor@email.com',
      totalSpend: '$8,200.00',
      eligibleSpend: '$8,200.00',
      address: '654 W9 Street',
      cityState: 'Denver, CO 80201',
      tin: '***-**-1234',
      tinType: 'SSN',
      w9Status: 'View W-9',
      w9Icon: 'CheckCircle',
      w9Color: 'text-green-500'
    }
  ];

  // Clear ALL localStorage data on every page reload for consistent testing
  const clearAllLocalStorage = () => {
    // Clear main data
    localStorage.removeItem('outreachHistory');
    localStorage.removeItem('vendorStatuses');
    
    // Clear all vendor progress data
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('vendor-progress-')) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach(key => localStorage.removeItem(key));
  };

  // Call cleanup on component mount
  useEffect(() => {
    clearAllLocalStorage();
  }, []);

  
  // Status tracking for each vendor - only for manual overrides (like "done" status)
  const [vendorStatuses, setVendorStatuses] = useState<Record<string, string>>({});

  // Track temporary status changes that shouldn't persist to localStorage
  const [temporaryStatuses, setTemporaryStatuses] = useState<Set<string>>(new Set());

  // Track vendor and client outreach - starts empty
  const [outreachHistory, setOutreachHistory] = useState<Array<{
    id: number;
    vendorName: string;
    vendorEmail: string;
    outreachType: 'vendor' | 'client' | 'client+vendor';
    contactedAt: Date;
    status: 'requested' | 'ready-for-review' | 'ready-to-file';
    notes?: string;
    infoTypes?: string[];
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

  // Status filter for outreach requests
  const [outreachStatusFilter, setOutreachStatusFilter] = useState<'all' | 'requested' | 'ready-for-review' | 'ready-to-file'>('all');

  // Save outreach history to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('outreachHistory', JSON.stringify(outreachHistory));
  }, [outreachHistory]);

  // Save vendor statuses to localStorage whenever they change (excluding temporary ones)
  useEffect(() => {
    // Filter out temporary statuses before saving to localStorage
    const persistentStatuses = Object.fromEntries(
      Object.entries(vendorStatuses).filter(([vendorName]) => !temporaryStatuses.has(vendorName))
    );
    localStorage.setItem('vendorStatuses', JSON.stringify(persistentStatuses));
  }, [vendorStatuses, temporaryStatuses]);

  // Poll for updates from client view and vendor view (real-time sync)
  useEffect(() => {
    const interval = setInterval(() => {
      // Check for outreach history updates
      const savedHistory = localStorage.getItem('outreachHistory');
      if (savedHistory) {
        const parsed = JSON.parse(savedHistory);
        // Convert string dates back to Date objects
        const updatedHistory = parsed.map((item: any) => ({
          ...item,
          contactedAt: new Date(item.contactedAt),
          chatMessages: item.chatMessages.map((msg: any) => ({
            ...msg,
            timestamp: new Date(msg.timestamp)
          }))
        }));
        
        // Only update if there are changes
        if (JSON.stringify(updatedHistory) !== JSON.stringify(outreachHistory)) {
          console.log('Outreach history updated:', updatedHistory);
          setOutreachHistory(updatedHistory);
          
          // Update selected chat request if it's currently open
          if (selectedChatRequest) {
            const updatedRequest = updatedHistory.find((req: any) => req.id === selectedChatRequest.id);
            if (updatedRequest) {
              // Check if there are new messages and auto-scroll
              if (updatedRequest.chatMessages.length > selectedChatRequest.chatMessages.length) {
                setSelectedChatRequest(updatedRequest);
                // Auto-scroll to bottom after a short delay
                setTimeout(() => {
                  const chatContainer = document.querySelector('.overflow-y-auto');
                  if (chatContainer) {
                    chatContainer.scrollTop = chatContainer.scrollHeight;
                  }
                }, 100);
              } else {
                setSelectedChatRequest(updatedRequest);
              }
            }
          }
        }
      }

      // Check for vendor statuses updates
      const savedStatuses = localStorage.getItem('vendorStatuses');
      if (savedStatuses) {
        const parsedStatuses = JSON.parse(savedStatuses);
        // Merge with current temporary statuses
        const mergedStatuses = { ...parsedStatuses };
        temporaryStatuses.forEach(vendorName => {
          if (vendorStatuses[vendorName]) {
            mergedStatuses[vendorName] = vendorStatuses[vendorName];
          }
        });
        // Only update if there are changes
        if (JSON.stringify(mergedStatuses) !== JSON.stringify(vendorStatuses)) {
          setVendorStatuses(mergedStatuses);
        }
      }
    }, 1000); // Check every second

    return () => clearInterval(interval);
  }, [selectedChatRequest, temporaryStatuses, outreachHistory]);





  // Function to get exclusion reason for likely excluded vendors
  const getExclusionReason = (vendor: any) => {
    const eligibleSpend = parseFloat(vendor.eligibleSpend.replace(/[$,]/g, ''));
    const isBelowThreshold = eligibleSpend < 600;
    const isLikelyExcluded = vendor.entityType === 'Corporation' || vendor.entityType === 'LLC';
    
    if (isLikelyExcluded && isBelowThreshold) {
      return `Entity type is ${vendor.entityType} which is usually not 1099-eligible, and eligible spend is $${eligibleSpend} which is below the $600 threshold.`;
    } else if (isLikelyExcluded) {
      return `Entity type is ${vendor.entityType} which is usually not 1099-eligible.`;
    } else if (isBelowThreshold) {
      return `Eligible spend is $${eligibleSpend} which is below the $600 threshold.`;
    }
    return '';
  };

  // Function to calculate dynamic status based on vendor data and contact history
  const calculateVendorStatus = (vendor: any) => {
    // First, check if there's an active outreach request for this vendor
    const vendorOutreachRequest = outreachHistory.find(req => req.vendorName === vendor.name);
    
    // If there's an active outreach request, use its status (this ensures sync with View Requests)
    if (vendorOutreachRequest) {
      return vendorOutreachRequest.status;
    }
    
    // If accountant has manually set a status, use that (except for ready-to-file which has special logic)
    if (vendorStatuses[vendor.name] && vendorStatuses[vendor.name] !== 'ready-to-file' && vendorStatuses[vendor.name] !== 'ready-for-review') {
      return vendorStatuses[vendor.name];
    }
    
    // If accountant has marked this vendor as ready-to-file in the current session (temporary status), override all other logic
    if (vendorStatuses[vendor.name] === 'ready-to-file' && temporaryStatuses.has(vendor.name)) {
      return 'ready-to-file';
    }
    
    // Check if eligible spend is below $600 threshold
    const eligibleSpend = parseFloat(vendor.eligibleSpend.replace(/[$,]/g, ''));
    const isBelowThreshold = eligibleSpend < 600;
    
    // Check if entity type is likely excluded (corporations)
    const isLikelyExcluded = vendor.entityType === 'Corporation' || vendor.entityType === 'LLC';
    
    // Check if vendor has missing required fields (excluding W-9 which is not mandatory for filing)
    const missingInfo = getMandatoryMissingInfo(vendor);
    const hasMissingInfo = missingInfo.length > 0;
    
    // Determine status based on conditions
    if (isBelowThreshold || isLikelyExcluded) {
      return 'likely-excluded';
    } else if (hasMissingInfo) {
      return 'missing-info';
    } else {
      return 'ready-to-file';
    }
  };

  // Function to get missing information for a vendor (including W-9 for outreach purposes)
  const getMissingInfo = (vendor: any) => {
    const missing: string[] = [];
    
    if (!vendor.w9Status || vendor.w9Status === 'No W-9') {
      missing.push('w9');
    }
    if (!vendor.email || vendor.email === 'N/A' || vendor.email === '') {
      missing.push('email');
    }
    if (!vendor.address || vendor.address === 'N/A' || vendor.address === '') {
      missing.push('mailing_address');
    }
    if (!vendor.tin || vendor.tin === 'N/A' || vendor.tin === '') {
      missing.push('tin');
    }
    if (!vendor.entityType || vendor.entityType === 'N/A' || vendor.entityType === 'Unknown' || vendor.entityType === '') {
      missing.push('entity_type');
    }
    
    return missing;
  };

  // Function to get mandatory missing information for status calculation (excluding W-9)
  const getMandatoryMissingInfo = (vendor: any) => {
    const missing: string[] = [];
    
    // W-9 is not mandatory for "ready to file" status
    // if (!vendor.w9Status || vendor.w9Status === 'No W-9') {
    //   missing.push('w9');
    // }
    
    if (!vendor.email || vendor.email === 'N/A' || vendor.email === '') {
      missing.push('email');
    }
    if (!vendor.address || vendor.address === 'N/A' || vendor.address === '') {
      missing.push('mailing_address');
    }
    if (!vendor.tin || vendor.tin === 'N/A' || vendor.tin === '') {
      missing.push('tin');
    }
    if (!vendor.entityType || vendor.entityType === 'N/A' || vendor.entityType === 'Unknown' || vendor.entityType === '') {
      missing.push('entity_type');
    }
    
    return missing;
  };

  // Function to count missing information for sorting
  const getMissingInfoCount = (vendor: any) => {
    return getMissingInfo(vendor).length;
  };

  // Function to check if vendor is missing specific information
  const isMissingInfo = (vendor: any, infoType: string) => {
    const missingInfo = getMissingInfo(vendor);
    return missingInfo.includes(infoType);
  };

  // Function to get recommended information for a vendor
  const getRecommendedInfo = (vendor: any) => {
    return getMissingInfo(vendor);
  };

  // Function to get recommended information for client requests
  const getRecommendedClientInfo = (vendor: any) => {
    // For client requests, we can ask for any information that might be missing
    // or that the client might have on file, regardless of current vendor data
    const recommendedInfo: string[] = [];
    
    // Always recommend W-9 for client requests since clients might have it on file
    if (!vendor.w9Status || vendor.w9Status === 'No W-9') {
      recommendedInfo.push('w9');
    }
    
    // Check other fields
    if (!vendor.email || vendor.email === 'N/A' || vendor.email === '') {
      recommendedInfo.push('email');
    }
    
    if (!vendor.address || vendor.address === 'N/A' || vendor.address === '') {
      recommendedInfo.push('mailing_address');
    }
    
    if (!vendor.tin || vendor.tin === 'N/A' || vendor.tin === '') {
      recommendedInfo.push('tin');
    }
    
    if (!vendor.entityType || vendor.entityType === 'N/A' || vendor.entityType === 'Unknown' || vendor.entityType === '') {
      recommendedInfo.push('entity_type');
    }
    
    // Note: confirm_info is not automatically recommended - users must manually select it
    
    return recommendedInfo;
  };

  // Function to generate email content based on selected information types
  const generateEmailContent = (vendor: any, infoTypes: string[]) => {
    // Sort infoTypes to ensure consistent template selection
    const sortedTypes = infoTypes.sort();
    const typeKey = sortedTypes.join('_');
    
    // Create bullet point list of requested information
    const infoLabels: Record<string, string> = {
      'w9': 'W-9 Form',
      'email': 'Email Address',
      'mailing_address': 'Mailing Address',
      'tin': 'Taxpayer Identification Number (TIN)',
      'entity_type': 'Entity Type',
      'confirm_info': 'Confirmation of Current Information'
    };
    
    const bulletPoints = infoTypes.map(type => `• ${infoLabels[type]}`).join('\n');
    
    // Generate subject line based on number of items
    const subjectLine = infoTypes.length > 1 
      ? `Raghu's Brownies Needs some Information for 1099s`
      : `Raghu's Brownies Needs some Information for 1099s`;
    
    // Create streamlined email template
    const emailContent = `Hi ${vendor.name},

We need the following information from you:

${bulletPoints}

Please provide this information at your earliest convenience. This is required for our tax filing requirements.

Thank you for your prompt attention to this matter.

Best regards,
Your Accounting Team`;

    return emailContent;
  };

  // Function to generate client email content based on selected information types
  const generateClientEmailContent = (vendor: any, infoTypes: string[]) => {
    // Sort infoTypes to ensure consistent template selection
    const sortedTypes = infoTypes.sort();
    
    // Create bullet point list of requested information
    const infoLabels: Record<string, string> = {
      'w9': 'W-9 Form',
      'email': 'Email Address',
      'mailing_address': 'Mailing Address',
      'tin': 'Taxpayer Identification Number (TIN)',
      'entity_type': 'Entity Type',
      'confirm_info': 'Confirmation of Current Information'
    };
    
    const bulletPoints = infoTypes.map(type => `• ${infoLabels[type]}`).join('\n');
    
    // Create client email template
    const emailContent = `Hi Client,

We need the following information from ${vendor.name} to complete our tax filing requirements:

${bulletPoints}

Please help us collect this information by:
1. Checking if you have any of these documents on file
2. Uploading any available documents using the link below
3. Reaching out to ${vendor.name} to request any missing information

This will help us ensure accurate 1099 filings and compliance with tax regulations.

Thank you for your assistance!

Best regards,
Your Accounting Team`;

    return emailContent;
  };

  // Function to generate bulk client email content based on selected information types
  const generateBulkClientEmailContent = (vendors: any[], infoTypes: string[]) => {
    // Sort infoTypes to ensure consistent template selection
    const sortedTypes = infoTypes.sort();
    
    // Create bullet point list of requested information
    const infoLabels: Record<string, string> = {
      'w9': 'W-9 Form',
      'email': 'Email Address',
      'mailing_address': 'Mailing Address',
      'tin': 'Taxpayer Identification Number (TIN)',
      'entity_type': 'Entity Type',
      'confirm_info': 'Confirmation of Current Information'
    };
    
    const bulletPoints = infoTypes.map(type => `• ${infoLabels[type]}`).join('\n');
    
    // Create vendor list
    const vendorList = vendors.map(vendor => `• ${vendor.name}`).join('\n');
    
    // Create bulk client email template
    const emailContent = `Hi Client,

We need the following information from multiple vendors to complete our tax filing requirements:

${bulletPoints}

The following vendors need to provide this information:
${vendorList}

Please help us collect this information by:
1. Checking if you have any of these documents on file
2. Uploading any available documents using the link below
3. Reaching out to the vendors to request any missing information

This will help us ensure accurate 1099 filings and compliance with tax regulations.

Thank you for your assistance!

Best regards,
Your Accounting Team`;

    return emailContent;
  };

  // Function to get status badge based on current status
  const getStatusBadge = (status: string, vendor?: any) => {
    switch (status) {
      case 'missing-info':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
            Missing Info
          </span>
        );
      case 'requested':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
            Requested/Waiting
          </span>
        );
      case 'ready-for-review':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
            Ready for Review
          </span>
        );
      case 'ready-to-file':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
            Ready to File
          </span>
        );
      case 'filed':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
            Filed/1099 Sent
          </span>
        );
      case 'likely-excluded':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
            Likely Excluded
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
            {status}
          </span>
        );
    }
  };
  
  // Filter vendors based on exclusion status and create sorted list
  const sortedVendors = allVendors
    .filter(vendor => {
      // Don't show hard excluded vendors
      if (hardExcludedVendors.has(vendor.name)) {
        return false;
      }
      
      // For soft excluded vendors, only show if eligible spend >= $600
      if (softExcludedVendors.has(vendor.name)) {
        const eligibleSpend = parseFloat(vendor.eligibleSpend.replace(/[$,]/g, ''));
        return eligibleSpend >= 600;
      }
      
      // Apply status filter if not set to 'all'
      if (statusFilter !== 'all') {
        const vendorStatus = calculateVendorStatus(vendor);
        if (vendorStatus !== statusFilter) {
          return false;
        }
      }
      
      // Apply missing info filter if any options are selected
      if (missingInfoFilter.length > 0) {
        const missingInfo = getMissingInfo(vendor);
        const hasW9 = vendor.w9Status !== 'No W-9';
        
        // Check if vendor is missing any of the selected filter criteria
        const isMissingSelectedInfo = missingInfoFilter.some(filterType => {
          switch (filterType) {
            case 'entity-type':
              return missingInfo.includes('entity_type');
            case 'email':
              return missingInfo.includes('email');
            case 'mailing-address':
              return missingInfo.includes('mailing_address');
            case 'tin':
              return missingInfo.includes('tin');
            case 'w9':
              return !hasW9;
            default:
              return false;
          }
        });
        
        if (!isMissingSelectedInfo) {
          return false;
        }
      }
      
      // Show all other vendors
      return true;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'eligible-spend':
          const eligibleSpendA = parseFloat(a.eligibleSpend.replace(/[$,]/g, ''));
          const eligibleSpendB = parseFloat(b.eligibleSpend.replace(/[$,]/g, ''));
          return eligibleSpendB - eligibleSpendA;
        
        case 'total-spend':
          const totalSpendA = parseFloat(a.totalSpend.replace(/[$,]/g, ''));
          const totalSpendB = parseFloat(b.totalSpend.replace(/[$,]/g, ''));
          return totalSpendB - totalSpendA;
        
        case 'vendor-name':
          return a.name.localeCompare(b.name);
        
        case 'entity-type':
          return a.entityType.localeCompare(b.entityType);
        
        default:
          // Default to eligible spend
          const defaultSpendA = parseFloat(a.eligibleSpend.replace(/[$,]/g, ''));
          const defaultSpendB = parseFloat(b.eligibleSpend.replace(/[$,]/g, ''));
          return defaultSpendB - defaultSpendA;
      }
    });
  
  const pendingRequestsCount = outreachHistory.filter(vendor => vendor.status === 'requested').length;

  // Function to send a message in chat thread
  const sendChatMessage = () => {
    if (chatInputMessage.trim() && selectedChatRequest) {
      const newMessage = {
        id: Date.now() + Math.random(),
        sender: 'accountant' as const,
        message: chatInputMessage.trim(),
        timestamp: new Date(),
        attachments: selectedFile ? [{
          name: selectedFile.name,
          type: selectedFile.type,
          url: URL.createObjectURL(selectedFile) // In a real app, this would be uploaded to a server
        }] : undefined
      };

      // Update the outreach history with the new message and update contactedAt
      setOutreachHistory(prev => prev.map(req => 
        req.id === selectedChatRequest.id 
          ? { 
              ...req, 
              chatMessages: [...req.chatMessages, newMessage],
              contactedAt: new Date() // Update last contacted timestamp
            }
          : req
      ));

      // Update the selected chat request to show the new message immediately
      setSelectedChatRequest(prev => prev ? {
        ...prev,
        chatMessages: [...prev.chatMessages, newMessage],
        contactedAt: new Date()
      } : null);

      setChatInputMessage(''); // Clear the input
      setSelectedFile(null); // Clear the selected file
      
      // Auto-scroll to bottom after sending message
      setTimeout(() => {
        const chatContainer = document.querySelector('.overflow-y-auto');
        if (chatContainer) {
          chatContainer.scrollTop = chatContainer.scrollHeight;
        }
      }, 100);
    }
  };



  const tabs = [
    { id: "transaction-review", label: "Transaction review" },
    { id: "account-reconciliation", label: "Account reconciliation" },
    { id: "1099-management", label: "1099 management" },
    { id: "final-review", label: "Final review" },
    { id: "wrap-up", label: "Wrap-up" },
  ];

  const attentionItems = [
    {
      id: "uncategorized",
      title: "Uncategorized transactions",
      description: "Transactions without categories need to be reviewed",
    },
    {
      id: "without-payees",
      title: "Transactions without payees",
      description: "Transactions missing payee information",
    },
    {
      id: "undeposited-funds",
      title: "Undeposited funds",
      description: "Funds that haven't been deposited yet",
      note: "Click to go back, hold to see history",
    },
    {
      id: "unapplied-payments",
      title: "Unapplied payments",
      description: "Payments not applied to invoices",
    },
    {
      id: "parent-accounts",
      title: "Transactions coded to parent accounts",
      description: "Transactions using parent account codes",
    },
    {
      id: "large-transactions",
      title: "Transactions greater than $2500",
      description: "Large transactions requiring review",
    },
  ];

  const { data: transactionsNeedingAttention, isLoading } = useQuery({
    queryKey: ["/api/transactions/needs-attention"],
  });

  const { data: bankAccounts } = useQuery({
    queryKey: ["/api/bank-accounts"],
  });

  const toggleSection = (sectionId: string) => {
    setExpandedSections(prev => 
      prev.includes(sectionId) 
        ? prev.filter(id => id !== sectionId)
        : [...prev, sectionId]
    );
  };

  const isExpanded = (section: string) => expandedSections.includes(section);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Books review</h2>
          <p className="text-sm text-gray-600 mt-1">Review all closing procedures for the period</p>
        </div>
        <div className="flex items-center space-x-3">
          {/* P2 Information Selection Workflow Toggle */}
          <div className="flex items-center space-x-2">
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={showP2Features.informationSelectionWorkflow}
                onChange={(e) => setShowP2Features(prev => ({ ...prev, informationSelectionWorkflow: e.target.checked }))}
                className="text-purple-600 focus:ring-purple-500"
              />
              <span className="text-sm font-medium text-gray-700">P2 Information Selection Workflow</span>
            </label>
          </div>
          
          {/* Confirm Information Option Toggle */}
          <div className="flex items-center space-x-2">
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={showP1Features.confirmInformation}
                onChange={(e) => setShowP1Features(prev => ({ ...prev, confirmInformation: e.target.checked }))}
                className="text-purple-600 focus:ring-purple-500"
              />
              <span className="text-sm font-medium text-gray-700">Confirm Information Option</span>
            </label>
          </div>
          
          {/* User Testing Toggles */}
          <div className="relative" ref={testingTogglesRef}>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowTestingToggles(!showTestingToggles)}
              className="flex items-center space-x-2 bg-orange-50 border-orange-200 text-orange-700 hover:bg-orange-100"
            >
              <Beaker size={16} />
              <span>Testing Toggles</span>
              <ChevronDown size={16} className={showTestingToggles ? 'rotate-180' : ''} />
            </Button>
            
            {showTestingToggles && (
              <div className="absolute right-0 top-full mt-2 w-80 bg-white border border-orange-200 rounded-lg shadow-lg z-50 p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold text-orange-800">Testing Configurations</h3>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowTestingToggles(false)}
                    className="text-orange-600 hover:text-orange-800"
                  >
                    <X size={16} />
                  </Button>
                </div>
                
                <div className="space-y-3">
                  <div className="border border-gray-200 rounded-md p-3">
                    <label className="text-sm font-medium text-gray-700 mb-2 block">
                      Table Layout Version
                    </label>
                    <div className="space-y-2">
                      <label className="flex items-center space-x-2">
                        <input
                          type="radio"
                          name="tableLayout"
                          value="separate-columns"
                          checked={tableLayoutVersion === 'separate-columns'}
                          onChange={(e) => setTableLayoutVersion(e.target.value as 'separate-columns' | 'stacked-columns')}
                          className="text-orange-600 focus:ring-orange-500"
                        />
                        <span className="text-sm text-gray-600">Separate Columns (Current)</span>
                      </label>
                      <label className="flex items-center space-x-2">
                        <input
                          type="radio"
                          name="tableLayout"
                          value="stacked-columns"
                          checked={tableLayoutVersion === 'stacked-columns'}
                          onChange={(e) => setTableLayoutVersion(e.target.value as 'separate-columns' | 'stacked-columns')}
                          className="text-orange-600 focus:ring-orange-500"
                        />
                        <span className="text-sm text-gray-600">Stacked Columns (Vendor Name + Entity Type + Email)</span>
                      </label>
                    </div>
                  </div>
                  
                  <div className="border border-gray-200 rounded-md p-3">
                    <label className="text-sm font-medium text-gray-700 mb-2 block">
                      P1 Features
                    </label>
                    <div className="space-y-2">
                      <label className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                                                      checked={showP1Features.exemptionExplanations && showP1Features.file1099 && showP1Features.atAGlanceSummary}
                          onChange={(e) => {
                            const isChecked = e.target.checked;
                            setShowP1Features({
                              exemptionExplanations: isChecked,
                              file1099: isChecked,
                              atAGlanceSummary: isChecked,
                              confirmInformation: showP1Features.confirmInformation
                            });
                          }}
                          className="text-orange-600 focus:ring-orange-500"
                        />
                        <span className="text-sm font-medium text-gray-700">Toggle All P1 Features</span>
                      </label>
                      <div className="ml-6 space-y-2">
                        <label className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            checked={showP1Features.exemptionExplanations}
                            onChange={(e) => setShowP1Features(prev => ({ ...prev, exemptionExplanations: e.target.checked }))}
                            className="text-orange-600 focus:ring-orange-500"
                          />
                          <span className="text-sm text-gray-600">Exemption Explanations</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            checked={showP1Features.file1099}
                            onChange={(e) => setShowP1Features(prev => ({ ...prev, file1099: e.target.checked }))}
                            className="text-orange-600 focus:ring-orange-500"
                          />
                          <span className="text-sm text-gray-600">File 1099</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            checked={showP1Features.atAGlanceSummary}
                            onChange={(e) => setShowP1Features(prev => ({ ...prev, atAGlanceSummary: e.target.checked }))}
                            className="text-orange-600 focus:ring-orange-500"
                          />
                          <span className="text-sm text-gray-600">At a Glance Summary</span>
                        </label>
                        <label className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            checked={showAdvancedSorting}
                            onChange={(e) => setShowAdvancedSorting(e.target.checked)}
                            className="text-orange-600 focus:ring-orange-500"
                          />
                          <span className="text-sm text-gray-600">Advanced Sorting</span>
                        </label>
                      </div>
                    </div>
                    

                  </div>
                  
                  <div className="text-xs text-orange-600 bg-orange-50 p-2 rounded">
                    <strong>Note:</strong> These toggles are for user testing only and will not appear in production.
                  </div>
                  
                  {/* Clear History Button */}
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => {
                        setOutreachHistory([]);
                        localStorage.removeItem('outreachHistory');
                      }}
                      className="w-full text-red-600 border-red-300 hover:bg-red-50"
                    >
                      Clear Outreach History
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "py-2 px-1 border-b-2 text-sm font-medium",
                activeTab === tab.id
                  ? "border-qb-blue text-qb-blue"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              )}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === "transaction-review" && (
        <div className="space-y-6">
          {/* Before You Start */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-gray-900">
                BEFORE YOU START
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 mb-4">
                Make sure the books are up to date.
              </p>
              
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                      <Building className="text-white" size={16} />
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">
                        Bank transactions ({bankAccounts?.length || 0})
                      </h4>
                      <p className="text-sm text-gray-600">Review now</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-600">To do</span>
                    <div className="w-6 h-6 bg-gray-100 rounded-full flex items-center justify-center">
                      <Info className="text-gray-400" size={12} />
                    </div>
                    <Button variant="ghost" size="sm">
                      <ChevronDown size={16} />
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Needs Attention */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-gray-900">
                NEEDS ATTENTION
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 mb-4">
                We found a few things that need to be resolved.
              </p>
              
              <div className="space-y-3">
                {attentionItems.map((item) => (
                  <div key={item.id} className="border border-gray-200 rounded-lg">
                    <button
                      onClick={() => toggleSection(item.id)}
                      className="w-full flex items-center justify-between p-4 text-left hover:bg-gray-50"
                    >
                      <div className="flex items-center space-x-3">
                        {isExpanded(item.id) ? (
                          <ChevronDown className="text-gray-400" size={16} />
                        ) : (
                          <ChevronRight className="text-gray-400" size={16} />
                        )}
                        <span className="font-medium text-gray-900">{item.title}</span>
                      </div>
                      {item.note && (
                        <div className="text-sm text-gray-500">
                          <span>{item.note}</span>
                        </div>
                      )}
                    </button>
                    {isExpanded(item.id) && (
                      <div className="px-4 pb-4 border-t">
                        <div className="pt-4">
                          <p className="text-sm text-gray-600">{item.description}</p>
                          {isLoading ? (
                            <div className="mt-2 text-sm text-gray-500">Loading...</div>
                          ) : (
                            <div className="mt-2 text-sm text-gray-500">
                              {transactionsNeedingAttention?.length || 0} items need attention
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === "account-reconciliation" && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Account reconciliation</h3>
          <p className="text-gray-600">Account reconciliation content will be displayed here.</p>
        </div>
      )}

      {activeTab === "1099-management" && (
        <div className="space-y-6">
          {/* At a Glance Summary */}
          {showP1Features.atAGlanceSummary && (
            <div className="bg-white rounded-lg border border-gray-200 p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">Summary</h3>
                <div className="text-sm text-gray-500">{allVendors.length} total vendors</div>
              </div>
              
              {/* Status Overview */}
              <div className="grid grid-cols-4 gap-3 mb-4">
                <div className="text-center p-3 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="text-xl font-bold text-blue-900">
                    {sortedVendors.filter(vendor => calculateVendorStatus(vendor) === 'Ready to File').length}
                  </div>
                  <div className="text-xs text-blue-700 font-medium">Ready</div>
                </div>
                
                <div className="text-center p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                  <div className="text-xl font-bold text-yellow-900">
                    {sortedVendors.filter(vendor => calculateVendorStatus(vendor) === 'Needs Attention').length}
                  </div>
                  <div className="text-xs text-yellow-700 font-medium">Needs Action</div>
                </div>
                
                <div className="text-center p-3 bg-red-50 rounded-lg border border-red-200">
                  <div className="text-xl font-bold text-red-900">
                    {sortedVendors.filter(vendor => calculateVendorStatus(vendor) === 'Excluded').length}
                  </div>
                  <div className="text-xs text-red-700 font-medium">Excluded</div>
                </div>
                
                <div className="text-center p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="text-xl font-bold text-gray-900">
                    {sortedVendors.filter(vendor => vendor.entityType === 'Unknown' || !vendor.entityType).length}
                  </div>
                  <div className="text-xs text-gray-700 font-medium">Missing Type</div>
                </div>
              </div>

              {/* Missing Info Quick Stats */}
              <div className="flex items-center justify-between text-xs text-gray-600">
                <span>Missing: </span>
                <div className="flex space-x-4">
                  <span>Email: {sortedVendors.filter(vendor => !vendor.email || vendor.email === '').length}</span>
                  <span>Address: {sortedVendors.filter(vendor => !vendor.address || vendor.address === '').length}</span>
                  <span>TIN: {sortedVendors.filter(vendor => !vendor.tin || vendor.tin === '').length}</span>
                  <span>W-9: {sortedVendors.filter(vendor => vendor.w9Status === 'No W-9').length}</span>
                </div>
              </div>
            </div>
          )}

          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-600">Period:</span>
                  <Button variant="outline" size="sm" className="flex items-center space-x-2">
                    <span>All of 2024</span>
                    <ChevronDown size={16} />
                  </Button>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-600">Status:</span>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-40">
                      <SelectValue placeholder="All statuses" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All statuses</SelectItem>
                      {statusOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${option.color}`}>
                            {option.label}
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                
                {showAdvancedSorting && (
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-600">Filter by what's missing:</span>
                    <Select 
                      value="" 
                      onValueChange={(value) => {
                        if (value && !missingInfoFilter.includes(value)) {
                          setMissingInfoFilter(prev => [...prev, value]);
                        }
                      }}
                    >
                      <SelectTrigger className="w-48">
                        <SelectValue placeholder="Select missing info..." />
                      </SelectTrigger>
                      <SelectContent>
                        {missingInfoOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            <div className="flex items-center space-x-2">
                              <input
                                type="checkbox"
                                checked={missingInfoFilter.includes(option.value)}
                                onChange={(e) => {
                                  e.stopPropagation();
                                  if (e.target.checked) {
                                    setMissingInfoFilter(prev => [...prev, option.value]);
                                  } else {
                                    setMissingInfoFilter(prev => prev.filter(f => f !== option.value));
                                  }
                                }}
                                className="rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                              />
                              <span>{option.label}</span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    
                    {missingInfoFilter.length > 0 && (
                      <button
                        onClick={() => setMissingInfoFilter([])}
                        className="text-xs text-gray-500 hover:text-gray-700 underline"
                      >
                        Clear all
                      </button>
                    )}
                  </div>
                )}
                
                {/* Selected filter chips */}
                {showAdvancedSorting && missingInfoFilter.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {missingInfoFilter.map((filterType) => (
                      <Badge 
                        key={filterType} 
                        variant="secondary" 
                        className="flex items-center gap-1 px-2 py-1"
                      >
                        <span className="text-xs">
                          Missing {missingInfoOptions.find(opt => opt.value === filterType)?.label}
                        </span>
                        <button
                          onClick={() => setMissingInfoFilter(prev => prev.filter(f => f !== filterType))}
                          className="ml-1 text-gray-500 hover:text-gray-700"
                        >
                          <X size={12} />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
              

              
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setShowViewRequests(true)}
                className="flex items-center space-x-2"
              >
                <Mail size={16} />
                <span>View Requests</span>
                {outreachHistory.filter(vendor => vendor.status === 'requested' || vendor.status === 'ready-for-review').length > 0 && (
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800 ml-2">
                    {outreachHistory.filter(vendor => vendor.status === 'requested' || vendor.status === 'ready-for-review').length}
                  </span>
                )}
              </Button>
            </div>



            {/* Bulk Actions - Show when vendors are selected */}
            {selectedVendors.length > 0 && (
              <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-md">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-700">
                    {selectedVendors.length} vendor{selectedVendors.length !== 1 ? 's' : ''} selected
                  </span>
                  <div className="flex items-center space-x-3">
                    {selectedVendors.length > 1 && (
                      <>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="text-qb-blue border-qb-blue hover:bg-qb-blue hover:text-white"
                          onClick={() => {
                            const vendorEmails = selectedVendors.map(name => {
                              const vendor = sortedVendors.find(v => v.name === name);
                              return {
                                name,
                                email: vendor?.email || ''
                              };
                            });
                            
                            // Check if any vendors are missing emails
                            const vendorsWithoutEmails = vendorEmails.filter(v => v.email === '');
                            
                            if (vendorsWithoutEmails.length > 0) {
                              const vendorNames = vendorsWithoutEmails.map(v => v.name).join(', ');
                              setErrorMessage(`Cannot send bulk email. The following vendors are missing email addresses:\n\n${vendorNames}\n\nPlease add email addresses for these vendors before sending bulk emails.`);
                              return;
                            }
                            
                            // For P2, show the simplified bulk approval modal
                            if (showP2Features.informationSelectionWorkflow) {
                              setBulkVendors(vendorEmails);
                              setShowBulkApprovalModal(true);
                            } else {
                              // P1 workflow - direct to email modal
                              setEmailModalData({ isBulk: true, vendors: vendorEmails, type: 'vendor', ccEmails: '' });
                              setShowEmailModal(true);
                            }
                          }}
                        >
                          Bulk email selected vendors
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="text-green-600 border-green-300 hover:bg-green-50"
                          onClick={() => {
                            const vendorEmails = selectedVendors.map(name => {
                              const vendor = sortedVendors.find(v => v.name === name);
                              return {
                                name,
                                email: vendor?.email || ''
                              };
                            });
                            
                            // For P2, show the simplified bulk client approval modal
                            if (showP2Features.informationSelectionWorkflow) {
                              setBulkVendors(vendorEmails);
                              setShowBulkClientApprovalModal(true);
                            } else {
                              // P1 workflow - direct to email modal
                              setEmailModalData({ isBulk: true, vendors: vendorEmails, type: 'client', ccEmails: '' });
                              setShowEmailModal(true);
                            }
                          }}
                        >
                          Bulk email clients
                        </Button>
                      </>
                    )}
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="text-red-600 border-red-300 hover:bg-red-50"
                      onClick={() => setShowRemoveModal(true)}
                    >
                      Remove selected
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* Error Message */}
            {errorMessage && (
              <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-md">
                <div className="flex items-start">
                  <div className="flex-shrink-0">
                    <AlertCircle className="h-5 w-5 text-red-400" />
                  </div>
                  <div className="ml-3 flex-1">
                    <h3 className="text-sm font-medium text-red-800">Cannot Send Bulk Email</h3>
                    <div className="mt-2 text-sm text-red-700 whitespace-pre-line">
                      {errorMessage}
                    </div>
                  </div>
                  <div className="ml-auto pl-3">
                    <button
                      onClick={() => setErrorMessage(null)}
                      className="inline-flex text-red-400 hover:text-red-600"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* 1099 Recipients Table */}
            <div className="border border-gray-200 rounded-lg overflow-x-auto" data-testid="vendor-table">
              <style dangerouslySetInnerHTML={{
                __html: `
                  .vendor-table { 
                    table-layout: fixed; 
                    width: 100%; 
                  }
                  .vendor-table th, .vendor-table td { 
                    overflow: hidden; 
                    text-overflow: ellipsis; 
                    white-space: nowrap; 
                    padding: 0.75rem 0.75rem; 
                  }
                  .vendor-table th:nth-child(1) { width: 5%; }
                  .vendor-table th:nth-child(2) { width: ${tableLayoutVersion === 'stacked-columns' ? '25%' : '12%'}; }
                  .vendor-table th:nth-child(3) { width: ${tableLayoutVersion === 'separate-columns' ? '8%' : '12%'}; }
                  .vendor-table th:nth-child(4) { width: ${tableLayoutVersion === 'separate-columns' ? '12%' : '15%'}; }
                  .vendor-table th:nth-child(5) { width: ${tableLayoutVersion === 'separate-columns' ? '8%' : '8%'}; }
                  .vendor-table th:nth-child(6) { width: ${tableLayoutVersion === 'separate-columns' ? '8%' : '8%'}; }
                  .vendor-table th:nth-child(7) { width: ${tableLayoutVersion === 'separate-columns' ? '10%' : '10%'}; }
                  .vendor-table th:nth-child(8) { width: ${tableLayoutVersion === 'separate-columns' ? '6%' : '10%'}; }
                  .vendor-table th:nth-child(9) { width: ${tableLayoutVersion === 'separate-columns' ? '12%' : '10%'}; }
                  .vendor-table th:nth-child(10) { width: ${tableLayoutVersion === 'separate-columns' ? '10%' : '10%'}; }
                  .vendor-table th:nth-child(11) { width: ${tableLayoutVersion === 'separate-columns' ? '10%' : '10%'}; }
                  .vendor-table th:nth-child(12) { width: ${tableLayoutVersion === 'separate-columns' ? '10%' : '10%'}; }
                  .vendor-table th:nth-child(13) { width: ${tableLayoutVersion === 'separate-columns' ? '10%' : '10%'}; }
                  
                  .vendor-table td:nth-child(1) { width: 5%; }
                  .vendor-table td:nth-child(2) { width: ${tableLayoutVersion === 'stacked-columns' ? '25%' : '12%'}; }
                  .vendor-table td:nth-child(3) { width: ${tableLayoutVersion === 'separate-columns' ? '8%' : '12%'}; }
                  .vendor-table td:nth-child(4) { width: ${tableLayoutVersion === 'separate-columns' ? '12%' : '15%'}; }
                  .vendor-table td:nth-child(5) { width: ${tableLayoutVersion === 'separate-columns' ? '8%' : '8%'}; }
                  .vendor-table td:nth-child(6) { width: ${tableLayoutVersion === 'separate-columns' ? '8%' : '8%'}; }
                  .vendor-table td:nth-child(7) { width: ${tableLayoutVersion === 'separate-columns' ? '10%' : '10%'}; }
                  .vendor-table td:nth-child(8) { width: ${tableLayoutVersion === 'separate-columns' ? '6%' : '10%'}; }
                  .vendor-table td:nth-child(9) { width: ${tableLayoutVersion === 'separate-columns' ? '12%' : '10%'}; }
                  .vendor-table td:nth-child(10) { width: ${tableLayoutVersion === 'separate-columns' ? '10%' : '10%'}; }
                  .vendor-table td:nth-child(11) { width: ${tableLayoutVersion === 'separate-columns' ? '10%' : '10%'}; }
                  .vendor-table td:nth-child(12) { width: ${tableLayoutVersion === 'separate-columns' ? '10%' : '10%'}; }
                  .vendor-table td:nth-child(13) { width: ${tableLayoutVersion === 'separate-columns' ? '10%' : '10%'}; }
                  
                  /* Allow wrapping for specific columns that need it */
                  .vendor-table td:nth-child(2) { white-space: normal; }
                  .vendor-table td:nth-child(7) { white-space: normal; }
                  .vendor-table td:nth-child(9) { white-space: normal; }
                  
                  /* Ensure buttons and interactive elements don't get cut off */
                  .vendor-table td button { white-space: nowrap; }
                  .vendor-table td .flex { white-space: nowrap; }
                `
              }} />
              <table className="w-full vendor-table">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-8">
                      <input
                        type="checkbox"
                        className="rounded border-gray-300 text-qb-blue focus:ring-qb-blue"
                        checked={selectedVendors.length > 0 && selectedVendors.length === sortedVendors.length}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedVendors(sortedVendors.map(vendor => vendor.name));
                          } else {
                            setSelectedVendors([]);
                          }
                        }}
                      />
                    </th>
                    <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {tableLayoutVersion === 'stacked-columns' ? 'Vendor Information' : 'Vendor Name'}
                    </th>
                    {tableLayoutVersion === 'separate-columns' && (
                      <>
                        <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Entity Type
                    </th>
                        <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Vendor Email
                    </th>
                      </>
                    )}
                                          <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Total YTD Spend ($)
                      </th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        YTD Eligible Spend ($)
                      </th>
                                          <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Mailing Address
                      </th>
                    <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      TIN/SSN
                    </th>
                                          <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        View W-9
                    </th>
                    <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Ask vendor
                    </th>
                    <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Ask client
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {/* Vendor rows */}
                  {sortedVendors.map((vendor) => (
                    <tr key={vendor.name} className="hover:bg-gray-50">
                      <td className="px-2 py-4 w-8">
                      <input
                        type="checkbox"
                        className="rounded border-gray-300 text-qb-blue focus:ring-qb-blue"
                          checked={selectedVendors.includes(vendor.name)}
                        onChange={(e) => {
                          if (e.target.checked) {
                              setSelectedVendors(prev => [...prev, vendor.name]);
                          } else {
                              setSelectedVendors(prev => prev.filter(v => v !== vendor.name));
                          }
                        }}
                      />
                    </td>
                    <td className="px-3 py-4">
                        {tableLayoutVersion === 'stacked-columns' ? (
                          <div>
                            <div className="text-sm font-medium text-gray-900 truncate max-w-[200px]" title={vendor.name}>{vendor.name}</div>
                            {vendor.entityType === 'Unknown' ? (
                              <div className="text-sm text-gray-500 flex items-center">
                                <AlertCircle size={12} className="text-red-500 mr-1" />
                                Unknown entity type
                              </div>
                            ) : (
                              <div className="text-sm text-gray-500 truncate max-w-[200px]" title={vendor.entityType}>{vendor.entityType}</div>
                            )}
                            {vendor.email === '' ? (
                              <div className="text-sm text-gray-500 flex items-center">
                                <AlertCircle size={12} className="text-red-500 mr-1" />
                                Missing email
                              </div>
                            ) : (
                              <div className="text-sm text-gray-500 truncate max-w-[200px]" title={vendor.email}>{vendor.email}</div>
                            )}
                          </div>
                        ) : (
                          <div className="text-sm font-medium text-gray-900 truncate max-w-[120px]" title={vendor.name}>{vendor.name}</div>
                        )}
                    </td>
                      {tableLayoutVersion === 'separate-columns' && (
                        <>
                    <td className="px-3 py-4">
                            {vendor.entityType === 'Unknown' ? (
                              <div className="text-sm text-gray-500 italic flex items-center">
                                <AlertCircle size={12} className="text-red-500 mr-1" />
                                Unknown
                              </div>
                            ) : (
                              <div className="text-sm text-gray-900 truncate max-w-[100px]" title={vendor.entityType}>{vendor.entityType}</div>
                            )}
                    </td>
                    <td className="px-3 py-4">
                            {vendor.email === '' ? (
                              <div className="text-sm text-gray-500 italic flex items-center">
                                <AlertCircle size={12} className="text-red-500 mr-1" />
                                Missing email
                      </div>
                            ) : (
                              <div className="text-sm text-gray-900 truncate max-w-[150px]" title={vendor.email}>{vendor.email}</div>
                            )}
                    </td>
                        </>
                      )}
                    <td className="px-3 py-4">
                        <div className="text-sm text-gray-900">{vendor.totalSpend}</div>
                    </td>
                    <td className="px-3 py-4">
                        <div className="text-sm text-gray-900">{vendor.eligibleSpend}</div>
                    </td>
                    <td className="px-3 py-4">
                        {vendor.address ? (
                          <div 
                            className="text-sm text-gray-900 cursor-pointer hover:text-blue-600"
                        onClick={() => {
                              const newExpanded = new Set(expandedAddresses);
                              if (newExpanded.has(vendor.name)) {
                                newExpanded.delete(vendor.name);
                          } else {
                                newExpanded.add(vendor.name);
                              }
                              setExpandedAddresses(newExpanded);
                            }}
                            title="Click to expand/collapse"
                          >
                            {expandedAddresses.has(vendor.name) 
                              ? `${vendor.address}, ${vendor.cityState}`
                              : vendor.address.length > 30 
                                ? `${vendor.address.substring(0, 30)}...`
                                : vendor.address
                            }
                          </div>
                        ) : (
                          <div className="text-sm text-gray-500 italic flex items-center">
                            <AlertCircle size={12} className="text-red-500 mr-1" />
                            Missing Address
                          </div>
                        )}
                    </td>
                    <td className="px-3 py-4">
                        {vendor.tin ? (
                          <>
                            <div className="text-sm text-gray-900 truncate max-w-[100px]" title={vendor.tin}>{vendor.tin}</div>
                            <div className="text-sm text-gray-500 truncate max-w-[100px]" title={vendor.tinType}>{vendor.tinType}</div>
                          </>
                        ) : (
                          <div className="text-sm text-gray-500 italic flex items-center">
                            <AlertCircle size={12} className="text-red-500 mr-1" />
                            Missing TIN
                          </div>
                        )}
                    </td>
                    <td className="px-3 py-4">
                      <div className="flex items-center space-x-2">
                          {vendor.w9Status === 'View W-9' ? (
                            <>
                        <CheckCircle size={16} className="text-green-500" />
                              <span 
                                className="text-sm text-blue-600 cursor-pointer hover:text-blue-800 underline"
                        onClick={() => {
                                  setSelectedW9Vendor(vendor.name);
                                  setShowW9Modal(true);
                                }}
                              >
                                View W-9
                        </span>
                            </>
                          ) : (
                            <>
                        <AlertCircle size={16} className="text-red-500" />
                        <span className="text-sm text-gray-500">
                          No W-9
                        </span>
                            </>
                          )}
                      </div>
                    </td>
                    <td className="px-3 py-4">
                        <div className="flex flex-col space-y-2">
                          <div className="flex items-center justify-between min-w-0">
                            <div className="flex items-center space-x-1 min-w-0 flex-1">
                      <Select
                              value={calculateVendorStatus(vendor)}
                              onValueChange={(value) => setVendorStatuses(prev => ({ ...prev, [vendor.name]: value }))}
                      >
                        <SelectTrigger className="w-24 border-none bg-transparent p-0 h-auto">
                          <SelectValue>
                                  {getStatusBadge(calculateVendorStatus(vendor), vendor)}
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          {statusOptions.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${option.color}`}>
                                {option.label}
                              </span>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                            
                            {/* Info icon for Likely Excluded status - outside of Select */}
                            {calculateVendorStatus(vendor) === 'likely-excluded' && showP1Features.exemptionExplanations && (
                              <Info 
                                size={14} 
                                className="text-gray-500 cursor-pointer hover:text-gray-700 flex-shrink-0 ml-1" 
                        onClick={() => {
                                  setSelectedInfoVendor(vendor);
                                  setShowInfoModal(true);
                                }}
                              />
                            )}
                            </div>
                      </div>
                          
                          {/* File 1099 button for Ready to File status */}
                          {calculateVendorStatus(vendor) === 'ready-to-file' && showP1Features.file1099 && (
                      <Button 
                        size="sm" 
                        variant="outline" 
                              className="text-xs px-2 py-1 h-6 bg-purple-50 text-purple-700 border-purple-200"
                              onClick={() => setVendorStatuses(prev => ({ ...prev, [vendor.name]: 'filed' }))}
                            >
                              File 1099
                      </Button>
                          )}
                      </div>
                    </td>
                    <td className="px-3 py-4">
                      {(() => {
                                                 const hasBeenContacted = outreachHistory.some(v => v.vendorName === vendor.name && v.outreachType === 'vendor');
                        const hasEmail = vendor.email !== '';
                        
                        if (!hasEmail) {
                          return (
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="text-gray-400 border-gray-300 cursor-not-allowed text-xs px-2"
                              disabled={true}
                            >
                              Missing email
                            </Button>
                          );
                        }
                        
                        if (hasBeenContacted) {
                          return (
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="text-gray-400 border-gray-300 cursor-not-allowed text-xs px-2"
                              disabled={true}
                            >
                              Already contacted
                            </Button>
                          );
                        }
                        
                        return (
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="text-qb-blue border-qb-blue hover:bg-qb-blue hover:text-white text-xs px-2"
                            onClick={() => {
                              if (showP2Features.informationSelectionWorkflow) {
                                setSelectedVendorForInfo(vendor);
                                setSelectedInfoTypes([]);
                                setSelectedOption(null);
                                setShowInfoSelectionModal(true);
                              } else {
                                setEmailModalData({ 
                                  isBulk: false, 
                                  vendors: [{ name: vendor.name, email: vendor.email }], 
                                  type: 'vendor',
                                  ccEmails: ''
                                });
                                setShowEmailModal(true);
                              }
                            }}
                          >
                            Ask vendor
                          </Button>
                        );
                      })()}
                    </td>
                    <td className="px-3 py-4">
                      {(() => {
                                                 const hasBeenContacted = outreachHistory.some(v => v.vendorName === vendor.name && v.outreachType === 'client');
                        
                        if (hasBeenContacted) {
                          return (
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="text-gray-400 border-gray-300 cursor-not-allowed text-xs px-2"
                              disabled={true}
                            >
                              Already contacted
                            </Button>
                          );
                        }
                        
                        return (
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="text-purple-600 border-purple-300 hover:bg-purple-50 text-xs px-2"
                            onClick={() => {
                              // For P2, show the client information selection modal
                              if (showP2Features.informationSelectionWorkflow) {
                                setSelectedVendorForInfo(vendor);
                                setSelectedClientInfoTypes([]);
                                setSelectedClientOption(null);
                                setShowClientInfoSelectionModal(true);
                              } else {
                                // P1 workflow - direct to email modal
                                setEmailModalData({ 
                                  isBulk: false, 
                                  vendors: [{ name: vendor.name, email: vendor.email || `${vendor.name.toLowerCase().replace(/\s+/g, '.')}@email.com` }],
                                  type: 'client'
                                });
                                setShowEmailModal(true);
                              }
                            }}
                          >
                            Ask client
                          </Button>
                        );
                      })()}
                    </td>
                  </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === "final-review" && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Final review</h3>
          <p className="text-gray-600">Final review content will be displayed here.</p>
        </div>
      )}

      {activeTab === "wrap-up" && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Wrap-up</h3>
          <p className="text-gray-600">Wrap-up content will be displayed here.</p>
        </div>
      )}

      {/* Information Selection Modal */}
      {showInfoSelectionModal && selectedVendorForInfo && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60] p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="text-xl font-semibold text-gray-900">Request Information</h2>
              <button
                onClick={() => {
                  setShowInfoSelectionModal(false);
                  setSelectedVendorForInfo(null);
                  setSelectedInfoTypes([]);
                  setSelectedOption(null);
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>
            
            <div className="p-6">
              <div className="mb-4">
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Request Information from {selectedVendorForInfo.name}
                </h3>
                <p className="text-sm text-gray-600 mb-4">
                  Choose one of the following options to request information:
                </p>
              </div>
              
              <div className="space-y-4">
                {/* Option 1: W-9 Form */}
                <div className="border-2 border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors">
                  <label className="flex items-start space-x-3 cursor-pointer">
                    <input
                      type="radio"
                      name="infoType"
                      checked={selectedOption === 'w9'}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedOption('w9');
                          setSelectedInfoTypes(['w9']);
                        }
                      }}
                      className="mt-1 border-gray-300 text-qb-blue focus:ring-qb-blue"
                    />
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <span className="text-base font-semibold text-gray-900">Option 1: W-9 Form</span>
                        {selectedVendorForInfo.w9Status && selectedVendorForInfo.w9Status !== 'No W-9' ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            Already Present
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                            Missing
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-600 mb-2">
                        Request a complete W-9 form. This includes all the information we need:
                      </p>
                      <ul className="text-xs text-gray-500 space-y-1 ml-4">
                        <li>• Taxpayer Identification Number (TIN)</li>
                        <li>• Business name and address</li>
                        <li>• Entity type classification</li>
                        <li>• Contact information</li>
                      </ul>
                    </div>
                  </label>
                </div>

                {/* Option 2: Specific Information */}
                <div className="border-2 border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors">
                  <div className="mb-3">
                    <label className="flex items-start space-x-3 cursor-pointer">
                      <input
                        type="radio"
                        name="infoType"
                        checked={selectedOption === 'specific'}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedOption('specific');
                            // Clear W-9 selection and keep any existing specific info selections
                            setSelectedInfoTypes(prev => prev.filter(type => ['email', 'mailing_address', 'tin', 'entity_type', 'confirm_info'].includes(type)));
                          }
                        }}
                        className="mt-1 border-gray-300 text-qb-blue focus:ring-qb-blue"
                      />
                      <div className="flex-1">
                        <span className="text-base font-semibold text-gray-900">Option 2: Specific Information</span>
                        <p className="text-sm text-gray-600 mt-1">
                          Request only the specific information you need:
                        </p>
                      </div>
                    </label>
                  </div>
                  
                  <div className="ml-6 space-y-3">
                    {[
                      { key: 'email', label: 'Email Address', description: 'For communication and records' },
                      { key: 'mailing_address', label: 'Mailing Address', description: 'For tax form delivery' },
                      { key: 'tin', label: 'Taxpayer Identification Number (TIN)', description: 'For tax reporting' },
                      { key: 'entity_type', label: 'Entity Type', description: 'For proper tax classification' }
                    ].map((infoType) => {
                      const isRecommended = getRecommendedInfo(selectedVendorForInfo).includes(infoType.key);
                      const isSelected = selectedInfoTypes.includes(infoType.key);
                      const isAlreadyPresent = (() => {
                        switch (infoType.key) {
                          case 'email':
                            return selectedVendorForInfo.email && selectedVendorForInfo.email !== 'N/A' && selectedVendorForInfo.email !== '';
                          case 'mailing_address':
                            return selectedVendorForInfo.address && selectedVendorForInfo.address !== 'N/A' && selectedVendorForInfo.address !== '';
                          case 'tin':
                            return selectedVendorForInfo.tin && selectedVendorForInfo.tin !== 'N/A' && selectedVendorForInfo.tin !== '';
                          case 'entity_type':
                            return selectedVendorForInfo.entityType && selectedVendorForInfo.entityType !== 'N/A' && selectedVendorForInfo.entityType !== 'Unknown' && selectedVendorForInfo.entityType !== '';
                          default:
                            return false;
                        }
                      })();
                      
                      return (
                        <label key={infoType.key} className="flex items-start space-x-3 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            disabled={selectedOption !== 'specific'}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedInfoTypes(prev => [...prev, infoType.key]);
                              } else {
                                setSelectedInfoTypes(prev => prev.filter(type => type !== infoType.key));
                              }
                            }}
                            className="mt-1 rounded border-gray-300 text-qb-blue focus:ring-qb-blue disabled:opacity-50"
                          />
                          <div className="flex-1">
                            <div className="flex items-center space-x-2">
                              <span className="text-sm font-medium text-gray-900">{infoType.label}</span>
                              {isAlreadyPresent ? (
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                  Already Present
                                </span>
                              ) : (
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                  Missing
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-gray-500">{infoType.description}</p>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Optional: Confirm Information - P1 Feature */}
                {showP1Features.confirmInformation && (
                  <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                    <label className="flex items-start space-x-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedInfoTypes.includes('confirm_info')}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedInfoTypes(prev => [...prev, 'confirm_info']);
                          } else {
                            setSelectedInfoTypes(prev => prev.filter(type => type !== 'confirm_info'));
                          }
                        }}
                        className="mt-1 rounded border-gray-300 text-qb-blue focus:ring-qb-blue"
                      />
                      <div className="flex-1">
                        <span className="text-sm font-medium text-gray-900">✓ Confirm Information</span>
                        <p className="text-xs text-gray-500">Also ask them to verify their current information is correct</p>
                      </div>
                    </label>
                  </div>
                )}
              </div>
              
              <div className="mt-6 flex justify-end space-x-3">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowInfoSelectionModal(false);
                    setSelectedVendorForInfo(null);
                    setSelectedInfoTypes([]);
                  }}
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => {
                    setEmailModalData({
                      isBulk: false,
                      vendors: [{ name: selectedVendorForInfo.name, email: selectedVendorForInfo.email }],
                      type: 'vendor',
                      ccEmails: ''
                    });
                    setShowInfoSelectionModal(false);
                    setSelectedVendorForInfo(null);
                    setShowEmailModal(true);
                  }}
                  disabled={selectedOption === null}
                  className="bg-qb-blue hover:bg-qb-blue/90"
                >
                  Continue
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Client Information Selection Modal */}
      {showClientInfoSelectionModal && selectedVendorForInfo && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60] p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="text-xl font-semibold text-gray-900">Request Information from Client</h2>
              <button
                onClick={() => {
                  setShowClientInfoSelectionModal(false);
                  setSelectedVendorForInfo(null);
                  setSelectedClientInfoTypes([]);
                  setSelectedClientOption(null);
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>
            
            <div className="p-6">
              <div className="mb-4">
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Ask Client to Collect Information from {selectedVendorForInfo.name}
                </h3>
                <p className="text-sm text-gray-600 mb-4">
                  Choose one of the following options for the client to collect:
                </p>
              </div>
              
              <div className="space-y-4">
                {/* Option 1: W-9 Form */}
                <div className="border-2 border-gray-200 rounded-lg p-4 hover:border-purple-300 transition-colors">
                  <label className="flex items-start space-x-3 cursor-pointer">
                    <input
                      type="radio"
                      name="clientInfoType"
                      checked={selectedClientOption === 'w9'}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedClientOption('w9');
                          setSelectedClientInfoTypes(['w9']);
                        }
                      }}
                      className="mt-1 border-gray-300 text-purple-600 focus:ring-purple-600"
                    />
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <span className="text-base font-semibold text-gray-900">Option 1: W-9 Form</span>
                        {selectedVendorForInfo.w9Status && selectedVendorForInfo.w9Status !== 'No W-9' ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            Already Present
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                            Missing
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-600 mb-2">
                        Ask the client to collect a complete W-9 form. This includes all the information we need:
                      </p>
                      <ul className="text-xs text-gray-500 space-y-1 ml-4">
                        <li>• Taxpayer Identification Number (TIN)</li>
                        <li>• Business name and address</li>
                        <li>• Entity type classification</li>
                        <li>• Contact information</li>
                      </ul>
                    </div>
                  </label>
                </div>

                {/* Option 2: Specific Information */}
                <div className="border-2 border-gray-200 rounded-lg p-4 hover:border-purple-300 transition-colors">
                  <div className="mb-3">
                    <label className="flex items-start space-x-3 cursor-pointer">
                      <input
                        type="radio"
                        name="clientInfoType"
                        checked={selectedClientOption === 'specific'}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedClientOption('specific');
                            // Clear W-9 selection and keep any existing specific info selections
                            setSelectedClientInfoTypes(prev => prev.filter(type => ['email', 'mailing_address', 'tin', 'entity_type'].includes(type)));
                          }
                        }}
                        className="mt-1 border-gray-300 text-purple-600 focus:ring-purple-600"
                      />
                      <div className="flex-1">
                        <span className="text-base font-semibold text-gray-900">Option 2: Specific Information</span>
                        <p className="text-sm text-gray-600 mt-1">
                          Ask the client to collect only the specific information needed:
                        </p>
                      </div>
                    </label>
                  </div>
                  
                  <div className="ml-6 space-y-3">
                    {[
                      { key: 'email', label: 'Email Address', description: 'For communication and records' },
                      { key: 'mailing_address', label: 'Mailing Address', description: 'For tax form delivery' },
                      { key: 'tin', label: 'Taxpayer Identification Number (TIN)', description: 'For tax reporting' },
                      { key: 'entity_type', label: 'Entity Type', description: 'For proper tax classification' }
                    ].map((infoType) => {
                      const isRecommended = getRecommendedClientInfo(selectedVendorForInfo).includes(infoType.key);
                      const isSelected = selectedClientInfoTypes.includes(infoType.key);
                      const isAlreadyPresent = (() => {
                        switch (infoType.key) {
                          case 'email':
                            return selectedVendorForInfo.email && selectedVendorForInfo.email !== 'N/A' && selectedVendorForInfo.email !== '';
                          case 'mailing_address':
                            return selectedVendorForInfo.address && selectedVendorForInfo.address !== 'N/A' && selectedVendorForInfo.address !== '';
                          case 'tin':
                            return selectedVendorForInfo.tin && selectedVendorForInfo.tin !== 'N/A' && selectedVendorForInfo.tin !== '';
                          case 'entity_type':
                            return selectedVendorForInfo.entityType && selectedVendorForInfo.entityType !== 'N/A' && selectedVendorForInfo.entityType !== 'Unknown' && selectedVendorForInfo.entityType !== '';
                          default:
                            return false;
                        }
                      })();
                      
                      return (
                        <label key={infoType.key} className="flex items-start space-x-3 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            disabled={selectedClientOption !== 'specific'}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedClientInfoTypes(prev => [...prev, infoType.key]);
                              } else {
                                setSelectedClientInfoTypes(prev => prev.filter(type => type !== infoType.key));
                              }
                            }}
                            className="mt-1 rounded border-gray-300 text-purple-600 focus:ring-purple-600 disabled:opacity-50"
                          />
                          <div className="flex-1">
                            <div className="flex items-center space-x-2">
                              <span className="text-sm font-medium text-gray-900">{infoType.label}</span>
                              {isAlreadyPresent ? (
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                  Already Present
                                </span>
                              ) : (
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                  Missing
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-gray-500">{infoType.description}</p>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>


              </div>
              
              <div className="mt-6 flex justify-end space-x-3">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowClientInfoSelectionModal(false);
                    setSelectedVendorForInfo(null);
                    setSelectedClientInfoTypes([]);
                  }}
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => {
                    setEmailModalData({
                      isBulk: false,
                      vendors: [{ name: selectedVendorForInfo.name, email: selectedVendorForInfo.email }],
                      type: 'client',
                      ccEmails: ''
                    });
                    setShowClientInfoSelectionModal(false);
                    setSelectedVendorForInfo(null);
                    setShowEmailModal(true);
                  }}
                  disabled={selectedClientOption === null}
                  className="bg-purple-600 hover:bg-purple-700"
                >
                  Continue
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Approval Modal for P2 */}
      {showBulkApprovalModal && bulkVendors.length > 0 && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60] p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="text-xl font-semibold text-gray-900">Bulk Vendor Outreach</h2>
              <button
                onClick={() => {
                  setShowBulkApprovalModal(false);
                  setBulkVendors([]);
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>
            
            <div className="p-6">
              <div className="mb-6">
                <div className="flex items-center mb-4">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                      <span className="text-blue-600 font-semibold text-sm">QBO</span>
                    </div>
                  </div>
                  <div className="ml-3">
                    <h3 className="text-lg font-medium text-gray-900">
                      QBO will analyze missing information and reach out to vendors accordingly
                    </h3>
                  </div>
                </div>
                
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-sm text-gray-600 mb-3">
                    <strong>{bulkVendors.length} vendors</strong> will receive customized requests based on their specific missing information:
                  </p>
                  <ul className="text-sm text-gray-600 space-y-1">
                    {bulkVendors.map((vendor, index) => {
                      const vendorData = sortedVendors.find(v => v.name === vendor.name);
                      const missingInfo = vendorData ? getMissingInfo(vendorData) : [];
                      const missingLabels = missingInfo.map(info => {
                        const labels: Record<string, string> = {
                          'email': 'Email Address',
                          'mailing_address': 'Mailing Address', 
                          'tin': 'TIN',
                          'entity_type': 'Entity Type'
                        };
                        return labels[info] || info;
                      });
                      
                      return (
                        <li key={index} className="flex items-start">
                          <span className="text-gray-400 mr-2">•</span>
                          <div>
                            <span className="font-medium">{vendor.name}</span>
                            {missingLabels.length > 0 ? (
                              <span className="text-gray-500">: {missingLabels.join(', ')}</span>
                            ) : (
                              <span className="text-green-600">: All information present</span>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
                
                {/* Email Template Editor */}
                <div className="mt-4 bg-white border border-gray-200 rounded-lg p-4">
                  <h4 className="text-sm font-medium text-gray-900 mb-3">Email Template:</h4>
                  
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Subject Line
                      </label>
                      <input
                        type="text"
                        className="w-full p-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        value={bulkEmailSubject || "Raghu's Brownies Needs some Information for 1099s"}
                        onChange={(e) => setBulkEmailSubject(e.target.value)}
                        placeholder="Enter email subject..."
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Email Content
                      </label>
                      <textarea
                        className="w-full p-3 border border-gray-300 rounded-md text-sm font-mono resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        rows={8}
                        value={bulkEmailContent || `Hi [Vendor Name],

We need the following information from you:

• [Missing Information]

Please provide this information at your earliest convenience. This is required for our tax filing requirements.

Thank you for your prompt attention to this matter.

Best regards,
Your Accounting Team`}
                        onChange={(e) => setBulkEmailContent(e.target.value)}
                        placeholder="Enter email content..."
                      />
                    </div>
                    
                    <div className="bg-blue-50 rounded p-3">
                      <p className="text-xs text-blue-800">
                        <strong>Template Variables:</strong>
                      </p>
                      <ul className="text-xs text-blue-700 mt-1 space-y-1">
                        <li>• <code>[Vendor Name]</code> - Will be replaced with actual vendor name</li>
                        <li>• <code>[Missing Information]</code> - Will be replaced with specific bullet points of missing info</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="flex justify-end space-x-3">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowBulkApprovalModal(false);
                    setBulkVendors([]);
                    setSelectedVendors([]);
                  }}
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => {
                    // Update vendor statuses to "requested" for all vendors in bulk request
                    setVendorStatuses(prev => {
                      const updated = { ...prev };
                      bulkVendors.forEach(vendor => {
                        updated[vendor.name] = 'requested';
                      });
                      return updated;
                    });
                    
                    // Send customized emails to each vendor using the editable template
                    setOutreachHistory(prev => {
                      const newRequests: Array<{
                        id: number;
                        vendorName: string;
                        vendorEmail: string;
                        outreachType: 'vendor' | 'client' | 'client+vendor';
                        contactedAt: Date;
                        status: 'requested' | 'new-response' | 'done';
                        chatMessages: Array<{
                          id: number;
                          sender: 'accountant' | 'vendor' | 'client';
                          message: string;
                          timestamp: Date;
                        }>;
                      }> = [];
                      
                      bulkVendors.forEach(vendor => {
                        const vendorData = sortedVendors.find(v => v.name === vendor.name);
                        if (vendorData) {
                          const missingInfo = getMissingInfo(vendorData);
                          if (missingInfo.length > 0) {
                            // Check if vendor already has a request to avoid duplicates
                            const existingRequest = prev.find(req => 
                              req.vendorName === vendor.name && req.outreachType === 'vendor'
                            );
                            
                            if (!existingRequest) {
                              // Generate personalized email content using the editable template
                              const infoLabels: Record<string, string> = {
                                'email': 'Email Address',
                                'mailing_address': 'Mailing Address',
                                'tin': 'Taxpayer Identification Number (TIN)',
                                'entity_type': 'Entity Type'
                              };
                              
                              const missingBulletPoints = missingInfo.map(info => `• ${infoLabels[info] || info}`).join('\n');
                              
                              const personalizedContent = bulkEmailContent
                                .replace(/\[Vendor Name\]/g, vendor.name)
                                .replace(/\[Missing Information\]/g, missingBulletPoints);
                              
                              // Create outreach history entry
                              const newRequest = {
                                id: Date.now() + Math.random(),
                                vendorName: vendor.name,
                                vendorEmail: vendor.email,
                                outreachType: 'vendor' as const,
                                contactedAt: new Date(),
                                status: 'requested' as const,
                                chatMessages: [{
                                  id: Date.now() + Math.random(),
                                  sender: 'accountant' as const,
                                  message: `Subject: ${bulkEmailSubject}\n\n${personalizedContent}`,
                                  timestamp: new Date()
                                }]
                              };
                              
                              newRequests.push(newRequest);
                            }
                          }
                        }
                      });
                      
                      return [...prev, ...newRequests];
                    });
                    
                    setShowBulkApprovalModal(false);
                    setBulkVendors([]);
                    setSelectedVendors([]);
                  }}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  Approve & Send
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Individual Client Approval Modal for P2 */}
      {showClientApprovalModal && selectedVendorForInfo && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60] p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="text-xl font-semibold text-gray-900">Client Outreach</h2>
              <button
                onClick={() => {
                  setShowClientApprovalModal(false);
                  setSelectedVendorForInfo(null);
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>
            
            <div className="p-6">
              <div className="mb-6">
                <div className="flex items-center mb-4">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                      <span className="text-green-600 font-semibold text-sm">QBO</span>
                    </div>
                  </div>
                  <div className="ml-3">
                    <h3 className="text-lg font-medium text-gray-900">
                      QBO will ask the client to help collect W-9 forms from {selectedVendorForInfo.name}
                    </h3>
                  </div>
                </div>
                
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-sm text-gray-600 mb-3">
                    The client will receive a request to:
                  </p>
                  <ul className="text-sm text-gray-600 space-y-2">
                    <li className="flex items-start">
                      <span className="text-gray-400 mr-2">•</span>
                      <span>Upload W-9 form if they have it on file</span>
                    </li>
                    <li className="flex items-start">
                      <span className="text-gray-400 mr-2">•</span>
                      <span>Send a request to {selectedVendorForInfo.name} if they don't have the W-9</span>
                    </li>
                    <li className="flex items-start">
                      <span className="text-gray-400 mr-2">•</span>
                      <span>Track the communication and response</span>
                    </li>
                  </ul>
                </div>
              </div>
              
              <div className="flex justify-end space-x-3">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowClientApprovalModal(false);
                    setSelectedVendorForInfo(null);
                  }}
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => {
                    // Update vendor status to "requested"
                    setVendorStatuses(prev => ({ 
                      ...prev, 
                      [selectedVendorForInfo.name]: 'requested' 
                    }));
                    
                    // Create outreach history entry for client request
                    setOutreachHistory(prev => {
                      // Check if vendor already has a client request to avoid duplicates
                      const existingRequest = prev.find(req => 
                        req.vendorName === selectedVendorForInfo.name && req.outreachType === 'client'
                      );
                      
                      if (!existingRequest) {
                        const newRequest = {
                          id: Date.now() + Math.random(),
                          vendorName: selectedVendorForInfo.name,
                          vendorEmail: selectedVendorForInfo.email || `${selectedVendorForInfo.name.toLowerCase().replace(/\s+/g, '.')}@email.com`,
                          outreachType: 'client' as const,
                          contactedAt: new Date(),
                          status: 'requested' as const,
                          infoTypes: selectedClientInfoTypes.length > 0 ? selectedClientInfoTypes : ['w9'],
                          chatMessages: [{
                            id: Date.now() + Math.random(),
                            sender: 'accountant' as const,
                            message: `Hi Client,

We need the following information from ${selectedVendorForInfo.name} to complete our tax filing requirements:

${selectedClientInfoTypes.length > 0 ? 
  selectedClientInfoTypes.map(type => {
    const labels: Record<string, string> = {
      'w9': '• W-9 Form (required for tax reporting and 1099 preparation)',
      'tin': '• Taxpayer Identification Number (TIN)',
      'email': '• Email Address',
      'mailing_address': '• Mailing Address',
      'entity_type': '• Entity Type (Corporation, LLC, etc.)',
      'confirm_info': '• Confirmation of Current Information'
    };
    return labels[type] || `• ${type}`;
  }).join('\n') : 
  '• W-9 Form (required for tax reporting and 1099 preparation)'
}

If you have any of this information on file, please upload it using the secure form below. For information you don't have, you can ask ${selectedVendorForInfo.name} to provide it directly.

This information is essential for accurate tax reporting and ensuring your 1099 forms are prepared correctly.

Thank you for your prompt attention to this matter!`,
                            timestamp: new Date()
                          }]
                        };
                        
                        return [...prev, newRequest];
                      }
                      
                      return prev;
                    });
                    
                    setShowClientApprovalModal(false);
                    setSelectedVendorForInfo(null);
                  }}
                  className="bg-green-600 hover:bg-green-700 text-white"
                >
                  Approve & Send
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Client Approval Modal for P2 */}
      {showBulkClientApprovalModal && bulkVendors.length > 0 && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60] p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="text-xl font-semibold text-gray-900">Bulk Client Outreach</h2>
              <button
                onClick={() => {
                  setShowBulkClientApprovalModal(false);
                  setBulkVendors([]);
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>
            
            <div className="p-6">
              <div className="mb-6">
                <div className="flex items-center mb-4">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                      <span className="text-green-600 font-semibold text-sm">QBO</span>
                    </div>
                  </div>
                  <div className="ml-3">
                    <h3 className="text-lg font-medium text-gray-900">
                      QBO will ask the client to help collect W-9 forms from {bulkVendors.length} vendors
                    </h3>
                  </div>
                </div>
                
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-sm text-gray-600 mb-3">
                    The client will receive a request to help collect W-9 forms from:
                  </p>
                  <ul className="text-sm text-gray-600 space-y-1">
                    {bulkVendors.map((vendor, index) => (
                      <li key={index} className="flex items-start">
                        <span className="text-gray-400 mr-2">•</span>
                        <span className="font-medium">{vendor.name}</span>
                      </li>
                    ))}
                  </ul>
                  
                  <div className="mt-4 p-3 bg-blue-50 rounded border border-blue-200">
                    <p className="text-sm text-blue-800">
                      <strong>Client will be able to:</strong>
                    </p>
                    <ul className="text-sm text-blue-700 mt-2 space-y-1">
                      <li>• Upload W-9 forms they have on file</li>
                      <li>• Send requests to vendors they don't have W-9s for</li>
                      <li>• Track all communications and responses</li>
                    </ul>
                  </div>
                </div>
              </div>
              
              <div className="flex justify-end space-x-3">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowBulkClientApprovalModal(false);
                    setBulkVendors([]);
                    setSelectedVendors([]);
                  }}
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => {
                    // Update vendor statuses to "requested" for all vendors in bulk request
                    setVendorStatuses(prev => {
                      const updated = { ...prev };
                      bulkVendors.forEach(vendor => {
                        updated[vendor.name] = 'requested';
                      });
                      return updated;
                    });
                    
                    // Send bulk client request
                    const newRequest = {
                      id: Date.now() + Math.random(),
                      vendorName: 'Multiple Vendors',
                      vendorEmail: 'client@example.com',
                      outreachType: 'client' as const,
                      contactedAt: new Date(),
                      status: 'requested' as const,
                      infoTypes: ['w9'],
                      chatMessages: [{
                        id: Date.now() + Math.random(),
                        sender: 'accountant' as const,
                        message: `Hi Client,

We need W-9 forms from ${bulkVendors.length} vendors to complete our tax filing requirements. W-9 forms are essential for tax reporting and 1099 preparation.

If you have any W-9 forms on file for these vendors, please upload them using the secure form below. For vendors you don't have W-9s for, you can send them requests asking for their W-9 forms directly.

Vendor List:
${bulkVendors.map(v => `• ${v.name}`).join('\n')}

Required Information for each vendor:
• W-9 Form (required for tax reporting and 1099 preparation)

This information is essential for accurate tax reporting and ensuring your 1099 forms are prepared correctly.

Thank you for your prompt attention to this matter!`,
                        timestamp: new Date()
                      }]
                    };
                    
                    setOutreachHistory(prev => [...prev, newRequest]);
                    
                    setShowBulkClientApprovalModal(false);
                    setBulkVendors([]);
                    setSelectedVendors([]);
                  }}
                  className="bg-green-600 hover:bg-green-700 text-white"
                >
                  Approve & Send
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Email Modal */}
      {showEmailModal && emailModalData && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60]">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="text-xl font-semibold text-gray-900">
                {emailModalData.isBulk ? 
                  (emailModalData.type === 'client' ? `Ask Client about ${emailModalData.vendors.length} vendors` : `Ask ${emailModalData.vendors.length} Vendors`) : 
                  (emailModalData.type === 'client' ? 'Ask Client' : 'Ask Vendor')
                }
              </h2>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => {
                  setShowEmailModal(false);
                  setSelectedInfoTypes([]);
                  // Clear checkboxes if this was a bulk operation
                  if (emailModalData?.isBulk) {
                    setSelectedVendors([]);
                  }
                }}
                className="p-1"
              >
                <X size={20} />
              </Button>
            </div>

            <div className="p-6 space-y-6">
              {emailModalData.isBulk ? (
                // Single template for bulk emails
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      CC (optional)
                    </label>
                    <input
                      type="email"
                      className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter additional email addresses separated by commas..."
                      value={emailModalData.ccEmails || ''}
                      onChange={(e) => {
                        setEmailModalData({ ...emailModalData, ccEmails: e.target.value });
                      }}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Subject
                    </label>
                    <input
                      type="text"
                      className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      defaultValue={emailModalData.type === 'client' 
                        ? (showP2Features.informationSelectionWorkflow && selectedClientInfoTypes.length > 0)
                          ? `We need ${selectedClientInfoTypes.length > 1 ? 'information' : selectedClientInfoTypes[0]} from ${emailModalData.vendors.length > 1 ? 'multiple vendors' : emailModalData.vendors[0].name}`
                          : 'We need W-9 forms from multiple vendors'
                        : (showP2Features.informationSelectionWorkflow)
                          ? `Raghu's Brownies Needs some Information for 1099s`
                          : 'Apex Corporation needs your W-9'
                      }
                      placeholder="Enter email subject..."
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {emailModalData.type === 'client' ? 'Client request' : 'Vendor request'}
                    </label>
                    {emailModalData.type === 'client' ? (
                      <textarea
                        className="w-full p-3 border border-gray-300 rounded-md resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        rows={12}
                        defaultValue={showP2Features.informationSelectionWorkflow 
                          ? generateBulkClientEmailContent(emailModalData.vendors, selectedClientInfoTypes)
                          : `Hey {Client},

We need W-9s from several vendors

If you have the W-9s on file, just use the link to upload them. Otherwise, click 'Send requests' to ask the vendors for their forms.

[Upload W-9s Button]

Vendor Name | Send Request
${emailModalData.vendors.map(v => v.name).join(', ')}

Thanks!`}
                        placeholder="Enter your message..."
                      />
                    ) : (
                      <textarea
                        className="w-full p-3 border border-gray-300 rounded-md resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        rows={6}
                        defaultValue={`Hi [Vendor Name],

We need your W-9 form to complete our tax filing requirements. 

Please upload or create your W-9 at this secure link below.

This will help us manage your tax forms and get your 1099s ready as soon as possible.

Thanks for your prompt attention to this matter!`}
                        placeholder="Enter your message..."
                      />
                    )}
                  </div>
                </div>
              ) : (
                // Individual email template (existing code)
                emailModalData.vendors.map((vendor, index) => (
                  <div key={index} className={index > 0 ? 'border-t pt-6' : ''}>
                    <div className="space-y-4">
                      {/* Only show vendor name for vendor emails, not for client emails */}
                      {emailModalData.type === 'vendor' && (
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Vendor name
                          </label>
                          <div className="text-lg text-gray-900">{vendor.name}</div>
                        </div>
                      )}

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          {emailModalData.type === 'client' ? 'Client email' : 'Vendor email'}
                        </label>
                        <input
                          type="email"
                          className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          defaultValue={vendor.email}
                          placeholder="Enter email address..."
                          onChange={(e) => {
                            // Update the vendor email in the modal data
                            const updatedVendors = [...emailModalData.vendors];
                            updatedVendors[index] = { ...updatedVendors[index], email: e.target.value };
                            setEmailModalData({ ...emailModalData, vendors: updatedVendors });
                          }}
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          CC (optional)
                        </label>
                        <input
                          type="email"
                          className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="Enter additional email addresses separated by commas..."
                          value={emailModalData.ccEmails || ''}
                          onChange={(e) => {
                            setEmailModalData({ ...emailModalData, ccEmails: e.target.value });
                          }}
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Subject
                        </label>
                        <input
                          type="text"
                          className="w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          defaultValue={emailModalData.type === 'client' 
                            ? (showP2Features.informationSelectionWorkflow && selectedClientInfoTypes.length > 0)
                              ? `We need ${selectedClientInfoTypes.length > 1 ? 'information' : selectedClientInfoTypes[0]} from ${vendor.name}`
                              : `We need a W-9 from ${vendor.name}`
                            : (showP2Features.informationSelectionWorkflow)
                              ? `Raghu's Brownies Needs some Information for 1099s`
                              : 'Apex Corporation needs your W-9'
                          }
                          placeholder="Enter email subject..."
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          {emailModalData.type === 'client' ? 'Client request' : 'Vendor request'}
                        </label>
                        {emailModalData.type === 'client' ? (
                          <textarea
                            className="w-full p-3 border border-gray-300 rounded-md resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            rows={8}
                            defaultValue={showP2Features.informationSelectionWorkflow 
                              ? generateClientEmailContent(vendor, selectedClientInfoTypes)
                              : `Hi {Client Name},

I need ${vendor.name}'s W-9 to finish our year-end filings. Please either upload it, or ask ${vendor.name} for it.

[Upload W-9 Button]
[Notify Vendor Button]

Best,
{Accounting Firm}`}
                            placeholder="Enter your message..."
                          />
                        ) : (
                        <textarea
                          className="w-full p-3 border border-gray-300 rounded-md resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          rows={6}
                            defaultValue={emailModalData.type === 'vendor'
                              ? (showP2Features.informationSelectionWorkflow 
                                  ? generateEmailContent(vendor, selectedInfoTypes)
                                  : `Hi ${vendor.name},\n\nWe need your W-9 form to complete our tax filing requirements.\n\nPlease upload or create your W-9 at this secure link below.\n\nThis will help us manage your tax forms and get your 1099s ready as soon as possible.\n\nThanks for your prompt attention to this matter!`)
                              : (showP2Features.informationSelectionWorkflow 
                                  ? generateClientEmailContent(vendor, selectedClientInfoTypes)
                                  : `We need ${vendor.name}'s W-9 to finish our year-end filings. Please either upload it, or ask ${vendor.name} for it.`)}
                          placeholder="Enter your message..."
                        />
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="flex justify-end space-x-3 p-6 border-t bg-gray-50">
              <Button 
                variant="outline" 
                onClick={() => {
                  setShowEmailModal(false);
                  setSelectedInfoTypes([]);
                  setSelectedClientInfoTypes([]);
                }}
              >
                Cancel
              </Button>
              <Button 
                className="bg-qb-blue hover:bg-qb-blue/90"
                onClick={() => {
                  if (emailModalData) {
                    // Use a single functional update to prevent duplicates
                    setOutreachHistory(prev => {
                      const newRequests: Array<{
                        id: number;
                        vendorName: string;
                        vendorEmail: string;
                        outreachType: 'vendor' | 'client' | 'client+vendor';
                        contactedAt: Date;
                        status: 'requested' | 'new-response' | 'done';
                        infoTypes?: string[];
                        chatMessages: Array<{
                          id: number;
                          sender: 'accountant' | 'vendor' | 'client';
                          message: string;
                          timestamp: Date;
                        }>;
                      }> = [];
                      const updatedRequests = [...prev];
                      
                      emailModalData.vendors.forEach(vendor => {
                        // Check if vendor is already in the current state to avoid duplicates
                        const existingRequest = prev.find(v => 
                          v.vendorName === vendor.name && 
                          v.outreachType === emailModalData.type
                        );
                        
                        if (!existingRequest) {
                          // Create new request
                          newRequests.push({
                            id: Math.floor(Date.now() + Math.random() * 1000), // Simple unique ID
                            vendorName: vendor.name,
                            vendorEmail: vendor.email,
                            outreachType: emailModalData.type,
                            contactedAt: new Date(),
                            status: 'requested',
                            infoTypes: emailModalData.type === 'vendor' ? selectedInfoTypes : selectedClientInfoTypes,
                            chatMessages: [{
                              id: Math.floor(Date.now() + Math.random() * 1000),
                              sender: 'accountant',
                              message: emailModalData.type === 'vendor' 
                                ? (showP2Features.informationSelectionWorkflow 
                                    ? generateEmailContent(vendor, selectedInfoTypes)
                                    : `Hi ${vendor.name},\n\nWe need your W-9 form to complete our tax filing requirements.\n\nPlease upload or create your W-9 at this secure link below.\n\nThis will help us manage your tax forms and get your 1099s ready as soon as possible.\n\nThanks for your prompt attention to this matter!`)
                                : (showP2Features.informationSelectionWorkflow 
                                    ? generateClientEmailContent(vendor, selectedClientInfoTypes)
                                    : `We need ${vendor.name}'s W-9 to finish our year-end filings. Please either upload it, or ask ${vendor.name} for it.`),
                              timestamp: new Date()
                            }]
                          });
                        } else {
                          // Update existing request's contactedAt timestamp
                          const requestIndex = updatedRequests.findIndex(req => 
                            req.vendorName === vendor.name && 
                            req.outreachType === emailModalData.type
                          );
                          if (requestIndex !== -1) {
                            updatedRequests[requestIndex] = {
                              ...updatedRequests[requestIndex],
                              contactedAt: new Date()
                            };
                          }
                        }
                        
                        // Set contact timestamp and update status to 'requested'
                        setLastContacted(prev => ({ ...prev, [vendor.name]: new Date() }));
                        setVendorStatuses(prev => ({ ...prev, [vendor.name]: 'requested' }));
                      });
                      
                      return [...updatedRequests, ...newRequests];
                    });
                  }
                  setShowEmailModal(false);
                  setSelectedInfoTypes([]);
                  // Clear checkboxes if this was a bulk operation
                  if (emailModalData.isBulk) {
                    setSelectedVendors([]);
                  }
                }}
              >
                Send Email
              </Button>
            </div>
          </div>
        </div>
      )}







      {/* W-9 Modal */}
      {showW9Modal && selectedW9Vendor && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl h-[90vh] flex flex-col">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="text-xl font-semibold text-gray-900">
                W-9 Form - {selectedW9Vendor}
              </h2>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => {
                  setShowW9Modal(false);
                  setSelectedW9Vendor(null);
                }}
                className="p-1"
              >
                <X size={20} />
              </Button>
            </div>

            <div className="flex-1 p-6 overflow-auto">
              <div className="bg-gray-100 rounded-lg p-8 flex items-center justify-center h-full">
                <div className="text-center">
                  <div className="text-6xl mb-4">📄</div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">W-9 Form</h3>
                  <p className="text-gray-600 mb-4">Form W-9 (Request for Taxpayer Identification Number and Certification)</p>
                  <div className="bg-white rounded-lg p-6 shadow-sm max-w-md mx-auto text-left">
                    <div className="space-y-3 text-sm">
                      <div><strong>Vendor:</strong> {selectedW9Vendor}</div>
                      <div><strong>Form Type:</strong> W-9</div>
                      <div><strong>Date Received:</strong> January 15, 2024</div>
                      <div><strong>Status:</strong> <span className="text-green-600 font-medium">✓ Complete</span></div>
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 mt-4">
                    This is a preview of the W-9 form on file. The actual form contains sensitive tax information.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-3 p-6 border-t bg-gray-50">
              <Button 
                variant="outline" 
                onClick={() => {
                  setShowW9Modal(false);
                  setSelectedW9Vendor(null);
                }}
              >
                Close
              </Button>
              <Button 
                className="bg-qb-blue hover:bg-qb-blue/90"
                onClick={() => {
                  // In a real app, this would download the actual W-9 PDF
                  alert('W-9 form download initiated');
                }}
              >
                Download PDF
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Info Modal */}
      {showInfoModal && selectedInfoVendor && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="text-xl font-semibold text-gray-900">
                Exclusion Reason - {selectedInfoVendor.name}
              </h2>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setShowInfoModal(false);
                  setSelectedInfoVendor(null);
                }}
                className="p-1"
              >
                <X size={20} />
              </Button>
            </div>

            <div className="p-6">
              <div className="bg-blue-50 rounded-lg p-4">
                <div className="flex items-start space-x-3">
                  <Info size={20} className="text-blue-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <h3 className="text-sm font-medium text-blue-900 mb-2">
                      Why is this vendor likely excluded?
                    </h3>
                    <p className="text-sm text-blue-800">
                      {getExclusionReason(selectedInfoVendor)}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end p-6 border-t bg-gray-50">
              <Button
                onClick={() => {
                  setShowInfoModal(false);
                  setSelectedInfoVendor(null);
                }}
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Remove Vendors Confirmation Modal */}
      {showRemoveModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="text-xl font-semibold text-gray-900">
                Remove Vendors from Dashboard
              </h2>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowRemoveModal(false)}
                className="p-1"
              >
                <X size={20} />
              </Button>
            </div>

            <div className="p-6">
              <div className="mb-4">
                <p className="text-sm text-gray-600 mb-3">
                  You have selected <strong>{selectedVendors.length}</strong> vendor{selectedVendors.length !== 1 ? 's' : ''} to remove from the dashboard.
                </p>
                <div className="bg-gray-50 rounded-lg p-3 max-h-32 overflow-y-auto">
                  <p className="text-xs text-gray-500 mb-2">Selected vendors:</p>
                  {selectedVendors.map((vendorName, index) => (
                    <div key={index} className="text-sm text-gray-700">
                      • {vendorName}
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <div className="bg-blue-50 rounded-lg p-4">
                  <div className="flex items-start space-x-3">
                    <Info size={20} className="text-blue-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <h3 className="text-sm font-medium text-blue-900 mb-1">
                        Hide Until Eligible
                      </h3>
                      <p className="text-xs text-blue-800">
                        Vendor(s) disappear from dashboard but we still monitor YTD eligible spend. If eligible spend later ≥ $600, vendor automatically re-appears.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-red-50 rounded-lg p-4">
                  <div className="flex items-start space-x-3">
                    <AlertCircle size={20} className="text-red-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <h3 className="text-sm font-medium text-red-900 mb-1">
                        Remove Permanently
                      </h3>
                      <p className="text-xs text-red-800">
                        Vendor(s) remain hidden regardless of future eligibility until manually re-added via Add Recipients.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-3 p-6 border-t bg-gray-50">
              <Button
                variant="outline"
                onClick={() => setShowRemoveModal(false)}
              >
                Cancel
              </Button>
              <Button
                variant="outline"
                className="border-red-300 text-red-700 hover:bg-red-50"
                onClick={() => {
                  // Hard exclude - remove permanently
                  setHardExcludedVendors(prev => {
                    const newSet = new Set(prev);
                    selectedVendors.forEach(vendor => newSet.add(vendor));
                    return newSet;
                  });
                  setSelectedVendors([]);
                  setShowRemoveModal(false);
                }}
              >
                Remove Permanently
              </Button>
              <Button
                className="bg-qb-blue hover:bg-qb-blue/90"
                onClick={() => {
                  // Soft exclude - hide until eligible
                  setSoftExcludedVendors(prev => {
                    const newSet = new Set(prev);
                    selectedVendors.forEach(vendor => newSet.add(vendor));
                    return newSet;
                  });
                  setSelectedVendors([]);
                  setShowRemoveModal(false);
                }}
              >
                Hide Until Eligible
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* View Requests Modal */}
      {showViewRequests && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-6xl h-[90vh] overflow-hidden flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b bg-gray-50">
              <div className="flex items-center space-x-4">
                <h2 className="text-xl font-semibold text-gray-900">Outreach Requests</h2>
                <span className="bg-qb-blue text-white text-xs px-2 py-1 rounded">
                  {outreachHistory.length} total requests
                </span>
              </div>
              
              {/* Status Filter Buttons */}
              <div className="flex items-center space-x-2">
                <Button
                  variant={outreachStatusFilter === 'all' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setOutreachStatusFilter('all')}
                  className="text-xs"
                >
                  All ({outreachHistory.length})
                </Button>
                <Button
                  variant={outreachStatusFilter === 'requested' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setOutreachStatusFilter('requested')}
                  className="text-xs bg-yellow-500 hover:bg-yellow-600 text-white border-yellow-500"
                >
                  Requested ({outreachHistory.filter(req => req.status === 'requested').length})
                </Button>
                <Button
                  variant={outreachStatusFilter === 'ready-for-review' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setOutreachStatusFilter('ready-for-review')}
                  className="text-xs bg-blue-500 hover:bg-blue-600 text-white border-blue-500"
                >
                  Ready for Review ({outreachHistory.filter(req => req.status === 'ready-for-review').length})
                </Button>
                <Button
                  variant={outreachStatusFilter === 'ready-to-file' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setOutreachStatusFilter('ready-to-file')}
                  className="text-xs bg-green-500 hover:bg-green-600 text-white border-green-500"
                >
                  Ready to File ({outreachHistory.filter(req => req.status === 'ready-to-file').length})
                </Button>
              </div>
              
              <div className="flex items-center space-x-2">
                <Button 
                  variant="outline"
                  size="sm"
                  onClick={() => window.open('/client-view', '_blank')}
                  className="text-xs"
                >
                  Client View
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setShowViewRequests(false)}
                  className="p-1"
                >
                  <X size={20} />
                </Button>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-hidden">
              <div className="h-full overflow-y-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 sticky top-0">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Vendor Name
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Method of Outreach
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Last Contacted
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        View Thread
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Vendor View
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Send Reminder
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {(() => {
                      const filteredRequests = outreachStatusFilter === 'all' 
                        ? outreachHistory 
                        : outreachHistory.filter(req => req.status === outreachStatusFilter);
                      
                      if (filteredRequests.length === 0) {
                        return (
                          <tr key="no-data">
                            <td colSpan={7} className="px-4 py-8 text-center text-gray-500">
                              {outreachHistory.length === 0 
                                ? "No outreach requests yet. Start by clicking \"Ask vendor\" or \"Ask client\" buttons."
                                : `No requests with status "${outreachStatusFilter === 'requested' ? 'Info Requested' : outreachStatusFilter === 'ready-for-review' ? 'Ready for Review' : 'Ready to File'}"`
                              }
                            </td>
                          </tr>
                        );
                      }
                      
                      return filteredRequests.map((request) => (
                        <tr key={request.id} className="hover:bg-gray-50">
                          <td className="px-4 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">{request.vendorName}</div>
                            <div className="text-sm text-gray-500">{request.vendorEmail}</div>
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              request.outreachType === 'vendor' 
                                ? 'bg-blue-100 text-blue-800' 
                                : request.outreachType === 'client+vendor'
                                ? 'bg-purple-100 text-purple-800'
                                : 'bg-green-100 text-green-800'
                            }`}>
                              {request.outreachType === 'vendor' ? 'Direct to Vendor' : 
                               request.outreachType === 'client+vendor' ? 'Client + Vendor' : 
                               'Through Client'}
                            </span>
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              request.status === 'requested' 
                                ? 'bg-yellow-100 text-yellow-800' 
                                : request.status === 'ready-for-review'
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-green-100 text-green-800'
                            }`}>
                              {request.status === 'requested' ? 'Info Requested' : 
                               request.status === 'ready-for-review' ? 'Ready for Review' : 'Ready to File'}
                            </span>
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">
                              {request.contactedAt.toLocaleDateString()}
                            </div>
                            <div className="text-sm text-gray-500">
                              {request.contactedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </div>
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap">
                            <button 
                              className="text-qb-blue hover:text-qb-blue/80 hover:bg-blue-50 p-2 rounded-full transition-colors"
                              title="View conversation thread"
                              onClick={() => {
                                setSelectedChatRequest(request);
                                setShowChatThread(true);
                                
                                // Note: We no longer automatically change "ready-for-review" to "requested" when viewing
                                // The status remains "ready-for-review" until the accountant manually marks it as "ready-to-file"
                              }}
                            >
                              <MessageCircle size={16} />
                            </button>
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap">
                            {(request.outreachType === 'vendor' || request.outreachType === 'client+vendor') ? (
                              <Button 
                                variant="outline" 
                                size="sm"
                                className="text-purple-600 border-purple-300 hover:bg-purple-50"
                                onClick={() => {
                                  // Open vendor view in a new tab
                                  const vendorViewUrl = request.outreachType === 'client+vendor' 
                                    ? `/vendor-view?vendorName=${encodeURIComponent(request.vendorName)}&vendorEmail=${encodeURIComponent(request.vendorEmail)}&requestId=${request.id}&clientRequest=true`
                                    : `/vendor-view?vendorName=${encodeURIComponent(request.vendorName)}&vendorEmail=${encodeURIComponent(request.vendorEmail)}&requestId=${request.id}`;
                                  window.open(vendorViewUrl, '_blank');
                                }}
                              >
                                Vendor View
                              </Button>
                            ) : (
                              <span className="text-gray-400 text-sm">N/A</span>
                            )}
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap">
                            <Button 
                              variant="outline" 
                              size="sm"
                              className="text-orange-600 border-orange-300 hover:bg-orange-50"
                              onClick={() => {
                                // Trigger the same process as "ask vendor" or "ask client"
                                const vendor = sortedVendors.find(v => v.name === request.vendorName);
                                if (vendor) {
                                  setEmailModalData({ 
                                    isBulk: false, 
                                    vendors: [{ name: request.vendorName, email: request.vendorEmail }], 
                                    type: request.outreachType,
                                    ccEmails: ''
                                  });
                                  setShowEmailModal(true);
                                }
                              }}
                            >
                              Send Reminder
                            </Button>
                          </td>
                        </tr>
                      ));
                    })()}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Chat Thread Modal */}
      {showChatThread && selectedChatRequest && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl h-[80vh] overflow-hidden flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b bg-gray-50">
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 bg-qb-blue rounded-full flex items-center justify-center">
                  <span className="text-white font-semibold">
                    {selectedChatRequest.outreachType === 'vendor' ? 'V' : 'C'}
                  </span>
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">{selectedChatRequest.vendorName}</h2>
                  <div className="flex items-center space-x-2">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      selectedChatRequest.outreachType === 'vendor' 
                        ? 'bg-blue-100 text-blue-800' 
                        : 'bg-green-100 text-green-800'
                    }`}>
                      {selectedChatRequest.outreachType === 'vendor' ? 'Direct to Vendor' : 'Through Client'}
                    </span>
                    <span className="text-xs text-gray-500">
                      Last contacted: {selectedChatRequest.contactedAt.toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => {
                    setOutreachHistory(prev => 
                      prev.map(req => 
                        req.id === selectedChatRequest.id 
                          ? { ...req, status: 'ready-to-file' }
                          : req
                      )
                    );
                    // Temporarily update vendor status to "ready to file" when marked as done
                    // This will not persist to localStorage and will reset on page refresh
                    setVendorStatuses(prev => ({ 
                      ...prev, 
                      [selectedChatRequest.vendorName]: 'ready-to-file' 
                    }));
                    // Mark this status change as temporary
                    setTemporaryStatuses(prev => {
                      const newSet = new Set(prev);
                      newSet.add(selectedChatRequest.vendorName);
                      return newSet;
                    });
                    setShowChatThread(false);
                    setSelectedChatRequest(null);
                  }}
                  className="text-green-600 border-green-300 hover:bg-green-50"
                >
                  Mark Ready to File
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => {
                    setShowChatThread(false);
                    setSelectedChatRequest(null);
                  }}
                  className="p-1"
                >
                  <X size={20} />
                </Button>
              </div>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {selectedChatRequest.chatMessages.length === 0 ? (
                <div className="text-center text-gray-500 py-8">
                  No messages yet in this thread.
                </div>
              ) : (
                selectedChatRequest.chatMessages.map((message) => (
                  <div key={message.id} className="flex items-start space-x-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      message.sender === 'accountant' ? 'bg-qb-blue' : 
                      message.sender === 'vendor' ? 'bg-green-500' : 'bg-purple-500'
                    }`}>
                      <span className="text-white text-sm font-medium">
                        {message.sender === 'accountant' ? 'A' : 
                         message.sender === 'vendor' ? 'V' : 'C'}
                      </span>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <span className="font-medium text-gray-900">
                          {message.sender === 'accountant' ? 'You' : 
                           message.sender === 'vendor' ? selectedChatRequest.vendorName : 'Client'}
                        </span>
                        <span className="text-xs text-gray-500">
                          {message.timestamp.toLocaleDateString()} {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <div className={`rounded-lg p-3 ${
                        message.sender === 'accountant' ? 'bg-gray-100' : 'bg-blue-50'
                      }`}>
                        {/* Handle different message types */}
                        {message.responseData ? (
                          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                            <div className="flex items-center gap-2 mb-3">
                              <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                                <span className="text-white text-xs font-bold">✓</span>
                              </div>
                              <span className="font-semibold text-green-800">📋 Information Provided</span>
                            </div>
                            <div className="text-sm text-green-900 bg-white p-4 rounded-lg border border-green-200 shadow-sm">
                              <div className="mb-3">
                                <h4 className="font-semibold text-green-800 mb-2">📋 Information Submitted:</h4>
                              </div>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {message.responseData.w9File && (
                                  <div className="bg-gray-50 p-3 rounded border">
                                    <div className="text-xs font-medium text-gray-600 uppercase tracking-wide mb-1">W-9 Form</div>
                                    <div className="font-semibold text-gray-900">✓ Uploaded</div>
                                  </div>
                                )}
                                {message.responseData.tin && (
                                  <div className="bg-gray-50 p-3 rounded border">
                                    <div className="text-xs font-medium text-gray-600 uppercase tracking-wide mb-1">TIN/SSN</div>
                                    <div className="font-semibold text-gray-900">{message.responseData.tin}</div>
                                  </div>
                                )}
                                {message.responseData.email && (
                                  <div className="bg-gray-50 p-3 rounded border">
                                    <div className="text-xs font-medium text-gray-600 uppercase tracking-wide mb-1">Email Address</div>
                                    <div className="font-semibold text-gray-900">{message.responseData.email}</div>
                                  </div>
                                )}
                                {message.responseData.entityType && (
                                  <div className="bg-gray-50 p-3 rounded border">
                                    <div className="text-xs font-medium text-gray-600 uppercase tracking-wide mb-1">Entity Type</div>
                                    <div className="font-semibold text-gray-900">{message.responseData.entityType}</div>
                                  </div>
                                )}
                                {message.responseData.confirmation && (
                                  <div className="bg-gray-50 p-3 rounded border">
                                    <div className="text-xs font-medium text-gray-600 uppercase tracking-wide mb-1">Confirmation</div>
                                    <div className="font-semibold text-gray-900">✓ Information confirmed</div>
                                  </div>
                                )}
                                {message.responseData.mailingAddress && (
                                  <div className="md:col-span-2 bg-gray-50 p-3 rounded border">
                                    <div className="text-xs font-medium text-gray-600 uppercase tracking-wide mb-1">Mailing Address</div>
                                    <div className="font-semibold text-gray-900 whitespace-pre-wrap">{message.responseData.mailingAddress}</div>
                                  </div>
                                )}
                              </div>
                              {message.responseData.message && (
                                <div className="mt-3 pt-3 border-t border-green-200">
                                  <div className="text-sm text-gray-700">
                                    <span className="font-medium">Additional Message:</span> {message.responseData.message}
                                  </div>
                                </div>
                              )}
                              <div className="mt-3 pt-3 border-t border-green-200">
                                <div className="flex items-center gap-2 text-xs text-green-700">
                                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                  <span>All requested information has been submitted and is ready for review</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        ) : message.messageType === 'wizard-form' ? (
                          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                            <div className="flex items-center gap-2 mb-3">
                              <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                                <span className="text-white text-xs font-bold">✓</span>
                              </div>
                              <span className="font-semibold text-green-800">📋 W-9 Information Submitted</span>
                            </div>
                            <div className="text-sm text-green-900 bg-white p-4 rounded-lg border border-green-200 shadow-sm">
                              <div className="mb-3">
                                <h4 className="font-semibold text-green-800 mb-2">📋 W-9 Form Details Submitted:</h4>
                              </div>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="bg-gray-50 p-3 rounded border">
                                  <div className="text-xs font-medium text-gray-600 uppercase tracking-wide mb-1">Entity Type</div>
                                  <div className="font-semibold text-gray-900">{message.formData?.entityType}</div>
                                </div>
                                <div className="bg-gray-50 p-3 rounded border">
                                  <div className="text-xs font-medium text-gray-600 uppercase tracking-wide mb-1">TIN/SSN</div>
                                  <div className="font-semibold text-gray-900">{message.formData?.tin}</div>
                                </div>
                                <div className="bg-gray-50 p-3 rounded border">
                                  <div className="text-xs font-medium text-gray-600 uppercase tracking-wide mb-1">Email Address</div>
                                  <div className="font-semibold text-gray-900">{message.formData?.email}</div>
                                </div>
                                <div className="bg-gray-50 p-3 rounded border">
                                  <div className="text-xs font-medium text-gray-600 uppercase tracking-wide mb-1">Signed By</div>
                                  <div className="font-semibold text-gray-900">{message.formData?.signatureName}</div>
                                </div>
                                <div className="md:col-span-2 bg-gray-50 p-3 rounded border">
                                  <div className="text-xs font-medium text-gray-600 uppercase tracking-wide mb-1">Mailing Address</div>
                                  <div className="font-semibold text-gray-900 whitespace-pre-wrap">{message.formData?.mailingAddress}</div>
                                </div>
                              </div>
                              <div className="mt-3 pt-3 border-t border-green-200">
                                <div className="flex items-center gap-2 text-xs text-green-700">
                                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                  <span>All required W-9 information has been submitted and is ready for review</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <>
                            <p className="text-sm text-gray-900 whitespace-pre-wrap">
                              {message.message}
                            </p>
                            {/* Show attachments if any */}
                            {message.attachments && message.attachments.length > 0 && (
                              <div className="mt-3 space-y-2">
                                <div className="flex items-center gap-2 mb-2">
                                  <span className="text-blue-600 text-sm">📎</span>
                                  <span className="font-medium text-blue-800">W-9 Document Uploaded</span>
                                </div>
                                {message.attachments.map((attachment: any, index: number) => (
                                  <div key={index} className="flex items-center gap-3 p-3 bg-blue-50 rounded border border-blue-200">
                                    <div className="w-10 h-10 bg-blue-100 rounded flex items-center justify-center">
                                      <span className="text-blue-600 text-lg">📄</span>
                                    </div>
                                    <div className="flex-1">
                                      <div className="text-sm font-medium text-gray-900">{attachment.name}</div>
                                      <div className="text-xs text-gray-500">File Type: {attachment.type}</div>
                                      <div className="text-xs text-gray-500">Uploaded: {message.timestamp.toLocaleTimeString()}</div>
                                    </div>
                                    <Button 
                                      variant="outline" 
                                      size="sm"
                                      className="text-blue-600 border-blue-300 hover:bg-blue-50"
                                      onClick={() => window.open(attachment.url, '_blank')}
                                    >
                                      View File
                                    </Button>
                                  </div>
                                ))}
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Chat Input */}
            <div className="p-6 border-t bg-gray-50">
              <div className="flex items-end gap-3">
                <div className="flex-1">
                  <textarea
                    placeholder="Type your message here..."
                    value={chatInputMessage}
                    onChange={(e) => setChatInputMessage(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        sendChatMessage();
                      }
                    }}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-qb-blue focus:border-transparent resize-none"
                  />
                </div>
                <Button 
                  onClick={sendChatMessage}
                  disabled={!chatInputMessage.trim()}
                  className="bg-qb-blue hover:bg-qb-blue/90 px-6"
                >
                  Send
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Vendor Progress Modal */}
      {showVendorProgressModal && selectedVendorForProgress && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl h-[80vh] overflow-hidden flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b bg-gray-50">
              <div className="flex items-center space-x-4">
                <h2 className="text-xl font-semibold text-gray-900">Vendor Progress</h2>
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-600">{selectedVendorForProgress.vendorName}</span>
                  <span className="text-sm text-gray-500">({selectedVendorForProgress.vendorEmail})</span>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => {
                    const vendorName = encodeURIComponent(selectedVendorForProgress.vendorName);
                    const vendorEmail = encodeURIComponent(selectedVendorForProgress.vendorEmail);
                    window.open(`/vendor-view?vendor=${vendorName}&email=${vendorEmail}`, '_blank');
                  }}
                >
                  Open Vendor View
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => {
                    setShowVendorProgressModal(false);
                    setSelectedVendorForProgress(null);
                  }}
                  className="p-1"
                >
                  <X size={20} />
                </Button>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-hidden">
              <div className="h-full overflow-y-auto p-6">
                <VendorProgressViewer vendorName={selectedVendorForProgress.vendorName} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Vendor Progress Viewer Component
function VendorProgressViewer({ vendorName }: { vendorName: string }) {
  const [progress, setProgress] = useState<any>(null);
  const [lastActivity, setLastActivity] = useState<string>('');

  useEffect(() => {
    const progressKey = `vendor-progress-${vendorName}`;
    
    const checkProgress = () => {
      const progressData = localStorage.getItem(progressKey);
      if (progressData) {
        const parsed = JSON.parse(progressData);
        setProgress(parsed);
        setLastActivity(new Date(parsed.lastActivity).toLocaleString());
      }
    };

    checkProgress();
    const interval = setInterval(checkProgress, 1000);
    return () => clearInterval(interval);
  }, [vendorName]);

  if (!progress) {
    return (
      <div className="text-center py-8">
        <div className="text-gray-500 mb-4">No progress data available</div>
        <div className="text-sm text-gray-400">
          Vendor hasn't started the W-9 submission process yet
        </div>
      </div>
    );
  }

  const getStepDescription = (step: string) => {
    switch (step) {
      case 'initial': return 'Choosing submission method';
      case 'upload': return 'Uploading W-9 form';
      case 'wizard': return 'Filling out guided wizard';
      case 'complete': return 'Submission completed';
      default: return step;
    }
  };

  const getWizardStepDescription = (step: number) => {
    switch (step) {
      case 1: return 'Entity Type';
      case 2: return 'TIN/SSN';
      case 3: return 'Mailing Address';
      case 4: return 'Email';
      case 5: return 'E-Signature';
      default: return `Step ${step}`;
    }
  };

  return (
    <div className="space-y-6">
      {/* Current Status */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-medium text-blue-900">Current Status</h3>
            <p className="text-blue-700">{getStepDescription(progress.step)}</p>
          </div>
          <div className="text-right">
            <div className="text-sm text-blue-600">Last Activity</div>
            <div className="text-sm text-blue-700">{lastActivity}</div>
          </div>
        </div>
      </div>

      {/* Progress Details */}
      {progress.step === 'wizard' && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
          <h3 className="font-medium text-gray-900 mb-3">Wizard Progress</h3>
          <div className="flex space-x-2 mb-4">
            {[1, 2, 3, 4, 5].map((stepNum) => (
              <div
                key={stepNum}
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  stepNum === progress.currentWizardStep
                    ? 'bg-blue-600 text-white'
                    : stepNum < progress.currentWizardStep
                    ? 'bg-green-600 text-white'
                    : 'bg-gray-200 text-gray-600'
                }`}
              >
                {stepNum < progress.currentWizardStep ? '✓' : stepNum}
              </div>
            ))}
          </div>
          <p className="text-sm text-gray-600">
            Currently on: <span className="font-medium">{getWizardStepDescription(progress.currentWizardStep)}</span>
          </p>
        </div>
      )}

      {/* Form Data Preview */}
      {progress.formData && (
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <h3 className="font-medium text-gray-900 mb-3">Information Collected</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            {progress.formData.entityType && (
              <div>
                <span className="font-medium text-gray-700">Entity Type:</span>
                <span className="ml-2 text-gray-900">{progress.formData.entityType}</span>
              </div>
            )}
            {progress.formData.tin && (
              <div>
                <span className="font-medium text-gray-700">TIN/SSN:</span>
                <span className="ml-2 text-gray-900">{progress.formData.tin}</span>
              </div>
            )}
            {progress.formData.mailingAddress && (
              <div>
                <span className="font-medium text-gray-700">Mailing Address:</span>
                <span className="ml-2 text-gray-900">{progress.formData.mailingAddress}</span>
              </div>
            )}
            {progress.formData.email && (
              <div>
                <span className="font-medium text-gray-700">Email:</span>
                <span className="ml-2 text-gray-900">{progress.formData.email}</span>
              </div>
            )}
            {progress.formData.signatureName && (
              <div>
                <span className="font-medium text-gray-700">Signed by:</span>
                <span className="ml-2 text-gray-900">{progress.formData.signatureName}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Completion Status */}
      {progress.step === 'complete' && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <div className="text-2xl">✅</div>
            <div>
              <h3 className="font-medium text-green-900">Submission Complete</h3>
              <p className="text-green-700">Vendor has successfully submitted their W-9 information</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
export type UserRole = 'SUPER_ADMIN' | 'ADMIN' | 'INVESTOR' | 'MINISTRY_OFFICER' | 'DONOR' | 'ANALYST';

export type ProjectStatus =
  | 'DRAFT'
  | 'PENDING_VALIDATION'
  | 'PENDING_MINISTRY_REVIEW'
  | 'PENDING_CDC_REVIEW'
  | 'PENDING_COUNCIL_APPROVAL'
  | 'APPROVED'
  | 'REJECTED'
  | 'WITHDRAWN'
  | 'ON_HOLD'
  | 'COMPLETED';

export type ODAStatus = 'PROPOSED' | 'NEGOTIATING' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED' | 'SUSPENDED';

export type Sector =
  | 'AGRICULTURE' | 'INDUSTRY' | 'TOURISM' | 'INFRASTRUCTURE' | 'ENERGY'
  | 'EDUCATION' | 'HEALTH' | 'TECHNOLOGY' | 'BANKING_FINANCE' | 'CONSTRUCTION'
  | 'TRANSPORT' | 'TELECOMMUNICATION' | 'MINING' | 'OTHER';

export type InvestmentType = 'FOREIGN_DIRECT' | 'LOCAL_INVESTMENT' | 'PUBLIC_PRIVATE_PARTNERSHIP' | 'JOINT_VENTURE';

export type Province =
  | 'PHNOM_PENH' | 'KANDAL' | 'PREAH_VIHEAR' | 'SIEM_REAP' | 'BATTAMBANG'
  | 'PURSAT' | 'KAMPONG_CHAM' | 'KAMPONG_CHHNANG' | 'KAMPONG_SPEU'
  | 'KAMPONG_THOM' | 'KAMPOT' | 'KEP' | 'KRATIE' | 'MONDULKIRI'
  | 'OTDAR_MEANCHEY' | 'PAILIN' | 'PREAH_SIHANOUK' | 'PREY_VENG'
  | 'RATANAKIRI' | 'STUNG_TRENG' | 'SVAY_RIENG' | 'TAKEO'
  | 'TBONG_KHMUM' | 'KOH_KONG' | 'BANTEAY_MEANCHEY';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  organization?: string;
  position?: string;
  phone?: string;
  isActive: boolean;
  lastLoginAt?: string;
  createdAt: string;
}

export interface InvestmentProject {
  id: string;
  projectId: string;
  titleKh?: string;
  titleEn: string;
  description?: string;
  sector: Sector;
  subSector?: string;
  investmentType: InvestmentType;
  totalInvestment: number;
  capitalSource?: string;
  province: Province;
  district?: string;
  commune?: string;
  address?: string;
  status: ProjectStatus;
  submittedAt?: string;
  decisionAt?: string;
  investor: User;
  approvals?: Approval[];
  documents?: Document[];
  _count?: { approvals: number; documents: number };
  createdAt: string;
}

export interface ODAProject {
  id: string;
  projectId: string;
  titleKh?: string;
  titleEn: string;
  description?: string;
  donorName: string;
  donorContact?: string;
  fundingAmount: number;
  fundingCurrency: string;
  disbursedAmount: number;
  startDate: string;
  endDate: string;
  status: ODAStatus;
  province: Province;
  sector: Sector;
  implementingAgency: string;
  donor: User;
  documents?: Document[];
  approvals?: Approval[];
  _count?: { documents: number; approvals: number };
  createdAt: string;
}

export interface Approval {
  id: string;
  stage: number;
  totalStages: number;
  action: ApprovalAction;
  comments?: string;
  isApproved?: boolean;
  approver: User;
  createdAt: string;
}

export type ApprovalAction = 'SUBMIT' | 'VALIDATE' | 'REVIEW' | 'APPROVE' | 'REJECT' | 'RETURN_FOR_REVISION' | 'WITHDRAW';

export interface Document {
  id: string;
  originalName: string;
  storedName: string;
  mimeType: string;
  size: number;
  category: string;
  description?: string;
  version: number;
  accessLevel: string;
  uploader: User;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  action: string;
  entity: string;
  entityId: string;
  previousValues?: any;
  newValues?: any;
  ipAddress?: string;
  user: User;
  createdAt: string;
}

export interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  entityType?: string;
  entityId?: string;
  sender?: User;
  createdAt: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    unreadCount?: number;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  timestamp: string;
  path?: string;
}

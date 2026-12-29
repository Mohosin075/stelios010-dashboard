export type Person = {
  _id: string;
  name: string;
  email?: string;
  image?: string;
  accountType?: string;
  status?: string;
  country?: string;
  state?: string;
  city?: string;
};

export type HistoryItem = {
  _id: string;
  action: string;
  reason?: string;
  createdAt: string;
  admin?: { name: string } | null;
};

export type UserRow = Person & {
  accountType: "active" | "future";
  status: "active" | "suspended";
  verification: "verified" | "pending" | "unverified";
  deviceCount: number;
  interestedIn: string[];
  createdAt: string;
};

export type ProductRef = {
  _id: string;
  name: string;
  category?: string;
  limbSide?: string;
  manufacturerName?: string;
  images?: string[];
  status?: string;
  pioneer?: { _id: string; name: string } | null;
};

export type Device = {
  _id: string;
  variant?: string;
  verification: "none" | "pending" | "verified" | "rejected";
  product?: ProductRef | null;
};

export type UserDetail = Omit<UserRow, "deviceCount"> & {
  age?: number;
  bio?: string;
  devices: Device[];
  limbs: string[];
  synapsesCount: number;
  syncsCount: number;
  postCount: number;
  suspension?: { reason: string; at: string };
  history: HistoryItem[];
};

export type VerificationRow = {
  _id: string;
  user?: Person | null;
  product?: ProductRef | null;
  status: "pending" | "approved" | "rejected";
  rejectReason?: string;
  createdAt: string;
};
export type VerificationDetail = VerificationRow & {
  hasVideo: boolean;
  devices: Device[];
  reviewedBy?: { name: string } | null;
};

export type SubscriptionRow = {
  _id: string;
  pioneer?: Person | string | null;
  plan: "monthly" | "annual";
  amountCents: number;
  status: "active" | "expired" | "cancelled";
  startAt: string;
  renewAt: string;
  note?: string;
};
export type SubscriptionStats = {
  active: number;
  monthlyPlans: number;
  annualPlans: number;
  monthlyRevenueCents: number;
  annualRevenueCents: number;
  prices: { monthly: number; annual: number };
};

export type PioneerRow = Person & {
  status: "pending" | "active" | "delete";
  isBadgeVerified: boolean;
  isClaimed: boolean;
  productCount: number;
  subscriptionStatus: "active" | "expired" | "none";
  createdAt: string;
  pioneer?: {
    website?: string;
    description?: string;
    location?: string;
    insights?: string;
    warrantyMonths?: number;
    submittedBy?: { name: string; email?: string } | null;
  };
};
export type PioneerDetail = PioneerRow & {
  products: ProductRef[];
  subscriptions: SubscriptionRow[];
};

export type ProductRow = ProductRef & {
  category: string;
  limbSide: string;
  images: string[];
  video?: string;
  description?: string;
  specs: string[];
  variants: string[];
  specSheetUrl?: string;
  status: "pending" | "approved" | "rejected" | "inactive";
  submittedBy?: { name: string; email?: string } | null;
  activeUsers: number;
  createdAt: string;
};
export type ProductDetail = ProductRow & {
  reviews: { average: number; count: number; tags: { tag: string; count: number }[] };
};

export type Poll = {
  _id: string;
  question: string;
  audience?: string; // missing on polls made before audiences existed
  status: "active" | "scheduled" | "closed";
  options: { _id: string; label: string; votes: number; percentage: number }[];
  totalVotes: number;
  startAt?: string;
  endAt?: string;
  createdAt: string;
};
export type PollResult = Poll & {
  breakdown: { active: number; future: number; pioneer: number };
};

export type SupportGroup = {
  _id: string;
  title: string;
  description: string;
  audience: "active" | "future";
  postCount: number;
  isActive?: boolean;
};

export type Meetup = {
  _id: string;
  host?: Person | null;
  title: string;
  description?: string;
  venue: string;
  startAt: string;
  endAt?: string;
  cover?: string;
  participantCount: number;
  status: "pending" | "approved" | "rejected";
};
export type MeetupDetail = Meetup & { participants: (Person | null)[] };

export type Report = {
  _id: string;
  reporter?: Person | null;
  targetType: "post" | "comment" | "user" | "review";
  targetId: string;
  target?: { title?: string; body?: string; comment?: string; name?: string } | null;
  owner?: Person | null;
  reason: string;
  details?: string;
  status: "pending" | "resolved" | "dismissed";
  createdAt: string;
};

export type ContactMessage = {
  _id: string;
  user?: Person | null;
  type: "bug" | "suggestion" | "idea";
  message: string;
  attachmentCount: number;
  status: "unread" | "read" | "resolved";
  resolvedBy?: { name: string } | null;
  resolvedAt?: string;
  createdAt: string;
};

export type Broadcast = {
  _id: string;
  title: string;
  body: string;
  audience: string;
  sendAt: string;
  status: "scheduled" | "sending" | "sent";
  recipientCount: number;
};

export type Activity = {
  type: "verification" | "contact" | "subscription" | "report" | "pioneer" | "user";
  title: string;
  subtitle: string;
  refId: string;
  createdAt: string;
};

export type DashboardStats = {
  users: { total: number; active: number; future: number; newThisWeek: number };
  pioneers: { total: number; subscribed: number };
  pending: {
    verifications: number;
    pioneers: number;
    products: number;
    reports: number;
    contacts: number;
    meetups: number;
  };
  subscriptions: SubscriptionStats;
  activity: Activity[];
};

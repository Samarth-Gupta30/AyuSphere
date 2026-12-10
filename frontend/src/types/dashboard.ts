export interface DashboardData {
  trial: {
    id: string;
    trialCode: string;
    title: string;
    status: string;
    targetParticipants: number;
    recruitmentTarget: number;
    startDate: string;
    createdAt: string;
  };

  overview: {
    sites: number;
    participants: number;
    visits: number;
    milestones: number;
    monitoringVisits: number;
    protocolDeviations: number;
    dataQueries: number;
    safetyEvents: number;
  };

  recruitment: {
    target: number;
    enrolled: number;
    completed: number;
    withdrawn: number;
    percentage: number;
  };

  participants: {
    total: number;
    byStatus: Record<string, number>;
  };

  visits: {
    total: number;
    byStatus: Record<string, number>;
    overdue: number;
  };

  milestones: {
    total: number;
    byStatus: Record<string, number>;
    overdue: number;
  };

  monitoring: {
    total: number;
    byStatus: Record<string, number>;
  };

  protocolDeviations: {
    total: number;
    open: number;
    byStatus: Record<string, number>;
    bySeverity: Record<string, number>;
  };

  dataQueries: {
    total: number;
    open: number;
    byStatus: Record<string, number>;
    byPriority: Record<string, number>;
  };

  safetyEvents: {
    total: number;
    open: number;
    serious: number;
    byStatus: Record<string, number>;
    bySeverity: Record<string, number>;
  };

  sites: {
    siteId: string;
    name: string;
    city: string;
    status: string;
    participants: number;
    monitoringVisits: number;
    protocolDeviations: number;
    dataQueries: number;
    safetyEvents: number;
  }[];

  generatedAt: string;
}


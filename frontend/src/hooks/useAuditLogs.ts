import { useQuery } from "@tanstack/react-query";
import {
  getAuditLogs,
  type GetAuditLogsParams,
} from "../api/auditLog.api";

export const useAuditLogs = (
  params?: GetAuditLogsParams
) => {
  return useQuery({
    queryKey: ["audit-logs", params],
    queryFn: () => getAuditLogs(params),
  });
};
export const ROLES = {
  ADMIN: 'admin',
  SUPER_ADMIN: 'super admin',
  OPERATIONS: 'operations',
  FINANCE: 'finance',
  GRIEVANCE: 'grievance',
  DATA_MANAGER: 'data manager',
  SALES: 'sales',
  //SALES_ADMIN: 'sales admin',
  //OPERATIONS_ADMIN: 'operations admin',
  //RELATIONSHIP_MANAGER: 'relationship manager',
  //INTERVIEWER: 'interviewer',
};

export const roleBasedRoutes: Record<string, string[]> = {
  [ROLES.SUPER_ADMIN]: ["dashboard", "salesDashboard", "financeDashboard", "grievanceDashboard", "operationsDashboard", "admin", "talent", "onboardIncompleteTalents", "onboardCompleteTalents", "company", "onboardCompleteCompany", "onboardIncompleteCompany", "teams", "projects", "roles", "skills", "cities", "degrees", "countries", "languages", "universities", "timeZones", "designation", "specialization", "blogs", "blogCategories", "tickets", "paymentRequests", "allTransactions", "payInTransactions", "payOutTransactions", "genericForms", "hireTalentForms", "assessments"],
  [ROLES.ADMIN]: ["dashboard", "salesDashboard", "financeDashboard", "grievanceDashboard", "operationsDashboard", "admin", "talent", "onboardIncompleteTalents", "onboardCompleteTalents", "company", "onboardCompleteCompany", "onboardIncompleteCompany", "teams", "projects", "roles", "skills", "cities", "degrees", "countries", "languages", "universities", "timeZones", "designation", "specialization", "blogs", "blogCategories", "tickets", "paymentRequests", "allTransactions", "payInTransactions", "payOutTransactions", "genericForms", "hireTalentForms", "assessments",],
  [ROLES.DATA_MANAGER]: ["dashboard", "roles", "skills", "cities", "degrees", "countries", "languages", "universities", "timeZones", "designation", "specialization", "assessments"],
  [ROLES.OPERATIONS]: ["dashboard", "operationsDashboard", "talent", "onboardIncompleteTalents", "onboardCompleteTalents", "company", "onboardCompleteCompany", "onboardIncompleteCompany", "teams", "projects", "tickets", "genericForms", "hireTalentForms"],
  [ROLES.SALES]: ["dashboard", "salesDashboard", "talent", "onboardIncompleteTalents", "onboardCompleteTalents", "company", "onboardCompleteCompany", "onboardIncompleteCompany", "genericForms", "hireTalentForms"],
  [ROLES.FINANCE]: ["dashboard", "financeDashboard", "paymentRequests", "allTransactions", "payInTransactions", "payOutTransactions"],
  [ROLES.GRIEVANCE]: ["dashboard", "grievanceDashboard", "tickets"],
};
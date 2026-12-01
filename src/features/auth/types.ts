export type AppRole = "ADMIN" | "USER" | "SHIPPER";

export type AppIdentity = {
  accountId: number;
  email: string;
  role: AppRole;
  fullName: string;
  accountStatus: string;
};

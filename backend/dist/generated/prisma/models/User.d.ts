import type * as runtime from "@prisma/client/runtime/client";
import type * as $Enums from "../enums.js";
import type * as Prisma from "../internal/prismaNamespace.js";
export type UserModel = runtime.Types.Result.DefaultSelection<Prisma.$UserPayload>;
export type AggregateUser = {
    _count: UserCountAggregateOutputType | null;
    _avg: UserAvgAggregateOutputType | null;
    _sum: UserSumAggregateOutputType | null;
    _min: UserMinAggregateOutputType | null;
    _max: UserMaxAggregateOutputType | null;
};
export type UserAvgAggregateOutputType = {
    tokenVersion: number | null;
};
export type UserSumAggregateOutputType = {
    tokenVersion: number | null;
};
export type UserMinAggregateOutputType = {
    id: string | null;
    email: string | null;
    password: string | null;
    fullName: string | null;
    role: $Enums.Role | null;
    isActive: boolean | null;
    tokenVersion: number | null;
    createdAt: Date | null;
    updatedAt: Date | null;
};
export type UserMaxAggregateOutputType = {
    id: string | null;
    email: string | null;
    password: string | null;
    fullName: string | null;
    role: $Enums.Role | null;
    isActive: boolean | null;
    tokenVersion: number | null;
    createdAt: Date | null;
    updatedAt: Date | null;
};
export type UserCountAggregateOutputType = {
    id: number;
    email: number;
    password: number;
    fullName: number;
    role: number;
    isActive: number;
    tokenVersion: number;
    createdAt: number;
    updatedAt: number;
    _all: number;
};
export type UserAvgAggregateInputType = {
    tokenVersion?: true;
};
export type UserSumAggregateInputType = {
    tokenVersion?: true;
};
export type UserMinAggregateInputType = {
    id?: true;
    email?: true;
    password?: true;
    fullName?: true;
    role?: true;
    isActive?: true;
    tokenVersion?: true;
    createdAt?: true;
    updatedAt?: true;
};
export type UserMaxAggregateInputType = {
    id?: true;
    email?: true;
    password?: true;
    fullName?: true;
    role?: true;
    isActive?: true;
    tokenVersion?: true;
    createdAt?: true;
    updatedAt?: true;
};
export type UserCountAggregateInputType = {
    id?: true;
    email?: true;
    password?: true;
    fullName?: true;
    role?: true;
    isActive?: true;
    tokenVersion?: true;
    createdAt?: true;
    updatedAt?: true;
    _all?: true;
};
export type UserAggregateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.UserWhereInput;
    orderBy?: Prisma.UserOrderByWithRelationInput | Prisma.UserOrderByWithRelationInput[];
    cursor?: Prisma.UserWhereUniqueInput;
    take?: number;
    skip?: number;
    _count?: true | UserCountAggregateInputType;
    _avg?: UserAvgAggregateInputType;
    _sum?: UserSumAggregateInputType;
    _min?: UserMinAggregateInputType;
    _max?: UserMaxAggregateInputType;
};
export type GetUserAggregateType<T extends UserAggregateArgs> = {
    [P in keyof T & keyof AggregateUser]: P extends '_count' | 'count' ? T[P] extends true ? number : Prisma.GetScalarType<T[P], AggregateUser[P]> : Prisma.GetScalarType<T[P], AggregateUser[P]>;
};
export type UserGroupByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.UserWhereInput;
    orderBy?: Prisma.UserOrderByWithAggregationInput | Prisma.UserOrderByWithAggregationInput[];
    by: Prisma.UserScalarFieldEnum[] | Prisma.UserScalarFieldEnum;
    having?: Prisma.UserScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: UserCountAggregateInputType | true;
    _avg?: UserAvgAggregateInputType;
    _sum?: UserSumAggregateInputType;
    _min?: UserMinAggregateInputType;
    _max?: UserMaxAggregateInputType;
};
export type UserGroupByOutputType = {
    id: string;
    email: string;
    password: string;
    fullName: string;
    role: $Enums.Role;
    isActive: boolean;
    tokenVersion: number;
    createdAt: Date;
    updatedAt: Date;
    _count: UserCountAggregateOutputType | null;
    _avg: UserAvgAggregateOutputType | null;
    _sum: UserSumAggregateOutputType | null;
    _min: UserMinAggregateOutputType | null;
    _max: UserMaxAggregateOutputType | null;
};
export type GetUserGroupByPayload<T extends UserGroupByArgs> = Prisma.PrismaPromise<Array<Prisma.PickEnumerable<UserGroupByOutputType, T['by']> & {
    [P in ((keyof T) & (keyof UserGroupByOutputType))]: P extends '_count' ? T[P] extends boolean ? number : Prisma.GetScalarType<T[P], UserGroupByOutputType[P]> : Prisma.GetScalarType<T[P], UserGroupByOutputType[P]>;
}>>;
export type UserWhereInput = {
    AND?: Prisma.UserWhereInput | Prisma.UserWhereInput[];
    OR?: Prisma.UserWhereInput[];
    NOT?: Prisma.UserWhereInput | Prisma.UserWhereInput[];
    id?: Prisma.StringFilter<"User"> | string;
    email?: Prisma.StringFilter<"User"> | string;
    password?: Prisma.StringFilter<"User"> | string;
    fullName?: Prisma.StringFilter<"User"> | string;
    role?: Prisma.EnumRoleFilter<"User"> | $Enums.Role;
    isActive?: Prisma.BoolFilter<"User"> | boolean;
    tokenVersion?: Prisma.IntFilter<"User"> | number;
    createdAt?: Prisma.DateTimeFilter<"User"> | Date | string;
    updatedAt?: Prisma.DateTimeFilter<"User"> | Date | string;
    assignedClients?: Prisma.ClientListRelationFilter;
    quotations?: Prisma.QuotationListRelationFilter;
    approvedContracts?: Prisma.ContractListRelationFilter;
    assignedProjects?: Prisma.ProjectListRelationFilter;
    projectLogs?: Prisma.ProjectLogListRelationFilter;
    submittedExpenses?: Prisma.ExpenseListRelationFilter;
    approvedExpenses?: Prisma.ExpenseListRelationFilter;
    verifiedPayments?: Prisma.PaymentListRelationFilter;
    auditLogs?: Prisma.AuditLogListRelationFilter;
    refreshTokens?: Prisma.RefreshTokenListRelationFilter;
};
export type UserOrderByWithRelationInput = {
    id?: Prisma.SortOrder;
    email?: Prisma.SortOrder;
    password?: Prisma.SortOrder;
    fullName?: Prisma.SortOrder;
    role?: Prisma.SortOrder;
    isActive?: Prisma.SortOrder;
    tokenVersion?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
    assignedClients?: Prisma.ClientOrderByRelationAggregateInput;
    quotations?: Prisma.QuotationOrderByRelationAggregateInput;
    approvedContracts?: Prisma.ContractOrderByRelationAggregateInput;
    assignedProjects?: Prisma.ProjectOrderByRelationAggregateInput;
    projectLogs?: Prisma.ProjectLogOrderByRelationAggregateInput;
    submittedExpenses?: Prisma.ExpenseOrderByRelationAggregateInput;
    approvedExpenses?: Prisma.ExpenseOrderByRelationAggregateInput;
    verifiedPayments?: Prisma.PaymentOrderByRelationAggregateInput;
    auditLogs?: Prisma.AuditLogOrderByRelationAggregateInput;
    refreshTokens?: Prisma.RefreshTokenOrderByRelationAggregateInput;
};
export type UserWhereUniqueInput = Prisma.AtLeast<{
    id?: string;
    email?: string;
    AND?: Prisma.UserWhereInput | Prisma.UserWhereInput[];
    OR?: Prisma.UserWhereInput[];
    NOT?: Prisma.UserWhereInput | Prisma.UserWhereInput[];
    password?: Prisma.StringFilter<"User"> | string;
    fullName?: Prisma.StringFilter<"User"> | string;
    role?: Prisma.EnumRoleFilter<"User"> | $Enums.Role;
    isActive?: Prisma.BoolFilter<"User"> | boolean;
    tokenVersion?: Prisma.IntFilter<"User"> | number;
    createdAt?: Prisma.DateTimeFilter<"User"> | Date | string;
    updatedAt?: Prisma.DateTimeFilter<"User"> | Date | string;
    assignedClients?: Prisma.ClientListRelationFilter;
    quotations?: Prisma.QuotationListRelationFilter;
    approvedContracts?: Prisma.ContractListRelationFilter;
    assignedProjects?: Prisma.ProjectListRelationFilter;
    projectLogs?: Prisma.ProjectLogListRelationFilter;
    submittedExpenses?: Prisma.ExpenseListRelationFilter;
    approvedExpenses?: Prisma.ExpenseListRelationFilter;
    verifiedPayments?: Prisma.PaymentListRelationFilter;
    auditLogs?: Prisma.AuditLogListRelationFilter;
    refreshTokens?: Prisma.RefreshTokenListRelationFilter;
}, "id" | "email">;
export type UserOrderByWithAggregationInput = {
    id?: Prisma.SortOrder;
    email?: Prisma.SortOrder;
    password?: Prisma.SortOrder;
    fullName?: Prisma.SortOrder;
    role?: Prisma.SortOrder;
    isActive?: Prisma.SortOrder;
    tokenVersion?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
    _count?: Prisma.UserCountOrderByAggregateInput;
    _avg?: Prisma.UserAvgOrderByAggregateInput;
    _max?: Prisma.UserMaxOrderByAggregateInput;
    _min?: Prisma.UserMinOrderByAggregateInput;
    _sum?: Prisma.UserSumOrderByAggregateInput;
};
export type UserScalarWhereWithAggregatesInput = {
    AND?: Prisma.UserScalarWhereWithAggregatesInput | Prisma.UserScalarWhereWithAggregatesInput[];
    OR?: Prisma.UserScalarWhereWithAggregatesInput[];
    NOT?: Prisma.UserScalarWhereWithAggregatesInput | Prisma.UserScalarWhereWithAggregatesInput[];
    id?: Prisma.StringWithAggregatesFilter<"User"> | string;
    email?: Prisma.StringWithAggregatesFilter<"User"> | string;
    password?: Prisma.StringWithAggregatesFilter<"User"> | string;
    fullName?: Prisma.StringWithAggregatesFilter<"User"> | string;
    role?: Prisma.EnumRoleWithAggregatesFilter<"User"> | $Enums.Role;
    isActive?: Prisma.BoolWithAggregatesFilter<"User"> | boolean;
    tokenVersion?: Prisma.IntWithAggregatesFilter<"User"> | number;
    createdAt?: Prisma.DateTimeWithAggregatesFilter<"User"> | Date | string;
    updatedAt?: Prisma.DateTimeWithAggregatesFilter<"User"> | Date | string;
};
export type UserCreateInput = {
    id?: string;
    email: string;
    password: string;
    fullName: string;
    role: $Enums.Role;
    isActive?: boolean;
    tokenVersion?: number;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    assignedClients?: Prisma.ClientCreateNestedManyWithoutAssignedSalesInput;
    quotations?: Prisma.QuotationCreateNestedManyWithoutSalesInput;
    approvedContracts?: Prisma.ContractCreateNestedManyWithoutApprovedByInput;
    assignedProjects?: Prisma.ProjectCreateNestedManyWithoutFieldLeadInput;
    projectLogs?: Prisma.ProjectLogCreateNestedManyWithoutFieldStaffInput;
    submittedExpenses?: Prisma.ExpenseCreateNestedManyWithoutSubmittedByInput;
    approvedExpenses?: Prisma.ExpenseCreateNestedManyWithoutApprovedByInput;
    verifiedPayments?: Prisma.PaymentCreateNestedManyWithoutVerifiedByInput;
    auditLogs?: Prisma.AuditLogCreateNestedManyWithoutUserInput;
    refreshTokens?: Prisma.RefreshTokenCreateNestedManyWithoutUserInput;
};
export type UserUncheckedCreateInput = {
    id?: string;
    email: string;
    password: string;
    fullName: string;
    role: $Enums.Role;
    isActive?: boolean;
    tokenVersion?: number;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    assignedClients?: Prisma.ClientUncheckedCreateNestedManyWithoutAssignedSalesInput;
    quotations?: Prisma.QuotationUncheckedCreateNestedManyWithoutSalesInput;
    approvedContracts?: Prisma.ContractUncheckedCreateNestedManyWithoutApprovedByInput;
    assignedProjects?: Prisma.ProjectUncheckedCreateNestedManyWithoutFieldLeadInput;
    projectLogs?: Prisma.ProjectLogUncheckedCreateNestedManyWithoutFieldStaffInput;
    submittedExpenses?: Prisma.ExpenseUncheckedCreateNestedManyWithoutSubmittedByInput;
    approvedExpenses?: Prisma.ExpenseUncheckedCreateNestedManyWithoutApprovedByInput;
    verifiedPayments?: Prisma.PaymentUncheckedCreateNestedManyWithoutVerifiedByInput;
    auditLogs?: Prisma.AuditLogUncheckedCreateNestedManyWithoutUserInput;
    refreshTokens?: Prisma.RefreshTokenUncheckedCreateNestedManyWithoutUserInput;
};
export type UserUpdateInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    email?: Prisma.StringFieldUpdateOperationsInput | string;
    password?: Prisma.StringFieldUpdateOperationsInput | string;
    fullName?: Prisma.StringFieldUpdateOperationsInput | string;
    role?: Prisma.EnumRoleFieldUpdateOperationsInput | $Enums.Role;
    isActive?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    tokenVersion?: Prisma.IntFieldUpdateOperationsInput | number;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    assignedClients?: Prisma.ClientUpdateManyWithoutAssignedSalesNestedInput;
    quotations?: Prisma.QuotationUpdateManyWithoutSalesNestedInput;
    approvedContracts?: Prisma.ContractUpdateManyWithoutApprovedByNestedInput;
    assignedProjects?: Prisma.ProjectUpdateManyWithoutFieldLeadNestedInput;
    projectLogs?: Prisma.ProjectLogUpdateManyWithoutFieldStaffNestedInput;
    submittedExpenses?: Prisma.ExpenseUpdateManyWithoutSubmittedByNestedInput;
    approvedExpenses?: Prisma.ExpenseUpdateManyWithoutApprovedByNestedInput;
    verifiedPayments?: Prisma.PaymentUpdateManyWithoutVerifiedByNestedInput;
    auditLogs?: Prisma.AuditLogUpdateManyWithoutUserNestedInput;
    refreshTokens?: Prisma.RefreshTokenUpdateManyWithoutUserNestedInput;
};
export type UserUncheckedUpdateInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    email?: Prisma.StringFieldUpdateOperationsInput | string;
    password?: Prisma.StringFieldUpdateOperationsInput | string;
    fullName?: Prisma.StringFieldUpdateOperationsInput | string;
    role?: Prisma.EnumRoleFieldUpdateOperationsInput | $Enums.Role;
    isActive?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    tokenVersion?: Prisma.IntFieldUpdateOperationsInput | number;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    assignedClients?: Prisma.ClientUncheckedUpdateManyWithoutAssignedSalesNestedInput;
    quotations?: Prisma.QuotationUncheckedUpdateManyWithoutSalesNestedInput;
    approvedContracts?: Prisma.ContractUncheckedUpdateManyWithoutApprovedByNestedInput;
    assignedProjects?: Prisma.ProjectUncheckedUpdateManyWithoutFieldLeadNestedInput;
    projectLogs?: Prisma.ProjectLogUncheckedUpdateManyWithoutFieldStaffNestedInput;
    submittedExpenses?: Prisma.ExpenseUncheckedUpdateManyWithoutSubmittedByNestedInput;
    approvedExpenses?: Prisma.ExpenseUncheckedUpdateManyWithoutApprovedByNestedInput;
    verifiedPayments?: Prisma.PaymentUncheckedUpdateManyWithoutVerifiedByNestedInput;
    auditLogs?: Prisma.AuditLogUncheckedUpdateManyWithoutUserNestedInput;
    refreshTokens?: Prisma.RefreshTokenUncheckedUpdateManyWithoutUserNestedInput;
};
export type UserCreateManyInput = {
    id?: string;
    email: string;
    password: string;
    fullName: string;
    role: $Enums.Role;
    isActive?: boolean;
    tokenVersion?: number;
    createdAt?: Date | string;
    updatedAt?: Date | string;
};
export type UserUpdateManyMutationInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    email?: Prisma.StringFieldUpdateOperationsInput | string;
    password?: Prisma.StringFieldUpdateOperationsInput | string;
    fullName?: Prisma.StringFieldUpdateOperationsInput | string;
    role?: Prisma.EnumRoleFieldUpdateOperationsInput | $Enums.Role;
    isActive?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    tokenVersion?: Prisma.IntFieldUpdateOperationsInput | number;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type UserUncheckedUpdateManyInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    email?: Prisma.StringFieldUpdateOperationsInput | string;
    password?: Prisma.StringFieldUpdateOperationsInput | string;
    fullName?: Prisma.StringFieldUpdateOperationsInput | string;
    role?: Prisma.EnumRoleFieldUpdateOperationsInput | $Enums.Role;
    isActive?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    tokenVersion?: Prisma.IntFieldUpdateOperationsInput | number;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type UserCountOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    email?: Prisma.SortOrder;
    password?: Prisma.SortOrder;
    fullName?: Prisma.SortOrder;
    role?: Prisma.SortOrder;
    isActive?: Prisma.SortOrder;
    tokenVersion?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
};
export type UserAvgOrderByAggregateInput = {
    tokenVersion?: Prisma.SortOrder;
};
export type UserMaxOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    email?: Prisma.SortOrder;
    password?: Prisma.SortOrder;
    fullName?: Prisma.SortOrder;
    role?: Prisma.SortOrder;
    isActive?: Prisma.SortOrder;
    tokenVersion?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
};
export type UserMinOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    email?: Prisma.SortOrder;
    password?: Prisma.SortOrder;
    fullName?: Prisma.SortOrder;
    role?: Prisma.SortOrder;
    isActive?: Prisma.SortOrder;
    tokenVersion?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
};
export type UserSumOrderByAggregateInput = {
    tokenVersion?: Prisma.SortOrder;
};
export type UserScalarRelationFilter = {
    is?: Prisma.UserWhereInput;
    isNot?: Prisma.UserWhereInput;
};
export type UserNullableScalarRelationFilter = {
    is?: Prisma.UserWhereInput | null;
    isNot?: Prisma.UserWhereInput | null;
};
export type StringFieldUpdateOperationsInput = {
    set?: string;
};
export type EnumRoleFieldUpdateOperationsInput = {
    set?: $Enums.Role;
};
export type BoolFieldUpdateOperationsInput = {
    set?: boolean;
};
export type IntFieldUpdateOperationsInput = {
    set?: number;
    increment?: number;
    decrement?: number;
    multiply?: number;
    divide?: number;
};
export type DateTimeFieldUpdateOperationsInput = {
    set?: Date | string;
};
export type UserCreateNestedOneWithoutAssignedClientsInput = {
    create?: Prisma.XOR<Prisma.UserCreateWithoutAssignedClientsInput, Prisma.UserUncheckedCreateWithoutAssignedClientsInput>;
    connectOrCreate?: Prisma.UserCreateOrConnectWithoutAssignedClientsInput;
    connect?: Prisma.UserWhereUniqueInput;
};
export type UserUpdateOneRequiredWithoutAssignedClientsNestedInput = {
    create?: Prisma.XOR<Prisma.UserCreateWithoutAssignedClientsInput, Prisma.UserUncheckedCreateWithoutAssignedClientsInput>;
    connectOrCreate?: Prisma.UserCreateOrConnectWithoutAssignedClientsInput;
    upsert?: Prisma.UserUpsertWithoutAssignedClientsInput;
    connect?: Prisma.UserWhereUniqueInput;
    update?: Prisma.XOR<Prisma.XOR<Prisma.UserUpdateToOneWithWhereWithoutAssignedClientsInput, Prisma.UserUpdateWithoutAssignedClientsInput>, Prisma.UserUncheckedUpdateWithoutAssignedClientsInput>;
};
export type UserCreateNestedOneWithoutQuotationsInput = {
    create?: Prisma.XOR<Prisma.UserCreateWithoutQuotationsInput, Prisma.UserUncheckedCreateWithoutQuotationsInput>;
    connectOrCreate?: Prisma.UserCreateOrConnectWithoutQuotationsInput;
    connect?: Prisma.UserWhereUniqueInput;
};
export type UserUpdateOneRequiredWithoutQuotationsNestedInput = {
    create?: Prisma.XOR<Prisma.UserCreateWithoutQuotationsInput, Prisma.UserUncheckedCreateWithoutQuotationsInput>;
    connectOrCreate?: Prisma.UserCreateOrConnectWithoutQuotationsInput;
    upsert?: Prisma.UserUpsertWithoutQuotationsInput;
    connect?: Prisma.UserWhereUniqueInput;
    update?: Prisma.XOR<Prisma.XOR<Prisma.UserUpdateToOneWithWhereWithoutQuotationsInput, Prisma.UserUpdateWithoutQuotationsInput>, Prisma.UserUncheckedUpdateWithoutQuotationsInput>;
};
export type UserCreateNestedOneWithoutApprovedContractsInput = {
    create?: Prisma.XOR<Prisma.UserCreateWithoutApprovedContractsInput, Prisma.UserUncheckedCreateWithoutApprovedContractsInput>;
    connectOrCreate?: Prisma.UserCreateOrConnectWithoutApprovedContractsInput;
    connect?: Prisma.UserWhereUniqueInput;
};
export type UserUpdateOneWithoutApprovedContractsNestedInput = {
    create?: Prisma.XOR<Prisma.UserCreateWithoutApprovedContractsInput, Prisma.UserUncheckedCreateWithoutApprovedContractsInput>;
    connectOrCreate?: Prisma.UserCreateOrConnectWithoutApprovedContractsInput;
    upsert?: Prisma.UserUpsertWithoutApprovedContractsInput;
    disconnect?: Prisma.UserWhereInput | boolean;
    delete?: Prisma.UserWhereInput | boolean;
    connect?: Prisma.UserWhereUniqueInput;
    update?: Prisma.XOR<Prisma.XOR<Prisma.UserUpdateToOneWithWhereWithoutApprovedContractsInput, Prisma.UserUpdateWithoutApprovedContractsInput>, Prisma.UserUncheckedUpdateWithoutApprovedContractsInput>;
};
export type UserCreateNestedOneWithoutAssignedProjectsInput = {
    create?: Prisma.XOR<Prisma.UserCreateWithoutAssignedProjectsInput, Prisma.UserUncheckedCreateWithoutAssignedProjectsInput>;
    connectOrCreate?: Prisma.UserCreateOrConnectWithoutAssignedProjectsInput;
    connect?: Prisma.UserWhereUniqueInput;
};
export type UserUpdateOneWithoutAssignedProjectsNestedInput = {
    create?: Prisma.XOR<Prisma.UserCreateWithoutAssignedProjectsInput, Prisma.UserUncheckedCreateWithoutAssignedProjectsInput>;
    connectOrCreate?: Prisma.UserCreateOrConnectWithoutAssignedProjectsInput;
    upsert?: Prisma.UserUpsertWithoutAssignedProjectsInput;
    disconnect?: Prisma.UserWhereInput | boolean;
    delete?: Prisma.UserWhereInput | boolean;
    connect?: Prisma.UserWhereUniqueInput;
    update?: Prisma.XOR<Prisma.XOR<Prisma.UserUpdateToOneWithWhereWithoutAssignedProjectsInput, Prisma.UserUpdateWithoutAssignedProjectsInput>, Prisma.UserUncheckedUpdateWithoutAssignedProjectsInput>;
};
export type UserCreateNestedOneWithoutProjectLogsInput = {
    create?: Prisma.XOR<Prisma.UserCreateWithoutProjectLogsInput, Prisma.UserUncheckedCreateWithoutProjectLogsInput>;
    connectOrCreate?: Prisma.UserCreateOrConnectWithoutProjectLogsInput;
    connect?: Prisma.UserWhereUniqueInput;
};
export type UserUpdateOneRequiredWithoutProjectLogsNestedInput = {
    create?: Prisma.XOR<Prisma.UserCreateWithoutProjectLogsInput, Prisma.UserUncheckedCreateWithoutProjectLogsInput>;
    connectOrCreate?: Prisma.UserCreateOrConnectWithoutProjectLogsInput;
    upsert?: Prisma.UserUpsertWithoutProjectLogsInput;
    connect?: Prisma.UserWhereUniqueInput;
    update?: Prisma.XOR<Prisma.XOR<Prisma.UserUpdateToOneWithWhereWithoutProjectLogsInput, Prisma.UserUpdateWithoutProjectLogsInput>, Prisma.UserUncheckedUpdateWithoutProjectLogsInput>;
};
export type UserCreateNestedOneWithoutSubmittedExpensesInput = {
    create?: Prisma.XOR<Prisma.UserCreateWithoutSubmittedExpensesInput, Prisma.UserUncheckedCreateWithoutSubmittedExpensesInput>;
    connectOrCreate?: Prisma.UserCreateOrConnectWithoutSubmittedExpensesInput;
    connect?: Prisma.UserWhereUniqueInput;
};
export type UserCreateNestedOneWithoutApprovedExpensesInput = {
    create?: Prisma.XOR<Prisma.UserCreateWithoutApprovedExpensesInput, Prisma.UserUncheckedCreateWithoutApprovedExpensesInput>;
    connectOrCreate?: Prisma.UserCreateOrConnectWithoutApprovedExpensesInput;
    connect?: Prisma.UserWhereUniqueInput;
};
export type UserUpdateOneRequiredWithoutSubmittedExpensesNestedInput = {
    create?: Prisma.XOR<Prisma.UserCreateWithoutSubmittedExpensesInput, Prisma.UserUncheckedCreateWithoutSubmittedExpensesInput>;
    connectOrCreate?: Prisma.UserCreateOrConnectWithoutSubmittedExpensesInput;
    upsert?: Prisma.UserUpsertWithoutSubmittedExpensesInput;
    connect?: Prisma.UserWhereUniqueInput;
    update?: Prisma.XOR<Prisma.XOR<Prisma.UserUpdateToOneWithWhereWithoutSubmittedExpensesInput, Prisma.UserUpdateWithoutSubmittedExpensesInput>, Prisma.UserUncheckedUpdateWithoutSubmittedExpensesInput>;
};
export type UserUpdateOneWithoutApprovedExpensesNestedInput = {
    create?: Prisma.XOR<Prisma.UserCreateWithoutApprovedExpensesInput, Prisma.UserUncheckedCreateWithoutApprovedExpensesInput>;
    connectOrCreate?: Prisma.UserCreateOrConnectWithoutApprovedExpensesInput;
    upsert?: Prisma.UserUpsertWithoutApprovedExpensesInput;
    disconnect?: Prisma.UserWhereInput | boolean;
    delete?: Prisma.UserWhereInput | boolean;
    connect?: Prisma.UserWhereUniqueInput;
    update?: Prisma.XOR<Prisma.XOR<Prisma.UserUpdateToOneWithWhereWithoutApprovedExpensesInput, Prisma.UserUpdateWithoutApprovedExpensesInput>, Prisma.UserUncheckedUpdateWithoutApprovedExpensesInput>;
};
export type UserCreateNestedOneWithoutVerifiedPaymentsInput = {
    create?: Prisma.XOR<Prisma.UserCreateWithoutVerifiedPaymentsInput, Prisma.UserUncheckedCreateWithoutVerifiedPaymentsInput>;
    connectOrCreate?: Prisma.UserCreateOrConnectWithoutVerifiedPaymentsInput;
    connect?: Prisma.UserWhereUniqueInput;
};
export type UserUpdateOneRequiredWithoutVerifiedPaymentsNestedInput = {
    create?: Prisma.XOR<Prisma.UserCreateWithoutVerifiedPaymentsInput, Prisma.UserUncheckedCreateWithoutVerifiedPaymentsInput>;
    connectOrCreate?: Prisma.UserCreateOrConnectWithoutVerifiedPaymentsInput;
    upsert?: Prisma.UserUpsertWithoutVerifiedPaymentsInput;
    connect?: Prisma.UserWhereUniqueInput;
    update?: Prisma.XOR<Prisma.XOR<Prisma.UserUpdateToOneWithWhereWithoutVerifiedPaymentsInput, Prisma.UserUpdateWithoutVerifiedPaymentsInput>, Prisma.UserUncheckedUpdateWithoutVerifiedPaymentsInput>;
};
export type UserCreateNestedOneWithoutAuditLogsInput = {
    create?: Prisma.XOR<Prisma.UserCreateWithoutAuditLogsInput, Prisma.UserUncheckedCreateWithoutAuditLogsInput>;
    connectOrCreate?: Prisma.UserCreateOrConnectWithoutAuditLogsInput;
    connect?: Prisma.UserWhereUniqueInput;
};
export type UserUpdateOneRequiredWithoutAuditLogsNestedInput = {
    create?: Prisma.XOR<Prisma.UserCreateWithoutAuditLogsInput, Prisma.UserUncheckedCreateWithoutAuditLogsInput>;
    connectOrCreate?: Prisma.UserCreateOrConnectWithoutAuditLogsInput;
    upsert?: Prisma.UserUpsertWithoutAuditLogsInput;
    connect?: Prisma.UserWhereUniqueInput;
    update?: Prisma.XOR<Prisma.XOR<Prisma.UserUpdateToOneWithWhereWithoutAuditLogsInput, Prisma.UserUpdateWithoutAuditLogsInput>, Prisma.UserUncheckedUpdateWithoutAuditLogsInput>;
};
export type UserCreateNestedOneWithoutRefreshTokensInput = {
    create?: Prisma.XOR<Prisma.UserCreateWithoutRefreshTokensInput, Prisma.UserUncheckedCreateWithoutRefreshTokensInput>;
    connectOrCreate?: Prisma.UserCreateOrConnectWithoutRefreshTokensInput;
    connect?: Prisma.UserWhereUniqueInput;
};
export type UserUpdateOneRequiredWithoutRefreshTokensNestedInput = {
    create?: Prisma.XOR<Prisma.UserCreateWithoutRefreshTokensInput, Prisma.UserUncheckedCreateWithoutRefreshTokensInput>;
    connectOrCreate?: Prisma.UserCreateOrConnectWithoutRefreshTokensInput;
    upsert?: Prisma.UserUpsertWithoutRefreshTokensInput;
    connect?: Prisma.UserWhereUniqueInput;
    update?: Prisma.XOR<Prisma.XOR<Prisma.UserUpdateToOneWithWhereWithoutRefreshTokensInput, Prisma.UserUpdateWithoutRefreshTokensInput>, Prisma.UserUncheckedUpdateWithoutRefreshTokensInput>;
};
export type UserCreateWithoutAssignedClientsInput = {
    id?: string;
    email: string;
    password: string;
    fullName: string;
    role: $Enums.Role;
    isActive?: boolean;
    tokenVersion?: number;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    quotations?: Prisma.QuotationCreateNestedManyWithoutSalesInput;
    approvedContracts?: Prisma.ContractCreateNestedManyWithoutApprovedByInput;
    assignedProjects?: Prisma.ProjectCreateNestedManyWithoutFieldLeadInput;
    projectLogs?: Prisma.ProjectLogCreateNestedManyWithoutFieldStaffInput;
    submittedExpenses?: Prisma.ExpenseCreateNestedManyWithoutSubmittedByInput;
    approvedExpenses?: Prisma.ExpenseCreateNestedManyWithoutApprovedByInput;
    verifiedPayments?: Prisma.PaymentCreateNestedManyWithoutVerifiedByInput;
    auditLogs?: Prisma.AuditLogCreateNestedManyWithoutUserInput;
    refreshTokens?: Prisma.RefreshTokenCreateNestedManyWithoutUserInput;
};
export type UserUncheckedCreateWithoutAssignedClientsInput = {
    id?: string;
    email: string;
    password: string;
    fullName: string;
    role: $Enums.Role;
    isActive?: boolean;
    tokenVersion?: number;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    quotations?: Prisma.QuotationUncheckedCreateNestedManyWithoutSalesInput;
    approvedContracts?: Prisma.ContractUncheckedCreateNestedManyWithoutApprovedByInput;
    assignedProjects?: Prisma.ProjectUncheckedCreateNestedManyWithoutFieldLeadInput;
    projectLogs?: Prisma.ProjectLogUncheckedCreateNestedManyWithoutFieldStaffInput;
    submittedExpenses?: Prisma.ExpenseUncheckedCreateNestedManyWithoutSubmittedByInput;
    approvedExpenses?: Prisma.ExpenseUncheckedCreateNestedManyWithoutApprovedByInput;
    verifiedPayments?: Prisma.PaymentUncheckedCreateNestedManyWithoutVerifiedByInput;
    auditLogs?: Prisma.AuditLogUncheckedCreateNestedManyWithoutUserInput;
    refreshTokens?: Prisma.RefreshTokenUncheckedCreateNestedManyWithoutUserInput;
};
export type UserCreateOrConnectWithoutAssignedClientsInput = {
    where: Prisma.UserWhereUniqueInput;
    create: Prisma.XOR<Prisma.UserCreateWithoutAssignedClientsInput, Prisma.UserUncheckedCreateWithoutAssignedClientsInput>;
};
export type UserUpsertWithoutAssignedClientsInput = {
    update: Prisma.XOR<Prisma.UserUpdateWithoutAssignedClientsInput, Prisma.UserUncheckedUpdateWithoutAssignedClientsInput>;
    create: Prisma.XOR<Prisma.UserCreateWithoutAssignedClientsInput, Prisma.UserUncheckedCreateWithoutAssignedClientsInput>;
    where?: Prisma.UserWhereInput;
};
export type UserUpdateToOneWithWhereWithoutAssignedClientsInput = {
    where?: Prisma.UserWhereInput;
    data: Prisma.XOR<Prisma.UserUpdateWithoutAssignedClientsInput, Prisma.UserUncheckedUpdateWithoutAssignedClientsInput>;
};
export type UserUpdateWithoutAssignedClientsInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    email?: Prisma.StringFieldUpdateOperationsInput | string;
    password?: Prisma.StringFieldUpdateOperationsInput | string;
    fullName?: Prisma.StringFieldUpdateOperationsInput | string;
    role?: Prisma.EnumRoleFieldUpdateOperationsInput | $Enums.Role;
    isActive?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    tokenVersion?: Prisma.IntFieldUpdateOperationsInput | number;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    quotations?: Prisma.QuotationUpdateManyWithoutSalesNestedInput;
    approvedContracts?: Prisma.ContractUpdateManyWithoutApprovedByNestedInput;
    assignedProjects?: Prisma.ProjectUpdateManyWithoutFieldLeadNestedInput;
    projectLogs?: Prisma.ProjectLogUpdateManyWithoutFieldStaffNestedInput;
    submittedExpenses?: Prisma.ExpenseUpdateManyWithoutSubmittedByNestedInput;
    approvedExpenses?: Prisma.ExpenseUpdateManyWithoutApprovedByNestedInput;
    verifiedPayments?: Prisma.PaymentUpdateManyWithoutVerifiedByNestedInput;
    auditLogs?: Prisma.AuditLogUpdateManyWithoutUserNestedInput;
    refreshTokens?: Prisma.RefreshTokenUpdateManyWithoutUserNestedInput;
};
export type UserUncheckedUpdateWithoutAssignedClientsInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    email?: Prisma.StringFieldUpdateOperationsInput | string;
    password?: Prisma.StringFieldUpdateOperationsInput | string;
    fullName?: Prisma.StringFieldUpdateOperationsInput | string;
    role?: Prisma.EnumRoleFieldUpdateOperationsInput | $Enums.Role;
    isActive?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    tokenVersion?: Prisma.IntFieldUpdateOperationsInput | number;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    quotations?: Prisma.QuotationUncheckedUpdateManyWithoutSalesNestedInput;
    approvedContracts?: Prisma.ContractUncheckedUpdateManyWithoutApprovedByNestedInput;
    assignedProjects?: Prisma.ProjectUncheckedUpdateManyWithoutFieldLeadNestedInput;
    projectLogs?: Prisma.ProjectLogUncheckedUpdateManyWithoutFieldStaffNestedInput;
    submittedExpenses?: Prisma.ExpenseUncheckedUpdateManyWithoutSubmittedByNestedInput;
    approvedExpenses?: Prisma.ExpenseUncheckedUpdateManyWithoutApprovedByNestedInput;
    verifiedPayments?: Prisma.PaymentUncheckedUpdateManyWithoutVerifiedByNestedInput;
    auditLogs?: Prisma.AuditLogUncheckedUpdateManyWithoutUserNestedInput;
    refreshTokens?: Prisma.RefreshTokenUncheckedUpdateManyWithoutUserNestedInput;
};
export type UserCreateWithoutQuotationsInput = {
    id?: string;
    email: string;
    password: string;
    fullName: string;
    role: $Enums.Role;
    isActive?: boolean;
    tokenVersion?: number;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    assignedClients?: Prisma.ClientCreateNestedManyWithoutAssignedSalesInput;
    approvedContracts?: Prisma.ContractCreateNestedManyWithoutApprovedByInput;
    assignedProjects?: Prisma.ProjectCreateNestedManyWithoutFieldLeadInput;
    projectLogs?: Prisma.ProjectLogCreateNestedManyWithoutFieldStaffInput;
    submittedExpenses?: Prisma.ExpenseCreateNestedManyWithoutSubmittedByInput;
    approvedExpenses?: Prisma.ExpenseCreateNestedManyWithoutApprovedByInput;
    verifiedPayments?: Prisma.PaymentCreateNestedManyWithoutVerifiedByInput;
    auditLogs?: Prisma.AuditLogCreateNestedManyWithoutUserInput;
    refreshTokens?: Prisma.RefreshTokenCreateNestedManyWithoutUserInput;
};
export type UserUncheckedCreateWithoutQuotationsInput = {
    id?: string;
    email: string;
    password: string;
    fullName: string;
    role: $Enums.Role;
    isActive?: boolean;
    tokenVersion?: number;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    assignedClients?: Prisma.ClientUncheckedCreateNestedManyWithoutAssignedSalesInput;
    approvedContracts?: Prisma.ContractUncheckedCreateNestedManyWithoutApprovedByInput;
    assignedProjects?: Prisma.ProjectUncheckedCreateNestedManyWithoutFieldLeadInput;
    projectLogs?: Prisma.ProjectLogUncheckedCreateNestedManyWithoutFieldStaffInput;
    submittedExpenses?: Prisma.ExpenseUncheckedCreateNestedManyWithoutSubmittedByInput;
    approvedExpenses?: Prisma.ExpenseUncheckedCreateNestedManyWithoutApprovedByInput;
    verifiedPayments?: Prisma.PaymentUncheckedCreateNestedManyWithoutVerifiedByInput;
    auditLogs?: Prisma.AuditLogUncheckedCreateNestedManyWithoutUserInput;
    refreshTokens?: Prisma.RefreshTokenUncheckedCreateNestedManyWithoutUserInput;
};
export type UserCreateOrConnectWithoutQuotationsInput = {
    where: Prisma.UserWhereUniqueInput;
    create: Prisma.XOR<Prisma.UserCreateWithoutQuotationsInput, Prisma.UserUncheckedCreateWithoutQuotationsInput>;
};
export type UserUpsertWithoutQuotationsInput = {
    update: Prisma.XOR<Prisma.UserUpdateWithoutQuotationsInput, Prisma.UserUncheckedUpdateWithoutQuotationsInput>;
    create: Prisma.XOR<Prisma.UserCreateWithoutQuotationsInput, Prisma.UserUncheckedCreateWithoutQuotationsInput>;
    where?: Prisma.UserWhereInput;
};
export type UserUpdateToOneWithWhereWithoutQuotationsInput = {
    where?: Prisma.UserWhereInput;
    data: Prisma.XOR<Prisma.UserUpdateWithoutQuotationsInput, Prisma.UserUncheckedUpdateWithoutQuotationsInput>;
};
export type UserUpdateWithoutQuotationsInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    email?: Prisma.StringFieldUpdateOperationsInput | string;
    password?: Prisma.StringFieldUpdateOperationsInput | string;
    fullName?: Prisma.StringFieldUpdateOperationsInput | string;
    role?: Prisma.EnumRoleFieldUpdateOperationsInput | $Enums.Role;
    isActive?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    tokenVersion?: Prisma.IntFieldUpdateOperationsInput | number;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    assignedClients?: Prisma.ClientUpdateManyWithoutAssignedSalesNestedInput;
    approvedContracts?: Prisma.ContractUpdateManyWithoutApprovedByNestedInput;
    assignedProjects?: Prisma.ProjectUpdateManyWithoutFieldLeadNestedInput;
    projectLogs?: Prisma.ProjectLogUpdateManyWithoutFieldStaffNestedInput;
    submittedExpenses?: Prisma.ExpenseUpdateManyWithoutSubmittedByNestedInput;
    approvedExpenses?: Prisma.ExpenseUpdateManyWithoutApprovedByNestedInput;
    verifiedPayments?: Prisma.PaymentUpdateManyWithoutVerifiedByNestedInput;
    auditLogs?: Prisma.AuditLogUpdateManyWithoutUserNestedInput;
    refreshTokens?: Prisma.RefreshTokenUpdateManyWithoutUserNestedInput;
};
export type UserUncheckedUpdateWithoutQuotationsInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    email?: Prisma.StringFieldUpdateOperationsInput | string;
    password?: Prisma.StringFieldUpdateOperationsInput | string;
    fullName?: Prisma.StringFieldUpdateOperationsInput | string;
    role?: Prisma.EnumRoleFieldUpdateOperationsInput | $Enums.Role;
    isActive?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    tokenVersion?: Prisma.IntFieldUpdateOperationsInput | number;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    assignedClients?: Prisma.ClientUncheckedUpdateManyWithoutAssignedSalesNestedInput;
    approvedContracts?: Prisma.ContractUncheckedUpdateManyWithoutApprovedByNestedInput;
    assignedProjects?: Prisma.ProjectUncheckedUpdateManyWithoutFieldLeadNestedInput;
    projectLogs?: Prisma.ProjectLogUncheckedUpdateManyWithoutFieldStaffNestedInput;
    submittedExpenses?: Prisma.ExpenseUncheckedUpdateManyWithoutSubmittedByNestedInput;
    approvedExpenses?: Prisma.ExpenseUncheckedUpdateManyWithoutApprovedByNestedInput;
    verifiedPayments?: Prisma.PaymentUncheckedUpdateManyWithoutVerifiedByNestedInput;
    auditLogs?: Prisma.AuditLogUncheckedUpdateManyWithoutUserNestedInput;
    refreshTokens?: Prisma.RefreshTokenUncheckedUpdateManyWithoutUserNestedInput;
};
export type UserCreateWithoutApprovedContractsInput = {
    id?: string;
    email: string;
    password: string;
    fullName: string;
    role: $Enums.Role;
    isActive?: boolean;
    tokenVersion?: number;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    assignedClients?: Prisma.ClientCreateNestedManyWithoutAssignedSalesInput;
    quotations?: Prisma.QuotationCreateNestedManyWithoutSalesInput;
    assignedProjects?: Prisma.ProjectCreateNestedManyWithoutFieldLeadInput;
    projectLogs?: Prisma.ProjectLogCreateNestedManyWithoutFieldStaffInput;
    submittedExpenses?: Prisma.ExpenseCreateNestedManyWithoutSubmittedByInput;
    approvedExpenses?: Prisma.ExpenseCreateNestedManyWithoutApprovedByInput;
    verifiedPayments?: Prisma.PaymentCreateNestedManyWithoutVerifiedByInput;
    auditLogs?: Prisma.AuditLogCreateNestedManyWithoutUserInput;
    refreshTokens?: Prisma.RefreshTokenCreateNestedManyWithoutUserInput;
};
export type UserUncheckedCreateWithoutApprovedContractsInput = {
    id?: string;
    email: string;
    password: string;
    fullName: string;
    role: $Enums.Role;
    isActive?: boolean;
    tokenVersion?: number;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    assignedClients?: Prisma.ClientUncheckedCreateNestedManyWithoutAssignedSalesInput;
    quotations?: Prisma.QuotationUncheckedCreateNestedManyWithoutSalesInput;
    assignedProjects?: Prisma.ProjectUncheckedCreateNestedManyWithoutFieldLeadInput;
    projectLogs?: Prisma.ProjectLogUncheckedCreateNestedManyWithoutFieldStaffInput;
    submittedExpenses?: Prisma.ExpenseUncheckedCreateNestedManyWithoutSubmittedByInput;
    approvedExpenses?: Prisma.ExpenseUncheckedCreateNestedManyWithoutApprovedByInput;
    verifiedPayments?: Prisma.PaymentUncheckedCreateNestedManyWithoutVerifiedByInput;
    auditLogs?: Prisma.AuditLogUncheckedCreateNestedManyWithoutUserInput;
    refreshTokens?: Prisma.RefreshTokenUncheckedCreateNestedManyWithoutUserInput;
};
export type UserCreateOrConnectWithoutApprovedContractsInput = {
    where: Prisma.UserWhereUniqueInput;
    create: Prisma.XOR<Prisma.UserCreateWithoutApprovedContractsInput, Prisma.UserUncheckedCreateWithoutApprovedContractsInput>;
};
export type UserUpsertWithoutApprovedContractsInput = {
    update: Prisma.XOR<Prisma.UserUpdateWithoutApprovedContractsInput, Prisma.UserUncheckedUpdateWithoutApprovedContractsInput>;
    create: Prisma.XOR<Prisma.UserCreateWithoutApprovedContractsInput, Prisma.UserUncheckedCreateWithoutApprovedContractsInput>;
    where?: Prisma.UserWhereInput;
};
export type UserUpdateToOneWithWhereWithoutApprovedContractsInput = {
    where?: Prisma.UserWhereInput;
    data: Prisma.XOR<Prisma.UserUpdateWithoutApprovedContractsInput, Prisma.UserUncheckedUpdateWithoutApprovedContractsInput>;
};
export type UserUpdateWithoutApprovedContractsInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    email?: Prisma.StringFieldUpdateOperationsInput | string;
    password?: Prisma.StringFieldUpdateOperationsInput | string;
    fullName?: Prisma.StringFieldUpdateOperationsInput | string;
    role?: Prisma.EnumRoleFieldUpdateOperationsInput | $Enums.Role;
    isActive?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    tokenVersion?: Prisma.IntFieldUpdateOperationsInput | number;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    assignedClients?: Prisma.ClientUpdateManyWithoutAssignedSalesNestedInput;
    quotations?: Prisma.QuotationUpdateManyWithoutSalesNestedInput;
    assignedProjects?: Prisma.ProjectUpdateManyWithoutFieldLeadNestedInput;
    projectLogs?: Prisma.ProjectLogUpdateManyWithoutFieldStaffNestedInput;
    submittedExpenses?: Prisma.ExpenseUpdateManyWithoutSubmittedByNestedInput;
    approvedExpenses?: Prisma.ExpenseUpdateManyWithoutApprovedByNestedInput;
    verifiedPayments?: Prisma.PaymentUpdateManyWithoutVerifiedByNestedInput;
    auditLogs?: Prisma.AuditLogUpdateManyWithoutUserNestedInput;
    refreshTokens?: Prisma.RefreshTokenUpdateManyWithoutUserNestedInput;
};
export type UserUncheckedUpdateWithoutApprovedContractsInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    email?: Prisma.StringFieldUpdateOperationsInput | string;
    password?: Prisma.StringFieldUpdateOperationsInput | string;
    fullName?: Prisma.StringFieldUpdateOperationsInput | string;
    role?: Prisma.EnumRoleFieldUpdateOperationsInput | $Enums.Role;
    isActive?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    tokenVersion?: Prisma.IntFieldUpdateOperationsInput | number;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    assignedClients?: Prisma.ClientUncheckedUpdateManyWithoutAssignedSalesNestedInput;
    quotations?: Prisma.QuotationUncheckedUpdateManyWithoutSalesNestedInput;
    assignedProjects?: Prisma.ProjectUncheckedUpdateManyWithoutFieldLeadNestedInput;
    projectLogs?: Prisma.ProjectLogUncheckedUpdateManyWithoutFieldStaffNestedInput;
    submittedExpenses?: Prisma.ExpenseUncheckedUpdateManyWithoutSubmittedByNestedInput;
    approvedExpenses?: Prisma.ExpenseUncheckedUpdateManyWithoutApprovedByNestedInput;
    verifiedPayments?: Prisma.PaymentUncheckedUpdateManyWithoutVerifiedByNestedInput;
    auditLogs?: Prisma.AuditLogUncheckedUpdateManyWithoutUserNestedInput;
    refreshTokens?: Prisma.RefreshTokenUncheckedUpdateManyWithoutUserNestedInput;
};
export type UserCreateWithoutAssignedProjectsInput = {
    id?: string;
    email: string;
    password: string;
    fullName: string;
    role: $Enums.Role;
    isActive?: boolean;
    tokenVersion?: number;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    assignedClients?: Prisma.ClientCreateNestedManyWithoutAssignedSalesInput;
    quotations?: Prisma.QuotationCreateNestedManyWithoutSalesInput;
    approvedContracts?: Prisma.ContractCreateNestedManyWithoutApprovedByInput;
    projectLogs?: Prisma.ProjectLogCreateNestedManyWithoutFieldStaffInput;
    submittedExpenses?: Prisma.ExpenseCreateNestedManyWithoutSubmittedByInput;
    approvedExpenses?: Prisma.ExpenseCreateNestedManyWithoutApprovedByInput;
    verifiedPayments?: Prisma.PaymentCreateNestedManyWithoutVerifiedByInput;
    auditLogs?: Prisma.AuditLogCreateNestedManyWithoutUserInput;
    refreshTokens?: Prisma.RefreshTokenCreateNestedManyWithoutUserInput;
};
export type UserUncheckedCreateWithoutAssignedProjectsInput = {
    id?: string;
    email: string;
    password: string;
    fullName: string;
    role: $Enums.Role;
    isActive?: boolean;
    tokenVersion?: number;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    assignedClients?: Prisma.ClientUncheckedCreateNestedManyWithoutAssignedSalesInput;
    quotations?: Prisma.QuotationUncheckedCreateNestedManyWithoutSalesInput;
    approvedContracts?: Prisma.ContractUncheckedCreateNestedManyWithoutApprovedByInput;
    projectLogs?: Prisma.ProjectLogUncheckedCreateNestedManyWithoutFieldStaffInput;
    submittedExpenses?: Prisma.ExpenseUncheckedCreateNestedManyWithoutSubmittedByInput;
    approvedExpenses?: Prisma.ExpenseUncheckedCreateNestedManyWithoutApprovedByInput;
    verifiedPayments?: Prisma.PaymentUncheckedCreateNestedManyWithoutVerifiedByInput;
    auditLogs?: Prisma.AuditLogUncheckedCreateNestedManyWithoutUserInput;
    refreshTokens?: Prisma.RefreshTokenUncheckedCreateNestedManyWithoutUserInput;
};
export type UserCreateOrConnectWithoutAssignedProjectsInput = {
    where: Prisma.UserWhereUniqueInput;
    create: Prisma.XOR<Prisma.UserCreateWithoutAssignedProjectsInput, Prisma.UserUncheckedCreateWithoutAssignedProjectsInput>;
};
export type UserUpsertWithoutAssignedProjectsInput = {
    update: Prisma.XOR<Prisma.UserUpdateWithoutAssignedProjectsInput, Prisma.UserUncheckedUpdateWithoutAssignedProjectsInput>;
    create: Prisma.XOR<Prisma.UserCreateWithoutAssignedProjectsInput, Prisma.UserUncheckedCreateWithoutAssignedProjectsInput>;
    where?: Prisma.UserWhereInput;
};
export type UserUpdateToOneWithWhereWithoutAssignedProjectsInput = {
    where?: Prisma.UserWhereInput;
    data: Prisma.XOR<Prisma.UserUpdateWithoutAssignedProjectsInput, Prisma.UserUncheckedUpdateWithoutAssignedProjectsInput>;
};
export type UserUpdateWithoutAssignedProjectsInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    email?: Prisma.StringFieldUpdateOperationsInput | string;
    password?: Prisma.StringFieldUpdateOperationsInput | string;
    fullName?: Prisma.StringFieldUpdateOperationsInput | string;
    role?: Prisma.EnumRoleFieldUpdateOperationsInput | $Enums.Role;
    isActive?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    tokenVersion?: Prisma.IntFieldUpdateOperationsInput | number;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    assignedClients?: Prisma.ClientUpdateManyWithoutAssignedSalesNestedInput;
    quotations?: Prisma.QuotationUpdateManyWithoutSalesNestedInput;
    approvedContracts?: Prisma.ContractUpdateManyWithoutApprovedByNestedInput;
    projectLogs?: Prisma.ProjectLogUpdateManyWithoutFieldStaffNestedInput;
    submittedExpenses?: Prisma.ExpenseUpdateManyWithoutSubmittedByNestedInput;
    approvedExpenses?: Prisma.ExpenseUpdateManyWithoutApprovedByNestedInput;
    verifiedPayments?: Prisma.PaymentUpdateManyWithoutVerifiedByNestedInput;
    auditLogs?: Prisma.AuditLogUpdateManyWithoutUserNestedInput;
    refreshTokens?: Prisma.RefreshTokenUpdateManyWithoutUserNestedInput;
};
export type UserUncheckedUpdateWithoutAssignedProjectsInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    email?: Prisma.StringFieldUpdateOperationsInput | string;
    password?: Prisma.StringFieldUpdateOperationsInput | string;
    fullName?: Prisma.StringFieldUpdateOperationsInput | string;
    role?: Prisma.EnumRoleFieldUpdateOperationsInput | $Enums.Role;
    isActive?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    tokenVersion?: Prisma.IntFieldUpdateOperationsInput | number;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    assignedClients?: Prisma.ClientUncheckedUpdateManyWithoutAssignedSalesNestedInput;
    quotations?: Prisma.QuotationUncheckedUpdateManyWithoutSalesNestedInput;
    approvedContracts?: Prisma.ContractUncheckedUpdateManyWithoutApprovedByNestedInput;
    projectLogs?: Prisma.ProjectLogUncheckedUpdateManyWithoutFieldStaffNestedInput;
    submittedExpenses?: Prisma.ExpenseUncheckedUpdateManyWithoutSubmittedByNestedInput;
    approvedExpenses?: Prisma.ExpenseUncheckedUpdateManyWithoutApprovedByNestedInput;
    verifiedPayments?: Prisma.PaymentUncheckedUpdateManyWithoutVerifiedByNestedInput;
    auditLogs?: Prisma.AuditLogUncheckedUpdateManyWithoutUserNestedInput;
    refreshTokens?: Prisma.RefreshTokenUncheckedUpdateManyWithoutUserNestedInput;
};
export type UserCreateWithoutProjectLogsInput = {
    id?: string;
    email: string;
    password: string;
    fullName: string;
    role: $Enums.Role;
    isActive?: boolean;
    tokenVersion?: number;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    assignedClients?: Prisma.ClientCreateNestedManyWithoutAssignedSalesInput;
    quotations?: Prisma.QuotationCreateNestedManyWithoutSalesInput;
    approvedContracts?: Prisma.ContractCreateNestedManyWithoutApprovedByInput;
    assignedProjects?: Prisma.ProjectCreateNestedManyWithoutFieldLeadInput;
    submittedExpenses?: Prisma.ExpenseCreateNestedManyWithoutSubmittedByInput;
    approvedExpenses?: Prisma.ExpenseCreateNestedManyWithoutApprovedByInput;
    verifiedPayments?: Prisma.PaymentCreateNestedManyWithoutVerifiedByInput;
    auditLogs?: Prisma.AuditLogCreateNestedManyWithoutUserInput;
    refreshTokens?: Prisma.RefreshTokenCreateNestedManyWithoutUserInput;
};
export type UserUncheckedCreateWithoutProjectLogsInput = {
    id?: string;
    email: string;
    password: string;
    fullName: string;
    role: $Enums.Role;
    isActive?: boolean;
    tokenVersion?: number;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    assignedClients?: Prisma.ClientUncheckedCreateNestedManyWithoutAssignedSalesInput;
    quotations?: Prisma.QuotationUncheckedCreateNestedManyWithoutSalesInput;
    approvedContracts?: Prisma.ContractUncheckedCreateNestedManyWithoutApprovedByInput;
    assignedProjects?: Prisma.ProjectUncheckedCreateNestedManyWithoutFieldLeadInput;
    submittedExpenses?: Prisma.ExpenseUncheckedCreateNestedManyWithoutSubmittedByInput;
    approvedExpenses?: Prisma.ExpenseUncheckedCreateNestedManyWithoutApprovedByInput;
    verifiedPayments?: Prisma.PaymentUncheckedCreateNestedManyWithoutVerifiedByInput;
    auditLogs?: Prisma.AuditLogUncheckedCreateNestedManyWithoutUserInput;
    refreshTokens?: Prisma.RefreshTokenUncheckedCreateNestedManyWithoutUserInput;
};
export type UserCreateOrConnectWithoutProjectLogsInput = {
    where: Prisma.UserWhereUniqueInput;
    create: Prisma.XOR<Prisma.UserCreateWithoutProjectLogsInput, Prisma.UserUncheckedCreateWithoutProjectLogsInput>;
};
export type UserUpsertWithoutProjectLogsInput = {
    update: Prisma.XOR<Prisma.UserUpdateWithoutProjectLogsInput, Prisma.UserUncheckedUpdateWithoutProjectLogsInput>;
    create: Prisma.XOR<Prisma.UserCreateWithoutProjectLogsInput, Prisma.UserUncheckedCreateWithoutProjectLogsInput>;
    where?: Prisma.UserWhereInput;
};
export type UserUpdateToOneWithWhereWithoutProjectLogsInput = {
    where?: Prisma.UserWhereInput;
    data: Prisma.XOR<Prisma.UserUpdateWithoutProjectLogsInput, Prisma.UserUncheckedUpdateWithoutProjectLogsInput>;
};
export type UserUpdateWithoutProjectLogsInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    email?: Prisma.StringFieldUpdateOperationsInput | string;
    password?: Prisma.StringFieldUpdateOperationsInput | string;
    fullName?: Prisma.StringFieldUpdateOperationsInput | string;
    role?: Prisma.EnumRoleFieldUpdateOperationsInput | $Enums.Role;
    isActive?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    tokenVersion?: Prisma.IntFieldUpdateOperationsInput | number;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    assignedClients?: Prisma.ClientUpdateManyWithoutAssignedSalesNestedInput;
    quotations?: Prisma.QuotationUpdateManyWithoutSalesNestedInput;
    approvedContracts?: Prisma.ContractUpdateManyWithoutApprovedByNestedInput;
    assignedProjects?: Prisma.ProjectUpdateManyWithoutFieldLeadNestedInput;
    submittedExpenses?: Prisma.ExpenseUpdateManyWithoutSubmittedByNestedInput;
    approvedExpenses?: Prisma.ExpenseUpdateManyWithoutApprovedByNestedInput;
    verifiedPayments?: Prisma.PaymentUpdateManyWithoutVerifiedByNestedInput;
    auditLogs?: Prisma.AuditLogUpdateManyWithoutUserNestedInput;
    refreshTokens?: Prisma.RefreshTokenUpdateManyWithoutUserNestedInput;
};
export type UserUncheckedUpdateWithoutProjectLogsInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    email?: Prisma.StringFieldUpdateOperationsInput | string;
    password?: Prisma.StringFieldUpdateOperationsInput | string;
    fullName?: Prisma.StringFieldUpdateOperationsInput | string;
    role?: Prisma.EnumRoleFieldUpdateOperationsInput | $Enums.Role;
    isActive?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    tokenVersion?: Prisma.IntFieldUpdateOperationsInput | number;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    assignedClients?: Prisma.ClientUncheckedUpdateManyWithoutAssignedSalesNestedInput;
    quotations?: Prisma.QuotationUncheckedUpdateManyWithoutSalesNestedInput;
    approvedContracts?: Prisma.ContractUncheckedUpdateManyWithoutApprovedByNestedInput;
    assignedProjects?: Prisma.ProjectUncheckedUpdateManyWithoutFieldLeadNestedInput;
    submittedExpenses?: Prisma.ExpenseUncheckedUpdateManyWithoutSubmittedByNestedInput;
    approvedExpenses?: Prisma.ExpenseUncheckedUpdateManyWithoutApprovedByNestedInput;
    verifiedPayments?: Prisma.PaymentUncheckedUpdateManyWithoutVerifiedByNestedInput;
    auditLogs?: Prisma.AuditLogUncheckedUpdateManyWithoutUserNestedInput;
    refreshTokens?: Prisma.RefreshTokenUncheckedUpdateManyWithoutUserNestedInput;
};
export type UserCreateWithoutSubmittedExpensesInput = {
    id?: string;
    email: string;
    password: string;
    fullName: string;
    role: $Enums.Role;
    isActive?: boolean;
    tokenVersion?: number;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    assignedClients?: Prisma.ClientCreateNestedManyWithoutAssignedSalesInput;
    quotations?: Prisma.QuotationCreateNestedManyWithoutSalesInput;
    approvedContracts?: Prisma.ContractCreateNestedManyWithoutApprovedByInput;
    assignedProjects?: Prisma.ProjectCreateNestedManyWithoutFieldLeadInput;
    projectLogs?: Prisma.ProjectLogCreateNestedManyWithoutFieldStaffInput;
    approvedExpenses?: Prisma.ExpenseCreateNestedManyWithoutApprovedByInput;
    verifiedPayments?: Prisma.PaymentCreateNestedManyWithoutVerifiedByInput;
    auditLogs?: Prisma.AuditLogCreateNestedManyWithoutUserInput;
    refreshTokens?: Prisma.RefreshTokenCreateNestedManyWithoutUserInput;
};
export type UserUncheckedCreateWithoutSubmittedExpensesInput = {
    id?: string;
    email: string;
    password: string;
    fullName: string;
    role: $Enums.Role;
    isActive?: boolean;
    tokenVersion?: number;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    assignedClients?: Prisma.ClientUncheckedCreateNestedManyWithoutAssignedSalesInput;
    quotations?: Prisma.QuotationUncheckedCreateNestedManyWithoutSalesInput;
    approvedContracts?: Prisma.ContractUncheckedCreateNestedManyWithoutApprovedByInput;
    assignedProjects?: Prisma.ProjectUncheckedCreateNestedManyWithoutFieldLeadInput;
    projectLogs?: Prisma.ProjectLogUncheckedCreateNestedManyWithoutFieldStaffInput;
    approvedExpenses?: Prisma.ExpenseUncheckedCreateNestedManyWithoutApprovedByInput;
    verifiedPayments?: Prisma.PaymentUncheckedCreateNestedManyWithoutVerifiedByInput;
    auditLogs?: Prisma.AuditLogUncheckedCreateNestedManyWithoutUserInput;
    refreshTokens?: Prisma.RefreshTokenUncheckedCreateNestedManyWithoutUserInput;
};
export type UserCreateOrConnectWithoutSubmittedExpensesInput = {
    where: Prisma.UserWhereUniqueInput;
    create: Prisma.XOR<Prisma.UserCreateWithoutSubmittedExpensesInput, Prisma.UserUncheckedCreateWithoutSubmittedExpensesInput>;
};
export type UserCreateWithoutApprovedExpensesInput = {
    id?: string;
    email: string;
    password: string;
    fullName: string;
    role: $Enums.Role;
    isActive?: boolean;
    tokenVersion?: number;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    assignedClients?: Prisma.ClientCreateNestedManyWithoutAssignedSalesInput;
    quotations?: Prisma.QuotationCreateNestedManyWithoutSalesInput;
    approvedContracts?: Prisma.ContractCreateNestedManyWithoutApprovedByInput;
    assignedProjects?: Prisma.ProjectCreateNestedManyWithoutFieldLeadInput;
    projectLogs?: Prisma.ProjectLogCreateNestedManyWithoutFieldStaffInput;
    submittedExpenses?: Prisma.ExpenseCreateNestedManyWithoutSubmittedByInput;
    verifiedPayments?: Prisma.PaymentCreateNestedManyWithoutVerifiedByInput;
    auditLogs?: Prisma.AuditLogCreateNestedManyWithoutUserInput;
    refreshTokens?: Prisma.RefreshTokenCreateNestedManyWithoutUserInput;
};
export type UserUncheckedCreateWithoutApprovedExpensesInput = {
    id?: string;
    email: string;
    password: string;
    fullName: string;
    role: $Enums.Role;
    isActive?: boolean;
    tokenVersion?: number;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    assignedClients?: Prisma.ClientUncheckedCreateNestedManyWithoutAssignedSalesInput;
    quotations?: Prisma.QuotationUncheckedCreateNestedManyWithoutSalesInput;
    approvedContracts?: Prisma.ContractUncheckedCreateNestedManyWithoutApprovedByInput;
    assignedProjects?: Prisma.ProjectUncheckedCreateNestedManyWithoutFieldLeadInput;
    projectLogs?: Prisma.ProjectLogUncheckedCreateNestedManyWithoutFieldStaffInput;
    submittedExpenses?: Prisma.ExpenseUncheckedCreateNestedManyWithoutSubmittedByInput;
    verifiedPayments?: Prisma.PaymentUncheckedCreateNestedManyWithoutVerifiedByInput;
    auditLogs?: Prisma.AuditLogUncheckedCreateNestedManyWithoutUserInput;
    refreshTokens?: Prisma.RefreshTokenUncheckedCreateNestedManyWithoutUserInput;
};
export type UserCreateOrConnectWithoutApprovedExpensesInput = {
    where: Prisma.UserWhereUniqueInput;
    create: Prisma.XOR<Prisma.UserCreateWithoutApprovedExpensesInput, Prisma.UserUncheckedCreateWithoutApprovedExpensesInput>;
};
export type UserUpsertWithoutSubmittedExpensesInput = {
    update: Prisma.XOR<Prisma.UserUpdateWithoutSubmittedExpensesInput, Prisma.UserUncheckedUpdateWithoutSubmittedExpensesInput>;
    create: Prisma.XOR<Prisma.UserCreateWithoutSubmittedExpensesInput, Prisma.UserUncheckedCreateWithoutSubmittedExpensesInput>;
    where?: Prisma.UserWhereInput;
};
export type UserUpdateToOneWithWhereWithoutSubmittedExpensesInput = {
    where?: Prisma.UserWhereInput;
    data: Prisma.XOR<Prisma.UserUpdateWithoutSubmittedExpensesInput, Prisma.UserUncheckedUpdateWithoutSubmittedExpensesInput>;
};
export type UserUpdateWithoutSubmittedExpensesInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    email?: Prisma.StringFieldUpdateOperationsInput | string;
    password?: Prisma.StringFieldUpdateOperationsInput | string;
    fullName?: Prisma.StringFieldUpdateOperationsInput | string;
    role?: Prisma.EnumRoleFieldUpdateOperationsInput | $Enums.Role;
    isActive?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    tokenVersion?: Prisma.IntFieldUpdateOperationsInput | number;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    assignedClients?: Prisma.ClientUpdateManyWithoutAssignedSalesNestedInput;
    quotations?: Prisma.QuotationUpdateManyWithoutSalesNestedInput;
    approvedContracts?: Prisma.ContractUpdateManyWithoutApprovedByNestedInput;
    assignedProjects?: Prisma.ProjectUpdateManyWithoutFieldLeadNestedInput;
    projectLogs?: Prisma.ProjectLogUpdateManyWithoutFieldStaffNestedInput;
    approvedExpenses?: Prisma.ExpenseUpdateManyWithoutApprovedByNestedInput;
    verifiedPayments?: Prisma.PaymentUpdateManyWithoutVerifiedByNestedInput;
    auditLogs?: Prisma.AuditLogUpdateManyWithoutUserNestedInput;
    refreshTokens?: Prisma.RefreshTokenUpdateManyWithoutUserNestedInput;
};
export type UserUncheckedUpdateWithoutSubmittedExpensesInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    email?: Prisma.StringFieldUpdateOperationsInput | string;
    password?: Prisma.StringFieldUpdateOperationsInput | string;
    fullName?: Prisma.StringFieldUpdateOperationsInput | string;
    role?: Prisma.EnumRoleFieldUpdateOperationsInput | $Enums.Role;
    isActive?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    tokenVersion?: Prisma.IntFieldUpdateOperationsInput | number;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    assignedClients?: Prisma.ClientUncheckedUpdateManyWithoutAssignedSalesNestedInput;
    quotations?: Prisma.QuotationUncheckedUpdateManyWithoutSalesNestedInput;
    approvedContracts?: Prisma.ContractUncheckedUpdateManyWithoutApprovedByNestedInput;
    assignedProjects?: Prisma.ProjectUncheckedUpdateManyWithoutFieldLeadNestedInput;
    projectLogs?: Prisma.ProjectLogUncheckedUpdateManyWithoutFieldStaffNestedInput;
    approvedExpenses?: Prisma.ExpenseUncheckedUpdateManyWithoutApprovedByNestedInput;
    verifiedPayments?: Prisma.PaymentUncheckedUpdateManyWithoutVerifiedByNestedInput;
    auditLogs?: Prisma.AuditLogUncheckedUpdateManyWithoutUserNestedInput;
    refreshTokens?: Prisma.RefreshTokenUncheckedUpdateManyWithoutUserNestedInput;
};
export type UserUpsertWithoutApprovedExpensesInput = {
    update: Prisma.XOR<Prisma.UserUpdateWithoutApprovedExpensesInput, Prisma.UserUncheckedUpdateWithoutApprovedExpensesInput>;
    create: Prisma.XOR<Prisma.UserCreateWithoutApprovedExpensesInput, Prisma.UserUncheckedCreateWithoutApprovedExpensesInput>;
    where?: Prisma.UserWhereInput;
};
export type UserUpdateToOneWithWhereWithoutApprovedExpensesInput = {
    where?: Prisma.UserWhereInput;
    data: Prisma.XOR<Prisma.UserUpdateWithoutApprovedExpensesInput, Prisma.UserUncheckedUpdateWithoutApprovedExpensesInput>;
};
export type UserUpdateWithoutApprovedExpensesInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    email?: Prisma.StringFieldUpdateOperationsInput | string;
    password?: Prisma.StringFieldUpdateOperationsInput | string;
    fullName?: Prisma.StringFieldUpdateOperationsInput | string;
    role?: Prisma.EnumRoleFieldUpdateOperationsInput | $Enums.Role;
    isActive?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    tokenVersion?: Prisma.IntFieldUpdateOperationsInput | number;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    assignedClients?: Prisma.ClientUpdateManyWithoutAssignedSalesNestedInput;
    quotations?: Prisma.QuotationUpdateManyWithoutSalesNestedInput;
    approvedContracts?: Prisma.ContractUpdateManyWithoutApprovedByNestedInput;
    assignedProjects?: Prisma.ProjectUpdateManyWithoutFieldLeadNestedInput;
    projectLogs?: Prisma.ProjectLogUpdateManyWithoutFieldStaffNestedInput;
    submittedExpenses?: Prisma.ExpenseUpdateManyWithoutSubmittedByNestedInput;
    verifiedPayments?: Prisma.PaymentUpdateManyWithoutVerifiedByNestedInput;
    auditLogs?: Prisma.AuditLogUpdateManyWithoutUserNestedInput;
    refreshTokens?: Prisma.RefreshTokenUpdateManyWithoutUserNestedInput;
};
export type UserUncheckedUpdateWithoutApprovedExpensesInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    email?: Prisma.StringFieldUpdateOperationsInput | string;
    password?: Prisma.StringFieldUpdateOperationsInput | string;
    fullName?: Prisma.StringFieldUpdateOperationsInput | string;
    role?: Prisma.EnumRoleFieldUpdateOperationsInput | $Enums.Role;
    isActive?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    tokenVersion?: Prisma.IntFieldUpdateOperationsInput | number;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    assignedClients?: Prisma.ClientUncheckedUpdateManyWithoutAssignedSalesNestedInput;
    quotations?: Prisma.QuotationUncheckedUpdateManyWithoutSalesNestedInput;
    approvedContracts?: Prisma.ContractUncheckedUpdateManyWithoutApprovedByNestedInput;
    assignedProjects?: Prisma.ProjectUncheckedUpdateManyWithoutFieldLeadNestedInput;
    projectLogs?: Prisma.ProjectLogUncheckedUpdateManyWithoutFieldStaffNestedInput;
    submittedExpenses?: Prisma.ExpenseUncheckedUpdateManyWithoutSubmittedByNestedInput;
    verifiedPayments?: Prisma.PaymentUncheckedUpdateManyWithoutVerifiedByNestedInput;
    auditLogs?: Prisma.AuditLogUncheckedUpdateManyWithoutUserNestedInput;
    refreshTokens?: Prisma.RefreshTokenUncheckedUpdateManyWithoutUserNestedInput;
};
export type UserCreateWithoutVerifiedPaymentsInput = {
    id?: string;
    email: string;
    password: string;
    fullName: string;
    role: $Enums.Role;
    isActive?: boolean;
    tokenVersion?: number;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    assignedClients?: Prisma.ClientCreateNestedManyWithoutAssignedSalesInput;
    quotations?: Prisma.QuotationCreateNestedManyWithoutSalesInput;
    approvedContracts?: Prisma.ContractCreateNestedManyWithoutApprovedByInput;
    assignedProjects?: Prisma.ProjectCreateNestedManyWithoutFieldLeadInput;
    projectLogs?: Prisma.ProjectLogCreateNestedManyWithoutFieldStaffInput;
    submittedExpenses?: Prisma.ExpenseCreateNestedManyWithoutSubmittedByInput;
    approvedExpenses?: Prisma.ExpenseCreateNestedManyWithoutApprovedByInput;
    auditLogs?: Prisma.AuditLogCreateNestedManyWithoutUserInput;
    refreshTokens?: Prisma.RefreshTokenCreateNestedManyWithoutUserInput;
};
export type UserUncheckedCreateWithoutVerifiedPaymentsInput = {
    id?: string;
    email: string;
    password: string;
    fullName: string;
    role: $Enums.Role;
    isActive?: boolean;
    tokenVersion?: number;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    assignedClients?: Prisma.ClientUncheckedCreateNestedManyWithoutAssignedSalesInput;
    quotations?: Prisma.QuotationUncheckedCreateNestedManyWithoutSalesInput;
    approvedContracts?: Prisma.ContractUncheckedCreateNestedManyWithoutApprovedByInput;
    assignedProjects?: Prisma.ProjectUncheckedCreateNestedManyWithoutFieldLeadInput;
    projectLogs?: Prisma.ProjectLogUncheckedCreateNestedManyWithoutFieldStaffInput;
    submittedExpenses?: Prisma.ExpenseUncheckedCreateNestedManyWithoutSubmittedByInput;
    approvedExpenses?: Prisma.ExpenseUncheckedCreateNestedManyWithoutApprovedByInput;
    auditLogs?: Prisma.AuditLogUncheckedCreateNestedManyWithoutUserInput;
    refreshTokens?: Prisma.RefreshTokenUncheckedCreateNestedManyWithoutUserInput;
};
export type UserCreateOrConnectWithoutVerifiedPaymentsInput = {
    where: Prisma.UserWhereUniqueInput;
    create: Prisma.XOR<Prisma.UserCreateWithoutVerifiedPaymentsInput, Prisma.UserUncheckedCreateWithoutVerifiedPaymentsInput>;
};
export type UserUpsertWithoutVerifiedPaymentsInput = {
    update: Prisma.XOR<Prisma.UserUpdateWithoutVerifiedPaymentsInput, Prisma.UserUncheckedUpdateWithoutVerifiedPaymentsInput>;
    create: Prisma.XOR<Prisma.UserCreateWithoutVerifiedPaymentsInput, Prisma.UserUncheckedCreateWithoutVerifiedPaymentsInput>;
    where?: Prisma.UserWhereInput;
};
export type UserUpdateToOneWithWhereWithoutVerifiedPaymentsInput = {
    where?: Prisma.UserWhereInput;
    data: Prisma.XOR<Prisma.UserUpdateWithoutVerifiedPaymentsInput, Prisma.UserUncheckedUpdateWithoutVerifiedPaymentsInput>;
};
export type UserUpdateWithoutVerifiedPaymentsInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    email?: Prisma.StringFieldUpdateOperationsInput | string;
    password?: Prisma.StringFieldUpdateOperationsInput | string;
    fullName?: Prisma.StringFieldUpdateOperationsInput | string;
    role?: Prisma.EnumRoleFieldUpdateOperationsInput | $Enums.Role;
    isActive?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    tokenVersion?: Prisma.IntFieldUpdateOperationsInput | number;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    assignedClients?: Prisma.ClientUpdateManyWithoutAssignedSalesNestedInput;
    quotations?: Prisma.QuotationUpdateManyWithoutSalesNestedInput;
    approvedContracts?: Prisma.ContractUpdateManyWithoutApprovedByNestedInput;
    assignedProjects?: Prisma.ProjectUpdateManyWithoutFieldLeadNestedInput;
    projectLogs?: Prisma.ProjectLogUpdateManyWithoutFieldStaffNestedInput;
    submittedExpenses?: Prisma.ExpenseUpdateManyWithoutSubmittedByNestedInput;
    approvedExpenses?: Prisma.ExpenseUpdateManyWithoutApprovedByNestedInput;
    auditLogs?: Prisma.AuditLogUpdateManyWithoutUserNestedInput;
    refreshTokens?: Prisma.RefreshTokenUpdateManyWithoutUserNestedInput;
};
export type UserUncheckedUpdateWithoutVerifiedPaymentsInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    email?: Prisma.StringFieldUpdateOperationsInput | string;
    password?: Prisma.StringFieldUpdateOperationsInput | string;
    fullName?: Prisma.StringFieldUpdateOperationsInput | string;
    role?: Prisma.EnumRoleFieldUpdateOperationsInput | $Enums.Role;
    isActive?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    tokenVersion?: Prisma.IntFieldUpdateOperationsInput | number;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    assignedClients?: Prisma.ClientUncheckedUpdateManyWithoutAssignedSalesNestedInput;
    quotations?: Prisma.QuotationUncheckedUpdateManyWithoutSalesNestedInput;
    approvedContracts?: Prisma.ContractUncheckedUpdateManyWithoutApprovedByNestedInput;
    assignedProjects?: Prisma.ProjectUncheckedUpdateManyWithoutFieldLeadNestedInput;
    projectLogs?: Prisma.ProjectLogUncheckedUpdateManyWithoutFieldStaffNestedInput;
    submittedExpenses?: Prisma.ExpenseUncheckedUpdateManyWithoutSubmittedByNestedInput;
    approvedExpenses?: Prisma.ExpenseUncheckedUpdateManyWithoutApprovedByNestedInput;
    auditLogs?: Prisma.AuditLogUncheckedUpdateManyWithoutUserNestedInput;
    refreshTokens?: Prisma.RefreshTokenUncheckedUpdateManyWithoutUserNestedInput;
};
export type UserCreateWithoutAuditLogsInput = {
    id?: string;
    email: string;
    password: string;
    fullName: string;
    role: $Enums.Role;
    isActive?: boolean;
    tokenVersion?: number;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    assignedClients?: Prisma.ClientCreateNestedManyWithoutAssignedSalesInput;
    quotations?: Prisma.QuotationCreateNestedManyWithoutSalesInput;
    approvedContracts?: Prisma.ContractCreateNestedManyWithoutApprovedByInput;
    assignedProjects?: Prisma.ProjectCreateNestedManyWithoutFieldLeadInput;
    projectLogs?: Prisma.ProjectLogCreateNestedManyWithoutFieldStaffInput;
    submittedExpenses?: Prisma.ExpenseCreateNestedManyWithoutSubmittedByInput;
    approvedExpenses?: Prisma.ExpenseCreateNestedManyWithoutApprovedByInput;
    verifiedPayments?: Prisma.PaymentCreateNestedManyWithoutVerifiedByInput;
    refreshTokens?: Prisma.RefreshTokenCreateNestedManyWithoutUserInput;
};
export type UserUncheckedCreateWithoutAuditLogsInput = {
    id?: string;
    email: string;
    password: string;
    fullName: string;
    role: $Enums.Role;
    isActive?: boolean;
    tokenVersion?: number;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    assignedClients?: Prisma.ClientUncheckedCreateNestedManyWithoutAssignedSalesInput;
    quotations?: Prisma.QuotationUncheckedCreateNestedManyWithoutSalesInput;
    approvedContracts?: Prisma.ContractUncheckedCreateNestedManyWithoutApprovedByInput;
    assignedProjects?: Prisma.ProjectUncheckedCreateNestedManyWithoutFieldLeadInput;
    projectLogs?: Prisma.ProjectLogUncheckedCreateNestedManyWithoutFieldStaffInput;
    submittedExpenses?: Prisma.ExpenseUncheckedCreateNestedManyWithoutSubmittedByInput;
    approvedExpenses?: Prisma.ExpenseUncheckedCreateNestedManyWithoutApprovedByInput;
    verifiedPayments?: Prisma.PaymentUncheckedCreateNestedManyWithoutVerifiedByInput;
    refreshTokens?: Prisma.RefreshTokenUncheckedCreateNestedManyWithoutUserInput;
};
export type UserCreateOrConnectWithoutAuditLogsInput = {
    where: Prisma.UserWhereUniqueInput;
    create: Prisma.XOR<Prisma.UserCreateWithoutAuditLogsInput, Prisma.UserUncheckedCreateWithoutAuditLogsInput>;
};
export type UserUpsertWithoutAuditLogsInput = {
    update: Prisma.XOR<Prisma.UserUpdateWithoutAuditLogsInput, Prisma.UserUncheckedUpdateWithoutAuditLogsInput>;
    create: Prisma.XOR<Prisma.UserCreateWithoutAuditLogsInput, Prisma.UserUncheckedCreateWithoutAuditLogsInput>;
    where?: Prisma.UserWhereInput;
};
export type UserUpdateToOneWithWhereWithoutAuditLogsInput = {
    where?: Prisma.UserWhereInput;
    data: Prisma.XOR<Prisma.UserUpdateWithoutAuditLogsInput, Prisma.UserUncheckedUpdateWithoutAuditLogsInput>;
};
export type UserUpdateWithoutAuditLogsInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    email?: Prisma.StringFieldUpdateOperationsInput | string;
    password?: Prisma.StringFieldUpdateOperationsInput | string;
    fullName?: Prisma.StringFieldUpdateOperationsInput | string;
    role?: Prisma.EnumRoleFieldUpdateOperationsInput | $Enums.Role;
    isActive?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    tokenVersion?: Prisma.IntFieldUpdateOperationsInput | number;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    assignedClients?: Prisma.ClientUpdateManyWithoutAssignedSalesNestedInput;
    quotations?: Prisma.QuotationUpdateManyWithoutSalesNestedInput;
    approvedContracts?: Prisma.ContractUpdateManyWithoutApprovedByNestedInput;
    assignedProjects?: Prisma.ProjectUpdateManyWithoutFieldLeadNestedInput;
    projectLogs?: Prisma.ProjectLogUpdateManyWithoutFieldStaffNestedInput;
    submittedExpenses?: Prisma.ExpenseUpdateManyWithoutSubmittedByNestedInput;
    approvedExpenses?: Prisma.ExpenseUpdateManyWithoutApprovedByNestedInput;
    verifiedPayments?: Prisma.PaymentUpdateManyWithoutVerifiedByNestedInput;
    refreshTokens?: Prisma.RefreshTokenUpdateManyWithoutUserNestedInput;
};
export type UserUncheckedUpdateWithoutAuditLogsInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    email?: Prisma.StringFieldUpdateOperationsInput | string;
    password?: Prisma.StringFieldUpdateOperationsInput | string;
    fullName?: Prisma.StringFieldUpdateOperationsInput | string;
    role?: Prisma.EnumRoleFieldUpdateOperationsInput | $Enums.Role;
    isActive?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    tokenVersion?: Prisma.IntFieldUpdateOperationsInput | number;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    assignedClients?: Prisma.ClientUncheckedUpdateManyWithoutAssignedSalesNestedInput;
    quotations?: Prisma.QuotationUncheckedUpdateManyWithoutSalesNestedInput;
    approvedContracts?: Prisma.ContractUncheckedUpdateManyWithoutApprovedByNestedInput;
    assignedProjects?: Prisma.ProjectUncheckedUpdateManyWithoutFieldLeadNestedInput;
    projectLogs?: Prisma.ProjectLogUncheckedUpdateManyWithoutFieldStaffNestedInput;
    submittedExpenses?: Prisma.ExpenseUncheckedUpdateManyWithoutSubmittedByNestedInput;
    approvedExpenses?: Prisma.ExpenseUncheckedUpdateManyWithoutApprovedByNestedInput;
    verifiedPayments?: Prisma.PaymentUncheckedUpdateManyWithoutVerifiedByNestedInput;
    refreshTokens?: Prisma.RefreshTokenUncheckedUpdateManyWithoutUserNestedInput;
};
export type UserCreateWithoutRefreshTokensInput = {
    id?: string;
    email: string;
    password: string;
    fullName: string;
    role: $Enums.Role;
    isActive?: boolean;
    tokenVersion?: number;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    assignedClients?: Prisma.ClientCreateNestedManyWithoutAssignedSalesInput;
    quotations?: Prisma.QuotationCreateNestedManyWithoutSalesInput;
    approvedContracts?: Prisma.ContractCreateNestedManyWithoutApprovedByInput;
    assignedProjects?: Prisma.ProjectCreateNestedManyWithoutFieldLeadInput;
    projectLogs?: Prisma.ProjectLogCreateNestedManyWithoutFieldStaffInput;
    submittedExpenses?: Prisma.ExpenseCreateNestedManyWithoutSubmittedByInput;
    approvedExpenses?: Prisma.ExpenseCreateNestedManyWithoutApprovedByInput;
    verifiedPayments?: Prisma.PaymentCreateNestedManyWithoutVerifiedByInput;
    auditLogs?: Prisma.AuditLogCreateNestedManyWithoutUserInput;
};
export type UserUncheckedCreateWithoutRefreshTokensInput = {
    id?: string;
    email: string;
    password: string;
    fullName: string;
    role: $Enums.Role;
    isActive?: boolean;
    tokenVersion?: number;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    assignedClients?: Prisma.ClientUncheckedCreateNestedManyWithoutAssignedSalesInput;
    quotations?: Prisma.QuotationUncheckedCreateNestedManyWithoutSalesInput;
    approvedContracts?: Prisma.ContractUncheckedCreateNestedManyWithoutApprovedByInput;
    assignedProjects?: Prisma.ProjectUncheckedCreateNestedManyWithoutFieldLeadInput;
    projectLogs?: Prisma.ProjectLogUncheckedCreateNestedManyWithoutFieldStaffInput;
    submittedExpenses?: Prisma.ExpenseUncheckedCreateNestedManyWithoutSubmittedByInput;
    approvedExpenses?: Prisma.ExpenseUncheckedCreateNestedManyWithoutApprovedByInput;
    verifiedPayments?: Prisma.PaymentUncheckedCreateNestedManyWithoutVerifiedByInput;
    auditLogs?: Prisma.AuditLogUncheckedCreateNestedManyWithoutUserInput;
};
export type UserCreateOrConnectWithoutRefreshTokensInput = {
    where: Prisma.UserWhereUniqueInput;
    create: Prisma.XOR<Prisma.UserCreateWithoutRefreshTokensInput, Prisma.UserUncheckedCreateWithoutRefreshTokensInput>;
};
export type UserUpsertWithoutRefreshTokensInput = {
    update: Prisma.XOR<Prisma.UserUpdateWithoutRefreshTokensInput, Prisma.UserUncheckedUpdateWithoutRefreshTokensInput>;
    create: Prisma.XOR<Prisma.UserCreateWithoutRefreshTokensInput, Prisma.UserUncheckedCreateWithoutRefreshTokensInput>;
    where?: Prisma.UserWhereInput;
};
export type UserUpdateToOneWithWhereWithoutRefreshTokensInput = {
    where?: Prisma.UserWhereInput;
    data: Prisma.XOR<Prisma.UserUpdateWithoutRefreshTokensInput, Prisma.UserUncheckedUpdateWithoutRefreshTokensInput>;
};
export type UserUpdateWithoutRefreshTokensInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    email?: Prisma.StringFieldUpdateOperationsInput | string;
    password?: Prisma.StringFieldUpdateOperationsInput | string;
    fullName?: Prisma.StringFieldUpdateOperationsInput | string;
    role?: Prisma.EnumRoleFieldUpdateOperationsInput | $Enums.Role;
    isActive?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    tokenVersion?: Prisma.IntFieldUpdateOperationsInput | number;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    assignedClients?: Prisma.ClientUpdateManyWithoutAssignedSalesNestedInput;
    quotations?: Prisma.QuotationUpdateManyWithoutSalesNestedInput;
    approvedContracts?: Prisma.ContractUpdateManyWithoutApprovedByNestedInput;
    assignedProjects?: Prisma.ProjectUpdateManyWithoutFieldLeadNestedInput;
    projectLogs?: Prisma.ProjectLogUpdateManyWithoutFieldStaffNestedInput;
    submittedExpenses?: Prisma.ExpenseUpdateManyWithoutSubmittedByNestedInput;
    approvedExpenses?: Prisma.ExpenseUpdateManyWithoutApprovedByNestedInput;
    verifiedPayments?: Prisma.PaymentUpdateManyWithoutVerifiedByNestedInput;
    auditLogs?: Prisma.AuditLogUpdateManyWithoutUserNestedInput;
};
export type UserUncheckedUpdateWithoutRefreshTokensInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    email?: Prisma.StringFieldUpdateOperationsInput | string;
    password?: Prisma.StringFieldUpdateOperationsInput | string;
    fullName?: Prisma.StringFieldUpdateOperationsInput | string;
    role?: Prisma.EnumRoleFieldUpdateOperationsInput | $Enums.Role;
    isActive?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    tokenVersion?: Prisma.IntFieldUpdateOperationsInput | number;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    assignedClients?: Prisma.ClientUncheckedUpdateManyWithoutAssignedSalesNestedInput;
    quotations?: Prisma.QuotationUncheckedUpdateManyWithoutSalesNestedInput;
    approvedContracts?: Prisma.ContractUncheckedUpdateManyWithoutApprovedByNestedInput;
    assignedProjects?: Prisma.ProjectUncheckedUpdateManyWithoutFieldLeadNestedInput;
    projectLogs?: Prisma.ProjectLogUncheckedUpdateManyWithoutFieldStaffNestedInput;
    submittedExpenses?: Prisma.ExpenseUncheckedUpdateManyWithoutSubmittedByNestedInput;
    approvedExpenses?: Prisma.ExpenseUncheckedUpdateManyWithoutApprovedByNestedInput;
    verifiedPayments?: Prisma.PaymentUncheckedUpdateManyWithoutVerifiedByNestedInput;
    auditLogs?: Prisma.AuditLogUncheckedUpdateManyWithoutUserNestedInput;
};
export type UserCountOutputType = {
    assignedClients: number;
    quotations: number;
    approvedContracts: number;
    assignedProjects: number;
    projectLogs: number;
    submittedExpenses: number;
    approvedExpenses: number;
    verifiedPayments: number;
    auditLogs: number;
    refreshTokens: number;
};
export type UserCountOutputTypeSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    assignedClients?: boolean | UserCountOutputTypeCountAssignedClientsArgs;
    quotations?: boolean | UserCountOutputTypeCountQuotationsArgs;
    approvedContracts?: boolean | UserCountOutputTypeCountApprovedContractsArgs;
    assignedProjects?: boolean | UserCountOutputTypeCountAssignedProjectsArgs;
    projectLogs?: boolean | UserCountOutputTypeCountProjectLogsArgs;
    submittedExpenses?: boolean | UserCountOutputTypeCountSubmittedExpensesArgs;
    approvedExpenses?: boolean | UserCountOutputTypeCountApprovedExpensesArgs;
    verifiedPayments?: boolean | UserCountOutputTypeCountVerifiedPaymentsArgs;
    auditLogs?: boolean | UserCountOutputTypeCountAuditLogsArgs;
    refreshTokens?: boolean | UserCountOutputTypeCountRefreshTokensArgs;
};
export type UserCountOutputTypeDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.UserCountOutputTypeSelect<ExtArgs> | null;
};
export type UserCountOutputTypeCountAssignedClientsArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ClientWhereInput;
};
export type UserCountOutputTypeCountQuotationsArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.QuotationWhereInput;
};
export type UserCountOutputTypeCountApprovedContractsArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ContractWhereInput;
};
export type UserCountOutputTypeCountAssignedProjectsArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ProjectWhereInput;
};
export type UserCountOutputTypeCountProjectLogsArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ProjectLogWhereInput;
};
export type UserCountOutputTypeCountSubmittedExpensesArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ExpenseWhereInput;
};
export type UserCountOutputTypeCountApprovedExpensesArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ExpenseWhereInput;
};
export type UserCountOutputTypeCountVerifiedPaymentsArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.PaymentWhereInput;
};
export type UserCountOutputTypeCountAuditLogsArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.AuditLogWhereInput;
};
export type UserCountOutputTypeCountRefreshTokensArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.RefreshTokenWhereInput;
};
export type UserSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    email?: boolean;
    password?: boolean;
    fullName?: boolean;
    role?: boolean;
    isActive?: boolean;
    tokenVersion?: boolean;
    createdAt?: boolean;
    updatedAt?: boolean;
    assignedClients?: boolean | Prisma.User$assignedClientsArgs<ExtArgs>;
    quotations?: boolean | Prisma.User$quotationsArgs<ExtArgs>;
    approvedContracts?: boolean | Prisma.User$approvedContractsArgs<ExtArgs>;
    assignedProjects?: boolean | Prisma.User$assignedProjectsArgs<ExtArgs>;
    projectLogs?: boolean | Prisma.User$projectLogsArgs<ExtArgs>;
    submittedExpenses?: boolean | Prisma.User$submittedExpensesArgs<ExtArgs>;
    approvedExpenses?: boolean | Prisma.User$approvedExpensesArgs<ExtArgs>;
    verifiedPayments?: boolean | Prisma.User$verifiedPaymentsArgs<ExtArgs>;
    auditLogs?: boolean | Prisma.User$auditLogsArgs<ExtArgs>;
    refreshTokens?: boolean | Prisma.User$refreshTokensArgs<ExtArgs>;
    _count?: boolean | Prisma.UserCountOutputTypeDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["user"]>;
export type UserSelectCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    email?: boolean;
    password?: boolean;
    fullName?: boolean;
    role?: boolean;
    isActive?: boolean;
    tokenVersion?: boolean;
    createdAt?: boolean;
    updatedAt?: boolean;
}, ExtArgs["result"]["user"]>;
export type UserSelectUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    email?: boolean;
    password?: boolean;
    fullName?: boolean;
    role?: boolean;
    isActive?: boolean;
    tokenVersion?: boolean;
    createdAt?: boolean;
    updatedAt?: boolean;
}, ExtArgs["result"]["user"]>;
export type UserSelectScalar = {
    id?: boolean;
    email?: boolean;
    password?: boolean;
    fullName?: boolean;
    role?: boolean;
    isActive?: boolean;
    tokenVersion?: boolean;
    createdAt?: boolean;
    updatedAt?: boolean;
};
export type UserOmit<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetOmit<"id" | "email" | "password" | "fullName" | "role" | "isActive" | "tokenVersion" | "createdAt" | "updatedAt", ExtArgs["result"]["user"]>;
export type UserInclude<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    assignedClients?: boolean | Prisma.User$assignedClientsArgs<ExtArgs>;
    quotations?: boolean | Prisma.User$quotationsArgs<ExtArgs>;
    approvedContracts?: boolean | Prisma.User$approvedContractsArgs<ExtArgs>;
    assignedProjects?: boolean | Prisma.User$assignedProjectsArgs<ExtArgs>;
    projectLogs?: boolean | Prisma.User$projectLogsArgs<ExtArgs>;
    submittedExpenses?: boolean | Prisma.User$submittedExpensesArgs<ExtArgs>;
    approvedExpenses?: boolean | Prisma.User$approvedExpensesArgs<ExtArgs>;
    verifiedPayments?: boolean | Prisma.User$verifiedPaymentsArgs<ExtArgs>;
    auditLogs?: boolean | Prisma.User$auditLogsArgs<ExtArgs>;
    refreshTokens?: boolean | Prisma.User$refreshTokensArgs<ExtArgs>;
    _count?: boolean | Prisma.UserCountOutputTypeDefaultArgs<ExtArgs>;
};
export type UserIncludeCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {};
export type UserIncludeUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {};
export type $UserPayload<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    name: "User";
    objects: {
        assignedClients: Prisma.$ClientPayload<ExtArgs>[];
        quotations: Prisma.$QuotationPayload<ExtArgs>[];
        approvedContracts: Prisma.$ContractPayload<ExtArgs>[];
        assignedProjects: Prisma.$ProjectPayload<ExtArgs>[];
        projectLogs: Prisma.$ProjectLogPayload<ExtArgs>[];
        submittedExpenses: Prisma.$ExpensePayload<ExtArgs>[];
        approvedExpenses: Prisma.$ExpensePayload<ExtArgs>[];
        verifiedPayments: Prisma.$PaymentPayload<ExtArgs>[];
        auditLogs: Prisma.$AuditLogPayload<ExtArgs>[];
        refreshTokens: Prisma.$RefreshTokenPayload<ExtArgs>[];
    };
    scalars: runtime.Types.Extensions.GetPayloadResult<{
        id: string;
        email: string;
        password: string;
        fullName: string;
        role: $Enums.Role;
        isActive: boolean;
        tokenVersion: number;
        createdAt: Date;
        updatedAt: Date;
    }, ExtArgs["result"]["user"]>;
    composites: {};
};
export type UserGetPayload<S extends boolean | null | undefined | UserDefaultArgs> = runtime.Types.Result.GetResult<Prisma.$UserPayload, S>;
export type UserCountArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = Omit<UserFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
    select?: UserCountAggregateInputType | true;
};
export interface UserDelegate<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['model']['User'];
        meta: {
            name: 'User';
        };
    };
    findUnique<T extends UserFindUniqueArgs>(args: Prisma.SelectSubset<T, UserFindUniqueArgs<ExtArgs>>): Prisma.Prisma__UserClient<runtime.Types.Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findUniqueOrThrow<T extends UserFindUniqueOrThrowArgs>(args: Prisma.SelectSubset<T, UserFindUniqueOrThrowArgs<ExtArgs>>): Prisma.Prisma__UserClient<runtime.Types.Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findFirst<T extends UserFindFirstArgs>(args?: Prisma.SelectSubset<T, UserFindFirstArgs<ExtArgs>>): Prisma.Prisma__UserClient<runtime.Types.Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findFirstOrThrow<T extends UserFindFirstOrThrowArgs>(args?: Prisma.SelectSubset<T, UserFindFirstOrThrowArgs<ExtArgs>>): Prisma.Prisma__UserClient<runtime.Types.Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findMany<T extends UserFindManyArgs>(args?: Prisma.SelectSubset<T, UserFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>;
    create<T extends UserCreateArgs>(args: Prisma.SelectSubset<T, UserCreateArgs<ExtArgs>>): Prisma.Prisma__UserClient<runtime.Types.Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    createMany<T extends UserCreateManyArgs>(args?: Prisma.SelectSubset<T, UserCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    createManyAndReturn<T extends UserCreateManyAndReturnArgs>(args?: Prisma.SelectSubset<T, UserCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>;
    delete<T extends UserDeleteArgs>(args: Prisma.SelectSubset<T, UserDeleteArgs<ExtArgs>>): Prisma.Prisma__UserClient<runtime.Types.Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    update<T extends UserUpdateArgs>(args: Prisma.SelectSubset<T, UserUpdateArgs<ExtArgs>>): Prisma.Prisma__UserClient<runtime.Types.Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    deleteMany<T extends UserDeleteManyArgs>(args?: Prisma.SelectSubset<T, UserDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateMany<T extends UserUpdateManyArgs>(args: Prisma.SelectSubset<T, UserUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateManyAndReturn<T extends UserUpdateManyAndReturnArgs>(args: Prisma.SelectSubset<T, UserUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>;
    upsert<T extends UserUpsertArgs>(args: Prisma.SelectSubset<T, UserUpsertArgs<ExtArgs>>): Prisma.Prisma__UserClient<runtime.Types.Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    count<T extends UserCountArgs>(args?: Prisma.Subset<T, UserCountArgs>): Prisma.PrismaPromise<T extends runtime.Types.Utils.Record<'select', any> ? T['select'] extends true ? number : Prisma.GetScalarType<T['select'], UserCountAggregateOutputType> : number>;
    aggregate<T extends UserAggregateArgs>(args: Prisma.Subset<T, UserAggregateArgs>): Prisma.PrismaPromise<GetUserAggregateType<T>>;
    groupBy<T extends UserGroupByArgs, HasSelectOrTake extends Prisma.Or<Prisma.Extends<'skip', Prisma.Keys<T>>, Prisma.Extends<'take', Prisma.Keys<T>>>, OrderByArg extends Prisma.True extends HasSelectOrTake ? {
        orderBy: UserGroupByArgs['orderBy'];
    } : {
        orderBy?: UserGroupByArgs['orderBy'];
    }, OrderFields extends Prisma.ExcludeUnderscoreKeys<Prisma.Keys<Prisma.MaybeTupleToUnion<T['orderBy']>>>, ByFields extends Prisma.MaybeTupleToUnion<T['by']>, ByValid extends Prisma.Has<ByFields, OrderFields>, HavingFields extends Prisma.GetHavingFields<T['having']>, HavingValid extends Prisma.Has<ByFields, HavingFields>, ByEmpty extends T['by'] extends never[] ? Prisma.True : Prisma.False, InputErrors extends ByEmpty extends Prisma.True ? `Error: "by" must not be empty.` : HavingValid extends Prisma.False ? {
        [P in HavingFields]: P extends ByFields ? never : P extends string ? `Error: Field "${P}" used in "having" needs to be provided in "by".` : [
            Error,
            'Field ',
            P,
            ` in "having" needs to be provided in "by"`
        ];
    }[HavingFields] : 'take' extends Prisma.Keys<T> ? 'orderBy' extends Prisma.Keys<T> ? ByValid extends Prisma.True ? {} : {
        [P in OrderFields]: P extends ByFields ? never : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
    }[OrderFields] : 'Error: If you provide "take", you also need to provide "orderBy"' : 'skip' extends Prisma.Keys<T> ? 'orderBy' extends Prisma.Keys<T> ? ByValid extends Prisma.True ? {} : {
        [P in OrderFields]: P extends ByFields ? never : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
    }[OrderFields] : 'Error: If you provide "skip", you also need to provide "orderBy"' : ByValid extends Prisma.True ? {} : {
        [P in OrderFields]: P extends ByFields ? never : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
    }[OrderFields]>(args: Prisma.SubsetIntersection<T, UserGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetUserGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    readonly fields: UserFieldRefs;
}
export interface Prisma__UserClient<T, Null = never, ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    assignedClients<T extends Prisma.User$assignedClientsArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.User$assignedClientsArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ClientPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>;
    quotations<T extends Prisma.User$quotationsArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.User$quotationsArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$QuotationPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>;
    approvedContracts<T extends Prisma.User$approvedContractsArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.User$approvedContractsArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ContractPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>;
    assignedProjects<T extends Prisma.User$assignedProjectsArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.User$assignedProjectsArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ProjectPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>;
    projectLogs<T extends Prisma.User$projectLogsArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.User$projectLogsArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ProjectLogPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>;
    submittedExpenses<T extends Prisma.User$submittedExpensesArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.User$submittedExpensesArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ExpensePayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>;
    approvedExpenses<T extends Prisma.User$approvedExpensesArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.User$approvedExpensesArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ExpensePayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>;
    verifiedPayments<T extends Prisma.User$verifiedPaymentsArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.User$verifiedPaymentsArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$PaymentPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>;
    auditLogs<T extends Prisma.User$auditLogsArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.User$auditLogsArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$AuditLogPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>;
    refreshTokens<T extends Prisma.User$refreshTokensArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.User$refreshTokensArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$RefreshTokenPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>;
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): runtime.Types.Utils.JsPromise<TResult1 | TResult2>;
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): runtime.Types.Utils.JsPromise<T | TResult>;
    finally(onfinally?: (() => void) | undefined | null): runtime.Types.Utils.JsPromise<T>;
}
export interface UserFieldRefs {
    readonly id: Prisma.FieldRef<"User", 'String'>;
    readonly email: Prisma.FieldRef<"User", 'String'>;
    readonly password: Prisma.FieldRef<"User", 'String'>;
    readonly fullName: Prisma.FieldRef<"User", 'String'>;
    readonly role: Prisma.FieldRef<"User", 'Role'>;
    readonly isActive: Prisma.FieldRef<"User", 'Boolean'>;
    readonly tokenVersion: Prisma.FieldRef<"User", 'Int'>;
    readonly createdAt: Prisma.FieldRef<"User", 'DateTime'>;
    readonly updatedAt: Prisma.FieldRef<"User", 'DateTime'>;
}
export type UserFindUniqueArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.UserSelect<ExtArgs> | null;
    omit?: Prisma.UserOmit<ExtArgs> | null;
    include?: Prisma.UserInclude<ExtArgs> | null;
    where: Prisma.UserWhereUniqueInput;
};
export type UserFindUniqueOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.UserSelect<ExtArgs> | null;
    omit?: Prisma.UserOmit<ExtArgs> | null;
    include?: Prisma.UserInclude<ExtArgs> | null;
    where: Prisma.UserWhereUniqueInput;
};
export type UserFindFirstArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.UserSelect<ExtArgs> | null;
    omit?: Prisma.UserOmit<ExtArgs> | null;
    include?: Prisma.UserInclude<ExtArgs> | null;
    where?: Prisma.UserWhereInput;
    orderBy?: Prisma.UserOrderByWithRelationInput | Prisma.UserOrderByWithRelationInput[];
    cursor?: Prisma.UserWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.UserScalarFieldEnum | Prisma.UserScalarFieldEnum[];
};
export type UserFindFirstOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.UserSelect<ExtArgs> | null;
    omit?: Prisma.UserOmit<ExtArgs> | null;
    include?: Prisma.UserInclude<ExtArgs> | null;
    where?: Prisma.UserWhereInput;
    orderBy?: Prisma.UserOrderByWithRelationInput | Prisma.UserOrderByWithRelationInput[];
    cursor?: Prisma.UserWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.UserScalarFieldEnum | Prisma.UserScalarFieldEnum[];
};
export type UserFindManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.UserSelect<ExtArgs> | null;
    omit?: Prisma.UserOmit<ExtArgs> | null;
    include?: Prisma.UserInclude<ExtArgs> | null;
    where?: Prisma.UserWhereInput;
    orderBy?: Prisma.UserOrderByWithRelationInput | Prisma.UserOrderByWithRelationInput[];
    cursor?: Prisma.UserWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.UserScalarFieldEnum | Prisma.UserScalarFieldEnum[];
};
export type UserCreateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.UserSelect<ExtArgs> | null;
    omit?: Prisma.UserOmit<ExtArgs> | null;
    include?: Prisma.UserInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.UserCreateInput, Prisma.UserUncheckedCreateInput>;
};
export type UserCreateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.UserCreateManyInput | Prisma.UserCreateManyInput[];
    skipDuplicates?: boolean;
};
export type UserCreateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.UserSelectCreateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.UserOmit<ExtArgs> | null;
    data: Prisma.UserCreateManyInput | Prisma.UserCreateManyInput[];
    skipDuplicates?: boolean;
};
export type UserUpdateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.UserSelect<ExtArgs> | null;
    omit?: Prisma.UserOmit<ExtArgs> | null;
    include?: Prisma.UserInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.UserUpdateInput, Prisma.UserUncheckedUpdateInput>;
    where: Prisma.UserWhereUniqueInput;
};
export type UserUpdateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.XOR<Prisma.UserUpdateManyMutationInput, Prisma.UserUncheckedUpdateManyInput>;
    where?: Prisma.UserWhereInput;
    limit?: number;
};
export type UserUpdateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.UserSelectUpdateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.UserOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.UserUpdateManyMutationInput, Prisma.UserUncheckedUpdateManyInput>;
    where?: Prisma.UserWhereInput;
    limit?: number;
};
export type UserUpsertArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.UserSelect<ExtArgs> | null;
    omit?: Prisma.UserOmit<ExtArgs> | null;
    include?: Prisma.UserInclude<ExtArgs> | null;
    where: Prisma.UserWhereUniqueInput;
    create: Prisma.XOR<Prisma.UserCreateInput, Prisma.UserUncheckedCreateInput>;
    update: Prisma.XOR<Prisma.UserUpdateInput, Prisma.UserUncheckedUpdateInput>;
};
export type UserDeleteArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.UserSelect<ExtArgs> | null;
    omit?: Prisma.UserOmit<ExtArgs> | null;
    include?: Prisma.UserInclude<ExtArgs> | null;
    where: Prisma.UserWhereUniqueInput;
};
export type UserDeleteManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.UserWhereInput;
    limit?: number;
};
export type User$assignedClientsArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ClientSelect<ExtArgs> | null;
    omit?: Prisma.ClientOmit<ExtArgs> | null;
    include?: Prisma.ClientInclude<ExtArgs> | null;
    where?: Prisma.ClientWhereInput;
    orderBy?: Prisma.ClientOrderByWithRelationInput | Prisma.ClientOrderByWithRelationInput[];
    cursor?: Prisma.ClientWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.ClientScalarFieldEnum | Prisma.ClientScalarFieldEnum[];
};
export type User$quotationsArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.QuotationSelect<ExtArgs> | null;
    omit?: Prisma.QuotationOmit<ExtArgs> | null;
    include?: Prisma.QuotationInclude<ExtArgs> | null;
    where?: Prisma.QuotationWhereInput;
    orderBy?: Prisma.QuotationOrderByWithRelationInput | Prisma.QuotationOrderByWithRelationInput[];
    cursor?: Prisma.QuotationWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.QuotationScalarFieldEnum | Prisma.QuotationScalarFieldEnum[];
};
export type User$approvedContractsArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ContractSelect<ExtArgs> | null;
    omit?: Prisma.ContractOmit<ExtArgs> | null;
    include?: Prisma.ContractInclude<ExtArgs> | null;
    where?: Prisma.ContractWhereInput;
    orderBy?: Prisma.ContractOrderByWithRelationInput | Prisma.ContractOrderByWithRelationInput[];
    cursor?: Prisma.ContractWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.ContractScalarFieldEnum | Prisma.ContractScalarFieldEnum[];
};
export type User$assignedProjectsArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProjectSelect<ExtArgs> | null;
    omit?: Prisma.ProjectOmit<ExtArgs> | null;
    include?: Prisma.ProjectInclude<ExtArgs> | null;
    where?: Prisma.ProjectWhereInput;
    orderBy?: Prisma.ProjectOrderByWithRelationInput | Prisma.ProjectOrderByWithRelationInput[];
    cursor?: Prisma.ProjectWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.ProjectScalarFieldEnum | Prisma.ProjectScalarFieldEnum[];
};
export type User$projectLogsArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProjectLogSelect<ExtArgs> | null;
    omit?: Prisma.ProjectLogOmit<ExtArgs> | null;
    include?: Prisma.ProjectLogInclude<ExtArgs> | null;
    where?: Prisma.ProjectLogWhereInput;
    orderBy?: Prisma.ProjectLogOrderByWithRelationInput | Prisma.ProjectLogOrderByWithRelationInput[];
    cursor?: Prisma.ProjectLogWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.ProjectLogScalarFieldEnum | Prisma.ProjectLogScalarFieldEnum[];
};
export type User$submittedExpensesArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ExpenseSelect<ExtArgs> | null;
    omit?: Prisma.ExpenseOmit<ExtArgs> | null;
    include?: Prisma.ExpenseInclude<ExtArgs> | null;
    where?: Prisma.ExpenseWhereInput;
    orderBy?: Prisma.ExpenseOrderByWithRelationInput | Prisma.ExpenseOrderByWithRelationInput[];
    cursor?: Prisma.ExpenseWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.ExpenseScalarFieldEnum | Prisma.ExpenseScalarFieldEnum[];
};
export type User$approvedExpensesArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ExpenseSelect<ExtArgs> | null;
    omit?: Prisma.ExpenseOmit<ExtArgs> | null;
    include?: Prisma.ExpenseInclude<ExtArgs> | null;
    where?: Prisma.ExpenseWhereInput;
    orderBy?: Prisma.ExpenseOrderByWithRelationInput | Prisma.ExpenseOrderByWithRelationInput[];
    cursor?: Prisma.ExpenseWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.ExpenseScalarFieldEnum | Prisma.ExpenseScalarFieldEnum[];
};
export type User$verifiedPaymentsArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.PaymentSelect<ExtArgs> | null;
    omit?: Prisma.PaymentOmit<ExtArgs> | null;
    include?: Prisma.PaymentInclude<ExtArgs> | null;
    where?: Prisma.PaymentWhereInput;
    orderBy?: Prisma.PaymentOrderByWithRelationInput | Prisma.PaymentOrderByWithRelationInput[];
    cursor?: Prisma.PaymentWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.PaymentScalarFieldEnum | Prisma.PaymentScalarFieldEnum[];
};
export type User$auditLogsArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.AuditLogSelect<ExtArgs> | null;
    omit?: Prisma.AuditLogOmit<ExtArgs> | null;
    include?: Prisma.AuditLogInclude<ExtArgs> | null;
    where?: Prisma.AuditLogWhereInput;
    orderBy?: Prisma.AuditLogOrderByWithRelationInput | Prisma.AuditLogOrderByWithRelationInput[];
    cursor?: Prisma.AuditLogWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.AuditLogScalarFieldEnum | Prisma.AuditLogScalarFieldEnum[];
};
export type User$refreshTokensArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.RefreshTokenSelect<ExtArgs> | null;
    omit?: Prisma.RefreshTokenOmit<ExtArgs> | null;
    include?: Prisma.RefreshTokenInclude<ExtArgs> | null;
    where?: Prisma.RefreshTokenWhereInput;
    orderBy?: Prisma.RefreshTokenOrderByWithRelationInput | Prisma.RefreshTokenOrderByWithRelationInput[];
    cursor?: Prisma.RefreshTokenWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.RefreshTokenScalarFieldEnum | Prisma.RefreshTokenScalarFieldEnum[];
};
export type UserDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.UserSelect<ExtArgs> | null;
    omit?: Prisma.UserOmit<ExtArgs> | null;
    include?: Prisma.UserInclude<ExtArgs> | null;
};

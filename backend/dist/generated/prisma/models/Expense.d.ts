import type * as runtime from "@prisma/client/runtime/client";
import type * as $Enums from "../enums.js";
import type * as Prisma from "../internal/prismaNamespace.js";
export type ExpenseModel = runtime.Types.Result.DefaultSelection<Prisma.$ExpensePayload>;
export type AggregateExpense = {
    _count: ExpenseCountAggregateOutputType | null;
    _avg: ExpenseAvgAggregateOutputType | null;
    _sum: ExpenseSumAggregateOutputType | null;
    _min: ExpenseMinAggregateOutputType | null;
    _max: ExpenseMaxAggregateOutputType | null;
};
export type ExpenseAvgAggregateOutputType = {
    amount: runtime.Decimal | null;
};
export type ExpenseSumAggregateOutputType = {
    amount: runtime.Decimal | null;
};
export type ExpenseMinAggregateOutputType = {
    id: string | null;
    projectId: string | null;
    submittedById: string | null;
    category: string | null;
    description: string | null;
    amount: runtime.Decimal | null;
    receiptUrl: string | null;
    status: $Enums.ExpenseStatus | null;
    approvedById: string | null;
    rejectionReason: string | null;
    expenseDate: Date | null;
    createdAt: Date | null;
    updatedAt: Date | null;
};
export type ExpenseMaxAggregateOutputType = {
    id: string | null;
    projectId: string | null;
    submittedById: string | null;
    category: string | null;
    description: string | null;
    amount: runtime.Decimal | null;
    receiptUrl: string | null;
    status: $Enums.ExpenseStatus | null;
    approvedById: string | null;
    rejectionReason: string | null;
    expenseDate: Date | null;
    createdAt: Date | null;
    updatedAt: Date | null;
};
export type ExpenseCountAggregateOutputType = {
    id: number;
    projectId: number;
    submittedById: number;
    category: number;
    description: number;
    amount: number;
    receiptUrl: number;
    status: number;
    approvedById: number;
    rejectionReason: number;
    expenseDate: number;
    createdAt: number;
    updatedAt: number;
    _all: number;
};
export type ExpenseAvgAggregateInputType = {
    amount?: true;
};
export type ExpenseSumAggregateInputType = {
    amount?: true;
};
export type ExpenseMinAggregateInputType = {
    id?: true;
    projectId?: true;
    submittedById?: true;
    category?: true;
    description?: true;
    amount?: true;
    receiptUrl?: true;
    status?: true;
    approvedById?: true;
    rejectionReason?: true;
    expenseDate?: true;
    createdAt?: true;
    updatedAt?: true;
};
export type ExpenseMaxAggregateInputType = {
    id?: true;
    projectId?: true;
    submittedById?: true;
    category?: true;
    description?: true;
    amount?: true;
    receiptUrl?: true;
    status?: true;
    approvedById?: true;
    rejectionReason?: true;
    expenseDate?: true;
    createdAt?: true;
    updatedAt?: true;
};
export type ExpenseCountAggregateInputType = {
    id?: true;
    projectId?: true;
    submittedById?: true;
    category?: true;
    description?: true;
    amount?: true;
    receiptUrl?: true;
    status?: true;
    approvedById?: true;
    rejectionReason?: true;
    expenseDate?: true;
    createdAt?: true;
    updatedAt?: true;
    _all?: true;
};
export type ExpenseAggregateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ExpenseWhereInput;
    orderBy?: Prisma.ExpenseOrderByWithRelationInput | Prisma.ExpenseOrderByWithRelationInput[];
    cursor?: Prisma.ExpenseWhereUniqueInput;
    take?: number;
    skip?: number;
    _count?: true | ExpenseCountAggregateInputType;
    _avg?: ExpenseAvgAggregateInputType;
    _sum?: ExpenseSumAggregateInputType;
    _min?: ExpenseMinAggregateInputType;
    _max?: ExpenseMaxAggregateInputType;
};
export type GetExpenseAggregateType<T extends ExpenseAggregateArgs> = {
    [P in keyof T & keyof AggregateExpense]: P extends '_count' | 'count' ? T[P] extends true ? number : Prisma.GetScalarType<T[P], AggregateExpense[P]> : Prisma.GetScalarType<T[P], AggregateExpense[P]>;
};
export type ExpenseGroupByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ExpenseWhereInput;
    orderBy?: Prisma.ExpenseOrderByWithAggregationInput | Prisma.ExpenseOrderByWithAggregationInput[];
    by: Prisma.ExpenseScalarFieldEnum[] | Prisma.ExpenseScalarFieldEnum;
    having?: Prisma.ExpenseScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: ExpenseCountAggregateInputType | true;
    _avg?: ExpenseAvgAggregateInputType;
    _sum?: ExpenseSumAggregateInputType;
    _min?: ExpenseMinAggregateInputType;
    _max?: ExpenseMaxAggregateInputType;
};
export type ExpenseGroupByOutputType = {
    id: string;
    projectId: string;
    submittedById: string;
    category: string;
    description: string;
    amount: runtime.Decimal;
    receiptUrl: string | null;
    status: $Enums.ExpenseStatus;
    approvedById: string | null;
    rejectionReason: string | null;
    expenseDate: Date;
    createdAt: Date;
    updatedAt: Date;
    _count: ExpenseCountAggregateOutputType | null;
    _avg: ExpenseAvgAggregateOutputType | null;
    _sum: ExpenseSumAggregateOutputType | null;
    _min: ExpenseMinAggregateOutputType | null;
    _max: ExpenseMaxAggregateOutputType | null;
};
export type GetExpenseGroupByPayload<T extends ExpenseGroupByArgs> = Prisma.PrismaPromise<Array<Prisma.PickEnumerable<ExpenseGroupByOutputType, T['by']> & {
    [P in ((keyof T) & (keyof ExpenseGroupByOutputType))]: P extends '_count' ? T[P] extends boolean ? number : Prisma.GetScalarType<T[P], ExpenseGroupByOutputType[P]> : Prisma.GetScalarType<T[P], ExpenseGroupByOutputType[P]>;
}>>;
export type ExpenseWhereInput = {
    AND?: Prisma.ExpenseWhereInput | Prisma.ExpenseWhereInput[];
    OR?: Prisma.ExpenseWhereInput[];
    NOT?: Prisma.ExpenseWhereInput | Prisma.ExpenseWhereInput[];
    id?: Prisma.StringFilter<"Expense"> | string;
    projectId?: Prisma.StringFilter<"Expense"> | string;
    submittedById?: Prisma.StringFilter<"Expense"> | string;
    category?: Prisma.StringFilter<"Expense"> | string;
    description?: Prisma.StringFilter<"Expense"> | string;
    amount?: Prisma.DecimalFilter<"Expense"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    receiptUrl?: Prisma.StringNullableFilter<"Expense"> | string | null;
    status?: Prisma.EnumExpenseStatusFilter<"Expense"> | $Enums.ExpenseStatus;
    approvedById?: Prisma.StringNullableFilter<"Expense"> | string | null;
    rejectionReason?: Prisma.StringNullableFilter<"Expense"> | string | null;
    expenseDate?: Prisma.DateTimeFilter<"Expense"> | Date | string;
    createdAt?: Prisma.DateTimeFilter<"Expense"> | Date | string;
    updatedAt?: Prisma.DateTimeFilter<"Expense"> | Date | string;
    project?: Prisma.XOR<Prisma.ProjectScalarRelationFilter, Prisma.ProjectWhereInput>;
    submittedBy?: Prisma.XOR<Prisma.UserScalarRelationFilter, Prisma.UserWhereInput>;
    approvedBy?: Prisma.XOR<Prisma.UserNullableScalarRelationFilter, Prisma.UserWhereInput> | null;
};
export type ExpenseOrderByWithRelationInput = {
    id?: Prisma.SortOrder;
    projectId?: Prisma.SortOrder;
    submittedById?: Prisma.SortOrder;
    category?: Prisma.SortOrder;
    description?: Prisma.SortOrder;
    amount?: Prisma.SortOrder;
    receiptUrl?: Prisma.SortOrderInput | Prisma.SortOrder;
    status?: Prisma.SortOrder;
    approvedById?: Prisma.SortOrderInput | Prisma.SortOrder;
    rejectionReason?: Prisma.SortOrderInput | Prisma.SortOrder;
    expenseDate?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
    project?: Prisma.ProjectOrderByWithRelationInput;
    submittedBy?: Prisma.UserOrderByWithRelationInput;
    approvedBy?: Prisma.UserOrderByWithRelationInput;
};
export type ExpenseWhereUniqueInput = Prisma.AtLeast<{
    id?: string;
    AND?: Prisma.ExpenseWhereInput | Prisma.ExpenseWhereInput[];
    OR?: Prisma.ExpenseWhereInput[];
    NOT?: Prisma.ExpenseWhereInput | Prisma.ExpenseWhereInput[];
    projectId?: Prisma.StringFilter<"Expense"> | string;
    submittedById?: Prisma.StringFilter<"Expense"> | string;
    category?: Prisma.StringFilter<"Expense"> | string;
    description?: Prisma.StringFilter<"Expense"> | string;
    amount?: Prisma.DecimalFilter<"Expense"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    receiptUrl?: Prisma.StringNullableFilter<"Expense"> | string | null;
    status?: Prisma.EnumExpenseStatusFilter<"Expense"> | $Enums.ExpenseStatus;
    approvedById?: Prisma.StringNullableFilter<"Expense"> | string | null;
    rejectionReason?: Prisma.StringNullableFilter<"Expense"> | string | null;
    expenseDate?: Prisma.DateTimeFilter<"Expense"> | Date | string;
    createdAt?: Prisma.DateTimeFilter<"Expense"> | Date | string;
    updatedAt?: Prisma.DateTimeFilter<"Expense"> | Date | string;
    project?: Prisma.XOR<Prisma.ProjectScalarRelationFilter, Prisma.ProjectWhereInput>;
    submittedBy?: Prisma.XOR<Prisma.UserScalarRelationFilter, Prisma.UserWhereInput>;
    approvedBy?: Prisma.XOR<Prisma.UserNullableScalarRelationFilter, Prisma.UserWhereInput> | null;
}, "id">;
export type ExpenseOrderByWithAggregationInput = {
    id?: Prisma.SortOrder;
    projectId?: Prisma.SortOrder;
    submittedById?: Prisma.SortOrder;
    category?: Prisma.SortOrder;
    description?: Prisma.SortOrder;
    amount?: Prisma.SortOrder;
    receiptUrl?: Prisma.SortOrderInput | Prisma.SortOrder;
    status?: Prisma.SortOrder;
    approvedById?: Prisma.SortOrderInput | Prisma.SortOrder;
    rejectionReason?: Prisma.SortOrderInput | Prisma.SortOrder;
    expenseDate?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
    _count?: Prisma.ExpenseCountOrderByAggregateInput;
    _avg?: Prisma.ExpenseAvgOrderByAggregateInput;
    _max?: Prisma.ExpenseMaxOrderByAggregateInput;
    _min?: Prisma.ExpenseMinOrderByAggregateInput;
    _sum?: Prisma.ExpenseSumOrderByAggregateInput;
};
export type ExpenseScalarWhereWithAggregatesInput = {
    AND?: Prisma.ExpenseScalarWhereWithAggregatesInput | Prisma.ExpenseScalarWhereWithAggregatesInput[];
    OR?: Prisma.ExpenseScalarWhereWithAggregatesInput[];
    NOT?: Prisma.ExpenseScalarWhereWithAggregatesInput | Prisma.ExpenseScalarWhereWithAggregatesInput[];
    id?: Prisma.StringWithAggregatesFilter<"Expense"> | string;
    projectId?: Prisma.StringWithAggregatesFilter<"Expense"> | string;
    submittedById?: Prisma.StringWithAggregatesFilter<"Expense"> | string;
    category?: Prisma.StringWithAggregatesFilter<"Expense"> | string;
    description?: Prisma.StringWithAggregatesFilter<"Expense"> | string;
    amount?: Prisma.DecimalWithAggregatesFilter<"Expense"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    receiptUrl?: Prisma.StringNullableWithAggregatesFilter<"Expense"> | string | null;
    status?: Prisma.EnumExpenseStatusWithAggregatesFilter<"Expense"> | $Enums.ExpenseStatus;
    approvedById?: Prisma.StringNullableWithAggregatesFilter<"Expense"> | string | null;
    rejectionReason?: Prisma.StringNullableWithAggregatesFilter<"Expense"> | string | null;
    expenseDate?: Prisma.DateTimeWithAggregatesFilter<"Expense"> | Date | string;
    createdAt?: Prisma.DateTimeWithAggregatesFilter<"Expense"> | Date | string;
    updatedAt?: Prisma.DateTimeWithAggregatesFilter<"Expense"> | Date | string;
};
export type ExpenseCreateInput = {
    id?: string;
    category: string;
    description: string;
    amount: runtime.Decimal | runtime.DecimalJsLike | number | string;
    receiptUrl?: string | null;
    status?: $Enums.ExpenseStatus;
    rejectionReason?: string | null;
    expenseDate?: Date | string;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    project: Prisma.ProjectCreateNestedOneWithoutExpensesInput;
    submittedBy: Prisma.UserCreateNestedOneWithoutSubmittedExpensesInput;
    approvedBy?: Prisma.UserCreateNestedOneWithoutApprovedExpensesInput;
};
export type ExpenseUncheckedCreateInput = {
    id?: string;
    projectId: string;
    submittedById: string;
    category: string;
    description: string;
    amount: runtime.Decimal | runtime.DecimalJsLike | number | string;
    receiptUrl?: string | null;
    status?: $Enums.ExpenseStatus;
    approvedById?: string | null;
    rejectionReason?: string | null;
    expenseDate?: Date | string;
    createdAt?: Date | string;
    updatedAt?: Date | string;
};
export type ExpenseUpdateInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    category?: Prisma.StringFieldUpdateOperationsInput | string;
    description?: Prisma.StringFieldUpdateOperationsInput | string;
    amount?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    receiptUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    status?: Prisma.EnumExpenseStatusFieldUpdateOperationsInput | $Enums.ExpenseStatus;
    rejectionReason?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    expenseDate?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    project?: Prisma.ProjectUpdateOneRequiredWithoutExpensesNestedInput;
    submittedBy?: Prisma.UserUpdateOneRequiredWithoutSubmittedExpensesNestedInput;
    approvedBy?: Prisma.UserUpdateOneWithoutApprovedExpensesNestedInput;
};
export type ExpenseUncheckedUpdateInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    projectId?: Prisma.StringFieldUpdateOperationsInput | string;
    submittedById?: Prisma.StringFieldUpdateOperationsInput | string;
    category?: Prisma.StringFieldUpdateOperationsInput | string;
    description?: Prisma.StringFieldUpdateOperationsInput | string;
    amount?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    receiptUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    status?: Prisma.EnumExpenseStatusFieldUpdateOperationsInput | $Enums.ExpenseStatus;
    approvedById?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    rejectionReason?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    expenseDate?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ExpenseCreateManyInput = {
    id?: string;
    projectId: string;
    submittedById: string;
    category: string;
    description: string;
    amount: runtime.Decimal | runtime.DecimalJsLike | number | string;
    receiptUrl?: string | null;
    status?: $Enums.ExpenseStatus;
    approvedById?: string | null;
    rejectionReason?: string | null;
    expenseDate?: Date | string;
    createdAt?: Date | string;
    updatedAt?: Date | string;
};
export type ExpenseUpdateManyMutationInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    category?: Prisma.StringFieldUpdateOperationsInput | string;
    description?: Prisma.StringFieldUpdateOperationsInput | string;
    amount?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    receiptUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    status?: Prisma.EnumExpenseStatusFieldUpdateOperationsInput | $Enums.ExpenseStatus;
    rejectionReason?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    expenseDate?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ExpenseUncheckedUpdateManyInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    projectId?: Prisma.StringFieldUpdateOperationsInput | string;
    submittedById?: Prisma.StringFieldUpdateOperationsInput | string;
    category?: Prisma.StringFieldUpdateOperationsInput | string;
    description?: Prisma.StringFieldUpdateOperationsInput | string;
    amount?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    receiptUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    status?: Prisma.EnumExpenseStatusFieldUpdateOperationsInput | $Enums.ExpenseStatus;
    approvedById?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    rejectionReason?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    expenseDate?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ExpenseListRelationFilter = {
    every?: Prisma.ExpenseWhereInput;
    some?: Prisma.ExpenseWhereInput;
    none?: Prisma.ExpenseWhereInput;
};
export type ExpenseOrderByRelationAggregateInput = {
    _count?: Prisma.SortOrder;
};
export type ExpenseCountOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    projectId?: Prisma.SortOrder;
    submittedById?: Prisma.SortOrder;
    category?: Prisma.SortOrder;
    description?: Prisma.SortOrder;
    amount?: Prisma.SortOrder;
    receiptUrl?: Prisma.SortOrder;
    status?: Prisma.SortOrder;
    approvedById?: Prisma.SortOrder;
    rejectionReason?: Prisma.SortOrder;
    expenseDate?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
};
export type ExpenseAvgOrderByAggregateInput = {
    amount?: Prisma.SortOrder;
};
export type ExpenseMaxOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    projectId?: Prisma.SortOrder;
    submittedById?: Prisma.SortOrder;
    category?: Prisma.SortOrder;
    description?: Prisma.SortOrder;
    amount?: Prisma.SortOrder;
    receiptUrl?: Prisma.SortOrder;
    status?: Prisma.SortOrder;
    approvedById?: Prisma.SortOrder;
    rejectionReason?: Prisma.SortOrder;
    expenseDate?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
};
export type ExpenseMinOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    projectId?: Prisma.SortOrder;
    submittedById?: Prisma.SortOrder;
    category?: Prisma.SortOrder;
    description?: Prisma.SortOrder;
    amount?: Prisma.SortOrder;
    receiptUrl?: Prisma.SortOrder;
    status?: Prisma.SortOrder;
    approvedById?: Prisma.SortOrder;
    rejectionReason?: Prisma.SortOrder;
    expenseDate?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
};
export type ExpenseSumOrderByAggregateInput = {
    amount?: Prisma.SortOrder;
};
export type ExpenseCreateNestedManyWithoutSubmittedByInput = {
    create?: Prisma.XOR<Prisma.ExpenseCreateWithoutSubmittedByInput, Prisma.ExpenseUncheckedCreateWithoutSubmittedByInput> | Prisma.ExpenseCreateWithoutSubmittedByInput[] | Prisma.ExpenseUncheckedCreateWithoutSubmittedByInput[];
    connectOrCreate?: Prisma.ExpenseCreateOrConnectWithoutSubmittedByInput | Prisma.ExpenseCreateOrConnectWithoutSubmittedByInput[];
    createMany?: Prisma.ExpenseCreateManySubmittedByInputEnvelope;
    connect?: Prisma.ExpenseWhereUniqueInput | Prisma.ExpenseWhereUniqueInput[];
};
export type ExpenseCreateNestedManyWithoutApprovedByInput = {
    create?: Prisma.XOR<Prisma.ExpenseCreateWithoutApprovedByInput, Prisma.ExpenseUncheckedCreateWithoutApprovedByInput> | Prisma.ExpenseCreateWithoutApprovedByInput[] | Prisma.ExpenseUncheckedCreateWithoutApprovedByInput[];
    connectOrCreate?: Prisma.ExpenseCreateOrConnectWithoutApprovedByInput | Prisma.ExpenseCreateOrConnectWithoutApprovedByInput[];
    createMany?: Prisma.ExpenseCreateManyApprovedByInputEnvelope;
    connect?: Prisma.ExpenseWhereUniqueInput | Prisma.ExpenseWhereUniqueInput[];
};
export type ExpenseUncheckedCreateNestedManyWithoutSubmittedByInput = {
    create?: Prisma.XOR<Prisma.ExpenseCreateWithoutSubmittedByInput, Prisma.ExpenseUncheckedCreateWithoutSubmittedByInput> | Prisma.ExpenseCreateWithoutSubmittedByInput[] | Prisma.ExpenseUncheckedCreateWithoutSubmittedByInput[];
    connectOrCreate?: Prisma.ExpenseCreateOrConnectWithoutSubmittedByInput | Prisma.ExpenseCreateOrConnectWithoutSubmittedByInput[];
    createMany?: Prisma.ExpenseCreateManySubmittedByInputEnvelope;
    connect?: Prisma.ExpenseWhereUniqueInput | Prisma.ExpenseWhereUniqueInput[];
};
export type ExpenseUncheckedCreateNestedManyWithoutApprovedByInput = {
    create?: Prisma.XOR<Prisma.ExpenseCreateWithoutApprovedByInput, Prisma.ExpenseUncheckedCreateWithoutApprovedByInput> | Prisma.ExpenseCreateWithoutApprovedByInput[] | Prisma.ExpenseUncheckedCreateWithoutApprovedByInput[];
    connectOrCreate?: Prisma.ExpenseCreateOrConnectWithoutApprovedByInput | Prisma.ExpenseCreateOrConnectWithoutApprovedByInput[];
    createMany?: Prisma.ExpenseCreateManyApprovedByInputEnvelope;
    connect?: Prisma.ExpenseWhereUniqueInput | Prisma.ExpenseWhereUniqueInput[];
};
export type ExpenseUpdateManyWithoutSubmittedByNestedInput = {
    create?: Prisma.XOR<Prisma.ExpenseCreateWithoutSubmittedByInput, Prisma.ExpenseUncheckedCreateWithoutSubmittedByInput> | Prisma.ExpenseCreateWithoutSubmittedByInput[] | Prisma.ExpenseUncheckedCreateWithoutSubmittedByInput[];
    connectOrCreate?: Prisma.ExpenseCreateOrConnectWithoutSubmittedByInput | Prisma.ExpenseCreateOrConnectWithoutSubmittedByInput[];
    upsert?: Prisma.ExpenseUpsertWithWhereUniqueWithoutSubmittedByInput | Prisma.ExpenseUpsertWithWhereUniqueWithoutSubmittedByInput[];
    createMany?: Prisma.ExpenseCreateManySubmittedByInputEnvelope;
    set?: Prisma.ExpenseWhereUniqueInput | Prisma.ExpenseWhereUniqueInput[];
    disconnect?: Prisma.ExpenseWhereUniqueInput | Prisma.ExpenseWhereUniqueInput[];
    delete?: Prisma.ExpenseWhereUniqueInput | Prisma.ExpenseWhereUniqueInput[];
    connect?: Prisma.ExpenseWhereUniqueInput | Prisma.ExpenseWhereUniqueInput[];
    update?: Prisma.ExpenseUpdateWithWhereUniqueWithoutSubmittedByInput | Prisma.ExpenseUpdateWithWhereUniqueWithoutSubmittedByInput[];
    updateMany?: Prisma.ExpenseUpdateManyWithWhereWithoutSubmittedByInput | Prisma.ExpenseUpdateManyWithWhereWithoutSubmittedByInput[];
    deleteMany?: Prisma.ExpenseScalarWhereInput | Prisma.ExpenseScalarWhereInput[];
};
export type ExpenseUpdateManyWithoutApprovedByNestedInput = {
    create?: Prisma.XOR<Prisma.ExpenseCreateWithoutApprovedByInput, Prisma.ExpenseUncheckedCreateWithoutApprovedByInput> | Prisma.ExpenseCreateWithoutApprovedByInput[] | Prisma.ExpenseUncheckedCreateWithoutApprovedByInput[];
    connectOrCreate?: Prisma.ExpenseCreateOrConnectWithoutApprovedByInput | Prisma.ExpenseCreateOrConnectWithoutApprovedByInput[];
    upsert?: Prisma.ExpenseUpsertWithWhereUniqueWithoutApprovedByInput | Prisma.ExpenseUpsertWithWhereUniqueWithoutApprovedByInput[];
    createMany?: Prisma.ExpenseCreateManyApprovedByInputEnvelope;
    set?: Prisma.ExpenseWhereUniqueInput | Prisma.ExpenseWhereUniqueInput[];
    disconnect?: Prisma.ExpenseWhereUniqueInput | Prisma.ExpenseWhereUniqueInput[];
    delete?: Prisma.ExpenseWhereUniqueInput | Prisma.ExpenseWhereUniqueInput[];
    connect?: Prisma.ExpenseWhereUniqueInput | Prisma.ExpenseWhereUniqueInput[];
    update?: Prisma.ExpenseUpdateWithWhereUniqueWithoutApprovedByInput | Prisma.ExpenseUpdateWithWhereUniqueWithoutApprovedByInput[];
    updateMany?: Prisma.ExpenseUpdateManyWithWhereWithoutApprovedByInput | Prisma.ExpenseUpdateManyWithWhereWithoutApprovedByInput[];
    deleteMany?: Prisma.ExpenseScalarWhereInput | Prisma.ExpenseScalarWhereInput[];
};
export type ExpenseUncheckedUpdateManyWithoutSubmittedByNestedInput = {
    create?: Prisma.XOR<Prisma.ExpenseCreateWithoutSubmittedByInput, Prisma.ExpenseUncheckedCreateWithoutSubmittedByInput> | Prisma.ExpenseCreateWithoutSubmittedByInput[] | Prisma.ExpenseUncheckedCreateWithoutSubmittedByInput[];
    connectOrCreate?: Prisma.ExpenseCreateOrConnectWithoutSubmittedByInput | Prisma.ExpenseCreateOrConnectWithoutSubmittedByInput[];
    upsert?: Prisma.ExpenseUpsertWithWhereUniqueWithoutSubmittedByInput | Prisma.ExpenseUpsertWithWhereUniqueWithoutSubmittedByInput[];
    createMany?: Prisma.ExpenseCreateManySubmittedByInputEnvelope;
    set?: Prisma.ExpenseWhereUniqueInput | Prisma.ExpenseWhereUniqueInput[];
    disconnect?: Prisma.ExpenseWhereUniqueInput | Prisma.ExpenseWhereUniqueInput[];
    delete?: Prisma.ExpenseWhereUniqueInput | Prisma.ExpenseWhereUniqueInput[];
    connect?: Prisma.ExpenseWhereUniqueInput | Prisma.ExpenseWhereUniqueInput[];
    update?: Prisma.ExpenseUpdateWithWhereUniqueWithoutSubmittedByInput | Prisma.ExpenseUpdateWithWhereUniqueWithoutSubmittedByInput[];
    updateMany?: Prisma.ExpenseUpdateManyWithWhereWithoutSubmittedByInput | Prisma.ExpenseUpdateManyWithWhereWithoutSubmittedByInput[];
    deleteMany?: Prisma.ExpenseScalarWhereInput | Prisma.ExpenseScalarWhereInput[];
};
export type ExpenseUncheckedUpdateManyWithoutApprovedByNestedInput = {
    create?: Prisma.XOR<Prisma.ExpenseCreateWithoutApprovedByInput, Prisma.ExpenseUncheckedCreateWithoutApprovedByInput> | Prisma.ExpenseCreateWithoutApprovedByInput[] | Prisma.ExpenseUncheckedCreateWithoutApprovedByInput[];
    connectOrCreate?: Prisma.ExpenseCreateOrConnectWithoutApprovedByInput | Prisma.ExpenseCreateOrConnectWithoutApprovedByInput[];
    upsert?: Prisma.ExpenseUpsertWithWhereUniqueWithoutApprovedByInput | Prisma.ExpenseUpsertWithWhereUniqueWithoutApprovedByInput[];
    createMany?: Prisma.ExpenseCreateManyApprovedByInputEnvelope;
    set?: Prisma.ExpenseWhereUniqueInput | Prisma.ExpenseWhereUniqueInput[];
    disconnect?: Prisma.ExpenseWhereUniqueInput | Prisma.ExpenseWhereUniqueInput[];
    delete?: Prisma.ExpenseWhereUniqueInput | Prisma.ExpenseWhereUniqueInput[];
    connect?: Prisma.ExpenseWhereUniqueInput | Prisma.ExpenseWhereUniqueInput[];
    update?: Prisma.ExpenseUpdateWithWhereUniqueWithoutApprovedByInput | Prisma.ExpenseUpdateWithWhereUniqueWithoutApprovedByInput[];
    updateMany?: Prisma.ExpenseUpdateManyWithWhereWithoutApprovedByInput | Prisma.ExpenseUpdateManyWithWhereWithoutApprovedByInput[];
    deleteMany?: Prisma.ExpenseScalarWhereInput | Prisma.ExpenseScalarWhereInput[];
};
export type ExpenseCreateNestedManyWithoutProjectInput = {
    create?: Prisma.XOR<Prisma.ExpenseCreateWithoutProjectInput, Prisma.ExpenseUncheckedCreateWithoutProjectInput> | Prisma.ExpenseCreateWithoutProjectInput[] | Prisma.ExpenseUncheckedCreateWithoutProjectInput[];
    connectOrCreate?: Prisma.ExpenseCreateOrConnectWithoutProjectInput | Prisma.ExpenseCreateOrConnectWithoutProjectInput[];
    createMany?: Prisma.ExpenseCreateManyProjectInputEnvelope;
    connect?: Prisma.ExpenseWhereUniqueInput | Prisma.ExpenseWhereUniqueInput[];
};
export type ExpenseUncheckedCreateNestedManyWithoutProjectInput = {
    create?: Prisma.XOR<Prisma.ExpenseCreateWithoutProjectInput, Prisma.ExpenseUncheckedCreateWithoutProjectInput> | Prisma.ExpenseCreateWithoutProjectInput[] | Prisma.ExpenseUncheckedCreateWithoutProjectInput[];
    connectOrCreate?: Prisma.ExpenseCreateOrConnectWithoutProjectInput | Prisma.ExpenseCreateOrConnectWithoutProjectInput[];
    createMany?: Prisma.ExpenseCreateManyProjectInputEnvelope;
    connect?: Prisma.ExpenseWhereUniqueInput | Prisma.ExpenseWhereUniqueInput[];
};
export type ExpenseUpdateManyWithoutProjectNestedInput = {
    create?: Prisma.XOR<Prisma.ExpenseCreateWithoutProjectInput, Prisma.ExpenseUncheckedCreateWithoutProjectInput> | Prisma.ExpenseCreateWithoutProjectInput[] | Prisma.ExpenseUncheckedCreateWithoutProjectInput[];
    connectOrCreate?: Prisma.ExpenseCreateOrConnectWithoutProjectInput | Prisma.ExpenseCreateOrConnectWithoutProjectInput[];
    upsert?: Prisma.ExpenseUpsertWithWhereUniqueWithoutProjectInput | Prisma.ExpenseUpsertWithWhereUniqueWithoutProjectInput[];
    createMany?: Prisma.ExpenseCreateManyProjectInputEnvelope;
    set?: Prisma.ExpenseWhereUniqueInput | Prisma.ExpenseWhereUniqueInput[];
    disconnect?: Prisma.ExpenseWhereUniqueInput | Prisma.ExpenseWhereUniqueInput[];
    delete?: Prisma.ExpenseWhereUniqueInput | Prisma.ExpenseWhereUniqueInput[];
    connect?: Prisma.ExpenseWhereUniqueInput | Prisma.ExpenseWhereUniqueInput[];
    update?: Prisma.ExpenseUpdateWithWhereUniqueWithoutProjectInput | Prisma.ExpenseUpdateWithWhereUniqueWithoutProjectInput[];
    updateMany?: Prisma.ExpenseUpdateManyWithWhereWithoutProjectInput | Prisma.ExpenseUpdateManyWithWhereWithoutProjectInput[];
    deleteMany?: Prisma.ExpenseScalarWhereInput | Prisma.ExpenseScalarWhereInput[];
};
export type ExpenseUncheckedUpdateManyWithoutProjectNestedInput = {
    create?: Prisma.XOR<Prisma.ExpenseCreateWithoutProjectInput, Prisma.ExpenseUncheckedCreateWithoutProjectInput> | Prisma.ExpenseCreateWithoutProjectInput[] | Prisma.ExpenseUncheckedCreateWithoutProjectInput[];
    connectOrCreate?: Prisma.ExpenseCreateOrConnectWithoutProjectInput | Prisma.ExpenseCreateOrConnectWithoutProjectInput[];
    upsert?: Prisma.ExpenseUpsertWithWhereUniqueWithoutProjectInput | Prisma.ExpenseUpsertWithWhereUniqueWithoutProjectInput[];
    createMany?: Prisma.ExpenseCreateManyProjectInputEnvelope;
    set?: Prisma.ExpenseWhereUniqueInput | Prisma.ExpenseWhereUniqueInput[];
    disconnect?: Prisma.ExpenseWhereUniqueInput | Prisma.ExpenseWhereUniqueInput[];
    delete?: Prisma.ExpenseWhereUniqueInput | Prisma.ExpenseWhereUniqueInput[];
    connect?: Prisma.ExpenseWhereUniqueInput | Prisma.ExpenseWhereUniqueInput[];
    update?: Prisma.ExpenseUpdateWithWhereUniqueWithoutProjectInput | Prisma.ExpenseUpdateWithWhereUniqueWithoutProjectInput[];
    updateMany?: Prisma.ExpenseUpdateManyWithWhereWithoutProjectInput | Prisma.ExpenseUpdateManyWithWhereWithoutProjectInput[];
    deleteMany?: Prisma.ExpenseScalarWhereInput | Prisma.ExpenseScalarWhereInput[];
};
export type EnumExpenseStatusFieldUpdateOperationsInput = {
    set?: $Enums.ExpenseStatus;
};
export type ExpenseCreateWithoutSubmittedByInput = {
    id?: string;
    category: string;
    description: string;
    amount: runtime.Decimal | runtime.DecimalJsLike | number | string;
    receiptUrl?: string | null;
    status?: $Enums.ExpenseStatus;
    rejectionReason?: string | null;
    expenseDate?: Date | string;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    project: Prisma.ProjectCreateNestedOneWithoutExpensesInput;
    approvedBy?: Prisma.UserCreateNestedOneWithoutApprovedExpensesInput;
};
export type ExpenseUncheckedCreateWithoutSubmittedByInput = {
    id?: string;
    projectId: string;
    category: string;
    description: string;
    amount: runtime.Decimal | runtime.DecimalJsLike | number | string;
    receiptUrl?: string | null;
    status?: $Enums.ExpenseStatus;
    approvedById?: string | null;
    rejectionReason?: string | null;
    expenseDate?: Date | string;
    createdAt?: Date | string;
    updatedAt?: Date | string;
};
export type ExpenseCreateOrConnectWithoutSubmittedByInput = {
    where: Prisma.ExpenseWhereUniqueInput;
    create: Prisma.XOR<Prisma.ExpenseCreateWithoutSubmittedByInput, Prisma.ExpenseUncheckedCreateWithoutSubmittedByInput>;
};
export type ExpenseCreateManySubmittedByInputEnvelope = {
    data: Prisma.ExpenseCreateManySubmittedByInput | Prisma.ExpenseCreateManySubmittedByInput[];
    skipDuplicates?: boolean;
};
export type ExpenseCreateWithoutApprovedByInput = {
    id?: string;
    category: string;
    description: string;
    amount: runtime.Decimal | runtime.DecimalJsLike | number | string;
    receiptUrl?: string | null;
    status?: $Enums.ExpenseStatus;
    rejectionReason?: string | null;
    expenseDate?: Date | string;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    project: Prisma.ProjectCreateNestedOneWithoutExpensesInput;
    submittedBy: Prisma.UserCreateNestedOneWithoutSubmittedExpensesInput;
};
export type ExpenseUncheckedCreateWithoutApprovedByInput = {
    id?: string;
    projectId: string;
    submittedById: string;
    category: string;
    description: string;
    amount: runtime.Decimal | runtime.DecimalJsLike | number | string;
    receiptUrl?: string | null;
    status?: $Enums.ExpenseStatus;
    rejectionReason?: string | null;
    expenseDate?: Date | string;
    createdAt?: Date | string;
    updatedAt?: Date | string;
};
export type ExpenseCreateOrConnectWithoutApprovedByInput = {
    where: Prisma.ExpenseWhereUniqueInput;
    create: Prisma.XOR<Prisma.ExpenseCreateWithoutApprovedByInput, Prisma.ExpenseUncheckedCreateWithoutApprovedByInput>;
};
export type ExpenseCreateManyApprovedByInputEnvelope = {
    data: Prisma.ExpenseCreateManyApprovedByInput | Prisma.ExpenseCreateManyApprovedByInput[];
    skipDuplicates?: boolean;
};
export type ExpenseUpsertWithWhereUniqueWithoutSubmittedByInput = {
    where: Prisma.ExpenseWhereUniqueInput;
    update: Prisma.XOR<Prisma.ExpenseUpdateWithoutSubmittedByInput, Prisma.ExpenseUncheckedUpdateWithoutSubmittedByInput>;
    create: Prisma.XOR<Prisma.ExpenseCreateWithoutSubmittedByInput, Prisma.ExpenseUncheckedCreateWithoutSubmittedByInput>;
};
export type ExpenseUpdateWithWhereUniqueWithoutSubmittedByInput = {
    where: Prisma.ExpenseWhereUniqueInput;
    data: Prisma.XOR<Prisma.ExpenseUpdateWithoutSubmittedByInput, Prisma.ExpenseUncheckedUpdateWithoutSubmittedByInput>;
};
export type ExpenseUpdateManyWithWhereWithoutSubmittedByInput = {
    where: Prisma.ExpenseScalarWhereInput;
    data: Prisma.XOR<Prisma.ExpenseUpdateManyMutationInput, Prisma.ExpenseUncheckedUpdateManyWithoutSubmittedByInput>;
};
export type ExpenseScalarWhereInput = {
    AND?: Prisma.ExpenseScalarWhereInput | Prisma.ExpenseScalarWhereInput[];
    OR?: Prisma.ExpenseScalarWhereInput[];
    NOT?: Prisma.ExpenseScalarWhereInput | Prisma.ExpenseScalarWhereInput[];
    id?: Prisma.StringFilter<"Expense"> | string;
    projectId?: Prisma.StringFilter<"Expense"> | string;
    submittedById?: Prisma.StringFilter<"Expense"> | string;
    category?: Prisma.StringFilter<"Expense"> | string;
    description?: Prisma.StringFilter<"Expense"> | string;
    amount?: Prisma.DecimalFilter<"Expense"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    receiptUrl?: Prisma.StringNullableFilter<"Expense"> | string | null;
    status?: Prisma.EnumExpenseStatusFilter<"Expense"> | $Enums.ExpenseStatus;
    approvedById?: Prisma.StringNullableFilter<"Expense"> | string | null;
    rejectionReason?: Prisma.StringNullableFilter<"Expense"> | string | null;
    expenseDate?: Prisma.DateTimeFilter<"Expense"> | Date | string;
    createdAt?: Prisma.DateTimeFilter<"Expense"> | Date | string;
    updatedAt?: Prisma.DateTimeFilter<"Expense"> | Date | string;
};
export type ExpenseUpsertWithWhereUniqueWithoutApprovedByInput = {
    where: Prisma.ExpenseWhereUniqueInput;
    update: Prisma.XOR<Prisma.ExpenseUpdateWithoutApprovedByInput, Prisma.ExpenseUncheckedUpdateWithoutApprovedByInput>;
    create: Prisma.XOR<Prisma.ExpenseCreateWithoutApprovedByInput, Prisma.ExpenseUncheckedCreateWithoutApprovedByInput>;
};
export type ExpenseUpdateWithWhereUniqueWithoutApprovedByInput = {
    where: Prisma.ExpenseWhereUniqueInput;
    data: Prisma.XOR<Prisma.ExpenseUpdateWithoutApprovedByInput, Prisma.ExpenseUncheckedUpdateWithoutApprovedByInput>;
};
export type ExpenseUpdateManyWithWhereWithoutApprovedByInput = {
    where: Prisma.ExpenseScalarWhereInput;
    data: Prisma.XOR<Prisma.ExpenseUpdateManyMutationInput, Prisma.ExpenseUncheckedUpdateManyWithoutApprovedByInput>;
};
export type ExpenseCreateWithoutProjectInput = {
    id?: string;
    category: string;
    description: string;
    amount: runtime.Decimal | runtime.DecimalJsLike | number | string;
    receiptUrl?: string | null;
    status?: $Enums.ExpenseStatus;
    rejectionReason?: string | null;
    expenseDate?: Date | string;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    submittedBy: Prisma.UserCreateNestedOneWithoutSubmittedExpensesInput;
    approvedBy?: Prisma.UserCreateNestedOneWithoutApprovedExpensesInput;
};
export type ExpenseUncheckedCreateWithoutProjectInput = {
    id?: string;
    submittedById: string;
    category: string;
    description: string;
    amount: runtime.Decimal | runtime.DecimalJsLike | number | string;
    receiptUrl?: string | null;
    status?: $Enums.ExpenseStatus;
    approvedById?: string | null;
    rejectionReason?: string | null;
    expenseDate?: Date | string;
    createdAt?: Date | string;
    updatedAt?: Date | string;
};
export type ExpenseCreateOrConnectWithoutProjectInput = {
    where: Prisma.ExpenseWhereUniqueInput;
    create: Prisma.XOR<Prisma.ExpenseCreateWithoutProjectInput, Prisma.ExpenseUncheckedCreateWithoutProjectInput>;
};
export type ExpenseCreateManyProjectInputEnvelope = {
    data: Prisma.ExpenseCreateManyProjectInput | Prisma.ExpenseCreateManyProjectInput[];
    skipDuplicates?: boolean;
};
export type ExpenseUpsertWithWhereUniqueWithoutProjectInput = {
    where: Prisma.ExpenseWhereUniqueInput;
    update: Prisma.XOR<Prisma.ExpenseUpdateWithoutProjectInput, Prisma.ExpenseUncheckedUpdateWithoutProjectInput>;
    create: Prisma.XOR<Prisma.ExpenseCreateWithoutProjectInput, Prisma.ExpenseUncheckedCreateWithoutProjectInput>;
};
export type ExpenseUpdateWithWhereUniqueWithoutProjectInput = {
    where: Prisma.ExpenseWhereUniqueInput;
    data: Prisma.XOR<Prisma.ExpenseUpdateWithoutProjectInput, Prisma.ExpenseUncheckedUpdateWithoutProjectInput>;
};
export type ExpenseUpdateManyWithWhereWithoutProjectInput = {
    where: Prisma.ExpenseScalarWhereInput;
    data: Prisma.XOR<Prisma.ExpenseUpdateManyMutationInput, Prisma.ExpenseUncheckedUpdateManyWithoutProjectInput>;
};
export type ExpenseCreateManySubmittedByInput = {
    id?: string;
    projectId: string;
    category: string;
    description: string;
    amount: runtime.Decimal | runtime.DecimalJsLike | number | string;
    receiptUrl?: string | null;
    status?: $Enums.ExpenseStatus;
    approvedById?: string | null;
    rejectionReason?: string | null;
    expenseDate?: Date | string;
    createdAt?: Date | string;
    updatedAt?: Date | string;
};
export type ExpenseCreateManyApprovedByInput = {
    id?: string;
    projectId: string;
    submittedById: string;
    category: string;
    description: string;
    amount: runtime.Decimal | runtime.DecimalJsLike | number | string;
    receiptUrl?: string | null;
    status?: $Enums.ExpenseStatus;
    rejectionReason?: string | null;
    expenseDate?: Date | string;
    createdAt?: Date | string;
    updatedAt?: Date | string;
};
export type ExpenseUpdateWithoutSubmittedByInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    category?: Prisma.StringFieldUpdateOperationsInput | string;
    description?: Prisma.StringFieldUpdateOperationsInput | string;
    amount?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    receiptUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    status?: Prisma.EnumExpenseStatusFieldUpdateOperationsInput | $Enums.ExpenseStatus;
    rejectionReason?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    expenseDate?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    project?: Prisma.ProjectUpdateOneRequiredWithoutExpensesNestedInput;
    approvedBy?: Prisma.UserUpdateOneWithoutApprovedExpensesNestedInput;
};
export type ExpenseUncheckedUpdateWithoutSubmittedByInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    projectId?: Prisma.StringFieldUpdateOperationsInput | string;
    category?: Prisma.StringFieldUpdateOperationsInput | string;
    description?: Prisma.StringFieldUpdateOperationsInput | string;
    amount?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    receiptUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    status?: Prisma.EnumExpenseStatusFieldUpdateOperationsInput | $Enums.ExpenseStatus;
    approvedById?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    rejectionReason?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    expenseDate?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ExpenseUncheckedUpdateManyWithoutSubmittedByInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    projectId?: Prisma.StringFieldUpdateOperationsInput | string;
    category?: Prisma.StringFieldUpdateOperationsInput | string;
    description?: Prisma.StringFieldUpdateOperationsInput | string;
    amount?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    receiptUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    status?: Prisma.EnumExpenseStatusFieldUpdateOperationsInput | $Enums.ExpenseStatus;
    approvedById?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    rejectionReason?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    expenseDate?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ExpenseUpdateWithoutApprovedByInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    category?: Prisma.StringFieldUpdateOperationsInput | string;
    description?: Prisma.StringFieldUpdateOperationsInput | string;
    amount?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    receiptUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    status?: Prisma.EnumExpenseStatusFieldUpdateOperationsInput | $Enums.ExpenseStatus;
    rejectionReason?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    expenseDate?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    project?: Prisma.ProjectUpdateOneRequiredWithoutExpensesNestedInput;
    submittedBy?: Prisma.UserUpdateOneRequiredWithoutSubmittedExpensesNestedInput;
};
export type ExpenseUncheckedUpdateWithoutApprovedByInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    projectId?: Prisma.StringFieldUpdateOperationsInput | string;
    submittedById?: Prisma.StringFieldUpdateOperationsInput | string;
    category?: Prisma.StringFieldUpdateOperationsInput | string;
    description?: Prisma.StringFieldUpdateOperationsInput | string;
    amount?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    receiptUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    status?: Prisma.EnumExpenseStatusFieldUpdateOperationsInput | $Enums.ExpenseStatus;
    rejectionReason?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    expenseDate?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ExpenseUncheckedUpdateManyWithoutApprovedByInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    projectId?: Prisma.StringFieldUpdateOperationsInput | string;
    submittedById?: Prisma.StringFieldUpdateOperationsInput | string;
    category?: Prisma.StringFieldUpdateOperationsInput | string;
    description?: Prisma.StringFieldUpdateOperationsInput | string;
    amount?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    receiptUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    status?: Prisma.EnumExpenseStatusFieldUpdateOperationsInput | $Enums.ExpenseStatus;
    rejectionReason?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    expenseDate?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ExpenseCreateManyProjectInput = {
    id?: string;
    submittedById: string;
    category: string;
    description: string;
    amount: runtime.Decimal | runtime.DecimalJsLike | number | string;
    receiptUrl?: string | null;
    status?: $Enums.ExpenseStatus;
    approvedById?: string | null;
    rejectionReason?: string | null;
    expenseDate?: Date | string;
    createdAt?: Date | string;
    updatedAt?: Date | string;
};
export type ExpenseUpdateWithoutProjectInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    category?: Prisma.StringFieldUpdateOperationsInput | string;
    description?: Prisma.StringFieldUpdateOperationsInput | string;
    amount?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    receiptUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    status?: Prisma.EnumExpenseStatusFieldUpdateOperationsInput | $Enums.ExpenseStatus;
    rejectionReason?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    expenseDate?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    submittedBy?: Prisma.UserUpdateOneRequiredWithoutSubmittedExpensesNestedInput;
    approvedBy?: Prisma.UserUpdateOneWithoutApprovedExpensesNestedInput;
};
export type ExpenseUncheckedUpdateWithoutProjectInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    submittedById?: Prisma.StringFieldUpdateOperationsInput | string;
    category?: Prisma.StringFieldUpdateOperationsInput | string;
    description?: Prisma.StringFieldUpdateOperationsInput | string;
    amount?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    receiptUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    status?: Prisma.EnumExpenseStatusFieldUpdateOperationsInput | $Enums.ExpenseStatus;
    approvedById?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    rejectionReason?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    expenseDate?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ExpenseUncheckedUpdateManyWithoutProjectInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    submittedById?: Prisma.StringFieldUpdateOperationsInput | string;
    category?: Prisma.StringFieldUpdateOperationsInput | string;
    description?: Prisma.StringFieldUpdateOperationsInput | string;
    amount?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    receiptUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    status?: Prisma.EnumExpenseStatusFieldUpdateOperationsInput | $Enums.ExpenseStatus;
    approvedById?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    rejectionReason?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    expenseDate?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ExpenseSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    projectId?: boolean;
    submittedById?: boolean;
    category?: boolean;
    description?: boolean;
    amount?: boolean;
    receiptUrl?: boolean;
    status?: boolean;
    approvedById?: boolean;
    rejectionReason?: boolean;
    expenseDate?: boolean;
    createdAt?: boolean;
    updatedAt?: boolean;
    project?: boolean | Prisma.ProjectDefaultArgs<ExtArgs>;
    submittedBy?: boolean | Prisma.UserDefaultArgs<ExtArgs>;
    approvedBy?: boolean | Prisma.Expense$approvedByArgs<ExtArgs>;
}, ExtArgs["result"]["expense"]>;
export type ExpenseSelectCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    projectId?: boolean;
    submittedById?: boolean;
    category?: boolean;
    description?: boolean;
    amount?: boolean;
    receiptUrl?: boolean;
    status?: boolean;
    approvedById?: boolean;
    rejectionReason?: boolean;
    expenseDate?: boolean;
    createdAt?: boolean;
    updatedAt?: boolean;
    project?: boolean | Prisma.ProjectDefaultArgs<ExtArgs>;
    submittedBy?: boolean | Prisma.UserDefaultArgs<ExtArgs>;
    approvedBy?: boolean | Prisma.Expense$approvedByArgs<ExtArgs>;
}, ExtArgs["result"]["expense"]>;
export type ExpenseSelectUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    projectId?: boolean;
    submittedById?: boolean;
    category?: boolean;
    description?: boolean;
    amount?: boolean;
    receiptUrl?: boolean;
    status?: boolean;
    approvedById?: boolean;
    rejectionReason?: boolean;
    expenseDate?: boolean;
    createdAt?: boolean;
    updatedAt?: boolean;
    project?: boolean | Prisma.ProjectDefaultArgs<ExtArgs>;
    submittedBy?: boolean | Prisma.UserDefaultArgs<ExtArgs>;
    approvedBy?: boolean | Prisma.Expense$approvedByArgs<ExtArgs>;
}, ExtArgs["result"]["expense"]>;
export type ExpenseSelectScalar = {
    id?: boolean;
    projectId?: boolean;
    submittedById?: boolean;
    category?: boolean;
    description?: boolean;
    amount?: boolean;
    receiptUrl?: boolean;
    status?: boolean;
    approvedById?: boolean;
    rejectionReason?: boolean;
    expenseDate?: boolean;
    createdAt?: boolean;
    updatedAt?: boolean;
};
export type ExpenseOmit<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetOmit<"id" | "projectId" | "submittedById" | "category" | "description" | "amount" | "receiptUrl" | "status" | "approvedById" | "rejectionReason" | "expenseDate" | "createdAt" | "updatedAt", ExtArgs["result"]["expense"]>;
export type ExpenseInclude<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    project?: boolean | Prisma.ProjectDefaultArgs<ExtArgs>;
    submittedBy?: boolean | Prisma.UserDefaultArgs<ExtArgs>;
    approvedBy?: boolean | Prisma.Expense$approvedByArgs<ExtArgs>;
};
export type ExpenseIncludeCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    project?: boolean | Prisma.ProjectDefaultArgs<ExtArgs>;
    submittedBy?: boolean | Prisma.UserDefaultArgs<ExtArgs>;
    approvedBy?: boolean | Prisma.Expense$approvedByArgs<ExtArgs>;
};
export type ExpenseIncludeUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    project?: boolean | Prisma.ProjectDefaultArgs<ExtArgs>;
    submittedBy?: boolean | Prisma.UserDefaultArgs<ExtArgs>;
    approvedBy?: boolean | Prisma.Expense$approvedByArgs<ExtArgs>;
};
export type $ExpensePayload<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    name: "Expense";
    objects: {
        project: Prisma.$ProjectPayload<ExtArgs>;
        submittedBy: Prisma.$UserPayload<ExtArgs>;
        approvedBy: Prisma.$UserPayload<ExtArgs> | null;
    };
    scalars: runtime.Types.Extensions.GetPayloadResult<{
        id: string;
        projectId: string;
        submittedById: string;
        category: string;
        description: string;
        amount: runtime.Decimal;
        receiptUrl: string | null;
        status: $Enums.ExpenseStatus;
        approvedById: string | null;
        rejectionReason: string | null;
        expenseDate: Date;
        createdAt: Date;
        updatedAt: Date;
    }, ExtArgs["result"]["expense"]>;
    composites: {};
};
export type ExpenseGetPayload<S extends boolean | null | undefined | ExpenseDefaultArgs> = runtime.Types.Result.GetResult<Prisma.$ExpensePayload, S>;
export type ExpenseCountArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = Omit<ExpenseFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
    select?: ExpenseCountAggregateInputType | true;
};
export interface ExpenseDelegate<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['model']['Expense'];
        meta: {
            name: 'Expense';
        };
    };
    findUnique<T extends ExpenseFindUniqueArgs>(args: Prisma.SelectSubset<T, ExpenseFindUniqueArgs<ExtArgs>>): Prisma.Prisma__ExpenseClient<runtime.Types.Result.GetResult<Prisma.$ExpensePayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findUniqueOrThrow<T extends ExpenseFindUniqueOrThrowArgs>(args: Prisma.SelectSubset<T, ExpenseFindUniqueOrThrowArgs<ExtArgs>>): Prisma.Prisma__ExpenseClient<runtime.Types.Result.GetResult<Prisma.$ExpensePayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findFirst<T extends ExpenseFindFirstArgs>(args?: Prisma.SelectSubset<T, ExpenseFindFirstArgs<ExtArgs>>): Prisma.Prisma__ExpenseClient<runtime.Types.Result.GetResult<Prisma.$ExpensePayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findFirstOrThrow<T extends ExpenseFindFirstOrThrowArgs>(args?: Prisma.SelectSubset<T, ExpenseFindFirstOrThrowArgs<ExtArgs>>): Prisma.Prisma__ExpenseClient<runtime.Types.Result.GetResult<Prisma.$ExpensePayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findMany<T extends ExpenseFindManyArgs>(args?: Prisma.SelectSubset<T, ExpenseFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ExpensePayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>;
    create<T extends ExpenseCreateArgs>(args: Prisma.SelectSubset<T, ExpenseCreateArgs<ExtArgs>>): Prisma.Prisma__ExpenseClient<runtime.Types.Result.GetResult<Prisma.$ExpensePayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    createMany<T extends ExpenseCreateManyArgs>(args?: Prisma.SelectSubset<T, ExpenseCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    createManyAndReturn<T extends ExpenseCreateManyAndReturnArgs>(args?: Prisma.SelectSubset<T, ExpenseCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ExpensePayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>;
    delete<T extends ExpenseDeleteArgs>(args: Prisma.SelectSubset<T, ExpenseDeleteArgs<ExtArgs>>): Prisma.Prisma__ExpenseClient<runtime.Types.Result.GetResult<Prisma.$ExpensePayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    update<T extends ExpenseUpdateArgs>(args: Prisma.SelectSubset<T, ExpenseUpdateArgs<ExtArgs>>): Prisma.Prisma__ExpenseClient<runtime.Types.Result.GetResult<Prisma.$ExpensePayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    deleteMany<T extends ExpenseDeleteManyArgs>(args?: Prisma.SelectSubset<T, ExpenseDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateMany<T extends ExpenseUpdateManyArgs>(args: Prisma.SelectSubset<T, ExpenseUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateManyAndReturn<T extends ExpenseUpdateManyAndReturnArgs>(args: Prisma.SelectSubset<T, ExpenseUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ExpensePayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>;
    upsert<T extends ExpenseUpsertArgs>(args: Prisma.SelectSubset<T, ExpenseUpsertArgs<ExtArgs>>): Prisma.Prisma__ExpenseClient<runtime.Types.Result.GetResult<Prisma.$ExpensePayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    count<T extends ExpenseCountArgs>(args?: Prisma.Subset<T, ExpenseCountArgs>): Prisma.PrismaPromise<T extends runtime.Types.Utils.Record<'select', any> ? T['select'] extends true ? number : Prisma.GetScalarType<T['select'], ExpenseCountAggregateOutputType> : number>;
    aggregate<T extends ExpenseAggregateArgs>(args: Prisma.Subset<T, ExpenseAggregateArgs>): Prisma.PrismaPromise<GetExpenseAggregateType<T>>;
    groupBy<T extends ExpenseGroupByArgs, HasSelectOrTake extends Prisma.Or<Prisma.Extends<'skip', Prisma.Keys<T>>, Prisma.Extends<'take', Prisma.Keys<T>>>, OrderByArg extends Prisma.True extends HasSelectOrTake ? {
        orderBy: ExpenseGroupByArgs['orderBy'];
    } : {
        orderBy?: ExpenseGroupByArgs['orderBy'];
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
    }[OrderFields]>(args: Prisma.SubsetIntersection<T, ExpenseGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetExpenseGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    readonly fields: ExpenseFieldRefs;
}
export interface Prisma__ExpenseClient<T, Null = never, ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    project<T extends Prisma.ProjectDefaultArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.ProjectDefaultArgs<ExtArgs>>): Prisma.Prisma__ProjectClient<runtime.Types.Result.GetResult<Prisma.$ProjectPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>;
    submittedBy<T extends Prisma.UserDefaultArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.UserDefaultArgs<ExtArgs>>): Prisma.Prisma__UserClient<runtime.Types.Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>;
    approvedBy<T extends Prisma.Expense$approvedByArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.Expense$approvedByArgs<ExtArgs>>): Prisma.Prisma__UserClient<runtime.Types.Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): runtime.Types.Utils.JsPromise<TResult1 | TResult2>;
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): runtime.Types.Utils.JsPromise<T | TResult>;
    finally(onfinally?: (() => void) | undefined | null): runtime.Types.Utils.JsPromise<T>;
}
export interface ExpenseFieldRefs {
    readonly id: Prisma.FieldRef<"Expense", 'String'>;
    readonly projectId: Prisma.FieldRef<"Expense", 'String'>;
    readonly submittedById: Prisma.FieldRef<"Expense", 'String'>;
    readonly category: Prisma.FieldRef<"Expense", 'String'>;
    readonly description: Prisma.FieldRef<"Expense", 'String'>;
    readonly amount: Prisma.FieldRef<"Expense", 'Decimal'>;
    readonly receiptUrl: Prisma.FieldRef<"Expense", 'String'>;
    readonly status: Prisma.FieldRef<"Expense", 'ExpenseStatus'>;
    readonly approvedById: Prisma.FieldRef<"Expense", 'String'>;
    readonly rejectionReason: Prisma.FieldRef<"Expense", 'String'>;
    readonly expenseDate: Prisma.FieldRef<"Expense", 'DateTime'>;
    readonly createdAt: Prisma.FieldRef<"Expense", 'DateTime'>;
    readonly updatedAt: Prisma.FieldRef<"Expense", 'DateTime'>;
}
export type ExpenseFindUniqueArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ExpenseSelect<ExtArgs> | null;
    omit?: Prisma.ExpenseOmit<ExtArgs> | null;
    include?: Prisma.ExpenseInclude<ExtArgs> | null;
    where: Prisma.ExpenseWhereUniqueInput;
};
export type ExpenseFindUniqueOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ExpenseSelect<ExtArgs> | null;
    omit?: Prisma.ExpenseOmit<ExtArgs> | null;
    include?: Prisma.ExpenseInclude<ExtArgs> | null;
    where: Prisma.ExpenseWhereUniqueInput;
};
export type ExpenseFindFirstArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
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
export type ExpenseFindFirstOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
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
export type ExpenseFindManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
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
export type ExpenseCreateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ExpenseSelect<ExtArgs> | null;
    omit?: Prisma.ExpenseOmit<ExtArgs> | null;
    include?: Prisma.ExpenseInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.ExpenseCreateInput, Prisma.ExpenseUncheckedCreateInput>;
};
export type ExpenseCreateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.ExpenseCreateManyInput | Prisma.ExpenseCreateManyInput[];
    skipDuplicates?: boolean;
};
export type ExpenseCreateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ExpenseSelectCreateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.ExpenseOmit<ExtArgs> | null;
    data: Prisma.ExpenseCreateManyInput | Prisma.ExpenseCreateManyInput[];
    skipDuplicates?: boolean;
    include?: Prisma.ExpenseIncludeCreateManyAndReturn<ExtArgs> | null;
};
export type ExpenseUpdateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ExpenseSelect<ExtArgs> | null;
    omit?: Prisma.ExpenseOmit<ExtArgs> | null;
    include?: Prisma.ExpenseInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.ExpenseUpdateInput, Prisma.ExpenseUncheckedUpdateInput>;
    where: Prisma.ExpenseWhereUniqueInput;
};
export type ExpenseUpdateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.XOR<Prisma.ExpenseUpdateManyMutationInput, Prisma.ExpenseUncheckedUpdateManyInput>;
    where?: Prisma.ExpenseWhereInput;
    limit?: number;
};
export type ExpenseUpdateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ExpenseSelectUpdateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.ExpenseOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.ExpenseUpdateManyMutationInput, Prisma.ExpenseUncheckedUpdateManyInput>;
    where?: Prisma.ExpenseWhereInput;
    limit?: number;
    include?: Prisma.ExpenseIncludeUpdateManyAndReturn<ExtArgs> | null;
};
export type ExpenseUpsertArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ExpenseSelect<ExtArgs> | null;
    omit?: Prisma.ExpenseOmit<ExtArgs> | null;
    include?: Prisma.ExpenseInclude<ExtArgs> | null;
    where: Prisma.ExpenseWhereUniqueInput;
    create: Prisma.XOR<Prisma.ExpenseCreateInput, Prisma.ExpenseUncheckedCreateInput>;
    update: Prisma.XOR<Prisma.ExpenseUpdateInput, Prisma.ExpenseUncheckedUpdateInput>;
};
export type ExpenseDeleteArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ExpenseSelect<ExtArgs> | null;
    omit?: Prisma.ExpenseOmit<ExtArgs> | null;
    include?: Prisma.ExpenseInclude<ExtArgs> | null;
    where: Prisma.ExpenseWhereUniqueInput;
};
export type ExpenseDeleteManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ExpenseWhereInput;
    limit?: number;
};
export type Expense$approvedByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.UserSelect<ExtArgs> | null;
    omit?: Prisma.UserOmit<ExtArgs> | null;
    include?: Prisma.UserInclude<ExtArgs> | null;
    where?: Prisma.UserWhereInput;
};
export type ExpenseDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ExpenseSelect<ExtArgs> | null;
    omit?: Prisma.ExpenseOmit<ExtArgs> | null;
    include?: Prisma.ExpenseInclude<ExtArgs> | null;
};

import type * as runtime from "@prisma/client/runtime/client";
import type * as $Enums from "../enums.js";
import type * as Prisma from "../internal/prismaNamespace.js";
export type ContractModel = runtime.Types.Result.DefaultSelection<Prisma.$ContractPayload>;
export type AggregateContract = {
    _count: ContractCountAggregateOutputType | null;
    _avg: ContractAvgAggregateOutputType | null;
    _sum: ContractSumAggregateOutputType | null;
    _min: ContractMinAggregateOutputType | null;
    _max: ContractMaxAggregateOutputType | null;
};
export type ContractAvgAggregateOutputType = {
    totalValue: runtime.Decimal | null;
};
export type ContractSumAggregateOutputType = {
    totalValue: runtime.Decimal | null;
};
export type ContractMinAggregateOutputType = {
    id: string | null;
    contractNumber: string | null;
    quotationId: string | null;
    clientId: string | null;
    termsAndCond: string | null;
    totalValue: runtime.Decimal | null;
    status: $Enums.ContractStatus | null;
    approvedById: string | null;
    approvedAt: Date | null;
    signedDocUrl: string | null;
    rejectionReason: string | null;
    createdAt: Date | null;
    updatedAt: Date | null;
};
export type ContractMaxAggregateOutputType = {
    id: string | null;
    contractNumber: string | null;
    quotationId: string | null;
    clientId: string | null;
    termsAndCond: string | null;
    totalValue: runtime.Decimal | null;
    status: $Enums.ContractStatus | null;
    approvedById: string | null;
    approvedAt: Date | null;
    signedDocUrl: string | null;
    rejectionReason: string | null;
    createdAt: Date | null;
    updatedAt: Date | null;
};
export type ContractCountAggregateOutputType = {
    id: number;
    contractNumber: number;
    quotationId: number;
    clientId: number;
    termsAndCond: number;
    totalValue: number;
    status: number;
    approvedById: number;
    approvedAt: number;
    signedDocUrl: number;
    rejectionReason: number;
    createdAt: number;
    updatedAt: number;
    _all: number;
};
export type ContractAvgAggregateInputType = {
    totalValue?: true;
};
export type ContractSumAggregateInputType = {
    totalValue?: true;
};
export type ContractMinAggregateInputType = {
    id?: true;
    contractNumber?: true;
    quotationId?: true;
    clientId?: true;
    termsAndCond?: true;
    totalValue?: true;
    status?: true;
    approvedById?: true;
    approvedAt?: true;
    signedDocUrl?: true;
    rejectionReason?: true;
    createdAt?: true;
    updatedAt?: true;
};
export type ContractMaxAggregateInputType = {
    id?: true;
    contractNumber?: true;
    quotationId?: true;
    clientId?: true;
    termsAndCond?: true;
    totalValue?: true;
    status?: true;
    approvedById?: true;
    approvedAt?: true;
    signedDocUrl?: true;
    rejectionReason?: true;
    createdAt?: true;
    updatedAt?: true;
};
export type ContractCountAggregateInputType = {
    id?: true;
    contractNumber?: true;
    quotationId?: true;
    clientId?: true;
    termsAndCond?: true;
    totalValue?: true;
    status?: true;
    approvedById?: true;
    approvedAt?: true;
    signedDocUrl?: true;
    rejectionReason?: true;
    createdAt?: true;
    updatedAt?: true;
    _all?: true;
};
export type ContractAggregateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ContractWhereInput;
    orderBy?: Prisma.ContractOrderByWithRelationInput | Prisma.ContractOrderByWithRelationInput[];
    cursor?: Prisma.ContractWhereUniqueInput;
    take?: number;
    skip?: number;
    _count?: true | ContractCountAggregateInputType;
    _avg?: ContractAvgAggregateInputType;
    _sum?: ContractSumAggregateInputType;
    _min?: ContractMinAggregateInputType;
    _max?: ContractMaxAggregateInputType;
};
export type GetContractAggregateType<T extends ContractAggregateArgs> = {
    [P in keyof T & keyof AggregateContract]: P extends '_count' | 'count' ? T[P] extends true ? number : Prisma.GetScalarType<T[P], AggregateContract[P]> : Prisma.GetScalarType<T[P], AggregateContract[P]>;
};
export type ContractGroupByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ContractWhereInput;
    orderBy?: Prisma.ContractOrderByWithAggregationInput | Prisma.ContractOrderByWithAggregationInput[];
    by: Prisma.ContractScalarFieldEnum[] | Prisma.ContractScalarFieldEnum;
    having?: Prisma.ContractScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: ContractCountAggregateInputType | true;
    _avg?: ContractAvgAggregateInputType;
    _sum?: ContractSumAggregateInputType;
    _min?: ContractMinAggregateInputType;
    _max?: ContractMaxAggregateInputType;
};
export type ContractGroupByOutputType = {
    id: string;
    contractNumber: string;
    quotationId: string;
    clientId: string;
    termsAndCond: string;
    totalValue: runtime.Decimal;
    status: $Enums.ContractStatus;
    approvedById: string | null;
    approvedAt: Date | null;
    signedDocUrl: string | null;
    rejectionReason: string | null;
    createdAt: Date;
    updatedAt: Date;
    _count: ContractCountAggregateOutputType | null;
    _avg: ContractAvgAggregateOutputType | null;
    _sum: ContractSumAggregateOutputType | null;
    _min: ContractMinAggregateOutputType | null;
    _max: ContractMaxAggregateOutputType | null;
};
export type GetContractGroupByPayload<T extends ContractGroupByArgs> = Prisma.PrismaPromise<Array<Prisma.PickEnumerable<ContractGroupByOutputType, T['by']> & {
    [P in ((keyof T) & (keyof ContractGroupByOutputType))]: P extends '_count' ? T[P] extends boolean ? number : Prisma.GetScalarType<T[P], ContractGroupByOutputType[P]> : Prisma.GetScalarType<T[P], ContractGroupByOutputType[P]>;
}>>;
export type ContractWhereInput = {
    AND?: Prisma.ContractWhereInput | Prisma.ContractWhereInput[];
    OR?: Prisma.ContractWhereInput[];
    NOT?: Prisma.ContractWhereInput | Prisma.ContractWhereInput[];
    id?: Prisma.StringFilter<"Contract"> | string;
    contractNumber?: Prisma.StringFilter<"Contract"> | string;
    quotationId?: Prisma.StringFilter<"Contract"> | string;
    clientId?: Prisma.StringFilter<"Contract"> | string;
    termsAndCond?: Prisma.StringFilter<"Contract"> | string;
    totalValue?: Prisma.DecimalFilter<"Contract"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: Prisma.EnumContractStatusFilter<"Contract"> | $Enums.ContractStatus;
    approvedById?: Prisma.StringNullableFilter<"Contract"> | string | null;
    approvedAt?: Prisma.DateTimeNullableFilter<"Contract"> | Date | string | null;
    signedDocUrl?: Prisma.StringNullableFilter<"Contract"> | string | null;
    rejectionReason?: Prisma.StringNullableFilter<"Contract"> | string | null;
    createdAt?: Prisma.DateTimeFilter<"Contract"> | Date | string;
    updatedAt?: Prisma.DateTimeFilter<"Contract"> | Date | string;
    quotation?: Prisma.XOR<Prisma.QuotationScalarRelationFilter, Prisma.QuotationWhereInput>;
    client?: Prisma.XOR<Prisma.ClientScalarRelationFilter, Prisma.ClientWhereInput>;
    approvedBy?: Prisma.XOR<Prisma.UserNullableScalarRelationFilter, Prisma.UserWhereInput> | null;
    project?: Prisma.XOR<Prisma.ProjectNullableScalarRelationFilter, Prisma.ProjectWhereInput> | null;
};
export type ContractOrderByWithRelationInput = {
    id?: Prisma.SortOrder;
    contractNumber?: Prisma.SortOrder;
    quotationId?: Prisma.SortOrder;
    clientId?: Prisma.SortOrder;
    termsAndCond?: Prisma.SortOrder;
    totalValue?: Prisma.SortOrder;
    status?: Prisma.SortOrder;
    approvedById?: Prisma.SortOrderInput | Prisma.SortOrder;
    approvedAt?: Prisma.SortOrderInput | Prisma.SortOrder;
    signedDocUrl?: Prisma.SortOrderInput | Prisma.SortOrder;
    rejectionReason?: Prisma.SortOrderInput | Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
    quotation?: Prisma.QuotationOrderByWithRelationInput;
    client?: Prisma.ClientOrderByWithRelationInput;
    approvedBy?: Prisma.UserOrderByWithRelationInput;
    project?: Prisma.ProjectOrderByWithRelationInput;
};
export type ContractWhereUniqueInput = Prisma.AtLeast<{
    id?: string;
    contractNumber?: string;
    quotationId?: string;
    AND?: Prisma.ContractWhereInput | Prisma.ContractWhereInput[];
    OR?: Prisma.ContractWhereInput[];
    NOT?: Prisma.ContractWhereInput | Prisma.ContractWhereInput[];
    clientId?: Prisma.StringFilter<"Contract"> | string;
    termsAndCond?: Prisma.StringFilter<"Contract"> | string;
    totalValue?: Prisma.DecimalFilter<"Contract"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: Prisma.EnumContractStatusFilter<"Contract"> | $Enums.ContractStatus;
    approvedById?: Prisma.StringNullableFilter<"Contract"> | string | null;
    approvedAt?: Prisma.DateTimeNullableFilter<"Contract"> | Date | string | null;
    signedDocUrl?: Prisma.StringNullableFilter<"Contract"> | string | null;
    rejectionReason?: Prisma.StringNullableFilter<"Contract"> | string | null;
    createdAt?: Prisma.DateTimeFilter<"Contract"> | Date | string;
    updatedAt?: Prisma.DateTimeFilter<"Contract"> | Date | string;
    quotation?: Prisma.XOR<Prisma.QuotationScalarRelationFilter, Prisma.QuotationWhereInput>;
    client?: Prisma.XOR<Prisma.ClientScalarRelationFilter, Prisma.ClientWhereInput>;
    approvedBy?: Prisma.XOR<Prisma.UserNullableScalarRelationFilter, Prisma.UserWhereInput> | null;
    project?: Prisma.XOR<Prisma.ProjectNullableScalarRelationFilter, Prisma.ProjectWhereInput> | null;
}, "id" | "contractNumber" | "quotationId">;
export type ContractOrderByWithAggregationInput = {
    id?: Prisma.SortOrder;
    contractNumber?: Prisma.SortOrder;
    quotationId?: Prisma.SortOrder;
    clientId?: Prisma.SortOrder;
    termsAndCond?: Prisma.SortOrder;
    totalValue?: Prisma.SortOrder;
    status?: Prisma.SortOrder;
    approvedById?: Prisma.SortOrderInput | Prisma.SortOrder;
    approvedAt?: Prisma.SortOrderInput | Prisma.SortOrder;
    signedDocUrl?: Prisma.SortOrderInput | Prisma.SortOrder;
    rejectionReason?: Prisma.SortOrderInput | Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
    _count?: Prisma.ContractCountOrderByAggregateInput;
    _avg?: Prisma.ContractAvgOrderByAggregateInput;
    _max?: Prisma.ContractMaxOrderByAggregateInput;
    _min?: Prisma.ContractMinOrderByAggregateInput;
    _sum?: Prisma.ContractSumOrderByAggregateInput;
};
export type ContractScalarWhereWithAggregatesInput = {
    AND?: Prisma.ContractScalarWhereWithAggregatesInput | Prisma.ContractScalarWhereWithAggregatesInput[];
    OR?: Prisma.ContractScalarWhereWithAggregatesInput[];
    NOT?: Prisma.ContractScalarWhereWithAggregatesInput | Prisma.ContractScalarWhereWithAggregatesInput[];
    id?: Prisma.StringWithAggregatesFilter<"Contract"> | string;
    contractNumber?: Prisma.StringWithAggregatesFilter<"Contract"> | string;
    quotationId?: Prisma.StringWithAggregatesFilter<"Contract"> | string;
    clientId?: Prisma.StringWithAggregatesFilter<"Contract"> | string;
    termsAndCond?: Prisma.StringWithAggregatesFilter<"Contract"> | string;
    totalValue?: Prisma.DecimalWithAggregatesFilter<"Contract"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: Prisma.EnumContractStatusWithAggregatesFilter<"Contract"> | $Enums.ContractStatus;
    approvedById?: Prisma.StringNullableWithAggregatesFilter<"Contract"> | string | null;
    approvedAt?: Prisma.DateTimeNullableWithAggregatesFilter<"Contract"> | Date | string | null;
    signedDocUrl?: Prisma.StringNullableWithAggregatesFilter<"Contract"> | string | null;
    rejectionReason?: Prisma.StringNullableWithAggregatesFilter<"Contract"> | string | null;
    createdAt?: Prisma.DateTimeWithAggregatesFilter<"Contract"> | Date | string;
    updatedAt?: Prisma.DateTimeWithAggregatesFilter<"Contract"> | Date | string;
};
export type ContractCreateInput = {
    id?: string;
    contractNumber: string;
    termsAndCond: string;
    totalValue: runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: $Enums.ContractStatus;
    approvedAt?: Date | string | null;
    signedDocUrl?: string | null;
    rejectionReason?: string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    quotation: Prisma.QuotationCreateNestedOneWithoutContractInput;
    client: Prisma.ClientCreateNestedOneWithoutContractsInput;
    approvedBy?: Prisma.UserCreateNestedOneWithoutApprovedContractsInput;
    project?: Prisma.ProjectCreateNestedOneWithoutContractInput;
};
export type ContractUncheckedCreateInput = {
    id?: string;
    contractNumber: string;
    quotationId: string;
    clientId: string;
    termsAndCond: string;
    totalValue: runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: $Enums.ContractStatus;
    approvedById?: string | null;
    approvedAt?: Date | string | null;
    signedDocUrl?: string | null;
    rejectionReason?: string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    project?: Prisma.ProjectUncheckedCreateNestedOneWithoutContractInput;
};
export type ContractUpdateInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    contractNumber?: Prisma.StringFieldUpdateOperationsInput | string;
    termsAndCond?: Prisma.StringFieldUpdateOperationsInput | string;
    totalValue?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: Prisma.EnumContractStatusFieldUpdateOperationsInput | $Enums.ContractStatus;
    approvedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    signedDocUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    rejectionReason?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    quotation?: Prisma.QuotationUpdateOneRequiredWithoutContractNestedInput;
    client?: Prisma.ClientUpdateOneRequiredWithoutContractsNestedInput;
    approvedBy?: Prisma.UserUpdateOneWithoutApprovedContractsNestedInput;
    project?: Prisma.ProjectUpdateOneWithoutContractNestedInput;
};
export type ContractUncheckedUpdateInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    contractNumber?: Prisma.StringFieldUpdateOperationsInput | string;
    quotationId?: Prisma.StringFieldUpdateOperationsInput | string;
    clientId?: Prisma.StringFieldUpdateOperationsInput | string;
    termsAndCond?: Prisma.StringFieldUpdateOperationsInput | string;
    totalValue?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: Prisma.EnumContractStatusFieldUpdateOperationsInput | $Enums.ContractStatus;
    approvedById?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    approvedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    signedDocUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    rejectionReason?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    project?: Prisma.ProjectUncheckedUpdateOneWithoutContractNestedInput;
};
export type ContractCreateManyInput = {
    id?: string;
    contractNumber: string;
    quotationId: string;
    clientId: string;
    termsAndCond: string;
    totalValue: runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: $Enums.ContractStatus;
    approvedById?: string | null;
    approvedAt?: Date | string | null;
    signedDocUrl?: string | null;
    rejectionReason?: string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
};
export type ContractUpdateManyMutationInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    contractNumber?: Prisma.StringFieldUpdateOperationsInput | string;
    termsAndCond?: Prisma.StringFieldUpdateOperationsInput | string;
    totalValue?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: Prisma.EnumContractStatusFieldUpdateOperationsInput | $Enums.ContractStatus;
    approvedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    signedDocUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    rejectionReason?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ContractUncheckedUpdateManyInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    contractNumber?: Prisma.StringFieldUpdateOperationsInput | string;
    quotationId?: Prisma.StringFieldUpdateOperationsInput | string;
    clientId?: Prisma.StringFieldUpdateOperationsInput | string;
    termsAndCond?: Prisma.StringFieldUpdateOperationsInput | string;
    totalValue?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: Prisma.EnumContractStatusFieldUpdateOperationsInput | $Enums.ContractStatus;
    approvedById?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    approvedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    signedDocUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    rejectionReason?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ContractListRelationFilter = {
    every?: Prisma.ContractWhereInput;
    some?: Prisma.ContractWhereInput;
    none?: Prisma.ContractWhereInput;
};
export type ContractOrderByRelationAggregateInput = {
    _count?: Prisma.SortOrder;
};
export type ContractNullableScalarRelationFilter = {
    is?: Prisma.ContractWhereInput | null;
    isNot?: Prisma.ContractWhereInput | null;
};
export type ContractCountOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    contractNumber?: Prisma.SortOrder;
    quotationId?: Prisma.SortOrder;
    clientId?: Prisma.SortOrder;
    termsAndCond?: Prisma.SortOrder;
    totalValue?: Prisma.SortOrder;
    status?: Prisma.SortOrder;
    approvedById?: Prisma.SortOrder;
    approvedAt?: Prisma.SortOrder;
    signedDocUrl?: Prisma.SortOrder;
    rejectionReason?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
};
export type ContractAvgOrderByAggregateInput = {
    totalValue?: Prisma.SortOrder;
};
export type ContractMaxOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    contractNumber?: Prisma.SortOrder;
    quotationId?: Prisma.SortOrder;
    clientId?: Prisma.SortOrder;
    termsAndCond?: Prisma.SortOrder;
    totalValue?: Prisma.SortOrder;
    status?: Prisma.SortOrder;
    approvedById?: Prisma.SortOrder;
    approvedAt?: Prisma.SortOrder;
    signedDocUrl?: Prisma.SortOrder;
    rejectionReason?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
};
export type ContractMinOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    contractNumber?: Prisma.SortOrder;
    quotationId?: Prisma.SortOrder;
    clientId?: Prisma.SortOrder;
    termsAndCond?: Prisma.SortOrder;
    totalValue?: Prisma.SortOrder;
    status?: Prisma.SortOrder;
    approvedById?: Prisma.SortOrder;
    approvedAt?: Prisma.SortOrder;
    signedDocUrl?: Prisma.SortOrder;
    rejectionReason?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
};
export type ContractSumOrderByAggregateInput = {
    totalValue?: Prisma.SortOrder;
};
export type ContractCreateNestedManyWithoutApprovedByInput = {
    create?: Prisma.XOR<Prisma.ContractCreateWithoutApprovedByInput, Prisma.ContractUncheckedCreateWithoutApprovedByInput> | Prisma.ContractCreateWithoutApprovedByInput[] | Prisma.ContractUncheckedCreateWithoutApprovedByInput[];
    connectOrCreate?: Prisma.ContractCreateOrConnectWithoutApprovedByInput | Prisma.ContractCreateOrConnectWithoutApprovedByInput[];
    createMany?: Prisma.ContractCreateManyApprovedByInputEnvelope;
    connect?: Prisma.ContractWhereUniqueInput | Prisma.ContractWhereUniqueInput[];
};
export type ContractUncheckedCreateNestedManyWithoutApprovedByInput = {
    create?: Prisma.XOR<Prisma.ContractCreateWithoutApprovedByInput, Prisma.ContractUncheckedCreateWithoutApprovedByInput> | Prisma.ContractCreateWithoutApprovedByInput[] | Prisma.ContractUncheckedCreateWithoutApprovedByInput[];
    connectOrCreate?: Prisma.ContractCreateOrConnectWithoutApprovedByInput | Prisma.ContractCreateOrConnectWithoutApprovedByInput[];
    createMany?: Prisma.ContractCreateManyApprovedByInputEnvelope;
    connect?: Prisma.ContractWhereUniqueInput | Prisma.ContractWhereUniqueInput[];
};
export type ContractUpdateManyWithoutApprovedByNestedInput = {
    create?: Prisma.XOR<Prisma.ContractCreateWithoutApprovedByInput, Prisma.ContractUncheckedCreateWithoutApprovedByInput> | Prisma.ContractCreateWithoutApprovedByInput[] | Prisma.ContractUncheckedCreateWithoutApprovedByInput[];
    connectOrCreate?: Prisma.ContractCreateOrConnectWithoutApprovedByInput | Prisma.ContractCreateOrConnectWithoutApprovedByInput[];
    upsert?: Prisma.ContractUpsertWithWhereUniqueWithoutApprovedByInput | Prisma.ContractUpsertWithWhereUniqueWithoutApprovedByInput[];
    createMany?: Prisma.ContractCreateManyApprovedByInputEnvelope;
    set?: Prisma.ContractWhereUniqueInput | Prisma.ContractWhereUniqueInput[];
    disconnect?: Prisma.ContractWhereUniqueInput | Prisma.ContractWhereUniqueInput[];
    delete?: Prisma.ContractWhereUniqueInput | Prisma.ContractWhereUniqueInput[];
    connect?: Prisma.ContractWhereUniqueInput | Prisma.ContractWhereUniqueInput[];
    update?: Prisma.ContractUpdateWithWhereUniqueWithoutApprovedByInput | Prisma.ContractUpdateWithWhereUniqueWithoutApprovedByInput[];
    updateMany?: Prisma.ContractUpdateManyWithWhereWithoutApprovedByInput | Prisma.ContractUpdateManyWithWhereWithoutApprovedByInput[];
    deleteMany?: Prisma.ContractScalarWhereInput | Prisma.ContractScalarWhereInput[];
};
export type ContractUncheckedUpdateManyWithoutApprovedByNestedInput = {
    create?: Prisma.XOR<Prisma.ContractCreateWithoutApprovedByInput, Prisma.ContractUncheckedCreateWithoutApprovedByInput> | Prisma.ContractCreateWithoutApprovedByInput[] | Prisma.ContractUncheckedCreateWithoutApprovedByInput[];
    connectOrCreate?: Prisma.ContractCreateOrConnectWithoutApprovedByInput | Prisma.ContractCreateOrConnectWithoutApprovedByInput[];
    upsert?: Prisma.ContractUpsertWithWhereUniqueWithoutApprovedByInput | Prisma.ContractUpsertWithWhereUniqueWithoutApprovedByInput[];
    createMany?: Prisma.ContractCreateManyApprovedByInputEnvelope;
    set?: Prisma.ContractWhereUniqueInput | Prisma.ContractWhereUniqueInput[];
    disconnect?: Prisma.ContractWhereUniqueInput | Prisma.ContractWhereUniqueInput[];
    delete?: Prisma.ContractWhereUniqueInput | Prisma.ContractWhereUniqueInput[];
    connect?: Prisma.ContractWhereUniqueInput | Prisma.ContractWhereUniqueInput[];
    update?: Prisma.ContractUpdateWithWhereUniqueWithoutApprovedByInput | Prisma.ContractUpdateWithWhereUniqueWithoutApprovedByInput[];
    updateMany?: Prisma.ContractUpdateManyWithWhereWithoutApprovedByInput | Prisma.ContractUpdateManyWithWhereWithoutApprovedByInput[];
    deleteMany?: Prisma.ContractScalarWhereInput | Prisma.ContractScalarWhereInput[];
};
export type ContractCreateNestedManyWithoutClientInput = {
    create?: Prisma.XOR<Prisma.ContractCreateWithoutClientInput, Prisma.ContractUncheckedCreateWithoutClientInput> | Prisma.ContractCreateWithoutClientInput[] | Prisma.ContractUncheckedCreateWithoutClientInput[];
    connectOrCreate?: Prisma.ContractCreateOrConnectWithoutClientInput | Prisma.ContractCreateOrConnectWithoutClientInput[];
    createMany?: Prisma.ContractCreateManyClientInputEnvelope;
    connect?: Prisma.ContractWhereUniqueInput | Prisma.ContractWhereUniqueInput[];
};
export type ContractUncheckedCreateNestedManyWithoutClientInput = {
    create?: Prisma.XOR<Prisma.ContractCreateWithoutClientInput, Prisma.ContractUncheckedCreateWithoutClientInput> | Prisma.ContractCreateWithoutClientInput[] | Prisma.ContractUncheckedCreateWithoutClientInput[];
    connectOrCreate?: Prisma.ContractCreateOrConnectWithoutClientInput | Prisma.ContractCreateOrConnectWithoutClientInput[];
    createMany?: Prisma.ContractCreateManyClientInputEnvelope;
    connect?: Prisma.ContractWhereUniqueInput | Prisma.ContractWhereUniqueInput[];
};
export type ContractUpdateManyWithoutClientNestedInput = {
    create?: Prisma.XOR<Prisma.ContractCreateWithoutClientInput, Prisma.ContractUncheckedCreateWithoutClientInput> | Prisma.ContractCreateWithoutClientInput[] | Prisma.ContractUncheckedCreateWithoutClientInput[];
    connectOrCreate?: Prisma.ContractCreateOrConnectWithoutClientInput | Prisma.ContractCreateOrConnectWithoutClientInput[];
    upsert?: Prisma.ContractUpsertWithWhereUniqueWithoutClientInput | Prisma.ContractUpsertWithWhereUniqueWithoutClientInput[];
    createMany?: Prisma.ContractCreateManyClientInputEnvelope;
    set?: Prisma.ContractWhereUniqueInput | Prisma.ContractWhereUniqueInput[];
    disconnect?: Prisma.ContractWhereUniqueInput | Prisma.ContractWhereUniqueInput[];
    delete?: Prisma.ContractWhereUniqueInput | Prisma.ContractWhereUniqueInput[];
    connect?: Prisma.ContractWhereUniqueInput | Prisma.ContractWhereUniqueInput[];
    update?: Prisma.ContractUpdateWithWhereUniqueWithoutClientInput | Prisma.ContractUpdateWithWhereUniqueWithoutClientInput[];
    updateMany?: Prisma.ContractUpdateManyWithWhereWithoutClientInput | Prisma.ContractUpdateManyWithWhereWithoutClientInput[];
    deleteMany?: Prisma.ContractScalarWhereInput | Prisma.ContractScalarWhereInput[];
};
export type ContractUncheckedUpdateManyWithoutClientNestedInput = {
    create?: Prisma.XOR<Prisma.ContractCreateWithoutClientInput, Prisma.ContractUncheckedCreateWithoutClientInput> | Prisma.ContractCreateWithoutClientInput[] | Prisma.ContractUncheckedCreateWithoutClientInput[];
    connectOrCreate?: Prisma.ContractCreateOrConnectWithoutClientInput | Prisma.ContractCreateOrConnectWithoutClientInput[];
    upsert?: Prisma.ContractUpsertWithWhereUniqueWithoutClientInput | Prisma.ContractUpsertWithWhereUniqueWithoutClientInput[];
    createMany?: Prisma.ContractCreateManyClientInputEnvelope;
    set?: Prisma.ContractWhereUniqueInput | Prisma.ContractWhereUniqueInput[];
    disconnect?: Prisma.ContractWhereUniqueInput | Prisma.ContractWhereUniqueInput[];
    delete?: Prisma.ContractWhereUniqueInput | Prisma.ContractWhereUniqueInput[];
    connect?: Prisma.ContractWhereUniqueInput | Prisma.ContractWhereUniqueInput[];
    update?: Prisma.ContractUpdateWithWhereUniqueWithoutClientInput | Prisma.ContractUpdateWithWhereUniqueWithoutClientInput[];
    updateMany?: Prisma.ContractUpdateManyWithWhereWithoutClientInput | Prisma.ContractUpdateManyWithWhereWithoutClientInput[];
    deleteMany?: Prisma.ContractScalarWhereInput | Prisma.ContractScalarWhereInput[];
};
export type ContractCreateNestedOneWithoutQuotationInput = {
    create?: Prisma.XOR<Prisma.ContractCreateWithoutQuotationInput, Prisma.ContractUncheckedCreateWithoutQuotationInput>;
    connectOrCreate?: Prisma.ContractCreateOrConnectWithoutQuotationInput;
    connect?: Prisma.ContractWhereUniqueInput;
};
export type ContractUncheckedCreateNestedOneWithoutQuotationInput = {
    create?: Prisma.XOR<Prisma.ContractCreateWithoutQuotationInput, Prisma.ContractUncheckedCreateWithoutQuotationInput>;
    connectOrCreate?: Prisma.ContractCreateOrConnectWithoutQuotationInput;
    connect?: Prisma.ContractWhereUniqueInput;
};
export type ContractUpdateOneWithoutQuotationNestedInput = {
    create?: Prisma.XOR<Prisma.ContractCreateWithoutQuotationInput, Prisma.ContractUncheckedCreateWithoutQuotationInput>;
    connectOrCreate?: Prisma.ContractCreateOrConnectWithoutQuotationInput;
    upsert?: Prisma.ContractUpsertWithoutQuotationInput;
    disconnect?: Prisma.ContractWhereInput | boolean;
    delete?: Prisma.ContractWhereInput | boolean;
    connect?: Prisma.ContractWhereUniqueInput;
    update?: Prisma.XOR<Prisma.XOR<Prisma.ContractUpdateToOneWithWhereWithoutQuotationInput, Prisma.ContractUpdateWithoutQuotationInput>, Prisma.ContractUncheckedUpdateWithoutQuotationInput>;
};
export type ContractUncheckedUpdateOneWithoutQuotationNestedInput = {
    create?: Prisma.XOR<Prisma.ContractCreateWithoutQuotationInput, Prisma.ContractUncheckedCreateWithoutQuotationInput>;
    connectOrCreate?: Prisma.ContractCreateOrConnectWithoutQuotationInput;
    upsert?: Prisma.ContractUpsertWithoutQuotationInput;
    disconnect?: Prisma.ContractWhereInput | boolean;
    delete?: Prisma.ContractWhereInput | boolean;
    connect?: Prisma.ContractWhereUniqueInput;
    update?: Prisma.XOR<Prisma.XOR<Prisma.ContractUpdateToOneWithWhereWithoutQuotationInput, Prisma.ContractUpdateWithoutQuotationInput>, Prisma.ContractUncheckedUpdateWithoutQuotationInput>;
};
export type EnumContractStatusFieldUpdateOperationsInput = {
    set?: $Enums.ContractStatus;
};
export type ContractCreateNestedOneWithoutProjectInput = {
    create?: Prisma.XOR<Prisma.ContractCreateWithoutProjectInput, Prisma.ContractUncheckedCreateWithoutProjectInput>;
    connectOrCreate?: Prisma.ContractCreateOrConnectWithoutProjectInput;
    connect?: Prisma.ContractWhereUniqueInput;
};
export type ContractUpdateOneWithoutProjectNestedInput = {
    create?: Prisma.XOR<Prisma.ContractCreateWithoutProjectInput, Prisma.ContractUncheckedCreateWithoutProjectInput>;
    connectOrCreate?: Prisma.ContractCreateOrConnectWithoutProjectInput;
    upsert?: Prisma.ContractUpsertWithoutProjectInput;
    disconnect?: Prisma.ContractWhereInput | boolean;
    delete?: Prisma.ContractWhereInput | boolean;
    connect?: Prisma.ContractWhereUniqueInput;
    update?: Prisma.XOR<Prisma.XOR<Prisma.ContractUpdateToOneWithWhereWithoutProjectInput, Prisma.ContractUpdateWithoutProjectInput>, Prisma.ContractUncheckedUpdateWithoutProjectInput>;
};
export type ContractCreateWithoutApprovedByInput = {
    id?: string;
    contractNumber: string;
    termsAndCond: string;
    totalValue: runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: $Enums.ContractStatus;
    approvedAt?: Date | string | null;
    signedDocUrl?: string | null;
    rejectionReason?: string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    quotation: Prisma.QuotationCreateNestedOneWithoutContractInput;
    client: Prisma.ClientCreateNestedOneWithoutContractsInput;
    project?: Prisma.ProjectCreateNestedOneWithoutContractInput;
};
export type ContractUncheckedCreateWithoutApprovedByInput = {
    id?: string;
    contractNumber: string;
    quotationId: string;
    clientId: string;
    termsAndCond: string;
    totalValue: runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: $Enums.ContractStatus;
    approvedAt?: Date | string | null;
    signedDocUrl?: string | null;
    rejectionReason?: string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    project?: Prisma.ProjectUncheckedCreateNestedOneWithoutContractInput;
};
export type ContractCreateOrConnectWithoutApprovedByInput = {
    where: Prisma.ContractWhereUniqueInput;
    create: Prisma.XOR<Prisma.ContractCreateWithoutApprovedByInput, Prisma.ContractUncheckedCreateWithoutApprovedByInput>;
};
export type ContractCreateManyApprovedByInputEnvelope = {
    data: Prisma.ContractCreateManyApprovedByInput | Prisma.ContractCreateManyApprovedByInput[];
    skipDuplicates?: boolean;
};
export type ContractUpsertWithWhereUniqueWithoutApprovedByInput = {
    where: Prisma.ContractWhereUniqueInput;
    update: Prisma.XOR<Prisma.ContractUpdateWithoutApprovedByInput, Prisma.ContractUncheckedUpdateWithoutApprovedByInput>;
    create: Prisma.XOR<Prisma.ContractCreateWithoutApprovedByInput, Prisma.ContractUncheckedCreateWithoutApprovedByInput>;
};
export type ContractUpdateWithWhereUniqueWithoutApprovedByInput = {
    where: Prisma.ContractWhereUniqueInput;
    data: Prisma.XOR<Prisma.ContractUpdateWithoutApprovedByInput, Prisma.ContractUncheckedUpdateWithoutApprovedByInput>;
};
export type ContractUpdateManyWithWhereWithoutApprovedByInput = {
    where: Prisma.ContractScalarWhereInput;
    data: Prisma.XOR<Prisma.ContractUpdateManyMutationInput, Prisma.ContractUncheckedUpdateManyWithoutApprovedByInput>;
};
export type ContractScalarWhereInput = {
    AND?: Prisma.ContractScalarWhereInput | Prisma.ContractScalarWhereInput[];
    OR?: Prisma.ContractScalarWhereInput[];
    NOT?: Prisma.ContractScalarWhereInput | Prisma.ContractScalarWhereInput[];
    id?: Prisma.StringFilter<"Contract"> | string;
    contractNumber?: Prisma.StringFilter<"Contract"> | string;
    quotationId?: Prisma.StringFilter<"Contract"> | string;
    clientId?: Prisma.StringFilter<"Contract"> | string;
    termsAndCond?: Prisma.StringFilter<"Contract"> | string;
    totalValue?: Prisma.DecimalFilter<"Contract"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: Prisma.EnumContractStatusFilter<"Contract"> | $Enums.ContractStatus;
    approvedById?: Prisma.StringNullableFilter<"Contract"> | string | null;
    approvedAt?: Prisma.DateTimeNullableFilter<"Contract"> | Date | string | null;
    signedDocUrl?: Prisma.StringNullableFilter<"Contract"> | string | null;
    rejectionReason?: Prisma.StringNullableFilter<"Contract"> | string | null;
    createdAt?: Prisma.DateTimeFilter<"Contract"> | Date | string;
    updatedAt?: Prisma.DateTimeFilter<"Contract"> | Date | string;
};
export type ContractCreateWithoutClientInput = {
    id?: string;
    contractNumber: string;
    termsAndCond: string;
    totalValue: runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: $Enums.ContractStatus;
    approvedAt?: Date | string | null;
    signedDocUrl?: string | null;
    rejectionReason?: string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    quotation: Prisma.QuotationCreateNestedOneWithoutContractInput;
    approvedBy?: Prisma.UserCreateNestedOneWithoutApprovedContractsInput;
    project?: Prisma.ProjectCreateNestedOneWithoutContractInput;
};
export type ContractUncheckedCreateWithoutClientInput = {
    id?: string;
    contractNumber: string;
    quotationId: string;
    termsAndCond: string;
    totalValue: runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: $Enums.ContractStatus;
    approvedById?: string | null;
    approvedAt?: Date | string | null;
    signedDocUrl?: string | null;
    rejectionReason?: string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    project?: Prisma.ProjectUncheckedCreateNestedOneWithoutContractInput;
};
export type ContractCreateOrConnectWithoutClientInput = {
    where: Prisma.ContractWhereUniqueInput;
    create: Prisma.XOR<Prisma.ContractCreateWithoutClientInput, Prisma.ContractUncheckedCreateWithoutClientInput>;
};
export type ContractCreateManyClientInputEnvelope = {
    data: Prisma.ContractCreateManyClientInput | Prisma.ContractCreateManyClientInput[];
    skipDuplicates?: boolean;
};
export type ContractUpsertWithWhereUniqueWithoutClientInput = {
    where: Prisma.ContractWhereUniqueInput;
    update: Prisma.XOR<Prisma.ContractUpdateWithoutClientInput, Prisma.ContractUncheckedUpdateWithoutClientInput>;
    create: Prisma.XOR<Prisma.ContractCreateWithoutClientInput, Prisma.ContractUncheckedCreateWithoutClientInput>;
};
export type ContractUpdateWithWhereUniqueWithoutClientInput = {
    where: Prisma.ContractWhereUniqueInput;
    data: Prisma.XOR<Prisma.ContractUpdateWithoutClientInput, Prisma.ContractUncheckedUpdateWithoutClientInput>;
};
export type ContractUpdateManyWithWhereWithoutClientInput = {
    where: Prisma.ContractScalarWhereInput;
    data: Prisma.XOR<Prisma.ContractUpdateManyMutationInput, Prisma.ContractUncheckedUpdateManyWithoutClientInput>;
};
export type ContractCreateWithoutQuotationInput = {
    id?: string;
    contractNumber: string;
    termsAndCond: string;
    totalValue: runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: $Enums.ContractStatus;
    approvedAt?: Date | string | null;
    signedDocUrl?: string | null;
    rejectionReason?: string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    client: Prisma.ClientCreateNestedOneWithoutContractsInput;
    approvedBy?: Prisma.UserCreateNestedOneWithoutApprovedContractsInput;
    project?: Prisma.ProjectCreateNestedOneWithoutContractInput;
};
export type ContractUncheckedCreateWithoutQuotationInput = {
    id?: string;
    contractNumber: string;
    clientId: string;
    termsAndCond: string;
    totalValue: runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: $Enums.ContractStatus;
    approvedById?: string | null;
    approvedAt?: Date | string | null;
    signedDocUrl?: string | null;
    rejectionReason?: string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    project?: Prisma.ProjectUncheckedCreateNestedOneWithoutContractInput;
};
export type ContractCreateOrConnectWithoutQuotationInput = {
    where: Prisma.ContractWhereUniqueInput;
    create: Prisma.XOR<Prisma.ContractCreateWithoutQuotationInput, Prisma.ContractUncheckedCreateWithoutQuotationInput>;
};
export type ContractUpsertWithoutQuotationInput = {
    update: Prisma.XOR<Prisma.ContractUpdateWithoutQuotationInput, Prisma.ContractUncheckedUpdateWithoutQuotationInput>;
    create: Prisma.XOR<Prisma.ContractCreateWithoutQuotationInput, Prisma.ContractUncheckedCreateWithoutQuotationInput>;
    where?: Prisma.ContractWhereInput;
};
export type ContractUpdateToOneWithWhereWithoutQuotationInput = {
    where?: Prisma.ContractWhereInput;
    data: Prisma.XOR<Prisma.ContractUpdateWithoutQuotationInput, Prisma.ContractUncheckedUpdateWithoutQuotationInput>;
};
export type ContractUpdateWithoutQuotationInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    contractNumber?: Prisma.StringFieldUpdateOperationsInput | string;
    termsAndCond?: Prisma.StringFieldUpdateOperationsInput | string;
    totalValue?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: Prisma.EnumContractStatusFieldUpdateOperationsInput | $Enums.ContractStatus;
    approvedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    signedDocUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    rejectionReason?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    client?: Prisma.ClientUpdateOneRequiredWithoutContractsNestedInput;
    approvedBy?: Prisma.UserUpdateOneWithoutApprovedContractsNestedInput;
    project?: Prisma.ProjectUpdateOneWithoutContractNestedInput;
};
export type ContractUncheckedUpdateWithoutQuotationInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    contractNumber?: Prisma.StringFieldUpdateOperationsInput | string;
    clientId?: Prisma.StringFieldUpdateOperationsInput | string;
    termsAndCond?: Prisma.StringFieldUpdateOperationsInput | string;
    totalValue?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: Prisma.EnumContractStatusFieldUpdateOperationsInput | $Enums.ContractStatus;
    approvedById?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    approvedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    signedDocUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    rejectionReason?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    project?: Prisma.ProjectUncheckedUpdateOneWithoutContractNestedInput;
};
export type ContractCreateWithoutProjectInput = {
    id?: string;
    contractNumber: string;
    termsAndCond: string;
    totalValue: runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: $Enums.ContractStatus;
    approvedAt?: Date | string | null;
    signedDocUrl?: string | null;
    rejectionReason?: string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    quotation: Prisma.QuotationCreateNestedOneWithoutContractInput;
    client: Prisma.ClientCreateNestedOneWithoutContractsInput;
    approvedBy?: Prisma.UserCreateNestedOneWithoutApprovedContractsInput;
};
export type ContractUncheckedCreateWithoutProjectInput = {
    id?: string;
    contractNumber: string;
    quotationId: string;
    clientId: string;
    termsAndCond: string;
    totalValue: runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: $Enums.ContractStatus;
    approvedById?: string | null;
    approvedAt?: Date | string | null;
    signedDocUrl?: string | null;
    rejectionReason?: string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
};
export type ContractCreateOrConnectWithoutProjectInput = {
    where: Prisma.ContractWhereUniqueInput;
    create: Prisma.XOR<Prisma.ContractCreateWithoutProjectInput, Prisma.ContractUncheckedCreateWithoutProjectInput>;
};
export type ContractUpsertWithoutProjectInput = {
    update: Prisma.XOR<Prisma.ContractUpdateWithoutProjectInput, Prisma.ContractUncheckedUpdateWithoutProjectInput>;
    create: Prisma.XOR<Prisma.ContractCreateWithoutProjectInput, Prisma.ContractUncheckedCreateWithoutProjectInput>;
    where?: Prisma.ContractWhereInput;
};
export type ContractUpdateToOneWithWhereWithoutProjectInput = {
    where?: Prisma.ContractWhereInput;
    data: Prisma.XOR<Prisma.ContractUpdateWithoutProjectInput, Prisma.ContractUncheckedUpdateWithoutProjectInput>;
};
export type ContractUpdateWithoutProjectInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    contractNumber?: Prisma.StringFieldUpdateOperationsInput | string;
    termsAndCond?: Prisma.StringFieldUpdateOperationsInput | string;
    totalValue?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: Prisma.EnumContractStatusFieldUpdateOperationsInput | $Enums.ContractStatus;
    approvedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    signedDocUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    rejectionReason?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    quotation?: Prisma.QuotationUpdateOneRequiredWithoutContractNestedInput;
    client?: Prisma.ClientUpdateOneRequiredWithoutContractsNestedInput;
    approvedBy?: Prisma.UserUpdateOneWithoutApprovedContractsNestedInput;
};
export type ContractUncheckedUpdateWithoutProjectInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    contractNumber?: Prisma.StringFieldUpdateOperationsInput | string;
    quotationId?: Prisma.StringFieldUpdateOperationsInput | string;
    clientId?: Prisma.StringFieldUpdateOperationsInput | string;
    termsAndCond?: Prisma.StringFieldUpdateOperationsInput | string;
    totalValue?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: Prisma.EnumContractStatusFieldUpdateOperationsInput | $Enums.ContractStatus;
    approvedById?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    approvedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    signedDocUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    rejectionReason?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ContractCreateManyApprovedByInput = {
    id?: string;
    contractNumber: string;
    quotationId: string;
    clientId: string;
    termsAndCond: string;
    totalValue: runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: $Enums.ContractStatus;
    approvedAt?: Date | string | null;
    signedDocUrl?: string | null;
    rejectionReason?: string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
};
export type ContractUpdateWithoutApprovedByInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    contractNumber?: Prisma.StringFieldUpdateOperationsInput | string;
    termsAndCond?: Prisma.StringFieldUpdateOperationsInput | string;
    totalValue?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: Prisma.EnumContractStatusFieldUpdateOperationsInput | $Enums.ContractStatus;
    approvedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    signedDocUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    rejectionReason?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    quotation?: Prisma.QuotationUpdateOneRequiredWithoutContractNestedInput;
    client?: Prisma.ClientUpdateOneRequiredWithoutContractsNestedInput;
    project?: Prisma.ProjectUpdateOneWithoutContractNestedInput;
};
export type ContractUncheckedUpdateWithoutApprovedByInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    contractNumber?: Prisma.StringFieldUpdateOperationsInput | string;
    quotationId?: Prisma.StringFieldUpdateOperationsInput | string;
    clientId?: Prisma.StringFieldUpdateOperationsInput | string;
    termsAndCond?: Prisma.StringFieldUpdateOperationsInput | string;
    totalValue?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: Prisma.EnumContractStatusFieldUpdateOperationsInput | $Enums.ContractStatus;
    approvedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    signedDocUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    rejectionReason?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    project?: Prisma.ProjectUncheckedUpdateOneWithoutContractNestedInput;
};
export type ContractUncheckedUpdateManyWithoutApprovedByInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    contractNumber?: Prisma.StringFieldUpdateOperationsInput | string;
    quotationId?: Prisma.StringFieldUpdateOperationsInput | string;
    clientId?: Prisma.StringFieldUpdateOperationsInput | string;
    termsAndCond?: Prisma.StringFieldUpdateOperationsInput | string;
    totalValue?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: Prisma.EnumContractStatusFieldUpdateOperationsInput | $Enums.ContractStatus;
    approvedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    signedDocUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    rejectionReason?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ContractCreateManyClientInput = {
    id?: string;
    contractNumber: string;
    quotationId: string;
    termsAndCond: string;
    totalValue: runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: $Enums.ContractStatus;
    approvedById?: string | null;
    approvedAt?: Date | string | null;
    signedDocUrl?: string | null;
    rejectionReason?: string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
};
export type ContractUpdateWithoutClientInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    contractNumber?: Prisma.StringFieldUpdateOperationsInput | string;
    termsAndCond?: Prisma.StringFieldUpdateOperationsInput | string;
    totalValue?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: Prisma.EnumContractStatusFieldUpdateOperationsInput | $Enums.ContractStatus;
    approvedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    signedDocUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    rejectionReason?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    quotation?: Prisma.QuotationUpdateOneRequiredWithoutContractNestedInput;
    approvedBy?: Prisma.UserUpdateOneWithoutApprovedContractsNestedInput;
    project?: Prisma.ProjectUpdateOneWithoutContractNestedInput;
};
export type ContractUncheckedUpdateWithoutClientInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    contractNumber?: Prisma.StringFieldUpdateOperationsInput | string;
    quotationId?: Prisma.StringFieldUpdateOperationsInput | string;
    termsAndCond?: Prisma.StringFieldUpdateOperationsInput | string;
    totalValue?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: Prisma.EnumContractStatusFieldUpdateOperationsInput | $Enums.ContractStatus;
    approvedById?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    approvedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    signedDocUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    rejectionReason?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    project?: Prisma.ProjectUncheckedUpdateOneWithoutContractNestedInput;
};
export type ContractUncheckedUpdateManyWithoutClientInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    contractNumber?: Prisma.StringFieldUpdateOperationsInput | string;
    quotationId?: Prisma.StringFieldUpdateOperationsInput | string;
    termsAndCond?: Prisma.StringFieldUpdateOperationsInput | string;
    totalValue?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: Prisma.EnumContractStatusFieldUpdateOperationsInput | $Enums.ContractStatus;
    approvedById?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    approvedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    signedDocUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    rejectionReason?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ContractSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    contractNumber?: boolean;
    quotationId?: boolean;
    clientId?: boolean;
    termsAndCond?: boolean;
    totalValue?: boolean;
    status?: boolean;
    approvedById?: boolean;
    approvedAt?: boolean;
    signedDocUrl?: boolean;
    rejectionReason?: boolean;
    createdAt?: boolean;
    updatedAt?: boolean;
    quotation?: boolean | Prisma.QuotationDefaultArgs<ExtArgs>;
    client?: boolean | Prisma.ClientDefaultArgs<ExtArgs>;
    approvedBy?: boolean | Prisma.Contract$approvedByArgs<ExtArgs>;
    project?: boolean | Prisma.Contract$projectArgs<ExtArgs>;
}, ExtArgs["result"]["contract"]>;
export type ContractSelectCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    contractNumber?: boolean;
    quotationId?: boolean;
    clientId?: boolean;
    termsAndCond?: boolean;
    totalValue?: boolean;
    status?: boolean;
    approvedById?: boolean;
    approvedAt?: boolean;
    signedDocUrl?: boolean;
    rejectionReason?: boolean;
    createdAt?: boolean;
    updatedAt?: boolean;
    quotation?: boolean | Prisma.QuotationDefaultArgs<ExtArgs>;
    client?: boolean | Prisma.ClientDefaultArgs<ExtArgs>;
    approvedBy?: boolean | Prisma.Contract$approvedByArgs<ExtArgs>;
}, ExtArgs["result"]["contract"]>;
export type ContractSelectUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    contractNumber?: boolean;
    quotationId?: boolean;
    clientId?: boolean;
    termsAndCond?: boolean;
    totalValue?: boolean;
    status?: boolean;
    approvedById?: boolean;
    approvedAt?: boolean;
    signedDocUrl?: boolean;
    rejectionReason?: boolean;
    createdAt?: boolean;
    updatedAt?: boolean;
    quotation?: boolean | Prisma.QuotationDefaultArgs<ExtArgs>;
    client?: boolean | Prisma.ClientDefaultArgs<ExtArgs>;
    approvedBy?: boolean | Prisma.Contract$approvedByArgs<ExtArgs>;
}, ExtArgs["result"]["contract"]>;
export type ContractSelectScalar = {
    id?: boolean;
    contractNumber?: boolean;
    quotationId?: boolean;
    clientId?: boolean;
    termsAndCond?: boolean;
    totalValue?: boolean;
    status?: boolean;
    approvedById?: boolean;
    approvedAt?: boolean;
    signedDocUrl?: boolean;
    rejectionReason?: boolean;
    createdAt?: boolean;
    updatedAt?: boolean;
};
export type ContractOmit<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetOmit<"id" | "contractNumber" | "quotationId" | "clientId" | "termsAndCond" | "totalValue" | "status" | "approvedById" | "approvedAt" | "signedDocUrl" | "rejectionReason" | "createdAt" | "updatedAt", ExtArgs["result"]["contract"]>;
export type ContractInclude<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    quotation?: boolean | Prisma.QuotationDefaultArgs<ExtArgs>;
    client?: boolean | Prisma.ClientDefaultArgs<ExtArgs>;
    approvedBy?: boolean | Prisma.Contract$approvedByArgs<ExtArgs>;
    project?: boolean | Prisma.Contract$projectArgs<ExtArgs>;
};
export type ContractIncludeCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    quotation?: boolean | Prisma.QuotationDefaultArgs<ExtArgs>;
    client?: boolean | Prisma.ClientDefaultArgs<ExtArgs>;
    approvedBy?: boolean | Prisma.Contract$approvedByArgs<ExtArgs>;
};
export type ContractIncludeUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    quotation?: boolean | Prisma.QuotationDefaultArgs<ExtArgs>;
    client?: boolean | Prisma.ClientDefaultArgs<ExtArgs>;
    approvedBy?: boolean | Prisma.Contract$approvedByArgs<ExtArgs>;
};
export type $ContractPayload<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    name: "Contract";
    objects: {
        quotation: Prisma.$QuotationPayload<ExtArgs>;
        client: Prisma.$ClientPayload<ExtArgs>;
        approvedBy: Prisma.$UserPayload<ExtArgs> | null;
        project: Prisma.$ProjectPayload<ExtArgs> | null;
    };
    scalars: runtime.Types.Extensions.GetPayloadResult<{
        id: string;
        contractNumber: string;
        quotationId: string;
        clientId: string;
        termsAndCond: string;
        totalValue: runtime.Decimal;
        status: $Enums.ContractStatus;
        approvedById: string | null;
        approvedAt: Date | null;
        signedDocUrl: string | null;
        rejectionReason: string | null;
        createdAt: Date;
        updatedAt: Date;
    }, ExtArgs["result"]["contract"]>;
    composites: {};
};
export type ContractGetPayload<S extends boolean | null | undefined | ContractDefaultArgs> = runtime.Types.Result.GetResult<Prisma.$ContractPayload, S>;
export type ContractCountArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = Omit<ContractFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
    select?: ContractCountAggregateInputType | true;
};
export interface ContractDelegate<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['model']['Contract'];
        meta: {
            name: 'Contract';
        };
    };
    findUnique<T extends ContractFindUniqueArgs>(args: Prisma.SelectSubset<T, ContractFindUniqueArgs<ExtArgs>>): Prisma.Prisma__ContractClient<runtime.Types.Result.GetResult<Prisma.$ContractPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findUniqueOrThrow<T extends ContractFindUniqueOrThrowArgs>(args: Prisma.SelectSubset<T, ContractFindUniqueOrThrowArgs<ExtArgs>>): Prisma.Prisma__ContractClient<runtime.Types.Result.GetResult<Prisma.$ContractPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findFirst<T extends ContractFindFirstArgs>(args?: Prisma.SelectSubset<T, ContractFindFirstArgs<ExtArgs>>): Prisma.Prisma__ContractClient<runtime.Types.Result.GetResult<Prisma.$ContractPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findFirstOrThrow<T extends ContractFindFirstOrThrowArgs>(args?: Prisma.SelectSubset<T, ContractFindFirstOrThrowArgs<ExtArgs>>): Prisma.Prisma__ContractClient<runtime.Types.Result.GetResult<Prisma.$ContractPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findMany<T extends ContractFindManyArgs>(args?: Prisma.SelectSubset<T, ContractFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ContractPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>;
    create<T extends ContractCreateArgs>(args: Prisma.SelectSubset<T, ContractCreateArgs<ExtArgs>>): Prisma.Prisma__ContractClient<runtime.Types.Result.GetResult<Prisma.$ContractPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    createMany<T extends ContractCreateManyArgs>(args?: Prisma.SelectSubset<T, ContractCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    createManyAndReturn<T extends ContractCreateManyAndReturnArgs>(args?: Prisma.SelectSubset<T, ContractCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ContractPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>;
    delete<T extends ContractDeleteArgs>(args: Prisma.SelectSubset<T, ContractDeleteArgs<ExtArgs>>): Prisma.Prisma__ContractClient<runtime.Types.Result.GetResult<Prisma.$ContractPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    update<T extends ContractUpdateArgs>(args: Prisma.SelectSubset<T, ContractUpdateArgs<ExtArgs>>): Prisma.Prisma__ContractClient<runtime.Types.Result.GetResult<Prisma.$ContractPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    deleteMany<T extends ContractDeleteManyArgs>(args?: Prisma.SelectSubset<T, ContractDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateMany<T extends ContractUpdateManyArgs>(args: Prisma.SelectSubset<T, ContractUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateManyAndReturn<T extends ContractUpdateManyAndReturnArgs>(args: Prisma.SelectSubset<T, ContractUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ContractPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>;
    upsert<T extends ContractUpsertArgs>(args: Prisma.SelectSubset<T, ContractUpsertArgs<ExtArgs>>): Prisma.Prisma__ContractClient<runtime.Types.Result.GetResult<Prisma.$ContractPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    count<T extends ContractCountArgs>(args?: Prisma.Subset<T, ContractCountArgs>): Prisma.PrismaPromise<T extends runtime.Types.Utils.Record<'select', any> ? T['select'] extends true ? number : Prisma.GetScalarType<T['select'], ContractCountAggregateOutputType> : number>;
    aggregate<T extends ContractAggregateArgs>(args: Prisma.Subset<T, ContractAggregateArgs>): Prisma.PrismaPromise<GetContractAggregateType<T>>;
    groupBy<T extends ContractGroupByArgs, HasSelectOrTake extends Prisma.Or<Prisma.Extends<'skip', Prisma.Keys<T>>, Prisma.Extends<'take', Prisma.Keys<T>>>, OrderByArg extends Prisma.True extends HasSelectOrTake ? {
        orderBy: ContractGroupByArgs['orderBy'];
    } : {
        orderBy?: ContractGroupByArgs['orderBy'];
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
    }[OrderFields]>(args: Prisma.SubsetIntersection<T, ContractGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetContractGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    readonly fields: ContractFieldRefs;
}
export interface Prisma__ContractClient<T, Null = never, ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    quotation<T extends Prisma.QuotationDefaultArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.QuotationDefaultArgs<ExtArgs>>): Prisma.Prisma__QuotationClient<runtime.Types.Result.GetResult<Prisma.$QuotationPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>;
    client<T extends Prisma.ClientDefaultArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.ClientDefaultArgs<ExtArgs>>): Prisma.Prisma__ClientClient<runtime.Types.Result.GetResult<Prisma.$ClientPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>;
    approvedBy<T extends Prisma.Contract$approvedByArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.Contract$approvedByArgs<ExtArgs>>): Prisma.Prisma__UserClient<runtime.Types.Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    project<T extends Prisma.Contract$projectArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.Contract$projectArgs<ExtArgs>>): Prisma.Prisma__ProjectClient<runtime.Types.Result.GetResult<Prisma.$ProjectPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): runtime.Types.Utils.JsPromise<TResult1 | TResult2>;
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): runtime.Types.Utils.JsPromise<T | TResult>;
    finally(onfinally?: (() => void) | undefined | null): runtime.Types.Utils.JsPromise<T>;
}
export interface ContractFieldRefs {
    readonly id: Prisma.FieldRef<"Contract", 'String'>;
    readonly contractNumber: Prisma.FieldRef<"Contract", 'String'>;
    readonly quotationId: Prisma.FieldRef<"Contract", 'String'>;
    readonly clientId: Prisma.FieldRef<"Contract", 'String'>;
    readonly termsAndCond: Prisma.FieldRef<"Contract", 'String'>;
    readonly totalValue: Prisma.FieldRef<"Contract", 'Decimal'>;
    readonly status: Prisma.FieldRef<"Contract", 'ContractStatus'>;
    readonly approvedById: Prisma.FieldRef<"Contract", 'String'>;
    readonly approvedAt: Prisma.FieldRef<"Contract", 'DateTime'>;
    readonly signedDocUrl: Prisma.FieldRef<"Contract", 'String'>;
    readonly rejectionReason: Prisma.FieldRef<"Contract", 'String'>;
    readonly createdAt: Prisma.FieldRef<"Contract", 'DateTime'>;
    readonly updatedAt: Prisma.FieldRef<"Contract", 'DateTime'>;
}
export type ContractFindUniqueArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ContractSelect<ExtArgs> | null;
    omit?: Prisma.ContractOmit<ExtArgs> | null;
    include?: Prisma.ContractInclude<ExtArgs> | null;
    where: Prisma.ContractWhereUniqueInput;
};
export type ContractFindUniqueOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ContractSelect<ExtArgs> | null;
    omit?: Prisma.ContractOmit<ExtArgs> | null;
    include?: Prisma.ContractInclude<ExtArgs> | null;
    where: Prisma.ContractWhereUniqueInput;
};
export type ContractFindFirstArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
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
export type ContractFindFirstOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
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
export type ContractFindManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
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
export type ContractCreateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ContractSelect<ExtArgs> | null;
    omit?: Prisma.ContractOmit<ExtArgs> | null;
    include?: Prisma.ContractInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.ContractCreateInput, Prisma.ContractUncheckedCreateInput>;
};
export type ContractCreateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.ContractCreateManyInput | Prisma.ContractCreateManyInput[];
    skipDuplicates?: boolean;
};
export type ContractCreateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ContractSelectCreateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.ContractOmit<ExtArgs> | null;
    data: Prisma.ContractCreateManyInput | Prisma.ContractCreateManyInput[];
    skipDuplicates?: boolean;
    include?: Prisma.ContractIncludeCreateManyAndReturn<ExtArgs> | null;
};
export type ContractUpdateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ContractSelect<ExtArgs> | null;
    omit?: Prisma.ContractOmit<ExtArgs> | null;
    include?: Prisma.ContractInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.ContractUpdateInput, Prisma.ContractUncheckedUpdateInput>;
    where: Prisma.ContractWhereUniqueInput;
};
export type ContractUpdateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.XOR<Prisma.ContractUpdateManyMutationInput, Prisma.ContractUncheckedUpdateManyInput>;
    where?: Prisma.ContractWhereInput;
    limit?: number;
};
export type ContractUpdateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ContractSelectUpdateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.ContractOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.ContractUpdateManyMutationInput, Prisma.ContractUncheckedUpdateManyInput>;
    where?: Prisma.ContractWhereInput;
    limit?: number;
    include?: Prisma.ContractIncludeUpdateManyAndReturn<ExtArgs> | null;
};
export type ContractUpsertArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ContractSelect<ExtArgs> | null;
    omit?: Prisma.ContractOmit<ExtArgs> | null;
    include?: Prisma.ContractInclude<ExtArgs> | null;
    where: Prisma.ContractWhereUniqueInput;
    create: Prisma.XOR<Prisma.ContractCreateInput, Prisma.ContractUncheckedCreateInput>;
    update: Prisma.XOR<Prisma.ContractUpdateInput, Prisma.ContractUncheckedUpdateInput>;
};
export type ContractDeleteArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ContractSelect<ExtArgs> | null;
    omit?: Prisma.ContractOmit<ExtArgs> | null;
    include?: Prisma.ContractInclude<ExtArgs> | null;
    where: Prisma.ContractWhereUniqueInput;
};
export type ContractDeleteManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ContractWhereInput;
    limit?: number;
};
export type Contract$approvedByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.UserSelect<ExtArgs> | null;
    omit?: Prisma.UserOmit<ExtArgs> | null;
    include?: Prisma.UserInclude<ExtArgs> | null;
    where?: Prisma.UserWhereInput;
};
export type Contract$projectArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProjectSelect<ExtArgs> | null;
    omit?: Prisma.ProjectOmit<ExtArgs> | null;
    include?: Prisma.ProjectInclude<ExtArgs> | null;
    where?: Prisma.ProjectWhereInput;
};
export type ContractDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ContractSelect<ExtArgs> | null;
    omit?: Prisma.ContractOmit<ExtArgs> | null;
    include?: Prisma.ContractInclude<ExtArgs> | null;
};

import type * as runtime from "@prisma/client/runtime/client";
import type * as $Enums from "../enums.js";
import type * as Prisma from "../internal/prismaNamespace.js";
export type QuotationModel = runtime.Types.Result.DefaultSelection<Prisma.$QuotationPayload>;
export type AggregateQuotation = {
    _count: QuotationCountAggregateOutputType | null;
    _avg: QuotationAvgAggregateOutputType | null;
    _sum: QuotationSumAggregateOutputType | null;
    _min: QuotationMinAggregateOutputType | null;
    _max: QuotationMaxAggregateOutputType | null;
};
export type QuotationAvgAggregateOutputType = {
    subtotal: runtime.Decimal | null;
    taxRate: runtime.Decimal | null;
    taxAmount: runtime.Decimal | null;
    totalAmount: runtime.Decimal | null;
};
export type QuotationSumAggregateOutputType = {
    subtotal: runtime.Decimal | null;
    taxRate: runtime.Decimal | null;
    taxAmount: runtime.Decimal | null;
    totalAmount: runtime.Decimal | null;
};
export type QuotationMinAggregateOutputType = {
    id: string | null;
    quotationCode: string | null;
    clientId: string | null;
    salesId: string | null;
    serviceType: $Enums.ServiceType | null;
    title: string | null;
    scopeOfWork: string | null;
    subtotal: runtime.Decimal | null;
    taxRate: runtime.Decimal | null;
    taxAmount: runtime.Decimal | null;
    totalAmount: runtime.Decimal | null;
    status: $Enums.QuotationStatus | null;
    validUntil: Date | null;
    createdAt: Date | null;
    updatedAt: Date | null;
};
export type QuotationMaxAggregateOutputType = {
    id: string | null;
    quotationCode: string | null;
    clientId: string | null;
    salesId: string | null;
    serviceType: $Enums.ServiceType | null;
    title: string | null;
    scopeOfWork: string | null;
    subtotal: runtime.Decimal | null;
    taxRate: runtime.Decimal | null;
    taxAmount: runtime.Decimal | null;
    totalAmount: runtime.Decimal | null;
    status: $Enums.QuotationStatus | null;
    validUntil: Date | null;
    createdAt: Date | null;
    updatedAt: Date | null;
};
export type QuotationCountAggregateOutputType = {
    id: number;
    quotationCode: number;
    clientId: number;
    salesId: number;
    serviceType: number;
    title: number;
    scopeOfWork: number;
    subtotal: number;
    taxRate: number;
    taxAmount: number;
    totalAmount: number;
    status: number;
    validUntil: number;
    createdAt: number;
    updatedAt: number;
    _all: number;
};
export type QuotationAvgAggregateInputType = {
    subtotal?: true;
    taxRate?: true;
    taxAmount?: true;
    totalAmount?: true;
};
export type QuotationSumAggregateInputType = {
    subtotal?: true;
    taxRate?: true;
    taxAmount?: true;
    totalAmount?: true;
};
export type QuotationMinAggregateInputType = {
    id?: true;
    quotationCode?: true;
    clientId?: true;
    salesId?: true;
    serviceType?: true;
    title?: true;
    scopeOfWork?: true;
    subtotal?: true;
    taxRate?: true;
    taxAmount?: true;
    totalAmount?: true;
    status?: true;
    validUntil?: true;
    createdAt?: true;
    updatedAt?: true;
};
export type QuotationMaxAggregateInputType = {
    id?: true;
    quotationCode?: true;
    clientId?: true;
    salesId?: true;
    serviceType?: true;
    title?: true;
    scopeOfWork?: true;
    subtotal?: true;
    taxRate?: true;
    taxAmount?: true;
    totalAmount?: true;
    status?: true;
    validUntil?: true;
    createdAt?: true;
    updatedAt?: true;
};
export type QuotationCountAggregateInputType = {
    id?: true;
    quotationCode?: true;
    clientId?: true;
    salesId?: true;
    serviceType?: true;
    title?: true;
    scopeOfWork?: true;
    subtotal?: true;
    taxRate?: true;
    taxAmount?: true;
    totalAmount?: true;
    status?: true;
    validUntil?: true;
    createdAt?: true;
    updatedAt?: true;
    _all?: true;
};
export type QuotationAggregateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.QuotationWhereInput;
    orderBy?: Prisma.QuotationOrderByWithRelationInput | Prisma.QuotationOrderByWithRelationInput[];
    cursor?: Prisma.QuotationWhereUniqueInput;
    take?: number;
    skip?: number;
    _count?: true | QuotationCountAggregateInputType;
    _avg?: QuotationAvgAggregateInputType;
    _sum?: QuotationSumAggregateInputType;
    _min?: QuotationMinAggregateInputType;
    _max?: QuotationMaxAggregateInputType;
};
export type GetQuotationAggregateType<T extends QuotationAggregateArgs> = {
    [P in keyof T & keyof AggregateQuotation]: P extends '_count' | 'count' ? T[P] extends true ? number : Prisma.GetScalarType<T[P], AggregateQuotation[P]> : Prisma.GetScalarType<T[P], AggregateQuotation[P]>;
};
export type QuotationGroupByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.QuotationWhereInput;
    orderBy?: Prisma.QuotationOrderByWithAggregationInput | Prisma.QuotationOrderByWithAggregationInput[];
    by: Prisma.QuotationScalarFieldEnum[] | Prisma.QuotationScalarFieldEnum;
    having?: Prisma.QuotationScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: QuotationCountAggregateInputType | true;
    _avg?: QuotationAvgAggregateInputType;
    _sum?: QuotationSumAggregateInputType;
    _min?: QuotationMinAggregateInputType;
    _max?: QuotationMaxAggregateInputType;
};
export type QuotationGroupByOutputType = {
    id: string;
    quotationCode: string;
    clientId: string;
    salesId: string;
    serviceType: $Enums.ServiceType;
    title: string;
    scopeOfWork: string;
    subtotal: runtime.Decimal;
    taxRate: runtime.Decimal;
    taxAmount: runtime.Decimal;
    totalAmount: runtime.Decimal;
    status: $Enums.QuotationStatus;
    validUntil: Date | null;
    createdAt: Date;
    updatedAt: Date;
    _count: QuotationCountAggregateOutputType | null;
    _avg: QuotationAvgAggregateOutputType | null;
    _sum: QuotationSumAggregateOutputType | null;
    _min: QuotationMinAggregateOutputType | null;
    _max: QuotationMaxAggregateOutputType | null;
};
export type GetQuotationGroupByPayload<T extends QuotationGroupByArgs> = Prisma.PrismaPromise<Array<Prisma.PickEnumerable<QuotationGroupByOutputType, T['by']> & {
    [P in ((keyof T) & (keyof QuotationGroupByOutputType))]: P extends '_count' ? T[P] extends boolean ? number : Prisma.GetScalarType<T[P], QuotationGroupByOutputType[P]> : Prisma.GetScalarType<T[P], QuotationGroupByOutputType[P]>;
}>>;
export type QuotationWhereInput = {
    AND?: Prisma.QuotationWhereInput | Prisma.QuotationWhereInput[];
    OR?: Prisma.QuotationWhereInput[];
    NOT?: Prisma.QuotationWhereInput | Prisma.QuotationWhereInput[];
    id?: Prisma.StringFilter<"Quotation"> | string;
    quotationCode?: Prisma.StringFilter<"Quotation"> | string;
    clientId?: Prisma.StringFilter<"Quotation"> | string;
    salesId?: Prisma.StringFilter<"Quotation"> | string;
    serviceType?: Prisma.EnumServiceTypeFilter<"Quotation"> | $Enums.ServiceType;
    title?: Prisma.StringFilter<"Quotation"> | string;
    scopeOfWork?: Prisma.StringFilter<"Quotation"> | string;
    subtotal?: Prisma.DecimalFilter<"Quotation"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxRate?: Prisma.DecimalFilter<"Quotation"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxAmount?: Prisma.DecimalFilter<"Quotation"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    totalAmount?: Prisma.DecimalFilter<"Quotation"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: Prisma.EnumQuotationStatusFilter<"Quotation"> | $Enums.QuotationStatus;
    validUntil?: Prisma.DateTimeNullableFilter<"Quotation"> | Date | string | null;
    createdAt?: Prisma.DateTimeFilter<"Quotation"> | Date | string;
    updatedAt?: Prisma.DateTimeFilter<"Quotation"> | Date | string;
    client?: Prisma.XOR<Prisma.ClientScalarRelationFilter, Prisma.ClientWhereInput>;
    sales?: Prisma.XOR<Prisma.UserScalarRelationFilter, Prisma.UserWhereInput>;
    items?: Prisma.QuotationItemListRelationFilter;
    contract?: Prisma.XOR<Prisma.ContractNullableScalarRelationFilter, Prisma.ContractWhereInput> | null;
};
export type QuotationOrderByWithRelationInput = {
    id?: Prisma.SortOrder;
    quotationCode?: Prisma.SortOrder;
    clientId?: Prisma.SortOrder;
    salesId?: Prisma.SortOrder;
    serviceType?: Prisma.SortOrder;
    title?: Prisma.SortOrder;
    scopeOfWork?: Prisma.SortOrder;
    subtotal?: Prisma.SortOrder;
    taxRate?: Prisma.SortOrder;
    taxAmount?: Prisma.SortOrder;
    totalAmount?: Prisma.SortOrder;
    status?: Prisma.SortOrder;
    validUntil?: Prisma.SortOrderInput | Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
    client?: Prisma.ClientOrderByWithRelationInput;
    sales?: Prisma.UserOrderByWithRelationInput;
    items?: Prisma.QuotationItemOrderByRelationAggregateInput;
    contract?: Prisma.ContractOrderByWithRelationInput;
};
export type QuotationWhereUniqueInput = Prisma.AtLeast<{
    id?: string;
    quotationCode?: string;
    AND?: Prisma.QuotationWhereInput | Prisma.QuotationWhereInput[];
    OR?: Prisma.QuotationWhereInput[];
    NOT?: Prisma.QuotationWhereInput | Prisma.QuotationWhereInput[];
    clientId?: Prisma.StringFilter<"Quotation"> | string;
    salesId?: Prisma.StringFilter<"Quotation"> | string;
    serviceType?: Prisma.EnumServiceTypeFilter<"Quotation"> | $Enums.ServiceType;
    title?: Prisma.StringFilter<"Quotation"> | string;
    scopeOfWork?: Prisma.StringFilter<"Quotation"> | string;
    subtotal?: Prisma.DecimalFilter<"Quotation"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxRate?: Prisma.DecimalFilter<"Quotation"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxAmount?: Prisma.DecimalFilter<"Quotation"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    totalAmount?: Prisma.DecimalFilter<"Quotation"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: Prisma.EnumQuotationStatusFilter<"Quotation"> | $Enums.QuotationStatus;
    validUntil?: Prisma.DateTimeNullableFilter<"Quotation"> | Date | string | null;
    createdAt?: Prisma.DateTimeFilter<"Quotation"> | Date | string;
    updatedAt?: Prisma.DateTimeFilter<"Quotation"> | Date | string;
    client?: Prisma.XOR<Prisma.ClientScalarRelationFilter, Prisma.ClientWhereInput>;
    sales?: Prisma.XOR<Prisma.UserScalarRelationFilter, Prisma.UserWhereInput>;
    items?: Prisma.QuotationItemListRelationFilter;
    contract?: Prisma.XOR<Prisma.ContractNullableScalarRelationFilter, Prisma.ContractWhereInput> | null;
}, "id" | "quotationCode">;
export type QuotationOrderByWithAggregationInput = {
    id?: Prisma.SortOrder;
    quotationCode?: Prisma.SortOrder;
    clientId?: Prisma.SortOrder;
    salesId?: Prisma.SortOrder;
    serviceType?: Prisma.SortOrder;
    title?: Prisma.SortOrder;
    scopeOfWork?: Prisma.SortOrder;
    subtotal?: Prisma.SortOrder;
    taxRate?: Prisma.SortOrder;
    taxAmount?: Prisma.SortOrder;
    totalAmount?: Prisma.SortOrder;
    status?: Prisma.SortOrder;
    validUntil?: Prisma.SortOrderInput | Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
    _count?: Prisma.QuotationCountOrderByAggregateInput;
    _avg?: Prisma.QuotationAvgOrderByAggregateInput;
    _max?: Prisma.QuotationMaxOrderByAggregateInput;
    _min?: Prisma.QuotationMinOrderByAggregateInput;
    _sum?: Prisma.QuotationSumOrderByAggregateInput;
};
export type QuotationScalarWhereWithAggregatesInput = {
    AND?: Prisma.QuotationScalarWhereWithAggregatesInput | Prisma.QuotationScalarWhereWithAggregatesInput[];
    OR?: Prisma.QuotationScalarWhereWithAggregatesInput[];
    NOT?: Prisma.QuotationScalarWhereWithAggregatesInput | Prisma.QuotationScalarWhereWithAggregatesInput[];
    id?: Prisma.StringWithAggregatesFilter<"Quotation"> | string;
    quotationCode?: Prisma.StringWithAggregatesFilter<"Quotation"> | string;
    clientId?: Prisma.StringWithAggregatesFilter<"Quotation"> | string;
    salesId?: Prisma.StringWithAggregatesFilter<"Quotation"> | string;
    serviceType?: Prisma.EnumServiceTypeWithAggregatesFilter<"Quotation"> | $Enums.ServiceType;
    title?: Prisma.StringWithAggregatesFilter<"Quotation"> | string;
    scopeOfWork?: Prisma.StringWithAggregatesFilter<"Quotation"> | string;
    subtotal?: Prisma.DecimalWithAggregatesFilter<"Quotation"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxRate?: Prisma.DecimalWithAggregatesFilter<"Quotation"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxAmount?: Prisma.DecimalWithAggregatesFilter<"Quotation"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    totalAmount?: Prisma.DecimalWithAggregatesFilter<"Quotation"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: Prisma.EnumQuotationStatusWithAggregatesFilter<"Quotation"> | $Enums.QuotationStatus;
    validUntil?: Prisma.DateTimeNullableWithAggregatesFilter<"Quotation"> | Date | string | null;
    createdAt?: Prisma.DateTimeWithAggregatesFilter<"Quotation"> | Date | string;
    updatedAt?: Prisma.DateTimeWithAggregatesFilter<"Quotation"> | Date | string;
};
export type QuotationCreateInput = {
    id?: string;
    quotationCode: string;
    serviceType?: $Enums.ServiceType;
    title: string;
    scopeOfWork: string;
    subtotal?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxRate?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxAmount?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    totalAmount: runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: $Enums.QuotationStatus;
    validUntil?: Date | string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    client: Prisma.ClientCreateNestedOneWithoutQuotationsInput;
    sales: Prisma.UserCreateNestedOneWithoutQuotationsInput;
    items?: Prisma.QuotationItemCreateNestedManyWithoutQuotationInput;
    contract?: Prisma.ContractCreateNestedOneWithoutQuotationInput;
};
export type QuotationUncheckedCreateInput = {
    id?: string;
    quotationCode: string;
    clientId: string;
    salesId: string;
    serviceType?: $Enums.ServiceType;
    title: string;
    scopeOfWork: string;
    subtotal?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxRate?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxAmount?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    totalAmount: runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: $Enums.QuotationStatus;
    validUntil?: Date | string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    items?: Prisma.QuotationItemUncheckedCreateNestedManyWithoutQuotationInput;
    contract?: Prisma.ContractUncheckedCreateNestedOneWithoutQuotationInput;
};
export type QuotationUpdateInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    quotationCode?: Prisma.StringFieldUpdateOperationsInput | string;
    serviceType?: Prisma.EnumServiceTypeFieldUpdateOperationsInput | $Enums.ServiceType;
    title?: Prisma.StringFieldUpdateOperationsInput | string;
    scopeOfWork?: Prisma.StringFieldUpdateOperationsInput | string;
    subtotal?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxRate?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxAmount?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    totalAmount?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: Prisma.EnumQuotationStatusFieldUpdateOperationsInput | $Enums.QuotationStatus;
    validUntil?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    client?: Prisma.ClientUpdateOneRequiredWithoutQuotationsNestedInput;
    sales?: Prisma.UserUpdateOneRequiredWithoutQuotationsNestedInput;
    items?: Prisma.QuotationItemUpdateManyWithoutQuotationNestedInput;
    contract?: Prisma.ContractUpdateOneWithoutQuotationNestedInput;
};
export type QuotationUncheckedUpdateInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    quotationCode?: Prisma.StringFieldUpdateOperationsInput | string;
    clientId?: Prisma.StringFieldUpdateOperationsInput | string;
    salesId?: Prisma.StringFieldUpdateOperationsInput | string;
    serviceType?: Prisma.EnumServiceTypeFieldUpdateOperationsInput | $Enums.ServiceType;
    title?: Prisma.StringFieldUpdateOperationsInput | string;
    scopeOfWork?: Prisma.StringFieldUpdateOperationsInput | string;
    subtotal?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxRate?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxAmount?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    totalAmount?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: Prisma.EnumQuotationStatusFieldUpdateOperationsInput | $Enums.QuotationStatus;
    validUntil?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    items?: Prisma.QuotationItemUncheckedUpdateManyWithoutQuotationNestedInput;
    contract?: Prisma.ContractUncheckedUpdateOneWithoutQuotationNestedInput;
};
export type QuotationCreateManyInput = {
    id?: string;
    quotationCode: string;
    clientId: string;
    salesId: string;
    serviceType?: $Enums.ServiceType;
    title: string;
    scopeOfWork: string;
    subtotal?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxRate?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxAmount?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    totalAmount: runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: $Enums.QuotationStatus;
    validUntil?: Date | string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
};
export type QuotationUpdateManyMutationInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    quotationCode?: Prisma.StringFieldUpdateOperationsInput | string;
    serviceType?: Prisma.EnumServiceTypeFieldUpdateOperationsInput | $Enums.ServiceType;
    title?: Prisma.StringFieldUpdateOperationsInput | string;
    scopeOfWork?: Prisma.StringFieldUpdateOperationsInput | string;
    subtotal?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxRate?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxAmount?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    totalAmount?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: Prisma.EnumQuotationStatusFieldUpdateOperationsInput | $Enums.QuotationStatus;
    validUntil?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type QuotationUncheckedUpdateManyInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    quotationCode?: Prisma.StringFieldUpdateOperationsInput | string;
    clientId?: Prisma.StringFieldUpdateOperationsInput | string;
    salesId?: Prisma.StringFieldUpdateOperationsInput | string;
    serviceType?: Prisma.EnumServiceTypeFieldUpdateOperationsInput | $Enums.ServiceType;
    title?: Prisma.StringFieldUpdateOperationsInput | string;
    scopeOfWork?: Prisma.StringFieldUpdateOperationsInput | string;
    subtotal?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxRate?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxAmount?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    totalAmount?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: Prisma.EnumQuotationStatusFieldUpdateOperationsInput | $Enums.QuotationStatus;
    validUntil?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type QuotationListRelationFilter = {
    every?: Prisma.QuotationWhereInput;
    some?: Prisma.QuotationWhereInput;
    none?: Prisma.QuotationWhereInput;
};
export type QuotationOrderByRelationAggregateInput = {
    _count?: Prisma.SortOrder;
};
export type QuotationCountOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    quotationCode?: Prisma.SortOrder;
    clientId?: Prisma.SortOrder;
    salesId?: Prisma.SortOrder;
    serviceType?: Prisma.SortOrder;
    title?: Prisma.SortOrder;
    scopeOfWork?: Prisma.SortOrder;
    subtotal?: Prisma.SortOrder;
    taxRate?: Prisma.SortOrder;
    taxAmount?: Prisma.SortOrder;
    totalAmount?: Prisma.SortOrder;
    status?: Prisma.SortOrder;
    validUntil?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
};
export type QuotationAvgOrderByAggregateInput = {
    subtotal?: Prisma.SortOrder;
    taxRate?: Prisma.SortOrder;
    taxAmount?: Prisma.SortOrder;
    totalAmount?: Prisma.SortOrder;
};
export type QuotationMaxOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    quotationCode?: Prisma.SortOrder;
    clientId?: Prisma.SortOrder;
    salesId?: Prisma.SortOrder;
    serviceType?: Prisma.SortOrder;
    title?: Prisma.SortOrder;
    scopeOfWork?: Prisma.SortOrder;
    subtotal?: Prisma.SortOrder;
    taxRate?: Prisma.SortOrder;
    taxAmount?: Prisma.SortOrder;
    totalAmount?: Prisma.SortOrder;
    status?: Prisma.SortOrder;
    validUntil?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
};
export type QuotationMinOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    quotationCode?: Prisma.SortOrder;
    clientId?: Prisma.SortOrder;
    salesId?: Prisma.SortOrder;
    serviceType?: Prisma.SortOrder;
    title?: Prisma.SortOrder;
    scopeOfWork?: Prisma.SortOrder;
    subtotal?: Prisma.SortOrder;
    taxRate?: Prisma.SortOrder;
    taxAmount?: Prisma.SortOrder;
    totalAmount?: Prisma.SortOrder;
    status?: Prisma.SortOrder;
    validUntil?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
};
export type QuotationSumOrderByAggregateInput = {
    subtotal?: Prisma.SortOrder;
    taxRate?: Prisma.SortOrder;
    taxAmount?: Prisma.SortOrder;
    totalAmount?: Prisma.SortOrder;
};
export type QuotationScalarRelationFilter = {
    is?: Prisma.QuotationWhereInput;
    isNot?: Prisma.QuotationWhereInput;
};
export type QuotationCreateNestedManyWithoutSalesInput = {
    create?: Prisma.XOR<Prisma.QuotationCreateWithoutSalesInput, Prisma.QuotationUncheckedCreateWithoutSalesInput> | Prisma.QuotationCreateWithoutSalesInput[] | Prisma.QuotationUncheckedCreateWithoutSalesInput[];
    connectOrCreate?: Prisma.QuotationCreateOrConnectWithoutSalesInput | Prisma.QuotationCreateOrConnectWithoutSalesInput[];
    createMany?: Prisma.QuotationCreateManySalesInputEnvelope;
    connect?: Prisma.QuotationWhereUniqueInput | Prisma.QuotationWhereUniqueInput[];
};
export type QuotationUncheckedCreateNestedManyWithoutSalesInput = {
    create?: Prisma.XOR<Prisma.QuotationCreateWithoutSalesInput, Prisma.QuotationUncheckedCreateWithoutSalesInput> | Prisma.QuotationCreateWithoutSalesInput[] | Prisma.QuotationUncheckedCreateWithoutSalesInput[];
    connectOrCreate?: Prisma.QuotationCreateOrConnectWithoutSalesInput | Prisma.QuotationCreateOrConnectWithoutSalesInput[];
    createMany?: Prisma.QuotationCreateManySalesInputEnvelope;
    connect?: Prisma.QuotationWhereUniqueInput | Prisma.QuotationWhereUniqueInput[];
};
export type QuotationUpdateManyWithoutSalesNestedInput = {
    create?: Prisma.XOR<Prisma.QuotationCreateWithoutSalesInput, Prisma.QuotationUncheckedCreateWithoutSalesInput> | Prisma.QuotationCreateWithoutSalesInput[] | Prisma.QuotationUncheckedCreateWithoutSalesInput[];
    connectOrCreate?: Prisma.QuotationCreateOrConnectWithoutSalesInput | Prisma.QuotationCreateOrConnectWithoutSalesInput[];
    upsert?: Prisma.QuotationUpsertWithWhereUniqueWithoutSalesInput | Prisma.QuotationUpsertWithWhereUniqueWithoutSalesInput[];
    createMany?: Prisma.QuotationCreateManySalesInputEnvelope;
    set?: Prisma.QuotationWhereUniqueInput | Prisma.QuotationWhereUniqueInput[];
    disconnect?: Prisma.QuotationWhereUniqueInput | Prisma.QuotationWhereUniqueInput[];
    delete?: Prisma.QuotationWhereUniqueInput | Prisma.QuotationWhereUniqueInput[];
    connect?: Prisma.QuotationWhereUniqueInput | Prisma.QuotationWhereUniqueInput[];
    update?: Prisma.QuotationUpdateWithWhereUniqueWithoutSalesInput | Prisma.QuotationUpdateWithWhereUniqueWithoutSalesInput[];
    updateMany?: Prisma.QuotationUpdateManyWithWhereWithoutSalesInput | Prisma.QuotationUpdateManyWithWhereWithoutSalesInput[];
    deleteMany?: Prisma.QuotationScalarWhereInput | Prisma.QuotationScalarWhereInput[];
};
export type QuotationUncheckedUpdateManyWithoutSalesNestedInput = {
    create?: Prisma.XOR<Prisma.QuotationCreateWithoutSalesInput, Prisma.QuotationUncheckedCreateWithoutSalesInput> | Prisma.QuotationCreateWithoutSalesInput[] | Prisma.QuotationUncheckedCreateWithoutSalesInput[];
    connectOrCreate?: Prisma.QuotationCreateOrConnectWithoutSalesInput | Prisma.QuotationCreateOrConnectWithoutSalesInput[];
    upsert?: Prisma.QuotationUpsertWithWhereUniqueWithoutSalesInput | Prisma.QuotationUpsertWithWhereUniqueWithoutSalesInput[];
    createMany?: Prisma.QuotationCreateManySalesInputEnvelope;
    set?: Prisma.QuotationWhereUniqueInput | Prisma.QuotationWhereUniqueInput[];
    disconnect?: Prisma.QuotationWhereUniqueInput | Prisma.QuotationWhereUniqueInput[];
    delete?: Prisma.QuotationWhereUniqueInput | Prisma.QuotationWhereUniqueInput[];
    connect?: Prisma.QuotationWhereUniqueInput | Prisma.QuotationWhereUniqueInput[];
    update?: Prisma.QuotationUpdateWithWhereUniqueWithoutSalesInput | Prisma.QuotationUpdateWithWhereUniqueWithoutSalesInput[];
    updateMany?: Prisma.QuotationUpdateManyWithWhereWithoutSalesInput | Prisma.QuotationUpdateManyWithWhereWithoutSalesInput[];
    deleteMany?: Prisma.QuotationScalarWhereInput | Prisma.QuotationScalarWhereInput[];
};
export type QuotationCreateNestedManyWithoutClientInput = {
    create?: Prisma.XOR<Prisma.QuotationCreateWithoutClientInput, Prisma.QuotationUncheckedCreateWithoutClientInput> | Prisma.QuotationCreateWithoutClientInput[] | Prisma.QuotationUncheckedCreateWithoutClientInput[];
    connectOrCreate?: Prisma.QuotationCreateOrConnectWithoutClientInput | Prisma.QuotationCreateOrConnectWithoutClientInput[];
    createMany?: Prisma.QuotationCreateManyClientInputEnvelope;
    connect?: Prisma.QuotationWhereUniqueInput | Prisma.QuotationWhereUniqueInput[];
};
export type QuotationUncheckedCreateNestedManyWithoutClientInput = {
    create?: Prisma.XOR<Prisma.QuotationCreateWithoutClientInput, Prisma.QuotationUncheckedCreateWithoutClientInput> | Prisma.QuotationCreateWithoutClientInput[] | Prisma.QuotationUncheckedCreateWithoutClientInput[];
    connectOrCreate?: Prisma.QuotationCreateOrConnectWithoutClientInput | Prisma.QuotationCreateOrConnectWithoutClientInput[];
    createMany?: Prisma.QuotationCreateManyClientInputEnvelope;
    connect?: Prisma.QuotationWhereUniqueInput | Prisma.QuotationWhereUniqueInput[];
};
export type QuotationUpdateManyWithoutClientNestedInput = {
    create?: Prisma.XOR<Prisma.QuotationCreateWithoutClientInput, Prisma.QuotationUncheckedCreateWithoutClientInput> | Prisma.QuotationCreateWithoutClientInput[] | Prisma.QuotationUncheckedCreateWithoutClientInput[];
    connectOrCreate?: Prisma.QuotationCreateOrConnectWithoutClientInput | Prisma.QuotationCreateOrConnectWithoutClientInput[];
    upsert?: Prisma.QuotationUpsertWithWhereUniqueWithoutClientInput | Prisma.QuotationUpsertWithWhereUniqueWithoutClientInput[];
    createMany?: Prisma.QuotationCreateManyClientInputEnvelope;
    set?: Prisma.QuotationWhereUniqueInput | Prisma.QuotationWhereUniqueInput[];
    disconnect?: Prisma.QuotationWhereUniqueInput | Prisma.QuotationWhereUniqueInput[];
    delete?: Prisma.QuotationWhereUniqueInput | Prisma.QuotationWhereUniqueInput[];
    connect?: Prisma.QuotationWhereUniqueInput | Prisma.QuotationWhereUniqueInput[];
    update?: Prisma.QuotationUpdateWithWhereUniqueWithoutClientInput | Prisma.QuotationUpdateWithWhereUniqueWithoutClientInput[];
    updateMany?: Prisma.QuotationUpdateManyWithWhereWithoutClientInput | Prisma.QuotationUpdateManyWithWhereWithoutClientInput[];
    deleteMany?: Prisma.QuotationScalarWhereInput | Prisma.QuotationScalarWhereInput[];
};
export type QuotationUncheckedUpdateManyWithoutClientNestedInput = {
    create?: Prisma.XOR<Prisma.QuotationCreateWithoutClientInput, Prisma.QuotationUncheckedCreateWithoutClientInput> | Prisma.QuotationCreateWithoutClientInput[] | Prisma.QuotationUncheckedCreateWithoutClientInput[];
    connectOrCreate?: Prisma.QuotationCreateOrConnectWithoutClientInput | Prisma.QuotationCreateOrConnectWithoutClientInput[];
    upsert?: Prisma.QuotationUpsertWithWhereUniqueWithoutClientInput | Prisma.QuotationUpsertWithWhereUniqueWithoutClientInput[];
    createMany?: Prisma.QuotationCreateManyClientInputEnvelope;
    set?: Prisma.QuotationWhereUniqueInput | Prisma.QuotationWhereUniqueInput[];
    disconnect?: Prisma.QuotationWhereUniqueInput | Prisma.QuotationWhereUniqueInput[];
    delete?: Prisma.QuotationWhereUniqueInput | Prisma.QuotationWhereUniqueInput[];
    connect?: Prisma.QuotationWhereUniqueInput | Prisma.QuotationWhereUniqueInput[];
    update?: Prisma.QuotationUpdateWithWhereUniqueWithoutClientInput | Prisma.QuotationUpdateWithWhereUniqueWithoutClientInput[];
    updateMany?: Prisma.QuotationUpdateManyWithWhereWithoutClientInput | Prisma.QuotationUpdateManyWithWhereWithoutClientInput[];
    deleteMany?: Prisma.QuotationScalarWhereInput | Prisma.QuotationScalarWhereInput[];
};
export type EnumServiceTypeFieldUpdateOperationsInput = {
    set?: $Enums.ServiceType;
};
export type DecimalFieldUpdateOperationsInput = {
    set?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    increment?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    decrement?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    multiply?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    divide?: runtime.Decimal | runtime.DecimalJsLike | number | string;
};
export type EnumQuotationStatusFieldUpdateOperationsInput = {
    set?: $Enums.QuotationStatus;
};
export type NullableDateTimeFieldUpdateOperationsInput = {
    set?: Date | string | null;
};
export type QuotationCreateNestedOneWithoutItemsInput = {
    create?: Prisma.XOR<Prisma.QuotationCreateWithoutItemsInput, Prisma.QuotationUncheckedCreateWithoutItemsInput>;
    connectOrCreate?: Prisma.QuotationCreateOrConnectWithoutItemsInput;
    connect?: Prisma.QuotationWhereUniqueInput;
};
export type QuotationUpdateOneRequiredWithoutItemsNestedInput = {
    create?: Prisma.XOR<Prisma.QuotationCreateWithoutItemsInput, Prisma.QuotationUncheckedCreateWithoutItemsInput>;
    connectOrCreate?: Prisma.QuotationCreateOrConnectWithoutItemsInput;
    upsert?: Prisma.QuotationUpsertWithoutItemsInput;
    connect?: Prisma.QuotationWhereUniqueInput;
    update?: Prisma.XOR<Prisma.XOR<Prisma.QuotationUpdateToOneWithWhereWithoutItemsInput, Prisma.QuotationUpdateWithoutItemsInput>, Prisma.QuotationUncheckedUpdateWithoutItemsInput>;
};
export type QuotationCreateNestedOneWithoutContractInput = {
    create?: Prisma.XOR<Prisma.QuotationCreateWithoutContractInput, Prisma.QuotationUncheckedCreateWithoutContractInput>;
    connectOrCreate?: Prisma.QuotationCreateOrConnectWithoutContractInput;
    connect?: Prisma.QuotationWhereUniqueInput;
};
export type QuotationUpdateOneRequiredWithoutContractNestedInput = {
    create?: Prisma.XOR<Prisma.QuotationCreateWithoutContractInput, Prisma.QuotationUncheckedCreateWithoutContractInput>;
    connectOrCreate?: Prisma.QuotationCreateOrConnectWithoutContractInput;
    upsert?: Prisma.QuotationUpsertWithoutContractInput;
    connect?: Prisma.QuotationWhereUniqueInput;
    update?: Prisma.XOR<Prisma.XOR<Prisma.QuotationUpdateToOneWithWhereWithoutContractInput, Prisma.QuotationUpdateWithoutContractInput>, Prisma.QuotationUncheckedUpdateWithoutContractInput>;
};
export type QuotationCreateWithoutSalesInput = {
    id?: string;
    quotationCode: string;
    serviceType?: $Enums.ServiceType;
    title: string;
    scopeOfWork: string;
    subtotal?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxRate?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxAmount?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    totalAmount: runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: $Enums.QuotationStatus;
    validUntil?: Date | string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    client: Prisma.ClientCreateNestedOneWithoutQuotationsInput;
    items?: Prisma.QuotationItemCreateNestedManyWithoutQuotationInput;
    contract?: Prisma.ContractCreateNestedOneWithoutQuotationInput;
};
export type QuotationUncheckedCreateWithoutSalesInput = {
    id?: string;
    quotationCode: string;
    clientId: string;
    serviceType?: $Enums.ServiceType;
    title: string;
    scopeOfWork: string;
    subtotal?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxRate?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxAmount?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    totalAmount: runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: $Enums.QuotationStatus;
    validUntil?: Date | string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    items?: Prisma.QuotationItemUncheckedCreateNestedManyWithoutQuotationInput;
    contract?: Prisma.ContractUncheckedCreateNestedOneWithoutQuotationInput;
};
export type QuotationCreateOrConnectWithoutSalesInput = {
    where: Prisma.QuotationWhereUniqueInput;
    create: Prisma.XOR<Prisma.QuotationCreateWithoutSalesInput, Prisma.QuotationUncheckedCreateWithoutSalesInput>;
};
export type QuotationCreateManySalesInputEnvelope = {
    data: Prisma.QuotationCreateManySalesInput | Prisma.QuotationCreateManySalesInput[];
    skipDuplicates?: boolean;
};
export type QuotationUpsertWithWhereUniqueWithoutSalesInput = {
    where: Prisma.QuotationWhereUniqueInput;
    update: Prisma.XOR<Prisma.QuotationUpdateWithoutSalesInput, Prisma.QuotationUncheckedUpdateWithoutSalesInput>;
    create: Prisma.XOR<Prisma.QuotationCreateWithoutSalesInput, Prisma.QuotationUncheckedCreateWithoutSalesInput>;
};
export type QuotationUpdateWithWhereUniqueWithoutSalesInput = {
    where: Prisma.QuotationWhereUniqueInput;
    data: Prisma.XOR<Prisma.QuotationUpdateWithoutSalesInput, Prisma.QuotationUncheckedUpdateWithoutSalesInput>;
};
export type QuotationUpdateManyWithWhereWithoutSalesInput = {
    where: Prisma.QuotationScalarWhereInput;
    data: Prisma.XOR<Prisma.QuotationUpdateManyMutationInput, Prisma.QuotationUncheckedUpdateManyWithoutSalesInput>;
};
export type QuotationScalarWhereInput = {
    AND?: Prisma.QuotationScalarWhereInput | Prisma.QuotationScalarWhereInput[];
    OR?: Prisma.QuotationScalarWhereInput[];
    NOT?: Prisma.QuotationScalarWhereInput | Prisma.QuotationScalarWhereInput[];
    id?: Prisma.StringFilter<"Quotation"> | string;
    quotationCode?: Prisma.StringFilter<"Quotation"> | string;
    clientId?: Prisma.StringFilter<"Quotation"> | string;
    salesId?: Prisma.StringFilter<"Quotation"> | string;
    serviceType?: Prisma.EnumServiceTypeFilter<"Quotation"> | $Enums.ServiceType;
    title?: Prisma.StringFilter<"Quotation"> | string;
    scopeOfWork?: Prisma.StringFilter<"Quotation"> | string;
    subtotal?: Prisma.DecimalFilter<"Quotation"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxRate?: Prisma.DecimalFilter<"Quotation"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxAmount?: Prisma.DecimalFilter<"Quotation"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    totalAmount?: Prisma.DecimalFilter<"Quotation"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: Prisma.EnumQuotationStatusFilter<"Quotation"> | $Enums.QuotationStatus;
    validUntil?: Prisma.DateTimeNullableFilter<"Quotation"> | Date | string | null;
    createdAt?: Prisma.DateTimeFilter<"Quotation"> | Date | string;
    updatedAt?: Prisma.DateTimeFilter<"Quotation"> | Date | string;
};
export type QuotationCreateWithoutClientInput = {
    id?: string;
    quotationCode: string;
    serviceType?: $Enums.ServiceType;
    title: string;
    scopeOfWork: string;
    subtotal?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxRate?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxAmount?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    totalAmount: runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: $Enums.QuotationStatus;
    validUntil?: Date | string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    sales: Prisma.UserCreateNestedOneWithoutQuotationsInput;
    items?: Prisma.QuotationItemCreateNestedManyWithoutQuotationInput;
    contract?: Prisma.ContractCreateNestedOneWithoutQuotationInput;
};
export type QuotationUncheckedCreateWithoutClientInput = {
    id?: string;
    quotationCode: string;
    salesId: string;
    serviceType?: $Enums.ServiceType;
    title: string;
    scopeOfWork: string;
    subtotal?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxRate?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxAmount?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    totalAmount: runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: $Enums.QuotationStatus;
    validUntil?: Date | string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    items?: Prisma.QuotationItemUncheckedCreateNestedManyWithoutQuotationInput;
    contract?: Prisma.ContractUncheckedCreateNestedOneWithoutQuotationInput;
};
export type QuotationCreateOrConnectWithoutClientInput = {
    where: Prisma.QuotationWhereUniqueInput;
    create: Prisma.XOR<Prisma.QuotationCreateWithoutClientInput, Prisma.QuotationUncheckedCreateWithoutClientInput>;
};
export type QuotationCreateManyClientInputEnvelope = {
    data: Prisma.QuotationCreateManyClientInput | Prisma.QuotationCreateManyClientInput[];
    skipDuplicates?: boolean;
};
export type QuotationUpsertWithWhereUniqueWithoutClientInput = {
    where: Prisma.QuotationWhereUniqueInput;
    update: Prisma.XOR<Prisma.QuotationUpdateWithoutClientInput, Prisma.QuotationUncheckedUpdateWithoutClientInput>;
    create: Prisma.XOR<Prisma.QuotationCreateWithoutClientInput, Prisma.QuotationUncheckedCreateWithoutClientInput>;
};
export type QuotationUpdateWithWhereUniqueWithoutClientInput = {
    where: Prisma.QuotationWhereUniqueInput;
    data: Prisma.XOR<Prisma.QuotationUpdateWithoutClientInput, Prisma.QuotationUncheckedUpdateWithoutClientInput>;
};
export type QuotationUpdateManyWithWhereWithoutClientInput = {
    where: Prisma.QuotationScalarWhereInput;
    data: Prisma.XOR<Prisma.QuotationUpdateManyMutationInput, Prisma.QuotationUncheckedUpdateManyWithoutClientInput>;
};
export type QuotationCreateWithoutItemsInput = {
    id?: string;
    quotationCode: string;
    serviceType?: $Enums.ServiceType;
    title: string;
    scopeOfWork: string;
    subtotal?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxRate?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxAmount?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    totalAmount: runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: $Enums.QuotationStatus;
    validUntil?: Date | string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    client: Prisma.ClientCreateNestedOneWithoutQuotationsInput;
    sales: Prisma.UserCreateNestedOneWithoutQuotationsInput;
    contract?: Prisma.ContractCreateNestedOneWithoutQuotationInput;
};
export type QuotationUncheckedCreateWithoutItemsInput = {
    id?: string;
    quotationCode: string;
    clientId: string;
    salesId: string;
    serviceType?: $Enums.ServiceType;
    title: string;
    scopeOfWork: string;
    subtotal?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxRate?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxAmount?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    totalAmount: runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: $Enums.QuotationStatus;
    validUntil?: Date | string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    contract?: Prisma.ContractUncheckedCreateNestedOneWithoutQuotationInput;
};
export type QuotationCreateOrConnectWithoutItemsInput = {
    where: Prisma.QuotationWhereUniqueInput;
    create: Prisma.XOR<Prisma.QuotationCreateWithoutItemsInput, Prisma.QuotationUncheckedCreateWithoutItemsInput>;
};
export type QuotationUpsertWithoutItemsInput = {
    update: Prisma.XOR<Prisma.QuotationUpdateWithoutItemsInput, Prisma.QuotationUncheckedUpdateWithoutItemsInput>;
    create: Prisma.XOR<Prisma.QuotationCreateWithoutItemsInput, Prisma.QuotationUncheckedCreateWithoutItemsInput>;
    where?: Prisma.QuotationWhereInput;
};
export type QuotationUpdateToOneWithWhereWithoutItemsInput = {
    where?: Prisma.QuotationWhereInput;
    data: Prisma.XOR<Prisma.QuotationUpdateWithoutItemsInput, Prisma.QuotationUncheckedUpdateWithoutItemsInput>;
};
export type QuotationUpdateWithoutItemsInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    quotationCode?: Prisma.StringFieldUpdateOperationsInput | string;
    serviceType?: Prisma.EnumServiceTypeFieldUpdateOperationsInput | $Enums.ServiceType;
    title?: Prisma.StringFieldUpdateOperationsInput | string;
    scopeOfWork?: Prisma.StringFieldUpdateOperationsInput | string;
    subtotal?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxRate?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxAmount?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    totalAmount?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: Prisma.EnumQuotationStatusFieldUpdateOperationsInput | $Enums.QuotationStatus;
    validUntil?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    client?: Prisma.ClientUpdateOneRequiredWithoutQuotationsNestedInput;
    sales?: Prisma.UserUpdateOneRequiredWithoutQuotationsNestedInput;
    contract?: Prisma.ContractUpdateOneWithoutQuotationNestedInput;
};
export type QuotationUncheckedUpdateWithoutItemsInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    quotationCode?: Prisma.StringFieldUpdateOperationsInput | string;
    clientId?: Prisma.StringFieldUpdateOperationsInput | string;
    salesId?: Prisma.StringFieldUpdateOperationsInput | string;
    serviceType?: Prisma.EnumServiceTypeFieldUpdateOperationsInput | $Enums.ServiceType;
    title?: Prisma.StringFieldUpdateOperationsInput | string;
    scopeOfWork?: Prisma.StringFieldUpdateOperationsInput | string;
    subtotal?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxRate?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxAmount?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    totalAmount?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: Prisma.EnumQuotationStatusFieldUpdateOperationsInput | $Enums.QuotationStatus;
    validUntil?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    contract?: Prisma.ContractUncheckedUpdateOneWithoutQuotationNestedInput;
};
export type QuotationCreateWithoutContractInput = {
    id?: string;
    quotationCode: string;
    serviceType?: $Enums.ServiceType;
    title: string;
    scopeOfWork: string;
    subtotal?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxRate?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxAmount?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    totalAmount: runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: $Enums.QuotationStatus;
    validUntil?: Date | string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    client: Prisma.ClientCreateNestedOneWithoutQuotationsInput;
    sales: Prisma.UserCreateNestedOneWithoutQuotationsInput;
    items?: Prisma.QuotationItemCreateNestedManyWithoutQuotationInput;
};
export type QuotationUncheckedCreateWithoutContractInput = {
    id?: string;
    quotationCode: string;
    clientId: string;
    salesId: string;
    serviceType?: $Enums.ServiceType;
    title: string;
    scopeOfWork: string;
    subtotal?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxRate?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxAmount?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    totalAmount: runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: $Enums.QuotationStatus;
    validUntil?: Date | string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    items?: Prisma.QuotationItemUncheckedCreateNestedManyWithoutQuotationInput;
};
export type QuotationCreateOrConnectWithoutContractInput = {
    where: Prisma.QuotationWhereUniqueInput;
    create: Prisma.XOR<Prisma.QuotationCreateWithoutContractInput, Prisma.QuotationUncheckedCreateWithoutContractInput>;
};
export type QuotationUpsertWithoutContractInput = {
    update: Prisma.XOR<Prisma.QuotationUpdateWithoutContractInput, Prisma.QuotationUncheckedUpdateWithoutContractInput>;
    create: Prisma.XOR<Prisma.QuotationCreateWithoutContractInput, Prisma.QuotationUncheckedCreateWithoutContractInput>;
    where?: Prisma.QuotationWhereInput;
};
export type QuotationUpdateToOneWithWhereWithoutContractInput = {
    where?: Prisma.QuotationWhereInput;
    data: Prisma.XOR<Prisma.QuotationUpdateWithoutContractInput, Prisma.QuotationUncheckedUpdateWithoutContractInput>;
};
export type QuotationUpdateWithoutContractInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    quotationCode?: Prisma.StringFieldUpdateOperationsInput | string;
    serviceType?: Prisma.EnumServiceTypeFieldUpdateOperationsInput | $Enums.ServiceType;
    title?: Prisma.StringFieldUpdateOperationsInput | string;
    scopeOfWork?: Prisma.StringFieldUpdateOperationsInput | string;
    subtotal?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxRate?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxAmount?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    totalAmount?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: Prisma.EnumQuotationStatusFieldUpdateOperationsInput | $Enums.QuotationStatus;
    validUntil?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    client?: Prisma.ClientUpdateOneRequiredWithoutQuotationsNestedInput;
    sales?: Prisma.UserUpdateOneRequiredWithoutQuotationsNestedInput;
    items?: Prisma.QuotationItemUpdateManyWithoutQuotationNestedInput;
};
export type QuotationUncheckedUpdateWithoutContractInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    quotationCode?: Prisma.StringFieldUpdateOperationsInput | string;
    clientId?: Prisma.StringFieldUpdateOperationsInput | string;
    salesId?: Prisma.StringFieldUpdateOperationsInput | string;
    serviceType?: Prisma.EnumServiceTypeFieldUpdateOperationsInput | $Enums.ServiceType;
    title?: Prisma.StringFieldUpdateOperationsInput | string;
    scopeOfWork?: Prisma.StringFieldUpdateOperationsInput | string;
    subtotal?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxRate?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxAmount?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    totalAmount?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: Prisma.EnumQuotationStatusFieldUpdateOperationsInput | $Enums.QuotationStatus;
    validUntil?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    items?: Prisma.QuotationItemUncheckedUpdateManyWithoutQuotationNestedInput;
};
export type QuotationCreateManySalesInput = {
    id?: string;
    quotationCode: string;
    clientId: string;
    serviceType?: $Enums.ServiceType;
    title: string;
    scopeOfWork: string;
    subtotal?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxRate?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxAmount?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    totalAmount: runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: $Enums.QuotationStatus;
    validUntil?: Date | string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
};
export type QuotationUpdateWithoutSalesInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    quotationCode?: Prisma.StringFieldUpdateOperationsInput | string;
    serviceType?: Prisma.EnumServiceTypeFieldUpdateOperationsInput | $Enums.ServiceType;
    title?: Prisma.StringFieldUpdateOperationsInput | string;
    scopeOfWork?: Prisma.StringFieldUpdateOperationsInput | string;
    subtotal?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxRate?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxAmount?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    totalAmount?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: Prisma.EnumQuotationStatusFieldUpdateOperationsInput | $Enums.QuotationStatus;
    validUntil?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    client?: Prisma.ClientUpdateOneRequiredWithoutQuotationsNestedInput;
    items?: Prisma.QuotationItemUpdateManyWithoutQuotationNestedInput;
    contract?: Prisma.ContractUpdateOneWithoutQuotationNestedInput;
};
export type QuotationUncheckedUpdateWithoutSalesInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    quotationCode?: Prisma.StringFieldUpdateOperationsInput | string;
    clientId?: Prisma.StringFieldUpdateOperationsInput | string;
    serviceType?: Prisma.EnumServiceTypeFieldUpdateOperationsInput | $Enums.ServiceType;
    title?: Prisma.StringFieldUpdateOperationsInput | string;
    scopeOfWork?: Prisma.StringFieldUpdateOperationsInput | string;
    subtotal?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxRate?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxAmount?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    totalAmount?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: Prisma.EnumQuotationStatusFieldUpdateOperationsInput | $Enums.QuotationStatus;
    validUntil?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    items?: Prisma.QuotationItemUncheckedUpdateManyWithoutQuotationNestedInput;
    contract?: Prisma.ContractUncheckedUpdateOneWithoutQuotationNestedInput;
};
export type QuotationUncheckedUpdateManyWithoutSalesInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    quotationCode?: Prisma.StringFieldUpdateOperationsInput | string;
    clientId?: Prisma.StringFieldUpdateOperationsInput | string;
    serviceType?: Prisma.EnumServiceTypeFieldUpdateOperationsInput | $Enums.ServiceType;
    title?: Prisma.StringFieldUpdateOperationsInput | string;
    scopeOfWork?: Prisma.StringFieldUpdateOperationsInput | string;
    subtotal?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxRate?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxAmount?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    totalAmount?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: Prisma.EnumQuotationStatusFieldUpdateOperationsInput | $Enums.QuotationStatus;
    validUntil?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type QuotationCreateManyClientInput = {
    id?: string;
    quotationCode: string;
    salesId: string;
    serviceType?: $Enums.ServiceType;
    title: string;
    scopeOfWork: string;
    subtotal?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxRate?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxAmount?: runtime.Decimal | runtime.DecimalJsLike | number | string;
    totalAmount: runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: $Enums.QuotationStatus;
    validUntil?: Date | string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
};
export type QuotationUpdateWithoutClientInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    quotationCode?: Prisma.StringFieldUpdateOperationsInput | string;
    serviceType?: Prisma.EnumServiceTypeFieldUpdateOperationsInput | $Enums.ServiceType;
    title?: Prisma.StringFieldUpdateOperationsInput | string;
    scopeOfWork?: Prisma.StringFieldUpdateOperationsInput | string;
    subtotal?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxRate?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxAmount?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    totalAmount?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: Prisma.EnumQuotationStatusFieldUpdateOperationsInput | $Enums.QuotationStatus;
    validUntil?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    sales?: Prisma.UserUpdateOneRequiredWithoutQuotationsNestedInput;
    items?: Prisma.QuotationItemUpdateManyWithoutQuotationNestedInput;
    contract?: Prisma.ContractUpdateOneWithoutQuotationNestedInput;
};
export type QuotationUncheckedUpdateWithoutClientInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    quotationCode?: Prisma.StringFieldUpdateOperationsInput | string;
    salesId?: Prisma.StringFieldUpdateOperationsInput | string;
    serviceType?: Prisma.EnumServiceTypeFieldUpdateOperationsInput | $Enums.ServiceType;
    title?: Prisma.StringFieldUpdateOperationsInput | string;
    scopeOfWork?: Prisma.StringFieldUpdateOperationsInput | string;
    subtotal?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxRate?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxAmount?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    totalAmount?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: Prisma.EnumQuotationStatusFieldUpdateOperationsInput | $Enums.QuotationStatus;
    validUntil?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    items?: Prisma.QuotationItemUncheckedUpdateManyWithoutQuotationNestedInput;
    contract?: Prisma.ContractUncheckedUpdateOneWithoutQuotationNestedInput;
};
export type QuotationUncheckedUpdateManyWithoutClientInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    quotationCode?: Prisma.StringFieldUpdateOperationsInput | string;
    salesId?: Prisma.StringFieldUpdateOperationsInput | string;
    serviceType?: Prisma.EnumServiceTypeFieldUpdateOperationsInput | $Enums.ServiceType;
    title?: Prisma.StringFieldUpdateOperationsInput | string;
    scopeOfWork?: Prisma.StringFieldUpdateOperationsInput | string;
    subtotal?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxRate?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    taxAmount?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    totalAmount?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    status?: Prisma.EnumQuotationStatusFieldUpdateOperationsInput | $Enums.QuotationStatus;
    validUntil?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type QuotationCountOutputType = {
    items: number;
};
export type QuotationCountOutputTypeSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    items?: boolean | QuotationCountOutputTypeCountItemsArgs;
};
export type QuotationCountOutputTypeDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.QuotationCountOutputTypeSelect<ExtArgs> | null;
};
export type QuotationCountOutputTypeCountItemsArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.QuotationItemWhereInput;
};
export type QuotationSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    quotationCode?: boolean;
    clientId?: boolean;
    salesId?: boolean;
    serviceType?: boolean;
    title?: boolean;
    scopeOfWork?: boolean;
    subtotal?: boolean;
    taxRate?: boolean;
    taxAmount?: boolean;
    totalAmount?: boolean;
    status?: boolean;
    validUntil?: boolean;
    createdAt?: boolean;
    updatedAt?: boolean;
    client?: boolean | Prisma.ClientDefaultArgs<ExtArgs>;
    sales?: boolean | Prisma.UserDefaultArgs<ExtArgs>;
    items?: boolean | Prisma.Quotation$itemsArgs<ExtArgs>;
    contract?: boolean | Prisma.Quotation$contractArgs<ExtArgs>;
    _count?: boolean | Prisma.QuotationCountOutputTypeDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["quotation"]>;
export type QuotationSelectCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    quotationCode?: boolean;
    clientId?: boolean;
    salesId?: boolean;
    serviceType?: boolean;
    title?: boolean;
    scopeOfWork?: boolean;
    subtotal?: boolean;
    taxRate?: boolean;
    taxAmount?: boolean;
    totalAmount?: boolean;
    status?: boolean;
    validUntil?: boolean;
    createdAt?: boolean;
    updatedAt?: boolean;
    client?: boolean | Prisma.ClientDefaultArgs<ExtArgs>;
    sales?: boolean | Prisma.UserDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["quotation"]>;
export type QuotationSelectUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    quotationCode?: boolean;
    clientId?: boolean;
    salesId?: boolean;
    serviceType?: boolean;
    title?: boolean;
    scopeOfWork?: boolean;
    subtotal?: boolean;
    taxRate?: boolean;
    taxAmount?: boolean;
    totalAmount?: boolean;
    status?: boolean;
    validUntil?: boolean;
    createdAt?: boolean;
    updatedAt?: boolean;
    client?: boolean | Prisma.ClientDefaultArgs<ExtArgs>;
    sales?: boolean | Prisma.UserDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["quotation"]>;
export type QuotationSelectScalar = {
    id?: boolean;
    quotationCode?: boolean;
    clientId?: boolean;
    salesId?: boolean;
    serviceType?: boolean;
    title?: boolean;
    scopeOfWork?: boolean;
    subtotal?: boolean;
    taxRate?: boolean;
    taxAmount?: boolean;
    totalAmount?: boolean;
    status?: boolean;
    validUntil?: boolean;
    createdAt?: boolean;
    updatedAt?: boolean;
};
export type QuotationOmit<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetOmit<"id" | "quotationCode" | "clientId" | "salesId" | "serviceType" | "title" | "scopeOfWork" | "subtotal" | "taxRate" | "taxAmount" | "totalAmount" | "status" | "validUntil" | "createdAt" | "updatedAt", ExtArgs["result"]["quotation"]>;
export type QuotationInclude<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    client?: boolean | Prisma.ClientDefaultArgs<ExtArgs>;
    sales?: boolean | Prisma.UserDefaultArgs<ExtArgs>;
    items?: boolean | Prisma.Quotation$itemsArgs<ExtArgs>;
    contract?: boolean | Prisma.Quotation$contractArgs<ExtArgs>;
    _count?: boolean | Prisma.QuotationCountOutputTypeDefaultArgs<ExtArgs>;
};
export type QuotationIncludeCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    client?: boolean | Prisma.ClientDefaultArgs<ExtArgs>;
    sales?: boolean | Prisma.UserDefaultArgs<ExtArgs>;
};
export type QuotationIncludeUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    client?: boolean | Prisma.ClientDefaultArgs<ExtArgs>;
    sales?: boolean | Prisma.UserDefaultArgs<ExtArgs>;
};
export type $QuotationPayload<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    name: "Quotation";
    objects: {
        client: Prisma.$ClientPayload<ExtArgs>;
        sales: Prisma.$UserPayload<ExtArgs>;
        items: Prisma.$QuotationItemPayload<ExtArgs>[];
        contract: Prisma.$ContractPayload<ExtArgs> | null;
    };
    scalars: runtime.Types.Extensions.GetPayloadResult<{
        id: string;
        quotationCode: string;
        clientId: string;
        salesId: string;
        serviceType: $Enums.ServiceType;
        title: string;
        scopeOfWork: string;
        subtotal: runtime.Decimal;
        taxRate: runtime.Decimal;
        taxAmount: runtime.Decimal;
        totalAmount: runtime.Decimal;
        status: $Enums.QuotationStatus;
        validUntil: Date | null;
        createdAt: Date;
        updatedAt: Date;
    }, ExtArgs["result"]["quotation"]>;
    composites: {};
};
export type QuotationGetPayload<S extends boolean | null | undefined | QuotationDefaultArgs> = runtime.Types.Result.GetResult<Prisma.$QuotationPayload, S>;
export type QuotationCountArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = Omit<QuotationFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
    select?: QuotationCountAggregateInputType | true;
};
export interface QuotationDelegate<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['model']['Quotation'];
        meta: {
            name: 'Quotation';
        };
    };
    findUnique<T extends QuotationFindUniqueArgs>(args: Prisma.SelectSubset<T, QuotationFindUniqueArgs<ExtArgs>>): Prisma.Prisma__QuotationClient<runtime.Types.Result.GetResult<Prisma.$QuotationPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findUniqueOrThrow<T extends QuotationFindUniqueOrThrowArgs>(args: Prisma.SelectSubset<T, QuotationFindUniqueOrThrowArgs<ExtArgs>>): Prisma.Prisma__QuotationClient<runtime.Types.Result.GetResult<Prisma.$QuotationPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findFirst<T extends QuotationFindFirstArgs>(args?: Prisma.SelectSubset<T, QuotationFindFirstArgs<ExtArgs>>): Prisma.Prisma__QuotationClient<runtime.Types.Result.GetResult<Prisma.$QuotationPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findFirstOrThrow<T extends QuotationFindFirstOrThrowArgs>(args?: Prisma.SelectSubset<T, QuotationFindFirstOrThrowArgs<ExtArgs>>): Prisma.Prisma__QuotationClient<runtime.Types.Result.GetResult<Prisma.$QuotationPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findMany<T extends QuotationFindManyArgs>(args?: Prisma.SelectSubset<T, QuotationFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$QuotationPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>;
    create<T extends QuotationCreateArgs>(args: Prisma.SelectSubset<T, QuotationCreateArgs<ExtArgs>>): Prisma.Prisma__QuotationClient<runtime.Types.Result.GetResult<Prisma.$QuotationPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    createMany<T extends QuotationCreateManyArgs>(args?: Prisma.SelectSubset<T, QuotationCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    createManyAndReturn<T extends QuotationCreateManyAndReturnArgs>(args?: Prisma.SelectSubset<T, QuotationCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$QuotationPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>;
    delete<T extends QuotationDeleteArgs>(args: Prisma.SelectSubset<T, QuotationDeleteArgs<ExtArgs>>): Prisma.Prisma__QuotationClient<runtime.Types.Result.GetResult<Prisma.$QuotationPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    update<T extends QuotationUpdateArgs>(args: Prisma.SelectSubset<T, QuotationUpdateArgs<ExtArgs>>): Prisma.Prisma__QuotationClient<runtime.Types.Result.GetResult<Prisma.$QuotationPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    deleteMany<T extends QuotationDeleteManyArgs>(args?: Prisma.SelectSubset<T, QuotationDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateMany<T extends QuotationUpdateManyArgs>(args: Prisma.SelectSubset<T, QuotationUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateManyAndReturn<T extends QuotationUpdateManyAndReturnArgs>(args: Prisma.SelectSubset<T, QuotationUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$QuotationPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>;
    upsert<T extends QuotationUpsertArgs>(args: Prisma.SelectSubset<T, QuotationUpsertArgs<ExtArgs>>): Prisma.Prisma__QuotationClient<runtime.Types.Result.GetResult<Prisma.$QuotationPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    count<T extends QuotationCountArgs>(args?: Prisma.Subset<T, QuotationCountArgs>): Prisma.PrismaPromise<T extends runtime.Types.Utils.Record<'select', any> ? T['select'] extends true ? number : Prisma.GetScalarType<T['select'], QuotationCountAggregateOutputType> : number>;
    aggregate<T extends QuotationAggregateArgs>(args: Prisma.Subset<T, QuotationAggregateArgs>): Prisma.PrismaPromise<GetQuotationAggregateType<T>>;
    groupBy<T extends QuotationGroupByArgs, HasSelectOrTake extends Prisma.Or<Prisma.Extends<'skip', Prisma.Keys<T>>, Prisma.Extends<'take', Prisma.Keys<T>>>, OrderByArg extends Prisma.True extends HasSelectOrTake ? {
        orderBy: QuotationGroupByArgs['orderBy'];
    } : {
        orderBy?: QuotationGroupByArgs['orderBy'];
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
    }[OrderFields]>(args: Prisma.SubsetIntersection<T, QuotationGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetQuotationGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    readonly fields: QuotationFieldRefs;
}
export interface Prisma__QuotationClient<T, Null = never, ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    client<T extends Prisma.ClientDefaultArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.ClientDefaultArgs<ExtArgs>>): Prisma.Prisma__ClientClient<runtime.Types.Result.GetResult<Prisma.$ClientPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>;
    sales<T extends Prisma.UserDefaultArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.UserDefaultArgs<ExtArgs>>): Prisma.Prisma__UserClient<runtime.Types.Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>;
    items<T extends Prisma.Quotation$itemsArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.Quotation$itemsArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$QuotationItemPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>;
    contract<T extends Prisma.Quotation$contractArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.Quotation$contractArgs<ExtArgs>>): Prisma.Prisma__ContractClient<runtime.Types.Result.GetResult<Prisma.$ContractPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): runtime.Types.Utils.JsPromise<TResult1 | TResult2>;
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): runtime.Types.Utils.JsPromise<T | TResult>;
    finally(onfinally?: (() => void) | undefined | null): runtime.Types.Utils.JsPromise<T>;
}
export interface QuotationFieldRefs {
    readonly id: Prisma.FieldRef<"Quotation", 'String'>;
    readonly quotationCode: Prisma.FieldRef<"Quotation", 'String'>;
    readonly clientId: Prisma.FieldRef<"Quotation", 'String'>;
    readonly salesId: Prisma.FieldRef<"Quotation", 'String'>;
    readonly serviceType: Prisma.FieldRef<"Quotation", 'ServiceType'>;
    readonly title: Prisma.FieldRef<"Quotation", 'String'>;
    readonly scopeOfWork: Prisma.FieldRef<"Quotation", 'String'>;
    readonly subtotal: Prisma.FieldRef<"Quotation", 'Decimal'>;
    readonly taxRate: Prisma.FieldRef<"Quotation", 'Decimal'>;
    readonly taxAmount: Prisma.FieldRef<"Quotation", 'Decimal'>;
    readonly totalAmount: Prisma.FieldRef<"Quotation", 'Decimal'>;
    readonly status: Prisma.FieldRef<"Quotation", 'QuotationStatus'>;
    readonly validUntil: Prisma.FieldRef<"Quotation", 'DateTime'>;
    readonly createdAt: Prisma.FieldRef<"Quotation", 'DateTime'>;
    readonly updatedAt: Prisma.FieldRef<"Quotation", 'DateTime'>;
}
export type QuotationFindUniqueArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.QuotationSelect<ExtArgs> | null;
    omit?: Prisma.QuotationOmit<ExtArgs> | null;
    include?: Prisma.QuotationInclude<ExtArgs> | null;
    where: Prisma.QuotationWhereUniqueInput;
};
export type QuotationFindUniqueOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.QuotationSelect<ExtArgs> | null;
    omit?: Prisma.QuotationOmit<ExtArgs> | null;
    include?: Prisma.QuotationInclude<ExtArgs> | null;
    where: Prisma.QuotationWhereUniqueInput;
};
export type QuotationFindFirstArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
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
export type QuotationFindFirstOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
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
export type QuotationFindManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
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
export type QuotationCreateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.QuotationSelect<ExtArgs> | null;
    omit?: Prisma.QuotationOmit<ExtArgs> | null;
    include?: Prisma.QuotationInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.QuotationCreateInput, Prisma.QuotationUncheckedCreateInput>;
};
export type QuotationCreateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.QuotationCreateManyInput | Prisma.QuotationCreateManyInput[];
    skipDuplicates?: boolean;
};
export type QuotationCreateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.QuotationSelectCreateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.QuotationOmit<ExtArgs> | null;
    data: Prisma.QuotationCreateManyInput | Prisma.QuotationCreateManyInput[];
    skipDuplicates?: boolean;
    include?: Prisma.QuotationIncludeCreateManyAndReturn<ExtArgs> | null;
};
export type QuotationUpdateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.QuotationSelect<ExtArgs> | null;
    omit?: Prisma.QuotationOmit<ExtArgs> | null;
    include?: Prisma.QuotationInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.QuotationUpdateInput, Prisma.QuotationUncheckedUpdateInput>;
    where: Prisma.QuotationWhereUniqueInput;
};
export type QuotationUpdateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.XOR<Prisma.QuotationUpdateManyMutationInput, Prisma.QuotationUncheckedUpdateManyInput>;
    where?: Prisma.QuotationWhereInput;
    limit?: number;
};
export type QuotationUpdateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.QuotationSelectUpdateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.QuotationOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.QuotationUpdateManyMutationInput, Prisma.QuotationUncheckedUpdateManyInput>;
    where?: Prisma.QuotationWhereInput;
    limit?: number;
    include?: Prisma.QuotationIncludeUpdateManyAndReturn<ExtArgs> | null;
};
export type QuotationUpsertArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.QuotationSelect<ExtArgs> | null;
    omit?: Prisma.QuotationOmit<ExtArgs> | null;
    include?: Prisma.QuotationInclude<ExtArgs> | null;
    where: Prisma.QuotationWhereUniqueInput;
    create: Prisma.XOR<Prisma.QuotationCreateInput, Prisma.QuotationUncheckedCreateInput>;
    update: Prisma.XOR<Prisma.QuotationUpdateInput, Prisma.QuotationUncheckedUpdateInput>;
};
export type QuotationDeleteArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.QuotationSelect<ExtArgs> | null;
    omit?: Prisma.QuotationOmit<ExtArgs> | null;
    include?: Prisma.QuotationInclude<ExtArgs> | null;
    where: Prisma.QuotationWhereUniqueInput;
};
export type QuotationDeleteManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.QuotationWhereInput;
    limit?: number;
};
export type Quotation$itemsArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.QuotationItemSelect<ExtArgs> | null;
    omit?: Prisma.QuotationItemOmit<ExtArgs> | null;
    include?: Prisma.QuotationItemInclude<ExtArgs> | null;
    where?: Prisma.QuotationItemWhereInput;
    orderBy?: Prisma.QuotationItemOrderByWithRelationInput | Prisma.QuotationItemOrderByWithRelationInput[];
    cursor?: Prisma.QuotationItemWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.QuotationItemScalarFieldEnum | Prisma.QuotationItemScalarFieldEnum[];
};
export type Quotation$contractArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ContractSelect<ExtArgs> | null;
    omit?: Prisma.ContractOmit<ExtArgs> | null;
    include?: Prisma.ContractInclude<ExtArgs> | null;
    where?: Prisma.ContractWhereInput;
};
export type QuotationDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.QuotationSelect<ExtArgs> | null;
    omit?: Prisma.QuotationOmit<ExtArgs> | null;
    include?: Prisma.QuotationInclude<ExtArgs> | null;
};

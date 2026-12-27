import type * as runtime from "@prisma/client/runtime/client";
import type * as $Enums from "../enums.js";
import type * as Prisma from "../internal/prismaNamespace.js";
export type QuotationItemModel = runtime.Types.Result.DefaultSelection<Prisma.$QuotationItemPayload>;
export type AggregateQuotationItem = {
    _count: QuotationItemCountAggregateOutputType | null;
    _avg: QuotationItemAvgAggregateOutputType | null;
    _sum: QuotationItemSumAggregateOutputType | null;
    _min: QuotationItemMinAggregateOutputType | null;
    _max: QuotationItemMaxAggregateOutputType | null;
};
export type QuotationItemAvgAggregateOutputType = {
    quantity: runtime.Decimal | null;
    unitPrice: runtime.Decimal | null;
    lineTotal: runtime.Decimal | null;
    sortOrder: number | null;
};
export type QuotationItemSumAggregateOutputType = {
    quantity: runtime.Decimal | null;
    unitPrice: runtime.Decimal | null;
    lineTotal: runtime.Decimal | null;
    sortOrder: number | null;
};
export type QuotationItemMinAggregateOutputType = {
    id: string | null;
    quotationId: string | null;
    category: $Enums.RabItemCategory | null;
    description: string | null;
    quantity: runtime.Decimal | null;
    unit: string | null;
    unitPrice: runtime.Decimal | null;
    lineTotal: runtime.Decimal | null;
    sortOrder: number | null;
};
export type QuotationItemMaxAggregateOutputType = {
    id: string | null;
    quotationId: string | null;
    category: $Enums.RabItemCategory | null;
    description: string | null;
    quantity: runtime.Decimal | null;
    unit: string | null;
    unitPrice: runtime.Decimal | null;
    lineTotal: runtime.Decimal | null;
    sortOrder: number | null;
};
export type QuotationItemCountAggregateOutputType = {
    id: number;
    quotationId: number;
    category: number;
    description: number;
    quantity: number;
    unit: number;
    unitPrice: number;
    lineTotal: number;
    sortOrder: number;
    _all: number;
};
export type QuotationItemAvgAggregateInputType = {
    quantity?: true;
    unitPrice?: true;
    lineTotal?: true;
    sortOrder?: true;
};
export type QuotationItemSumAggregateInputType = {
    quantity?: true;
    unitPrice?: true;
    lineTotal?: true;
    sortOrder?: true;
};
export type QuotationItemMinAggregateInputType = {
    id?: true;
    quotationId?: true;
    category?: true;
    description?: true;
    quantity?: true;
    unit?: true;
    unitPrice?: true;
    lineTotal?: true;
    sortOrder?: true;
};
export type QuotationItemMaxAggregateInputType = {
    id?: true;
    quotationId?: true;
    category?: true;
    description?: true;
    quantity?: true;
    unit?: true;
    unitPrice?: true;
    lineTotal?: true;
    sortOrder?: true;
};
export type QuotationItemCountAggregateInputType = {
    id?: true;
    quotationId?: true;
    category?: true;
    description?: true;
    quantity?: true;
    unit?: true;
    unitPrice?: true;
    lineTotal?: true;
    sortOrder?: true;
    _all?: true;
};
export type QuotationItemAggregateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.QuotationItemWhereInput;
    orderBy?: Prisma.QuotationItemOrderByWithRelationInput | Prisma.QuotationItemOrderByWithRelationInput[];
    cursor?: Prisma.QuotationItemWhereUniqueInput;
    take?: number;
    skip?: number;
    _count?: true | QuotationItemCountAggregateInputType;
    _avg?: QuotationItemAvgAggregateInputType;
    _sum?: QuotationItemSumAggregateInputType;
    _min?: QuotationItemMinAggregateInputType;
    _max?: QuotationItemMaxAggregateInputType;
};
export type GetQuotationItemAggregateType<T extends QuotationItemAggregateArgs> = {
    [P in keyof T & keyof AggregateQuotationItem]: P extends '_count' | 'count' ? T[P] extends true ? number : Prisma.GetScalarType<T[P], AggregateQuotationItem[P]> : Prisma.GetScalarType<T[P], AggregateQuotationItem[P]>;
};
export type QuotationItemGroupByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.QuotationItemWhereInput;
    orderBy?: Prisma.QuotationItemOrderByWithAggregationInput | Prisma.QuotationItemOrderByWithAggregationInput[];
    by: Prisma.QuotationItemScalarFieldEnum[] | Prisma.QuotationItemScalarFieldEnum;
    having?: Prisma.QuotationItemScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: QuotationItemCountAggregateInputType | true;
    _avg?: QuotationItemAvgAggregateInputType;
    _sum?: QuotationItemSumAggregateInputType;
    _min?: QuotationItemMinAggregateInputType;
    _max?: QuotationItemMaxAggregateInputType;
};
export type QuotationItemGroupByOutputType = {
    id: string;
    quotationId: string;
    category: $Enums.RabItemCategory;
    description: string;
    quantity: runtime.Decimal;
    unit: string;
    unitPrice: runtime.Decimal;
    lineTotal: runtime.Decimal;
    sortOrder: number;
    _count: QuotationItemCountAggregateOutputType | null;
    _avg: QuotationItemAvgAggregateOutputType | null;
    _sum: QuotationItemSumAggregateOutputType | null;
    _min: QuotationItemMinAggregateOutputType | null;
    _max: QuotationItemMaxAggregateOutputType | null;
};
export type GetQuotationItemGroupByPayload<T extends QuotationItemGroupByArgs> = Prisma.PrismaPromise<Array<Prisma.PickEnumerable<QuotationItemGroupByOutputType, T['by']> & {
    [P in ((keyof T) & (keyof QuotationItemGroupByOutputType))]: P extends '_count' ? T[P] extends boolean ? number : Prisma.GetScalarType<T[P], QuotationItemGroupByOutputType[P]> : Prisma.GetScalarType<T[P], QuotationItemGroupByOutputType[P]>;
}>>;
export type QuotationItemWhereInput = {
    AND?: Prisma.QuotationItemWhereInput | Prisma.QuotationItemWhereInput[];
    OR?: Prisma.QuotationItemWhereInput[];
    NOT?: Prisma.QuotationItemWhereInput | Prisma.QuotationItemWhereInput[];
    id?: Prisma.StringFilter<"QuotationItem"> | string;
    quotationId?: Prisma.StringFilter<"QuotationItem"> | string;
    category?: Prisma.EnumRabItemCategoryFilter<"QuotationItem"> | $Enums.RabItemCategory;
    description?: Prisma.StringFilter<"QuotationItem"> | string;
    quantity?: Prisma.DecimalFilter<"QuotationItem"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    unit?: Prisma.StringFilter<"QuotationItem"> | string;
    unitPrice?: Prisma.DecimalFilter<"QuotationItem"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    lineTotal?: Prisma.DecimalFilter<"QuotationItem"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    sortOrder?: Prisma.IntFilter<"QuotationItem"> | number;
    quotation?: Prisma.XOR<Prisma.QuotationScalarRelationFilter, Prisma.QuotationWhereInput>;
};
export type QuotationItemOrderByWithRelationInput = {
    id?: Prisma.SortOrder;
    quotationId?: Prisma.SortOrder;
    category?: Prisma.SortOrder;
    description?: Prisma.SortOrder;
    quantity?: Prisma.SortOrder;
    unit?: Prisma.SortOrder;
    unitPrice?: Prisma.SortOrder;
    lineTotal?: Prisma.SortOrder;
    sortOrder?: Prisma.SortOrder;
    quotation?: Prisma.QuotationOrderByWithRelationInput;
};
export type QuotationItemWhereUniqueInput = Prisma.AtLeast<{
    id?: string;
    AND?: Prisma.QuotationItemWhereInput | Prisma.QuotationItemWhereInput[];
    OR?: Prisma.QuotationItemWhereInput[];
    NOT?: Prisma.QuotationItemWhereInput | Prisma.QuotationItemWhereInput[];
    quotationId?: Prisma.StringFilter<"QuotationItem"> | string;
    category?: Prisma.EnumRabItemCategoryFilter<"QuotationItem"> | $Enums.RabItemCategory;
    description?: Prisma.StringFilter<"QuotationItem"> | string;
    quantity?: Prisma.DecimalFilter<"QuotationItem"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    unit?: Prisma.StringFilter<"QuotationItem"> | string;
    unitPrice?: Prisma.DecimalFilter<"QuotationItem"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    lineTotal?: Prisma.DecimalFilter<"QuotationItem"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    sortOrder?: Prisma.IntFilter<"QuotationItem"> | number;
    quotation?: Prisma.XOR<Prisma.QuotationScalarRelationFilter, Prisma.QuotationWhereInput>;
}, "id">;
export type QuotationItemOrderByWithAggregationInput = {
    id?: Prisma.SortOrder;
    quotationId?: Prisma.SortOrder;
    category?: Prisma.SortOrder;
    description?: Prisma.SortOrder;
    quantity?: Prisma.SortOrder;
    unit?: Prisma.SortOrder;
    unitPrice?: Prisma.SortOrder;
    lineTotal?: Prisma.SortOrder;
    sortOrder?: Prisma.SortOrder;
    _count?: Prisma.QuotationItemCountOrderByAggregateInput;
    _avg?: Prisma.QuotationItemAvgOrderByAggregateInput;
    _max?: Prisma.QuotationItemMaxOrderByAggregateInput;
    _min?: Prisma.QuotationItemMinOrderByAggregateInput;
    _sum?: Prisma.QuotationItemSumOrderByAggregateInput;
};
export type QuotationItemScalarWhereWithAggregatesInput = {
    AND?: Prisma.QuotationItemScalarWhereWithAggregatesInput | Prisma.QuotationItemScalarWhereWithAggregatesInput[];
    OR?: Prisma.QuotationItemScalarWhereWithAggregatesInput[];
    NOT?: Prisma.QuotationItemScalarWhereWithAggregatesInput | Prisma.QuotationItemScalarWhereWithAggregatesInput[];
    id?: Prisma.StringWithAggregatesFilter<"QuotationItem"> | string;
    quotationId?: Prisma.StringWithAggregatesFilter<"QuotationItem"> | string;
    category?: Prisma.EnumRabItemCategoryWithAggregatesFilter<"QuotationItem"> | $Enums.RabItemCategory;
    description?: Prisma.StringWithAggregatesFilter<"QuotationItem"> | string;
    quantity?: Prisma.DecimalWithAggregatesFilter<"QuotationItem"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    unit?: Prisma.StringWithAggregatesFilter<"QuotationItem"> | string;
    unitPrice?: Prisma.DecimalWithAggregatesFilter<"QuotationItem"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    lineTotal?: Prisma.DecimalWithAggregatesFilter<"QuotationItem"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    sortOrder?: Prisma.IntWithAggregatesFilter<"QuotationItem"> | number;
};
export type QuotationItemCreateInput = {
    id?: string;
    category?: $Enums.RabItemCategory;
    description: string;
    quantity: runtime.Decimal | runtime.DecimalJsLike | number | string;
    unit: string;
    unitPrice: runtime.Decimal | runtime.DecimalJsLike | number | string;
    lineTotal: runtime.Decimal | runtime.DecimalJsLike | number | string;
    sortOrder?: number;
    quotation: Prisma.QuotationCreateNestedOneWithoutItemsInput;
};
export type QuotationItemUncheckedCreateInput = {
    id?: string;
    quotationId: string;
    category?: $Enums.RabItemCategory;
    description: string;
    quantity: runtime.Decimal | runtime.DecimalJsLike | number | string;
    unit: string;
    unitPrice: runtime.Decimal | runtime.DecimalJsLike | number | string;
    lineTotal: runtime.Decimal | runtime.DecimalJsLike | number | string;
    sortOrder?: number;
};
export type QuotationItemUpdateInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    category?: Prisma.EnumRabItemCategoryFieldUpdateOperationsInput | $Enums.RabItemCategory;
    description?: Prisma.StringFieldUpdateOperationsInput | string;
    quantity?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    unit?: Prisma.StringFieldUpdateOperationsInput | string;
    unitPrice?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    lineTotal?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    sortOrder?: Prisma.IntFieldUpdateOperationsInput | number;
    quotation?: Prisma.QuotationUpdateOneRequiredWithoutItemsNestedInput;
};
export type QuotationItemUncheckedUpdateInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    quotationId?: Prisma.StringFieldUpdateOperationsInput | string;
    category?: Prisma.EnumRabItemCategoryFieldUpdateOperationsInput | $Enums.RabItemCategory;
    description?: Prisma.StringFieldUpdateOperationsInput | string;
    quantity?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    unit?: Prisma.StringFieldUpdateOperationsInput | string;
    unitPrice?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    lineTotal?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    sortOrder?: Prisma.IntFieldUpdateOperationsInput | number;
};
export type QuotationItemCreateManyInput = {
    id?: string;
    quotationId: string;
    category?: $Enums.RabItemCategory;
    description: string;
    quantity: runtime.Decimal | runtime.DecimalJsLike | number | string;
    unit: string;
    unitPrice: runtime.Decimal | runtime.DecimalJsLike | number | string;
    lineTotal: runtime.Decimal | runtime.DecimalJsLike | number | string;
    sortOrder?: number;
};
export type QuotationItemUpdateManyMutationInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    category?: Prisma.EnumRabItemCategoryFieldUpdateOperationsInput | $Enums.RabItemCategory;
    description?: Prisma.StringFieldUpdateOperationsInput | string;
    quantity?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    unit?: Prisma.StringFieldUpdateOperationsInput | string;
    unitPrice?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    lineTotal?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    sortOrder?: Prisma.IntFieldUpdateOperationsInput | number;
};
export type QuotationItemUncheckedUpdateManyInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    quotationId?: Prisma.StringFieldUpdateOperationsInput | string;
    category?: Prisma.EnumRabItemCategoryFieldUpdateOperationsInput | $Enums.RabItemCategory;
    description?: Prisma.StringFieldUpdateOperationsInput | string;
    quantity?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    unit?: Prisma.StringFieldUpdateOperationsInput | string;
    unitPrice?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    lineTotal?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    sortOrder?: Prisma.IntFieldUpdateOperationsInput | number;
};
export type QuotationItemListRelationFilter = {
    every?: Prisma.QuotationItemWhereInput;
    some?: Prisma.QuotationItemWhereInput;
    none?: Prisma.QuotationItemWhereInput;
};
export type QuotationItemOrderByRelationAggregateInput = {
    _count?: Prisma.SortOrder;
};
export type QuotationItemCountOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    quotationId?: Prisma.SortOrder;
    category?: Prisma.SortOrder;
    description?: Prisma.SortOrder;
    quantity?: Prisma.SortOrder;
    unit?: Prisma.SortOrder;
    unitPrice?: Prisma.SortOrder;
    lineTotal?: Prisma.SortOrder;
    sortOrder?: Prisma.SortOrder;
};
export type QuotationItemAvgOrderByAggregateInput = {
    quantity?: Prisma.SortOrder;
    unitPrice?: Prisma.SortOrder;
    lineTotal?: Prisma.SortOrder;
    sortOrder?: Prisma.SortOrder;
};
export type QuotationItemMaxOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    quotationId?: Prisma.SortOrder;
    category?: Prisma.SortOrder;
    description?: Prisma.SortOrder;
    quantity?: Prisma.SortOrder;
    unit?: Prisma.SortOrder;
    unitPrice?: Prisma.SortOrder;
    lineTotal?: Prisma.SortOrder;
    sortOrder?: Prisma.SortOrder;
};
export type QuotationItemMinOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    quotationId?: Prisma.SortOrder;
    category?: Prisma.SortOrder;
    description?: Prisma.SortOrder;
    quantity?: Prisma.SortOrder;
    unit?: Prisma.SortOrder;
    unitPrice?: Prisma.SortOrder;
    lineTotal?: Prisma.SortOrder;
    sortOrder?: Prisma.SortOrder;
};
export type QuotationItemSumOrderByAggregateInput = {
    quantity?: Prisma.SortOrder;
    unitPrice?: Prisma.SortOrder;
    lineTotal?: Prisma.SortOrder;
    sortOrder?: Prisma.SortOrder;
};
export type QuotationItemCreateNestedManyWithoutQuotationInput = {
    create?: Prisma.XOR<Prisma.QuotationItemCreateWithoutQuotationInput, Prisma.QuotationItemUncheckedCreateWithoutQuotationInput> | Prisma.QuotationItemCreateWithoutQuotationInput[] | Prisma.QuotationItemUncheckedCreateWithoutQuotationInput[];
    connectOrCreate?: Prisma.QuotationItemCreateOrConnectWithoutQuotationInput | Prisma.QuotationItemCreateOrConnectWithoutQuotationInput[];
    createMany?: Prisma.QuotationItemCreateManyQuotationInputEnvelope;
    connect?: Prisma.QuotationItemWhereUniqueInput | Prisma.QuotationItemWhereUniqueInput[];
};
export type QuotationItemUncheckedCreateNestedManyWithoutQuotationInput = {
    create?: Prisma.XOR<Prisma.QuotationItemCreateWithoutQuotationInput, Prisma.QuotationItemUncheckedCreateWithoutQuotationInput> | Prisma.QuotationItemCreateWithoutQuotationInput[] | Prisma.QuotationItemUncheckedCreateWithoutQuotationInput[];
    connectOrCreate?: Prisma.QuotationItemCreateOrConnectWithoutQuotationInput | Prisma.QuotationItemCreateOrConnectWithoutQuotationInput[];
    createMany?: Prisma.QuotationItemCreateManyQuotationInputEnvelope;
    connect?: Prisma.QuotationItemWhereUniqueInput | Prisma.QuotationItemWhereUniqueInput[];
};
export type QuotationItemUpdateManyWithoutQuotationNestedInput = {
    create?: Prisma.XOR<Prisma.QuotationItemCreateWithoutQuotationInput, Prisma.QuotationItemUncheckedCreateWithoutQuotationInput> | Prisma.QuotationItemCreateWithoutQuotationInput[] | Prisma.QuotationItemUncheckedCreateWithoutQuotationInput[];
    connectOrCreate?: Prisma.QuotationItemCreateOrConnectWithoutQuotationInput | Prisma.QuotationItemCreateOrConnectWithoutQuotationInput[];
    upsert?: Prisma.QuotationItemUpsertWithWhereUniqueWithoutQuotationInput | Prisma.QuotationItemUpsertWithWhereUniqueWithoutQuotationInput[];
    createMany?: Prisma.QuotationItemCreateManyQuotationInputEnvelope;
    set?: Prisma.QuotationItemWhereUniqueInput | Prisma.QuotationItemWhereUniqueInput[];
    disconnect?: Prisma.QuotationItemWhereUniqueInput | Prisma.QuotationItemWhereUniqueInput[];
    delete?: Prisma.QuotationItemWhereUniqueInput | Prisma.QuotationItemWhereUniqueInput[];
    connect?: Prisma.QuotationItemWhereUniqueInput | Prisma.QuotationItemWhereUniqueInput[];
    update?: Prisma.QuotationItemUpdateWithWhereUniqueWithoutQuotationInput | Prisma.QuotationItemUpdateWithWhereUniqueWithoutQuotationInput[];
    updateMany?: Prisma.QuotationItemUpdateManyWithWhereWithoutQuotationInput | Prisma.QuotationItemUpdateManyWithWhereWithoutQuotationInput[];
    deleteMany?: Prisma.QuotationItemScalarWhereInput | Prisma.QuotationItemScalarWhereInput[];
};
export type QuotationItemUncheckedUpdateManyWithoutQuotationNestedInput = {
    create?: Prisma.XOR<Prisma.QuotationItemCreateWithoutQuotationInput, Prisma.QuotationItemUncheckedCreateWithoutQuotationInput> | Prisma.QuotationItemCreateWithoutQuotationInput[] | Prisma.QuotationItemUncheckedCreateWithoutQuotationInput[];
    connectOrCreate?: Prisma.QuotationItemCreateOrConnectWithoutQuotationInput | Prisma.QuotationItemCreateOrConnectWithoutQuotationInput[];
    upsert?: Prisma.QuotationItemUpsertWithWhereUniqueWithoutQuotationInput | Prisma.QuotationItemUpsertWithWhereUniqueWithoutQuotationInput[];
    createMany?: Prisma.QuotationItemCreateManyQuotationInputEnvelope;
    set?: Prisma.QuotationItemWhereUniqueInput | Prisma.QuotationItemWhereUniqueInput[];
    disconnect?: Prisma.QuotationItemWhereUniqueInput | Prisma.QuotationItemWhereUniqueInput[];
    delete?: Prisma.QuotationItemWhereUniqueInput | Prisma.QuotationItemWhereUniqueInput[];
    connect?: Prisma.QuotationItemWhereUniqueInput | Prisma.QuotationItemWhereUniqueInput[];
    update?: Prisma.QuotationItemUpdateWithWhereUniqueWithoutQuotationInput | Prisma.QuotationItemUpdateWithWhereUniqueWithoutQuotationInput[];
    updateMany?: Prisma.QuotationItemUpdateManyWithWhereWithoutQuotationInput | Prisma.QuotationItemUpdateManyWithWhereWithoutQuotationInput[];
    deleteMany?: Prisma.QuotationItemScalarWhereInput | Prisma.QuotationItemScalarWhereInput[];
};
export type EnumRabItemCategoryFieldUpdateOperationsInput = {
    set?: $Enums.RabItemCategory;
};
export type QuotationItemCreateWithoutQuotationInput = {
    id?: string;
    category?: $Enums.RabItemCategory;
    description: string;
    quantity: runtime.Decimal | runtime.DecimalJsLike | number | string;
    unit: string;
    unitPrice: runtime.Decimal | runtime.DecimalJsLike | number | string;
    lineTotal: runtime.Decimal | runtime.DecimalJsLike | number | string;
    sortOrder?: number;
};
export type QuotationItemUncheckedCreateWithoutQuotationInput = {
    id?: string;
    category?: $Enums.RabItemCategory;
    description: string;
    quantity: runtime.Decimal | runtime.DecimalJsLike | number | string;
    unit: string;
    unitPrice: runtime.Decimal | runtime.DecimalJsLike | number | string;
    lineTotal: runtime.Decimal | runtime.DecimalJsLike | number | string;
    sortOrder?: number;
};
export type QuotationItemCreateOrConnectWithoutQuotationInput = {
    where: Prisma.QuotationItemWhereUniqueInput;
    create: Prisma.XOR<Prisma.QuotationItemCreateWithoutQuotationInput, Prisma.QuotationItemUncheckedCreateWithoutQuotationInput>;
};
export type QuotationItemCreateManyQuotationInputEnvelope = {
    data: Prisma.QuotationItemCreateManyQuotationInput | Prisma.QuotationItemCreateManyQuotationInput[];
    skipDuplicates?: boolean;
};
export type QuotationItemUpsertWithWhereUniqueWithoutQuotationInput = {
    where: Prisma.QuotationItemWhereUniqueInput;
    update: Prisma.XOR<Prisma.QuotationItemUpdateWithoutQuotationInput, Prisma.QuotationItemUncheckedUpdateWithoutQuotationInput>;
    create: Prisma.XOR<Prisma.QuotationItemCreateWithoutQuotationInput, Prisma.QuotationItemUncheckedCreateWithoutQuotationInput>;
};
export type QuotationItemUpdateWithWhereUniqueWithoutQuotationInput = {
    where: Prisma.QuotationItemWhereUniqueInput;
    data: Prisma.XOR<Prisma.QuotationItemUpdateWithoutQuotationInput, Prisma.QuotationItemUncheckedUpdateWithoutQuotationInput>;
};
export type QuotationItemUpdateManyWithWhereWithoutQuotationInput = {
    where: Prisma.QuotationItemScalarWhereInput;
    data: Prisma.XOR<Prisma.QuotationItemUpdateManyMutationInput, Prisma.QuotationItemUncheckedUpdateManyWithoutQuotationInput>;
};
export type QuotationItemScalarWhereInput = {
    AND?: Prisma.QuotationItemScalarWhereInput | Prisma.QuotationItemScalarWhereInput[];
    OR?: Prisma.QuotationItemScalarWhereInput[];
    NOT?: Prisma.QuotationItemScalarWhereInput | Prisma.QuotationItemScalarWhereInput[];
    id?: Prisma.StringFilter<"QuotationItem"> | string;
    quotationId?: Prisma.StringFilter<"QuotationItem"> | string;
    category?: Prisma.EnumRabItemCategoryFilter<"QuotationItem"> | $Enums.RabItemCategory;
    description?: Prisma.StringFilter<"QuotationItem"> | string;
    quantity?: Prisma.DecimalFilter<"QuotationItem"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    unit?: Prisma.StringFilter<"QuotationItem"> | string;
    unitPrice?: Prisma.DecimalFilter<"QuotationItem"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    lineTotal?: Prisma.DecimalFilter<"QuotationItem"> | runtime.Decimal | runtime.DecimalJsLike | number | string;
    sortOrder?: Prisma.IntFilter<"QuotationItem"> | number;
};
export type QuotationItemCreateManyQuotationInput = {
    id?: string;
    category?: $Enums.RabItemCategory;
    description: string;
    quantity: runtime.Decimal | runtime.DecimalJsLike | number | string;
    unit: string;
    unitPrice: runtime.Decimal | runtime.DecimalJsLike | number | string;
    lineTotal: runtime.Decimal | runtime.DecimalJsLike | number | string;
    sortOrder?: number;
};
export type QuotationItemUpdateWithoutQuotationInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    category?: Prisma.EnumRabItemCategoryFieldUpdateOperationsInput | $Enums.RabItemCategory;
    description?: Prisma.StringFieldUpdateOperationsInput | string;
    quantity?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    unit?: Prisma.StringFieldUpdateOperationsInput | string;
    unitPrice?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    lineTotal?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    sortOrder?: Prisma.IntFieldUpdateOperationsInput | number;
};
export type QuotationItemUncheckedUpdateWithoutQuotationInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    category?: Prisma.EnumRabItemCategoryFieldUpdateOperationsInput | $Enums.RabItemCategory;
    description?: Prisma.StringFieldUpdateOperationsInput | string;
    quantity?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    unit?: Prisma.StringFieldUpdateOperationsInput | string;
    unitPrice?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    lineTotal?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    sortOrder?: Prisma.IntFieldUpdateOperationsInput | number;
};
export type QuotationItemUncheckedUpdateManyWithoutQuotationInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    category?: Prisma.EnumRabItemCategoryFieldUpdateOperationsInput | $Enums.RabItemCategory;
    description?: Prisma.StringFieldUpdateOperationsInput | string;
    quantity?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    unit?: Prisma.StringFieldUpdateOperationsInput | string;
    unitPrice?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    lineTotal?: Prisma.DecimalFieldUpdateOperationsInput | runtime.Decimal | runtime.DecimalJsLike | number | string;
    sortOrder?: Prisma.IntFieldUpdateOperationsInput | number;
};
export type QuotationItemSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    quotationId?: boolean;
    category?: boolean;
    description?: boolean;
    quantity?: boolean;
    unit?: boolean;
    unitPrice?: boolean;
    lineTotal?: boolean;
    sortOrder?: boolean;
    quotation?: boolean | Prisma.QuotationDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["quotationItem"]>;
export type QuotationItemSelectCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    quotationId?: boolean;
    category?: boolean;
    description?: boolean;
    quantity?: boolean;
    unit?: boolean;
    unitPrice?: boolean;
    lineTotal?: boolean;
    sortOrder?: boolean;
    quotation?: boolean | Prisma.QuotationDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["quotationItem"]>;
export type QuotationItemSelectUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    quotationId?: boolean;
    category?: boolean;
    description?: boolean;
    quantity?: boolean;
    unit?: boolean;
    unitPrice?: boolean;
    lineTotal?: boolean;
    sortOrder?: boolean;
    quotation?: boolean | Prisma.QuotationDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["quotationItem"]>;
export type QuotationItemSelectScalar = {
    id?: boolean;
    quotationId?: boolean;
    category?: boolean;
    description?: boolean;
    quantity?: boolean;
    unit?: boolean;
    unitPrice?: boolean;
    lineTotal?: boolean;
    sortOrder?: boolean;
};
export type QuotationItemOmit<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetOmit<"id" | "quotationId" | "category" | "description" | "quantity" | "unit" | "unitPrice" | "lineTotal" | "sortOrder", ExtArgs["result"]["quotationItem"]>;
export type QuotationItemInclude<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    quotation?: boolean | Prisma.QuotationDefaultArgs<ExtArgs>;
};
export type QuotationItemIncludeCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    quotation?: boolean | Prisma.QuotationDefaultArgs<ExtArgs>;
};
export type QuotationItemIncludeUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    quotation?: boolean | Prisma.QuotationDefaultArgs<ExtArgs>;
};
export type $QuotationItemPayload<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    name: "QuotationItem";
    objects: {
        quotation: Prisma.$QuotationPayload<ExtArgs>;
    };
    scalars: runtime.Types.Extensions.GetPayloadResult<{
        id: string;
        quotationId: string;
        category: $Enums.RabItemCategory;
        description: string;
        quantity: runtime.Decimal;
        unit: string;
        unitPrice: runtime.Decimal;
        lineTotal: runtime.Decimal;
        sortOrder: number;
    }, ExtArgs["result"]["quotationItem"]>;
    composites: {};
};
export type QuotationItemGetPayload<S extends boolean | null | undefined | QuotationItemDefaultArgs> = runtime.Types.Result.GetResult<Prisma.$QuotationItemPayload, S>;
export type QuotationItemCountArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = Omit<QuotationItemFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
    select?: QuotationItemCountAggregateInputType | true;
};
export interface QuotationItemDelegate<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['model']['QuotationItem'];
        meta: {
            name: 'QuotationItem';
        };
    };
    findUnique<T extends QuotationItemFindUniqueArgs>(args: Prisma.SelectSubset<T, QuotationItemFindUniqueArgs<ExtArgs>>): Prisma.Prisma__QuotationItemClient<runtime.Types.Result.GetResult<Prisma.$QuotationItemPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findUniqueOrThrow<T extends QuotationItemFindUniqueOrThrowArgs>(args: Prisma.SelectSubset<T, QuotationItemFindUniqueOrThrowArgs<ExtArgs>>): Prisma.Prisma__QuotationItemClient<runtime.Types.Result.GetResult<Prisma.$QuotationItemPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findFirst<T extends QuotationItemFindFirstArgs>(args?: Prisma.SelectSubset<T, QuotationItemFindFirstArgs<ExtArgs>>): Prisma.Prisma__QuotationItemClient<runtime.Types.Result.GetResult<Prisma.$QuotationItemPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findFirstOrThrow<T extends QuotationItemFindFirstOrThrowArgs>(args?: Prisma.SelectSubset<T, QuotationItemFindFirstOrThrowArgs<ExtArgs>>): Prisma.Prisma__QuotationItemClient<runtime.Types.Result.GetResult<Prisma.$QuotationItemPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findMany<T extends QuotationItemFindManyArgs>(args?: Prisma.SelectSubset<T, QuotationItemFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$QuotationItemPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>;
    create<T extends QuotationItemCreateArgs>(args: Prisma.SelectSubset<T, QuotationItemCreateArgs<ExtArgs>>): Prisma.Prisma__QuotationItemClient<runtime.Types.Result.GetResult<Prisma.$QuotationItemPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    createMany<T extends QuotationItemCreateManyArgs>(args?: Prisma.SelectSubset<T, QuotationItemCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    createManyAndReturn<T extends QuotationItemCreateManyAndReturnArgs>(args?: Prisma.SelectSubset<T, QuotationItemCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$QuotationItemPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>;
    delete<T extends QuotationItemDeleteArgs>(args: Prisma.SelectSubset<T, QuotationItemDeleteArgs<ExtArgs>>): Prisma.Prisma__QuotationItemClient<runtime.Types.Result.GetResult<Prisma.$QuotationItemPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    update<T extends QuotationItemUpdateArgs>(args: Prisma.SelectSubset<T, QuotationItemUpdateArgs<ExtArgs>>): Prisma.Prisma__QuotationItemClient<runtime.Types.Result.GetResult<Prisma.$QuotationItemPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    deleteMany<T extends QuotationItemDeleteManyArgs>(args?: Prisma.SelectSubset<T, QuotationItemDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateMany<T extends QuotationItemUpdateManyArgs>(args: Prisma.SelectSubset<T, QuotationItemUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateManyAndReturn<T extends QuotationItemUpdateManyAndReturnArgs>(args: Prisma.SelectSubset<T, QuotationItemUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$QuotationItemPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>;
    upsert<T extends QuotationItemUpsertArgs>(args: Prisma.SelectSubset<T, QuotationItemUpsertArgs<ExtArgs>>): Prisma.Prisma__QuotationItemClient<runtime.Types.Result.GetResult<Prisma.$QuotationItemPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    count<T extends QuotationItemCountArgs>(args?: Prisma.Subset<T, QuotationItemCountArgs>): Prisma.PrismaPromise<T extends runtime.Types.Utils.Record<'select', any> ? T['select'] extends true ? number : Prisma.GetScalarType<T['select'], QuotationItemCountAggregateOutputType> : number>;
    aggregate<T extends QuotationItemAggregateArgs>(args: Prisma.Subset<T, QuotationItemAggregateArgs>): Prisma.PrismaPromise<GetQuotationItemAggregateType<T>>;
    groupBy<T extends QuotationItemGroupByArgs, HasSelectOrTake extends Prisma.Or<Prisma.Extends<'skip', Prisma.Keys<T>>, Prisma.Extends<'take', Prisma.Keys<T>>>, OrderByArg extends Prisma.True extends HasSelectOrTake ? {
        orderBy: QuotationItemGroupByArgs['orderBy'];
    } : {
        orderBy?: QuotationItemGroupByArgs['orderBy'];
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
    }[OrderFields]>(args: Prisma.SubsetIntersection<T, QuotationItemGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetQuotationItemGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    readonly fields: QuotationItemFieldRefs;
}
export interface Prisma__QuotationItemClient<T, Null = never, ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    quotation<T extends Prisma.QuotationDefaultArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.QuotationDefaultArgs<ExtArgs>>): Prisma.Prisma__QuotationClient<runtime.Types.Result.GetResult<Prisma.$QuotationPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>;
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): runtime.Types.Utils.JsPromise<TResult1 | TResult2>;
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): runtime.Types.Utils.JsPromise<T | TResult>;
    finally(onfinally?: (() => void) | undefined | null): runtime.Types.Utils.JsPromise<T>;
}
export interface QuotationItemFieldRefs {
    readonly id: Prisma.FieldRef<"QuotationItem", 'String'>;
    readonly quotationId: Prisma.FieldRef<"QuotationItem", 'String'>;
    readonly category: Prisma.FieldRef<"QuotationItem", 'RabItemCategory'>;
    readonly description: Prisma.FieldRef<"QuotationItem", 'String'>;
    readonly quantity: Prisma.FieldRef<"QuotationItem", 'Decimal'>;
    readonly unit: Prisma.FieldRef<"QuotationItem", 'String'>;
    readonly unitPrice: Prisma.FieldRef<"QuotationItem", 'Decimal'>;
    readonly lineTotal: Prisma.FieldRef<"QuotationItem", 'Decimal'>;
    readonly sortOrder: Prisma.FieldRef<"QuotationItem", 'Int'>;
}
export type QuotationItemFindUniqueArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.QuotationItemSelect<ExtArgs> | null;
    omit?: Prisma.QuotationItemOmit<ExtArgs> | null;
    include?: Prisma.QuotationItemInclude<ExtArgs> | null;
    where: Prisma.QuotationItemWhereUniqueInput;
};
export type QuotationItemFindUniqueOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.QuotationItemSelect<ExtArgs> | null;
    omit?: Prisma.QuotationItemOmit<ExtArgs> | null;
    include?: Prisma.QuotationItemInclude<ExtArgs> | null;
    where: Prisma.QuotationItemWhereUniqueInput;
};
export type QuotationItemFindFirstArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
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
export type QuotationItemFindFirstOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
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
export type QuotationItemFindManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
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
export type QuotationItemCreateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.QuotationItemSelect<ExtArgs> | null;
    omit?: Prisma.QuotationItemOmit<ExtArgs> | null;
    include?: Prisma.QuotationItemInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.QuotationItemCreateInput, Prisma.QuotationItemUncheckedCreateInput>;
};
export type QuotationItemCreateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.QuotationItemCreateManyInput | Prisma.QuotationItemCreateManyInput[];
    skipDuplicates?: boolean;
};
export type QuotationItemCreateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.QuotationItemSelectCreateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.QuotationItemOmit<ExtArgs> | null;
    data: Prisma.QuotationItemCreateManyInput | Prisma.QuotationItemCreateManyInput[];
    skipDuplicates?: boolean;
    include?: Prisma.QuotationItemIncludeCreateManyAndReturn<ExtArgs> | null;
};
export type QuotationItemUpdateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.QuotationItemSelect<ExtArgs> | null;
    omit?: Prisma.QuotationItemOmit<ExtArgs> | null;
    include?: Prisma.QuotationItemInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.QuotationItemUpdateInput, Prisma.QuotationItemUncheckedUpdateInput>;
    where: Prisma.QuotationItemWhereUniqueInput;
};
export type QuotationItemUpdateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.XOR<Prisma.QuotationItemUpdateManyMutationInput, Prisma.QuotationItemUncheckedUpdateManyInput>;
    where?: Prisma.QuotationItemWhereInput;
    limit?: number;
};
export type QuotationItemUpdateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.QuotationItemSelectUpdateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.QuotationItemOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.QuotationItemUpdateManyMutationInput, Prisma.QuotationItemUncheckedUpdateManyInput>;
    where?: Prisma.QuotationItemWhereInput;
    limit?: number;
    include?: Prisma.QuotationItemIncludeUpdateManyAndReturn<ExtArgs> | null;
};
export type QuotationItemUpsertArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.QuotationItemSelect<ExtArgs> | null;
    omit?: Prisma.QuotationItemOmit<ExtArgs> | null;
    include?: Prisma.QuotationItemInclude<ExtArgs> | null;
    where: Prisma.QuotationItemWhereUniqueInput;
    create: Prisma.XOR<Prisma.QuotationItemCreateInput, Prisma.QuotationItemUncheckedCreateInput>;
    update: Prisma.XOR<Prisma.QuotationItemUpdateInput, Prisma.QuotationItemUncheckedUpdateInput>;
};
export type QuotationItemDeleteArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.QuotationItemSelect<ExtArgs> | null;
    omit?: Prisma.QuotationItemOmit<ExtArgs> | null;
    include?: Prisma.QuotationItemInclude<ExtArgs> | null;
    where: Prisma.QuotationItemWhereUniqueInput;
};
export type QuotationItemDeleteManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.QuotationItemWhereInput;
    limit?: number;
};
export type QuotationItemDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.QuotationItemSelect<ExtArgs> | null;
    omit?: Prisma.QuotationItemOmit<ExtArgs> | null;
    include?: Prisma.QuotationItemInclude<ExtArgs> | null;
};

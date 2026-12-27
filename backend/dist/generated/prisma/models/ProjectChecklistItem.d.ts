import type * as runtime from "@prisma/client/runtime/client";
import type * as Prisma from "../internal/prismaNamespace.js";
export type ProjectChecklistItemModel = runtime.Types.Result.DefaultSelection<Prisma.$ProjectChecklistItemPayload>;
export type AggregateProjectChecklistItem = {
    _count: ProjectChecklistItemCountAggregateOutputType | null;
    _avg: ProjectChecklistItemAvgAggregateOutputType | null;
    _sum: ProjectChecklistItemSumAggregateOutputType | null;
    _min: ProjectChecklistItemMinAggregateOutputType | null;
    _max: ProjectChecklistItemMaxAggregateOutputType | null;
};
export type ProjectChecklistItemAvgAggregateOutputType = {
    sortOrder: number | null;
};
export type ProjectChecklistItemSumAggregateOutputType = {
    sortOrder: number | null;
};
export type ProjectChecklistItemMinAggregateOutputType = {
    id: string | null;
    projectId: string | null;
    unitTag: string | null;
    label: string | null;
    isChecked: boolean | null;
    checkedAt: Date | null;
    checkedById: string | null;
    sortOrder: number | null;
};
export type ProjectChecklistItemMaxAggregateOutputType = {
    id: string | null;
    projectId: string | null;
    unitTag: string | null;
    label: string | null;
    isChecked: boolean | null;
    checkedAt: Date | null;
    checkedById: string | null;
    sortOrder: number | null;
};
export type ProjectChecklistItemCountAggregateOutputType = {
    id: number;
    projectId: number;
    unitTag: number;
    label: number;
    isChecked: number;
    checkedAt: number;
    checkedById: number;
    sortOrder: number;
    _all: number;
};
export type ProjectChecklistItemAvgAggregateInputType = {
    sortOrder?: true;
};
export type ProjectChecklistItemSumAggregateInputType = {
    sortOrder?: true;
};
export type ProjectChecklistItemMinAggregateInputType = {
    id?: true;
    projectId?: true;
    unitTag?: true;
    label?: true;
    isChecked?: true;
    checkedAt?: true;
    checkedById?: true;
    sortOrder?: true;
};
export type ProjectChecklistItemMaxAggregateInputType = {
    id?: true;
    projectId?: true;
    unitTag?: true;
    label?: true;
    isChecked?: true;
    checkedAt?: true;
    checkedById?: true;
    sortOrder?: true;
};
export type ProjectChecklistItemCountAggregateInputType = {
    id?: true;
    projectId?: true;
    unitTag?: true;
    label?: true;
    isChecked?: true;
    checkedAt?: true;
    checkedById?: true;
    sortOrder?: true;
    _all?: true;
};
export type ProjectChecklistItemAggregateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ProjectChecklistItemWhereInput;
    orderBy?: Prisma.ProjectChecklistItemOrderByWithRelationInput | Prisma.ProjectChecklistItemOrderByWithRelationInput[];
    cursor?: Prisma.ProjectChecklistItemWhereUniqueInput;
    take?: number;
    skip?: number;
    _count?: true | ProjectChecklistItemCountAggregateInputType;
    _avg?: ProjectChecklistItemAvgAggregateInputType;
    _sum?: ProjectChecklistItemSumAggregateInputType;
    _min?: ProjectChecklistItemMinAggregateInputType;
    _max?: ProjectChecklistItemMaxAggregateInputType;
};
export type GetProjectChecklistItemAggregateType<T extends ProjectChecklistItemAggregateArgs> = {
    [P in keyof T & keyof AggregateProjectChecklistItem]: P extends '_count' | 'count' ? T[P] extends true ? number : Prisma.GetScalarType<T[P], AggregateProjectChecklistItem[P]> : Prisma.GetScalarType<T[P], AggregateProjectChecklistItem[P]>;
};
export type ProjectChecklistItemGroupByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ProjectChecklistItemWhereInput;
    orderBy?: Prisma.ProjectChecklistItemOrderByWithAggregationInput | Prisma.ProjectChecklistItemOrderByWithAggregationInput[];
    by: Prisma.ProjectChecklistItemScalarFieldEnum[] | Prisma.ProjectChecklistItemScalarFieldEnum;
    having?: Prisma.ProjectChecklistItemScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: ProjectChecklistItemCountAggregateInputType | true;
    _avg?: ProjectChecklistItemAvgAggregateInputType;
    _sum?: ProjectChecklistItemSumAggregateInputType;
    _min?: ProjectChecklistItemMinAggregateInputType;
    _max?: ProjectChecklistItemMaxAggregateInputType;
};
export type ProjectChecklistItemGroupByOutputType = {
    id: string;
    projectId: string;
    unitTag: string | null;
    label: string;
    isChecked: boolean;
    checkedAt: Date | null;
    checkedById: string | null;
    sortOrder: number;
    _count: ProjectChecklistItemCountAggregateOutputType | null;
    _avg: ProjectChecklistItemAvgAggregateOutputType | null;
    _sum: ProjectChecklistItemSumAggregateOutputType | null;
    _min: ProjectChecklistItemMinAggregateOutputType | null;
    _max: ProjectChecklistItemMaxAggregateOutputType | null;
};
export type GetProjectChecklistItemGroupByPayload<T extends ProjectChecklistItemGroupByArgs> = Prisma.PrismaPromise<Array<Prisma.PickEnumerable<ProjectChecklistItemGroupByOutputType, T['by']> & {
    [P in ((keyof T) & (keyof ProjectChecklistItemGroupByOutputType))]: P extends '_count' ? T[P] extends boolean ? number : Prisma.GetScalarType<T[P], ProjectChecklistItemGroupByOutputType[P]> : Prisma.GetScalarType<T[P], ProjectChecklistItemGroupByOutputType[P]>;
}>>;
export type ProjectChecklistItemWhereInput = {
    AND?: Prisma.ProjectChecklistItemWhereInput | Prisma.ProjectChecklistItemWhereInput[];
    OR?: Prisma.ProjectChecklistItemWhereInput[];
    NOT?: Prisma.ProjectChecklistItemWhereInput | Prisma.ProjectChecklistItemWhereInput[];
    id?: Prisma.StringFilter<"ProjectChecklistItem"> | string;
    projectId?: Prisma.StringFilter<"ProjectChecklistItem"> | string;
    unitTag?: Prisma.StringNullableFilter<"ProjectChecklistItem"> | string | null;
    label?: Prisma.StringFilter<"ProjectChecklistItem"> | string;
    isChecked?: Prisma.BoolFilter<"ProjectChecklistItem"> | boolean;
    checkedAt?: Prisma.DateTimeNullableFilter<"ProjectChecklistItem"> | Date | string | null;
    checkedById?: Prisma.StringNullableFilter<"ProjectChecklistItem"> | string | null;
    sortOrder?: Prisma.IntFilter<"ProjectChecklistItem"> | number;
    project?: Prisma.XOR<Prisma.ProjectScalarRelationFilter, Prisma.ProjectWhereInput>;
    checkedBy?: Prisma.XOR<Prisma.UserNullableScalarRelationFilter, Prisma.UserWhereInput> | null;
};
export type ProjectChecklistItemOrderByWithRelationInput = {
    id?: Prisma.SortOrder;
    projectId?: Prisma.SortOrder;
    unitTag?: Prisma.SortOrderInput | Prisma.SortOrder;
    label?: Prisma.SortOrder;
    isChecked?: Prisma.SortOrder;
    checkedAt?: Prisma.SortOrderInput | Prisma.SortOrder;
    checkedById?: Prisma.SortOrderInput | Prisma.SortOrder;
    sortOrder?: Prisma.SortOrder;
    project?: Prisma.ProjectOrderByWithRelationInput;
    checkedBy?: Prisma.UserOrderByWithRelationInput;
};
export type ProjectChecklistItemWhereUniqueInput = Prisma.AtLeast<{
    id?: string;
    AND?: Prisma.ProjectChecklistItemWhereInput | Prisma.ProjectChecklistItemWhereInput[];
    OR?: Prisma.ProjectChecklistItemWhereInput[];
    NOT?: Prisma.ProjectChecklistItemWhereInput | Prisma.ProjectChecklistItemWhereInput[];
    projectId?: Prisma.StringFilter<"ProjectChecklistItem"> | string;
    unitTag?: Prisma.StringNullableFilter<"ProjectChecklistItem"> | string | null;
    label?: Prisma.StringFilter<"ProjectChecklistItem"> | string;
    isChecked?: Prisma.BoolFilter<"ProjectChecklistItem"> | boolean;
    checkedAt?: Prisma.DateTimeNullableFilter<"ProjectChecklistItem"> | Date | string | null;
    checkedById?: Prisma.StringNullableFilter<"ProjectChecklistItem"> | string | null;
    sortOrder?: Prisma.IntFilter<"ProjectChecklistItem"> | number;
    project?: Prisma.XOR<Prisma.ProjectScalarRelationFilter, Prisma.ProjectWhereInput>;
    checkedBy?: Prisma.XOR<Prisma.UserNullableScalarRelationFilter, Prisma.UserWhereInput> | null;
}, "id">;
export type ProjectChecklistItemOrderByWithAggregationInput = {
    id?: Prisma.SortOrder;
    projectId?: Prisma.SortOrder;
    unitTag?: Prisma.SortOrderInput | Prisma.SortOrder;
    label?: Prisma.SortOrder;
    isChecked?: Prisma.SortOrder;
    checkedAt?: Prisma.SortOrderInput | Prisma.SortOrder;
    checkedById?: Prisma.SortOrderInput | Prisma.SortOrder;
    sortOrder?: Prisma.SortOrder;
    _count?: Prisma.ProjectChecklistItemCountOrderByAggregateInput;
    _avg?: Prisma.ProjectChecklistItemAvgOrderByAggregateInput;
    _max?: Prisma.ProjectChecklistItemMaxOrderByAggregateInput;
    _min?: Prisma.ProjectChecklistItemMinOrderByAggregateInput;
    _sum?: Prisma.ProjectChecklistItemSumOrderByAggregateInput;
};
export type ProjectChecklistItemScalarWhereWithAggregatesInput = {
    AND?: Prisma.ProjectChecklistItemScalarWhereWithAggregatesInput | Prisma.ProjectChecklistItemScalarWhereWithAggregatesInput[];
    OR?: Prisma.ProjectChecklistItemScalarWhereWithAggregatesInput[];
    NOT?: Prisma.ProjectChecklistItemScalarWhereWithAggregatesInput | Prisma.ProjectChecklistItemScalarWhereWithAggregatesInput[];
    id?: Prisma.StringWithAggregatesFilter<"ProjectChecklistItem"> | string;
    projectId?: Prisma.StringWithAggregatesFilter<"ProjectChecklistItem"> | string;
    unitTag?: Prisma.StringNullableWithAggregatesFilter<"ProjectChecklistItem"> | string | null;
    label?: Prisma.StringWithAggregatesFilter<"ProjectChecklistItem"> | string;
    isChecked?: Prisma.BoolWithAggregatesFilter<"ProjectChecklistItem"> | boolean;
    checkedAt?: Prisma.DateTimeNullableWithAggregatesFilter<"ProjectChecklistItem"> | Date | string | null;
    checkedById?: Prisma.StringNullableWithAggregatesFilter<"ProjectChecklistItem"> | string | null;
    sortOrder?: Prisma.IntWithAggregatesFilter<"ProjectChecklistItem"> | number;
};
export type ProjectChecklistItemCreateInput = {
    id?: string;
    unitTag?: string | null;
    label: string;
    isChecked?: boolean;
    checkedAt?: Date | string | null;
    sortOrder?: number;
    project: Prisma.ProjectCreateNestedOneWithoutChecklistItemsInput;
    checkedBy?: Prisma.UserCreateNestedOneWithoutCheckedChecklistItemsInput;
};
export type ProjectChecklistItemUncheckedCreateInput = {
    id?: string;
    projectId: string;
    unitTag?: string | null;
    label: string;
    isChecked?: boolean;
    checkedAt?: Date | string | null;
    checkedById?: string | null;
    sortOrder?: number;
};
export type ProjectChecklistItemUpdateInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    unitTag?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    label?: Prisma.StringFieldUpdateOperationsInput | string;
    isChecked?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    checkedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    sortOrder?: Prisma.IntFieldUpdateOperationsInput | number;
    project?: Prisma.ProjectUpdateOneRequiredWithoutChecklistItemsNestedInput;
    checkedBy?: Prisma.UserUpdateOneWithoutCheckedChecklistItemsNestedInput;
};
export type ProjectChecklistItemUncheckedUpdateInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    projectId?: Prisma.StringFieldUpdateOperationsInput | string;
    unitTag?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    label?: Prisma.StringFieldUpdateOperationsInput | string;
    isChecked?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    checkedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    checkedById?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    sortOrder?: Prisma.IntFieldUpdateOperationsInput | number;
};
export type ProjectChecklistItemCreateManyInput = {
    id?: string;
    projectId: string;
    unitTag?: string | null;
    label: string;
    isChecked?: boolean;
    checkedAt?: Date | string | null;
    checkedById?: string | null;
    sortOrder?: number;
};
export type ProjectChecklistItemUpdateManyMutationInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    unitTag?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    label?: Prisma.StringFieldUpdateOperationsInput | string;
    isChecked?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    checkedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    sortOrder?: Prisma.IntFieldUpdateOperationsInput | number;
};
export type ProjectChecklistItemUncheckedUpdateManyInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    projectId?: Prisma.StringFieldUpdateOperationsInput | string;
    unitTag?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    label?: Prisma.StringFieldUpdateOperationsInput | string;
    isChecked?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    checkedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    checkedById?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    sortOrder?: Prisma.IntFieldUpdateOperationsInput | number;
};
export type ProjectChecklistItemListRelationFilter = {
    every?: Prisma.ProjectChecklistItemWhereInput;
    some?: Prisma.ProjectChecklistItemWhereInput;
    none?: Prisma.ProjectChecklistItemWhereInput;
};
export type ProjectChecklistItemOrderByRelationAggregateInput = {
    _count?: Prisma.SortOrder;
};
export type ProjectChecklistItemCountOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    projectId?: Prisma.SortOrder;
    unitTag?: Prisma.SortOrder;
    label?: Prisma.SortOrder;
    isChecked?: Prisma.SortOrder;
    checkedAt?: Prisma.SortOrder;
    checkedById?: Prisma.SortOrder;
    sortOrder?: Prisma.SortOrder;
};
export type ProjectChecklistItemAvgOrderByAggregateInput = {
    sortOrder?: Prisma.SortOrder;
};
export type ProjectChecklistItemMaxOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    projectId?: Prisma.SortOrder;
    unitTag?: Prisma.SortOrder;
    label?: Prisma.SortOrder;
    isChecked?: Prisma.SortOrder;
    checkedAt?: Prisma.SortOrder;
    checkedById?: Prisma.SortOrder;
    sortOrder?: Prisma.SortOrder;
};
export type ProjectChecklistItemMinOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    projectId?: Prisma.SortOrder;
    unitTag?: Prisma.SortOrder;
    label?: Prisma.SortOrder;
    isChecked?: Prisma.SortOrder;
    checkedAt?: Prisma.SortOrder;
    checkedById?: Prisma.SortOrder;
    sortOrder?: Prisma.SortOrder;
};
export type ProjectChecklistItemSumOrderByAggregateInput = {
    sortOrder?: Prisma.SortOrder;
};
export type ProjectChecklistItemCreateNestedManyWithoutCheckedByInput = {
    create?: Prisma.XOR<Prisma.ProjectChecklistItemCreateWithoutCheckedByInput, Prisma.ProjectChecklistItemUncheckedCreateWithoutCheckedByInput> | Prisma.ProjectChecklistItemCreateWithoutCheckedByInput[] | Prisma.ProjectChecklistItemUncheckedCreateWithoutCheckedByInput[];
    connectOrCreate?: Prisma.ProjectChecklistItemCreateOrConnectWithoutCheckedByInput | Prisma.ProjectChecklistItemCreateOrConnectWithoutCheckedByInput[];
    createMany?: Prisma.ProjectChecklistItemCreateManyCheckedByInputEnvelope;
    connect?: Prisma.ProjectChecklistItemWhereUniqueInput | Prisma.ProjectChecklistItemWhereUniqueInput[];
};
export type ProjectChecklistItemUncheckedCreateNestedManyWithoutCheckedByInput = {
    create?: Prisma.XOR<Prisma.ProjectChecklistItemCreateWithoutCheckedByInput, Prisma.ProjectChecklistItemUncheckedCreateWithoutCheckedByInput> | Prisma.ProjectChecklistItemCreateWithoutCheckedByInput[] | Prisma.ProjectChecklistItemUncheckedCreateWithoutCheckedByInput[];
    connectOrCreate?: Prisma.ProjectChecklistItemCreateOrConnectWithoutCheckedByInput | Prisma.ProjectChecklistItemCreateOrConnectWithoutCheckedByInput[];
    createMany?: Prisma.ProjectChecklistItemCreateManyCheckedByInputEnvelope;
    connect?: Prisma.ProjectChecklistItemWhereUniqueInput | Prisma.ProjectChecklistItemWhereUniqueInput[];
};
export type ProjectChecklistItemUpdateManyWithoutCheckedByNestedInput = {
    create?: Prisma.XOR<Prisma.ProjectChecklistItemCreateWithoutCheckedByInput, Prisma.ProjectChecklistItemUncheckedCreateWithoutCheckedByInput> | Prisma.ProjectChecklistItemCreateWithoutCheckedByInput[] | Prisma.ProjectChecklistItemUncheckedCreateWithoutCheckedByInput[];
    connectOrCreate?: Prisma.ProjectChecklistItemCreateOrConnectWithoutCheckedByInput | Prisma.ProjectChecklistItemCreateOrConnectWithoutCheckedByInput[];
    upsert?: Prisma.ProjectChecklistItemUpsertWithWhereUniqueWithoutCheckedByInput | Prisma.ProjectChecklistItemUpsertWithWhereUniqueWithoutCheckedByInput[];
    createMany?: Prisma.ProjectChecklistItemCreateManyCheckedByInputEnvelope;
    set?: Prisma.ProjectChecklistItemWhereUniqueInput | Prisma.ProjectChecklistItemWhereUniqueInput[];
    disconnect?: Prisma.ProjectChecklistItemWhereUniqueInput | Prisma.ProjectChecklistItemWhereUniqueInput[];
    delete?: Prisma.ProjectChecklistItemWhereUniqueInput | Prisma.ProjectChecklistItemWhereUniqueInput[];
    connect?: Prisma.ProjectChecklistItemWhereUniqueInput | Prisma.ProjectChecklistItemWhereUniqueInput[];
    update?: Prisma.ProjectChecklistItemUpdateWithWhereUniqueWithoutCheckedByInput | Prisma.ProjectChecklistItemUpdateWithWhereUniqueWithoutCheckedByInput[];
    updateMany?: Prisma.ProjectChecklistItemUpdateManyWithWhereWithoutCheckedByInput | Prisma.ProjectChecklistItemUpdateManyWithWhereWithoutCheckedByInput[];
    deleteMany?: Prisma.ProjectChecklistItemScalarWhereInput | Prisma.ProjectChecklistItemScalarWhereInput[];
};
export type ProjectChecklistItemUncheckedUpdateManyWithoutCheckedByNestedInput = {
    create?: Prisma.XOR<Prisma.ProjectChecklistItemCreateWithoutCheckedByInput, Prisma.ProjectChecklistItemUncheckedCreateWithoutCheckedByInput> | Prisma.ProjectChecklistItemCreateWithoutCheckedByInput[] | Prisma.ProjectChecklistItemUncheckedCreateWithoutCheckedByInput[];
    connectOrCreate?: Prisma.ProjectChecklistItemCreateOrConnectWithoutCheckedByInput | Prisma.ProjectChecklistItemCreateOrConnectWithoutCheckedByInput[];
    upsert?: Prisma.ProjectChecklistItemUpsertWithWhereUniqueWithoutCheckedByInput | Prisma.ProjectChecklistItemUpsertWithWhereUniqueWithoutCheckedByInput[];
    createMany?: Prisma.ProjectChecklistItemCreateManyCheckedByInputEnvelope;
    set?: Prisma.ProjectChecklistItemWhereUniqueInput | Prisma.ProjectChecklistItemWhereUniqueInput[];
    disconnect?: Prisma.ProjectChecklistItemWhereUniqueInput | Prisma.ProjectChecklistItemWhereUniqueInput[];
    delete?: Prisma.ProjectChecklistItemWhereUniqueInput | Prisma.ProjectChecklistItemWhereUniqueInput[];
    connect?: Prisma.ProjectChecklistItemWhereUniqueInput | Prisma.ProjectChecklistItemWhereUniqueInput[];
    update?: Prisma.ProjectChecklistItemUpdateWithWhereUniqueWithoutCheckedByInput | Prisma.ProjectChecklistItemUpdateWithWhereUniqueWithoutCheckedByInput[];
    updateMany?: Prisma.ProjectChecklistItemUpdateManyWithWhereWithoutCheckedByInput | Prisma.ProjectChecklistItemUpdateManyWithWhereWithoutCheckedByInput[];
    deleteMany?: Prisma.ProjectChecklistItemScalarWhereInput | Prisma.ProjectChecklistItemScalarWhereInput[];
};
export type ProjectChecklistItemCreateNestedManyWithoutProjectInput = {
    create?: Prisma.XOR<Prisma.ProjectChecklistItemCreateWithoutProjectInput, Prisma.ProjectChecklistItemUncheckedCreateWithoutProjectInput> | Prisma.ProjectChecklistItemCreateWithoutProjectInput[] | Prisma.ProjectChecklistItemUncheckedCreateWithoutProjectInput[];
    connectOrCreate?: Prisma.ProjectChecklistItemCreateOrConnectWithoutProjectInput | Prisma.ProjectChecklistItemCreateOrConnectWithoutProjectInput[];
    createMany?: Prisma.ProjectChecklistItemCreateManyProjectInputEnvelope;
    connect?: Prisma.ProjectChecklistItemWhereUniqueInput | Prisma.ProjectChecklistItemWhereUniqueInput[];
};
export type ProjectChecklistItemUncheckedCreateNestedManyWithoutProjectInput = {
    create?: Prisma.XOR<Prisma.ProjectChecklistItemCreateWithoutProjectInput, Prisma.ProjectChecklistItemUncheckedCreateWithoutProjectInput> | Prisma.ProjectChecklistItemCreateWithoutProjectInput[] | Prisma.ProjectChecklistItemUncheckedCreateWithoutProjectInput[];
    connectOrCreate?: Prisma.ProjectChecklistItemCreateOrConnectWithoutProjectInput | Prisma.ProjectChecklistItemCreateOrConnectWithoutProjectInput[];
    createMany?: Prisma.ProjectChecklistItemCreateManyProjectInputEnvelope;
    connect?: Prisma.ProjectChecklistItemWhereUniqueInput | Prisma.ProjectChecklistItemWhereUniqueInput[];
};
export type ProjectChecklistItemUpdateManyWithoutProjectNestedInput = {
    create?: Prisma.XOR<Prisma.ProjectChecklistItemCreateWithoutProjectInput, Prisma.ProjectChecklistItemUncheckedCreateWithoutProjectInput> | Prisma.ProjectChecklistItemCreateWithoutProjectInput[] | Prisma.ProjectChecklistItemUncheckedCreateWithoutProjectInput[];
    connectOrCreate?: Prisma.ProjectChecklistItemCreateOrConnectWithoutProjectInput | Prisma.ProjectChecklistItemCreateOrConnectWithoutProjectInput[];
    upsert?: Prisma.ProjectChecklistItemUpsertWithWhereUniqueWithoutProjectInput | Prisma.ProjectChecklistItemUpsertWithWhereUniqueWithoutProjectInput[];
    createMany?: Prisma.ProjectChecklistItemCreateManyProjectInputEnvelope;
    set?: Prisma.ProjectChecklistItemWhereUniqueInput | Prisma.ProjectChecklistItemWhereUniqueInput[];
    disconnect?: Prisma.ProjectChecklistItemWhereUniqueInput | Prisma.ProjectChecklistItemWhereUniqueInput[];
    delete?: Prisma.ProjectChecklistItemWhereUniqueInput | Prisma.ProjectChecklistItemWhereUniqueInput[];
    connect?: Prisma.ProjectChecklistItemWhereUniqueInput | Prisma.ProjectChecklistItemWhereUniqueInput[];
    update?: Prisma.ProjectChecklistItemUpdateWithWhereUniqueWithoutProjectInput | Prisma.ProjectChecklistItemUpdateWithWhereUniqueWithoutProjectInput[];
    updateMany?: Prisma.ProjectChecklistItemUpdateManyWithWhereWithoutProjectInput | Prisma.ProjectChecklistItemUpdateManyWithWhereWithoutProjectInput[];
    deleteMany?: Prisma.ProjectChecklistItemScalarWhereInput | Prisma.ProjectChecklistItemScalarWhereInput[];
};
export type ProjectChecklistItemUncheckedUpdateManyWithoutProjectNestedInput = {
    create?: Prisma.XOR<Prisma.ProjectChecklistItemCreateWithoutProjectInput, Prisma.ProjectChecklistItemUncheckedCreateWithoutProjectInput> | Prisma.ProjectChecklistItemCreateWithoutProjectInput[] | Prisma.ProjectChecklistItemUncheckedCreateWithoutProjectInput[];
    connectOrCreate?: Prisma.ProjectChecklistItemCreateOrConnectWithoutProjectInput | Prisma.ProjectChecklistItemCreateOrConnectWithoutProjectInput[];
    upsert?: Prisma.ProjectChecklistItemUpsertWithWhereUniqueWithoutProjectInput | Prisma.ProjectChecklistItemUpsertWithWhereUniqueWithoutProjectInput[];
    createMany?: Prisma.ProjectChecklistItemCreateManyProjectInputEnvelope;
    set?: Prisma.ProjectChecklistItemWhereUniqueInput | Prisma.ProjectChecklistItemWhereUniqueInput[];
    disconnect?: Prisma.ProjectChecklistItemWhereUniqueInput | Prisma.ProjectChecklistItemWhereUniqueInput[];
    delete?: Prisma.ProjectChecklistItemWhereUniqueInput | Prisma.ProjectChecklistItemWhereUniqueInput[];
    connect?: Prisma.ProjectChecklistItemWhereUniqueInput | Prisma.ProjectChecklistItemWhereUniqueInput[];
    update?: Prisma.ProjectChecklistItemUpdateWithWhereUniqueWithoutProjectInput | Prisma.ProjectChecklistItemUpdateWithWhereUniqueWithoutProjectInput[];
    updateMany?: Prisma.ProjectChecklistItemUpdateManyWithWhereWithoutProjectInput | Prisma.ProjectChecklistItemUpdateManyWithWhereWithoutProjectInput[];
    deleteMany?: Prisma.ProjectChecklistItemScalarWhereInput | Prisma.ProjectChecklistItemScalarWhereInput[];
};
export type ProjectChecklistItemCreateWithoutCheckedByInput = {
    id?: string;
    unitTag?: string | null;
    label: string;
    isChecked?: boolean;
    checkedAt?: Date | string | null;
    sortOrder?: number;
    project: Prisma.ProjectCreateNestedOneWithoutChecklistItemsInput;
};
export type ProjectChecklistItemUncheckedCreateWithoutCheckedByInput = {
    id?: string;
    projectId: string;
    unitTag?: string | null;
    label: string;
    isChecked?: boolean;
    checkedAt?: Date | string | null;
    sortOrder?: number;
};
export type ProjectChecklistItemCreateOrConnectWithoutCheckedByInput = {
    where: Prisma.ProjectChecklistItemWhereUniqueInput;
    create: Prisma.XOR<Prisma.ProjectChecklistItemCreateWithoutCheckedByInput, Prisma.ProjectChecklistItemUncheckedCreateWithoutCheckedByInput>;
};
export type ProjectChecklistItemCreateManyCheckedByInputEnvelope = {
    data: Prisma.ProjectChecklistItemCreateManyCheckedByInput | Prisma.ProjectChecklistItemCreateManyCheckedByInput[];
    skipDuplicates?: boolean;
};
export type ProjectChecklistItemUpsertWithWhereUniqueWithoutCheckedByInput = {
    where: Prisma.ProjectChecklistItemWhereUniqueInput;
    update: Prisma.XOR<Prisma.ProjectChecklistItemUpdateWithoutCheckedByInput, Prisma.ProjectChecklistItemUncheckedUpdateWithoutCheckedByInput>;
    create: Prisma.XOR<Prisma.ProjectChecklistItemCreateWithoutCheckedByInput, Prisma.ProjectChecklistItemUncheckedCreateWithoutCheckedByInput>;
};
export type ProjectChecklistItemUpdateWithWhereUniqueWithoutCheckedByInput = {
    where: Prisma.ProjectChecklistItemWhereUniqueInput;
    data: Prisma.XOR<Prisma.ProjectChecklistItemUpdateWithoutCheckedByInput, Prisma.ProjectChecklistItemUncheckedUpdateWithoutCheckedByInput>;
};
export type ProjectChecklistItemUpdateManyWithWhereWithoutCheckedByInput = {
    where: Prisma.ProjectChecklistItemScalarWhereInput;
    data: Prisma.XOR<Prisma.ProjectChecklistItemUpdateManyMutationInput, Prisma.ProjectChecklistItemUncheckedUpdateManyWithoutCheckedByInput>;
};
export type ProjectChecklistItemScalarWhereInput = {
    AND?: Prisma.ProjectChecklistItemScalarWhereInput | Prisma.ProjectChecklistItemScalarWhereInput[];
    OR?: Prisma.ProjectChecklistItemScalarWhereInput[];
    NOT?: Prisma.ProjectChecklistItemScalarWhereInput | Prisma.ProjectChecklistItemScalarWhereInput[];
    id?: Prisma.StringFilter<"ProjectChecklistItem"> | string;
    projectId?: Prisma.StringFilter<"ProjectChecklistItem"> | string;
    unitTag?: Prisma.StringNullableFilter<"ProjectChecklistItem"> | string | null;
    label?: Prisma.StringFilter<"ProjectChecklistItem"> | string;
    isChecked?: Prisma.BoolFilter<"ProjectChecklistItem"> | boolean;
    checkedAt?: Prisma.DateTimeNullableFilter<"ProjectChecklistItem"> | Date | string | null;
    checkedById?: Prisma.StringNullableFilter<"ProjectChecklistItem"> | string | null;
    sortOrder?: Prisma.IntFilter<"ProjectChecklistItem"> | number;
};
export type ProjectChecklistItemCreateWithoutProjectInput = {
    id?: string;
    unitTag?: string | null;
    label: string;
    isChecked?: boolean;
    checkedAt?: Date | string | null;
    sortOrder?: number;
    checkedBy?: Prisma.UserCreateNestedOneWithoutCheckedChecklistItemsInput;
};
export type ProjectChecklistItemUncheckedCreateWithoutProjectInput = {
    id?: string;
    unitTag?: string | null;
    label: string;
    isChecked?: boolean;
    checkedAt?: Date | string | null;
    checkedById?: string | null;
    sortOrder?: number;
};
export type ProjectChecklistItemCreateOrConnectWithoutProjectInput = {
    where: Prisma.ProjectChecklistItemWhereUniqueInput;
    create: Prisma.XOR<Prisma.ProjectChecklistItemCreateWithoutProjectInput, Prisma.ProjectChecklistItemUncheckedCreateWithoutProjectInput>;
};
export type ProjectChecklistItemCreateManyProjectInputEnvelope = {
    data: Prisma.ProjectChecklistItemCreateManyProjectInput | Prisma.ProjectChecklistItemCreateManyProjectInput[];
    skipDuplicates?: boolean;
};
export type ProjectChecklistItemUpsertWithWhereUniqueWithoutProjectInput = {
    where: Prisma.ProjectChecklistItemWhereUniqueInput;
    update: Prisma.XOR<Prisma.ProjectChecklistItemUpdateWithoutProjectInput, Prisma.ProjectChecklistItemUncheckedUpdateWithoutProjectInput>;
    create: Prisma.XOR<Prisma.ProjectChecklistItemCreateWithoutProjectInput, Prisma.ProjectChecklistItemUncheckedCreateWithoutProjectInput>;
};
export type ProjectChecklistItemUpdateWithWhereUniqueWithoutProjectInput = {
    where: Prisma.ProjectChecklistItemWhereUniqueInput;
    data: Prisma.XOR<Prisma.ProjectChecklistItemUpdateWithoutProjectInput, Prisma.ProjectChecklistItemUncheckedUpdateWithoutProjectInput>;
};
export type ProjectChecklistItemUpdateManyWithWhereWithoutProjectInput = {
    where: Prisma.ProjectChecklistItemScalarWhereInput;
    data: Prisma.XOR<Prisma.ProjectChecklistItemUpdateManyMutationInput, Prisma.ProjectChecklistItemUncheckedUpdateManyWithoutProjectInput>;
};
export type ProjectChecklistItemCreateManyCheckedByInput = {
    id?: string;
    projectId: string;
    unitTag?: string | null;
    label: string;
    isChecked?: boolean;
    checkedAt?: Date | string | null;
    sortOrder?: number;
};
export type ProjectChecklistItemUpdateWithoutCheckedByInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    unitTag?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    label?: Prisma.StringFieldUpdateOperationsInput | string;
    isChecked?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    checkedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    sortOrder?: Prisma.IntFieldUpdateOperationsInput | number;
    project?: Prisma.ProjectUpdateOneRequiredWithoutChecklistItemsNestedInput;
};
export type ProjectChecklistItemUncheckedUpdateWithoutCheckedByInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    projectId?: Prisma.StringFieldUpdateOperationsInput | string;
    unitTag?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    label?: Prisma.StringFieldUpdateOperationsInput | string;
    isChecked?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    checkedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    sortOrder?: Prisma.IntFieldUpdateOperationsInput | number;
};
export type ProjectChecklistItemUncheckedUpdateManyWithoutCheckedByInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    projectId?: Prisma.StringFieldUpdateOperationsInput | string;
    unitTag?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    label?: Prisma.StringFieldUpdateOperationsInput | string;
    isChecked?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    checkedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    sortOrder?: Prisma.IntFieldUpdateOperationsInput | number;
};
export type ProjectChecklistItemCreateManyProjectInput = {
    id?: string;
    unitTag?: string | null;
    label: string;
    isChecked?: boolean;
    checkedAt?: Date | string | null;
    checkedById?: string | null;
    sortOrder?: number;
};
export type ProjectChecklistItemUpdateWithoutProjectInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    unitTag?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    label?: Prisma.StringFieldUpdateOperationsInput | string;
    isChecked?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    checkedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    sortOrder?: Prisma.IntFieldUpdateOperationsInput | number;
    checkedBy?: Prisma.UserUpdateOneWithoutCheckedChecklistItemsNestedInput;
};
export type ProjectChecklistItemUncheckedUpdateWithoutProjectInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    unitTag?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    label?: Prisma.StringFieldUpdateOperationsInput | string;
    isChecked?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    checkedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    checkedById?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    sortOrder?: Prisma.IntFieldUpdateOperationsInput | number;
};
export type ProjectChecklistItemUncheckedUpdateManyWithoutProjectInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    unitTag?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    label?: Prisma.StringFieldUpdateOperationsInput | string;
    isChecked?: Prisma.BoolFieldUpdateOperationsInput | boolean;
    checkedAt?: Prisma.NullableDateTimeFieldUpdateOperationsInput | Date | string | null;
    checkedById?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    sortOrder?: Prisma.IntFieldUpdateOperationsInput | number;
};
export type ProjectChecklistItemSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    projectId?: boolean;
    unitTag?: boolean;
    label?: boolean;
    isChecked?: boolean;
    checkedAt?: boolean;
    checkedById?: boolean;
    sortOrder?: boolean;
    project?: boolean | Prisma.ProjectDefaultArgs<ExtArgs>;
    checkedBy?: boolean | Prisma.ProjectChecklistItem$checkedByArgs<ExtArgs>;
}, ExtArgs["result"]["projectChecklistItem"]>;
export type ProjectChecklistItemSelectCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    projectId?: boolean;
    unitTag?: boolean;
    label?: boolean;
    isChecked?: boolean;
    checkedAt?: boolean;
    checkedById?: boolean;
    sortOrder?: boolean;
    project?: boolean | Prisma.ProjectDefaultArgs<ExtArgs>;
    checkedBy?: boolean | Prisma.ProjectChecklistItem$checkedByArgs<ExtArgs>;
}, ExtArgs["result"]["projectChecklistItem"]>;
export type ProjectChecklistItemSelectUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    projectId?: boolean;
    unitTag?: boolean;
    label?: boolean;
    isChecked?: boolean;
    checkedAt?: boolean;
    checkedById?: boolean;
    sortOrder?: boolean;
    project?: boolean | Prisma.ProjectDefaultArgs<ExtArgs>;
    checkedBy?: boolean | Prisma.ProjectChecklistItem$checkedByArgs<ExtArgs>;
}, ExtArgs["result"]["projectChecklistItem"]>;
export type ProjectChecklistItemSelectScalar = {
    id?: boolean;
    projectId?: boolean;
    unitTag?: boolean;
    label?: boolean;
    isChecked?: boolean;
    checkedAt?: boolean;
    checkedById?: boolean;
    sortOrder?: boolean;
};
export type ProjectChecklistItemOmit<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetOmit<"id" | "projectId" | "unitTag" | "label" | "isChecked" | "checkedAt" | "checkedById" | "sortOrder", ExtArgs["result"]["projectChecklistItem"]>;
export type ProjectChecklistItemInclude<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    project?: boolean | Prisma.ProjectDefaultArgs<ExtArgs>;
    checkedBy?: boolean | Prisma.ProjectChecklistItem$checkedByArgs<ExtArgs>;
};
export type ProjectChecklistItemIncludeCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    project?: boolean | Prisma.ProjectDefaultArgs<ExtArgs>;
    checkedBy?: boolean | Prisma.ProjectChecklistItem$checkedByArgs<ExtArgs>;
};
export type ProjectChecklistItemIncludeUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    project?: boolean | Prisma.ProjectDefaultArgs<ExtArgs>;
    checkedBy?: boolean | Prisma.ProjectChecklistItem$checkedByArgs<ExtArgs>;
};
export type $ProjectChecklistItemPayload<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    name: "ProjectChecklistItem";
    objects: {
        project: Prisma.$ProjectPayload<ExtArgs>;
        checkedBy: Prisma.$UserPayload<ExtArgs> | null;
    };
    scalars: runtime.Types.Extensions.GetPayloadResult<{
        id: string;
        projectId: string;
        unitTag: string | null;
        label: string;
        isChecked: boolean;
        checkedAt: Date | null;
        checkedById: string | null;
        sortOrder: number;
    }, ExtArgs["result"]["projectChecklistItem"]>;
    composites: {};
};
export type ProjectChecklistItemGetPayload<S extends boolean | null | undefined | ProjectChecklistItemDefaultArgs> = runtime.Types.Result.GetResult<Prisma.$ProjectChecklistItemPayload, S>;
export type ProjectChecklistItemCountArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = Omit<ProjectChecklistItemFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
    select?: ProjectChecklistItemCountAggregateInputType | true;
};
export interface ProjectChecklistItemDelegate<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['model']['ProjectChecklistItem'];
        meta: {
            name: 'ProjectChecklistItem';
        };
    };
    findUnique<T extends ProjectChecklistItemFindUniqueArgs>(args: Prisma.SelectSubset<T, ProjectChecklistItemFindUniqueArgs<ExtArgs>>): Prisma.Prisma__ProjectChecklistItemClient<runtime.Types.Result.GetResult<Prisma.$ProjectChecklistItemPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findUniqueOrThrow<T extends ProjectChecklistItemFindUniqueOrThrowArgs>(args: Prisma.SelectSubset<T, ProjectChecklistItemFindUniqueOrThrowArgs<ExtArgs>>): Prisma.Prisma__ProjectChecklistItemClient<runtime.Types.Result.GetResult<Prisma.$ProjectChecklistItemPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findFirst<T extends ProjectChecklistItemFindFirstArgs>(args?: Prisma.SelectSubset<T, ProjectChecklistItemFindFirstArgs<ExtArgs>>): Prisma.Prisma__ProjectChecklistItemClient<runtime.Types.Result.GetResult<Prisma.$ProjectChecklistItemPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findFirstOrThrow<T extends ProjectChecklistItemFindFirstOrThrowArgs>(args?: Prisma.SelectSubset<T, ProjectChecklistItemFindFirstOrThrowArgs<ExtArgs>>): Prisma.Prisma__ProjectChecklistItemClient<runtime.Types.Result.GetResult<Prisma.$ProjectChecklistItemPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findMany<T extends ProjectChecklistItemFindManyArgs>(args?: Prisma.SelectSubset<T, ProjectChecklistItemFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ProjectChecklistItemPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>;
    create<T extends ProjectChecklistItemCreateArgs>(args: Prisma.SelectSubset<T, ProjectChecklistItemCreateArgs<ExtArgs>>): Prisma.Prisma__ProjectChecklistItemClient<runtime.Types.Result.GetResult<Prisma.$ProjectChecklistItemPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    createMany<T extends ProjectChecklistItemCreateManyArgs>(args?: Prisma.SelectSubset<T, ProjectChecklistItemCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    createManyAndReturn<T extends ProjectChecklistItemCreateManyAndReturnArgs>(args?: Prisma.SelectSubset<T, ProjectChecklistItemCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ProjectChecklistItemPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>;
    delete<T extends ProjectChecklistItemDeleteArgs>(args: Prisma.SelectSubset<T, ProjectChecklistItemDeleteArgs<ExtArgs>>): Prisma.Prisma__ProjectChecklistItemClient<runtime.Types.Result.GetResult<Prisma.$ProjectChecklistItemPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    update<T extends ProjectChecklistItemUpdateArgs>(args: Prisma.SelectSubset<T, ProjectChecklistItemUpdateArgs<ExtArgs>>): Prisma.Prisma__ProjectChecklistItemClient<runtime.Types.Result.GetResult<Prisma.$ProjectChecklistItemPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    deleteMany<T extends ProjectChecklistItemDeleteManyArgs>(args?: Prisma.SelectSubset<T, ProjectChecklistItemDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateMany<T extends ProjectChecklistItemUpdateManyArgs>(args: Prisma.SelectSubset<T, ProjectChecklistItemUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateManyAndReturn<T extends ProjectChecklistItemUpdateManyAndReturnArgs>(args: Prisma.SelectSubset<T, ProjectChecklistItemUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ProjectChecklistItemPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>;
    upsert<T extends ProjectChecklistItemUpsertArgs>(args: Prisma.SelectSubset<T, ProjectChecklistItemUpsertArgs<ExtArgs>>): Prisma.Prisma__ProjectChecklistItemClient<runtime.Types.Result.GetResult<Prisma.$ProjectChecklistItemPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    count<T extends ProjectChecklistItemCountArgs>(args?: Prisma.Subset<T, ProjectChecklistItemCountArgs>): Prisma.PrismaPromise<T extends runtime.Types.Utils.Record<'select', any> ? T['select'] extends true ? number : Prisma.GetScalarType<T['select'], ProjectChecklistItemCountAggregateOutputType> : number>;
    aggregate<T extends ProjectChecklistItemAggregateArgs>(args: Prisma.Subset<T, ProjectChecklistItemAggregateArgs>): Prisma.PrismaPromise<GetProjectChecklistItemAggregateType<T>>;
    groupBy<T extends ProjectChecklistItemGroupByArgs, HasSelectOrTake extends Prisma.Or<Prisma.Extends<'skip', Prisma.Keys<T>>, Prisma.Extends<'take', Prisma.Keys<T>>>, OrderByArg extends Prisma.True extends HasSelectOrTake ? {
        orderBy: ProjectChecklistItemGroupByArgs['orderBy'];
    } : {
        orderBy?: ProjectChecklistItemGroupByArgs['orderBy'];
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
    }[OrderFields]>(args: Prisma.SubsetIntersection<T, ProjectChecklistItemGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetProjectChecklistItemGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    readonly fields: ProjectChecklistItemFieldRefs;
}
export interface Prisma__ProjectChecklistItemClient<T, Null = never, ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    project<T extends Prisma.ProjectDefaultArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.ProjectDefaultArgs<ExtArgs>>): Prisma.Prisma__ProjectClient<runtime.Types.Result.GetResult<Prisma.$ProjectPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>;
    checkedBy<T extends Prisma.ProjectChecklistItem$checkedByArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.ProjectChecklistItem$checkedByArgs<ExtArgs>>): Prisma.Prisma__UserClient<runtime.Types.Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): runtime.Types.Utils.JsPromise<TResult1 | TResult2>;
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): runtime.Types.Utils.JsPromise<T | TResult>;
    finally(onfinally?: (() => void) | undefined | null): runtime.Types.Utils.JsPromise<T>;
}
export interface ProjectChecklistItemFieldRefs {
    readonly id: Prisma.FieldRef<"ProjectChecklistItem", 'String'>;
    readonly projectId: Prisma.FieldRef<"ProjectChecklistItem", 'String'>;
    readonly unitTag: Prisma.FieldRef<"ProjectChecklistItem", 'String'>;
    readonly label: Prisma.FieldRef<"ProjectChecklistItem", 'String'>;
    readonly isChecked: Prisma.FieldRef<"ProjectChecklistItem", 'Boolean'>;
    readonly checkedAt: Prisma.FieldRef<"ProjectChecklistItem", 'DateTime'>;
    readonly checkedById: Prisma.FieldRef<"ProjectChecklistItem", 'String'>;
    readonly sortOrder: Prisma.FieldRef<"ProjectChecklistItem", 'Int'>;
}
export type ProjectChecklistItemFindUniqueArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProjectChecklistItemSelect<ExtArgs> | null;
    omit?: Prisma.ProjectChecklistItemOmit<ExtArgs> | null;
    include?: Prisma.ProjectChecklistItemInclude<ExtArgs> | null;
    where: Prisma.ProjectChecklistItemWhereUniqueInput;
};
export type ProjectChecklistItemFindUniqueOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProjectChecklistItemSelect<ExtArgs> | null;
    omit?: Prisma.ProjectChecklistItemOmit<ExtArgs> | null;
    include?: Prisma.ProjectChecklistItemInclude<ExtArgs> | null;
    where: Prisma.ProjectChecklistItemWhereUniqueInput;
};
export type ProjectChecklistItemFindFirstArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProjectChecklistItemSelect<ExtArgs> | null;
    omit?: Prisma.ProjectChecklistItemOmit<ExtArgs> | null;
    include?: Prisma.ProjectChecklistItemInclude<ExtArgs> | null;
    where?: Prisma.ProjectChecklistItemWhereInput;
    orderBy?: Prisma.ProjectChecklistItemOrderByWithRelationInput | Prisma.ProjectChecklistItemOrderByWithRelationInput[];
    cursor?: Prisma.ProjectChecklistItemWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.ProjectChecklistItemScalarFieldEnum | Prisma.ProjectChecklistItemScalarFieldEnum[];
};
export type ProjectChecklistItemFindFirstOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProjectChecklistItemSelect<ExtArgs> | null;
    omit?: Prisma.ProjectChecklistItemOmit<ExtArgs> | null;
    include?: Prisma.ProjectChecklistItemInclude<ExtArgs> | null;
    where?: Prisma.ProjectChecklistItemWhereInput;
    orderBy?: Prisma.ProjectChecklistItemOrderByWithRelationInput | Prisma.ProjectChecklistItemOrderByWithRelationInput[];
    cursor?: Prisma.ProjectChecklistItemWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.ProjectChecklistItemScalarFieldEnum | Prisma.ProjectChecklistItemScalarFieldEnum[];
};
export type ProjectChecklistItemFindManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProjectChecklistItemSelect<ExtArgs> | null;
    omit?: Prisma.ProjectChecklistItemOmit<ExtArgs> | null;
    include?: Prisma.ProjectChecklistItemInclude<ExtArgs> | null;
    where?: Prisma.ProjectChecklistItemWhereInput;
    orderBy?: Prisma.ProjectChecklistItemOrderByWithRelationInput | Prisma.ProjectChecklistItemOrderByWithRelationInput[];
    cursor?: Prisma.ProjectChecklistItemWhereUniqueInput;
    take?: number;
    skip?: number;
    distinct?: Prisma.ProjectChecklistItemScalarFieldEnum | Prisma.ProjectChecklistItemScalarFieldEnum[];
};
export type ProjectChecklistItemCreateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProjectChecklistItemSelect<ExtArgs> | null;
    omit?: Prisma.ProjectChecklistItemOmit<ExtArgs> | null;
    include?: Prisma.ProjectChecklistItemInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.ProjectChecklistItemCreateInput, Prisma.ProjectChecklistItemUncheckedCreateInput>;
};
export type ProjectChecklistItemCreateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.ProjectChecklistItemCreateManyInput | Prisma.ProjectChecklistItemCreateManyInput[];
    skipDuplicates?: boolean;
};
export type ProjectChecklistItemCreateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProjectChecklistItemSelectCreateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.ProjectChecklistItemOmit<ExtArgs> | null;
    data: Prisma.ProjectChecklistItemCreateManyInput | Prisma.ProjectChecklistItemCreateManyInput[];
    skipDuplicates?: boolean;
    include?: Prisma.ProjectChecklistItemIncludeCreateManyAndReturn<ExtArgs> | null;
};
export type ProjectChecklistItemUpdateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProjectChecklistItemSelect<ExtArgs> | null;
    omit?: Prisma.ProjectChecklistItemOmit<ExtArgs> | null;
    include?: Prisma.ProjectChecklistItemInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.ProjectChecklistItemUpdateInput, Prisma.ProjectChecklistItemUncheckedUpdateInput>;
    where: Prisma.ProjectChecklistItemWhereUniqueInput;
};
export type ProjectChecklistItemUpdateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.XOR<Prisma.ProjectChecklistItemUpdateManyMutationInput, Prisma.ProjectChecklistItemUncheckedUpdateManyInput>;
    where?: Prisma.ProjectChecklistItemWhereInput;
    limit?: number;
};
export type ProjectChecklistItemUpdateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProjectChecklistItemSelectUpdateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.ProjectChecklistItemOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.ProjectChecklistItemUpdateManyMutationInput, Prisma.ProjectChecklistItemUncheckedUpdateManyInput>;
    where?: Prisma.ProjectChecklistItemWhereInput;
    limit?: number;
    include?: Prisma.ProjectChecklistItemIncludeUpdateManyAndReturn<ExtArgs> | null;
};
export type ProjectChecklistItemUpsertArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProjectChecklistItemSelect<ExtArgs> | null;
    omit?: Prisma.ProjectChecklistItemOmit<ExtArgs> | null;
    include?: Prisma.ProjectChecklistItemInclude<ExtArgs> | null;
    where: Prisma.ProjectChecklistItemWhereUniqueInput;
    create: Prisma.XOR<Prisma.ProjectChecklistItemCreateInput, Prisma.ProjectChecklistItemUncheckedCreateInput>;
    update: Prisma.XOR<Prisma.ProjectChecklistItemUpdateInput, Prisma.ProjectChecklistItemUncheckedUpdateInput>;
};
export type ProjectChecklistItemDeleteArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProjectChecklistItemSelect<ExtArgs> | null;
    omit?: Prisma.ProjectChecklistItemOmit<ExtArgs> | null;
    include?: Prisma.ProjectChecklistItemInclude<ExtArgs> | null;
    where: Prisma.ProjectChecklistItemWhereUniqueInput;
};
export type ProjectChecklistItemDeleteManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ProjectChecklistItemWhereInput;
    limit?: number;
};
export type ProjectChecklistItem$checkedByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.UserSelect<ExtArgs> | null;
    omit?: Prisma.UserOmit<ExtArgs> | null;
    include?: Prisma.UserInclude<ExtArgs> | null;
    where?: Prisma.UserWhereInput;
};
export type ProjectChecklistItemDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProjectChecklistItemSelect<ExtArgs> | null;
    omit?: Prisma.ProjectChecklistItemOmit<ExtArgs> | null;
    include?: Prisma.ProjectChecklistItemInclude<ExtArgs> | null;
};

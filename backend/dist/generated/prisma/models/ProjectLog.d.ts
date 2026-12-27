import type * as runtime from "@prisma/client/runtime/client";
import type * as Prisma from "../internal/prismaNamespace.js";
export type ProjectLogModel = runtime.Types.Result.DefaultSelection<Prisma.$ProjectLogPayload>;
export type AggregateProjectLog = {
    _count: ProjectLogCountAggregateOutputType | null;
    _avg: ProjectLogAvgAggregateOutputType | null;
    _sum: ProjectLogSumAggregateOutputType | null;
    _min: ProjectLogMinAggregateOutputType | null;
    _max: ProjectLogMaxAggregateOutputType | null;
};
export type ProjectLogAvgAggregateOutputType = {
    progressPercent: number | null;
};
export type ProjectLogSumAggregateOutputType = {
    progressPercent: number | null;
};
export type ProjectLogMinAggregateOutputType = {
    id: string | null;
    projectId: string | null;
    fieldStaffId: string | null;
    progressPercent: number | null;
    notes: string | null;
    beforePhotoUrl: string | null;
    photoUrl: string | null;
    createdAt: Date | null;
};
export type ProjectLogMaxAggregateOutputType = {
    id: string | null;
    projectId: string | null;
    fieldStaffId: string | null;
    progressPercent: number | null;
    notes: string | null;
    beforePhotoUrl: string | null;
    photoUrl: string | null;
    createdAt: Date | null;
};
export type ProjectLogCountAggregateOutputType = {
    id: number;
    projectId: number;
    fieldStaffId: number;
    progressPercent: number;
    notes: number;
    beforePhotoUrl: number;
    photoUrl: number;
    createdAt: number;
    _all: number;
};
export type ProjectLogAvgAggregateInputType = {
    progressPercent?: true;
};
export type ProjectLogSumAggregateInputType = {
    progressPercent?: true;
};
export type ProjectLogMinAggregateInputType = {
    id?: true;
    projectId?: true;
    fieldStaffId?: true;
    progressPercent?: true;
    notes?: true;
    beforePhotoUrl?: true;
    photoUrl?: true;
    createdAt?: true;
};
export type ProjectLogMaxAggregateInputType = {
    id?: true;
    projectId?: true;
    fieldStaffId?: true;
    progressPercent?: true;
    notes?: true;
    beforePhotoUrl?: true;
    photoUrl?: true;
    createdAt?: true;
};
export type ProjectLogCountAggregateInputType = {
    id?: true;
    projectId?: true;
    fieldStaffId?: true;
    progressPercent?: true;
    notes?: true;
    beforePhotoUrl?: true;
    photoUrl?: true;
    createdAt?: true;
    _all?: true;
};
export type ProjectLogAggregateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ProjectLogWhereInput;
    orderBy?: Prisma.ProjectLogOrderByWithRelationInput | Prisma.ProjectLogOrderByWithRelationInput[];
    cursor?: Prisma.ProjectLogWhereUniqueInput;
    take?: number;
    skip?: number;
    _count?: true | ProjectLogCountAggregateInputType;
    _avg?: ProjectLogAvgAggregateInputType;
    _sum?: ProjectLogSumAggregateInputType;
    _min?: ProjectLogMinAggregateInputType;
    _max?: ProjectLogMaxAggregateInputType;
};
export type GetProjectLogAggregateType<T extends ProjectLogAggregateArgs> = {
    [P in keyof T & keyof AggregateProjectLog]: P extends '_count' | 'count' ? T[P] extends true ? number : Prisma.GetScalarType<T[P], AggregateProjectLog[P]> : Prisma.GetScalarType<T[P], AggregateProjectLog[P]>;
};
export type ProjectLogGroupByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ProjectLogWhereInput;
    orderBy?: Prisma.ProjectLogOrderByWithAggregationInput | Prisma.ProjectLogOrderByWithAggregationInput[];
    by: Prisma.ProjectLogScalarFieldEnum[] | Prisma.ProjectLogScalarFieldEnum;
    having?: Prisma.ProjectLogScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: ProjectLogCountAggregateInputType | true;
    _avg?: ProjectLogAvgAggregateInputType;
    _sum?: ProjectLogSumAggregateInputType;
    _min?: ProjectLogMinAggregateInputType;
    _max?: ProjectLogMaxAggregateInputType;
};
export type ProjectLogGroupByOutputType = {
    id: string;
    projectId: string;
    fieldStaffId: string;
    progressPercent: number;
    notes: string;
    beforePhotoUrl: string | null;
    photoUrl: string | null;
    createdAt: Date;
    _count: ProjectLogCountAggregateOutputType | null;
    _avg: ProjectLogAvgAggregateOutputType | null;
    _sum: ProjectLogSumAggregateOutputType | null;
    _min: ProjectLogMinAggregateOutputType | null;
    _max: ProjectLogMaxAggregateOutputType | null;
};
export type GetProjectLogGroupByPayload<T extends ProjectLogGroupByArgs> = Prisma.PrismaPromise<Array<Prisma.PickEnumerable<ProjectLogGroupByOutputType, T['by']> & {
    [P in ((keyof T) & (keyof ProjectLogGroupByOutputType))]: P extends '_count' ? T[P] extends boolean ? number : Prisma.GetScalarType<T[P], ProjectLogGroupByOutputType[P]> : Prisma.GetScalarType<T[P], ProjectLogGroupByOutputType[P]>;
}>>;
export type ProjectLogWhereInput = {
    AND?: Prisma.ProjectLogWhereInput | Prisma.ProjectLogWhereInput[];
    OR?: Prisma.ProjectLogWhereInput[];
    NOT?: Prisma.ProjectLogWhereInput | Prisma.ProjectLogWhereInput[];
    id?: Prisma.StringFilter<"ProjectLog"> | string;
    projectId?: Prisma.StringFilter<"ProjectLog"> | string;
    fieldStaffId?: Prisma.StringFilter<"ProjectLog"> | string;
    progressPercent?: Prisma.IntFilter<"ProjectLog"> | number;
    notes?: Prisma.StringFilter<"ProjectLog"> | string;
    beforePhotoUrl?: Prisma.StringNullableFilter<"ProjectLog"> | string | null;
    photoUrl?: Prisma.StringNullableFilter<"ProjectLog"> | string | null;
    createdAt?: Prisma.DateTimeFilter<"ProjectLog"> | Date | string;
    project?: Prisma.XOR<Prisma.ProjectScalarRelationFilter, Prisma.ProjectWhereInput>;
    fieldStaff?: Prisma.XOR<Prisma.UserScalarRelationFilter, Prisma.UserWhereInput>;
};
export type ProjectLogOrderByWithRelationInput = {
    id?: Prisma.SortOrder;
    projectId?: Prisma.SortOrder;
    fieldStaffId?: Prisma.SortOrder;
    progressPercent?: Prisma.SortOrder;
    notes?: Prisma.SortOrder;
    beforePhotoUrl?: Prisma.SortOrderInput | Prisma.SortOrder;
    photoUrl?: Prisma.SortOrderInput | Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    project?: Prisma.ProjectOrderByWithRelationInput;
    fieldStaff?: Prisma.UserOrderByWithRelationInput;
};
export type ProjectLogWhereUniqueInput = Prisma.AtLeast<{
    id?: string;
    AND?: Prisma.ProjectLogWhereInput | Prisma.ProjectLogWhereInput[];
    OR?: Prisma.ProjectLogWhereInput[];
    NOT?: Prisma.ProjectLogWhereInput | Prisma.ProjectLogWhereInput[];
    projectId?: Prisma.StringFilter<"ProjectLog"> | string;
    fieldStaffId?: Prisma.StringFilter<"ProjectLog"> | string;
    progressPercent?: Prisma.IntFilter<"ProjectLog"> | number;
    notes?: Prisma.StringFilter<"ProjectLog"> | string;
    beforePhotoUrl?: Prisma.StringNullableFilter<"ProjectLog"> | string | null;
    photoUrl?: Prisma.StringNullableFilter<"ProjectLog"> | string | null;
    createdAt?: Prisma.DateTimeFilter<"ProjectLog"> | Date | string;
    project?: Prisma.XOR<Prisma.ProjectScalarRelationFilter, Prisma.ProjectWhereInput>;
    fieldStaff?: Prisma.XOR<Prisma.UserScalarRelationFilter, Prisma.UserWhereInput>;
}, "id">;
export type ProjectLogOrderByWithAggregationInput = {
    id?: Prisma.SortOrder;
    projectId?: Prisma.SortOrder;
    fieldStaffId?: Prisma.SortOrder;
    progressPercent?: Prisma.SortOrder;
    notes?: Prisma.SortOrder;
    beforePhotoUrl?: Prisma.SortOrderInput | Prisma.SortOrder;
    photoUrl?: Prisma.SortOrderInput | Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    _count?: Prisma.ProjectLogCountOrderByAggregateInput;
    _avg?: Prisma.ProjectLogAvgOrderByAggregateInput;
    _max?: Prisma.ProjectLogMaxOrderByAggregateInput;
    _min?: Prisma.ProjectLogMinOrderByAggregateInput;
    _sum?: Prisma.ProjectLogSumOrderByAggregateInput;
};
export type ProjectLogScalarWhereWithAggregatesInput = {
    AND?: Prisma.ProjectLogScalarWhereWithAggregatesInput | Prisma.ProjectLogScalarWhereWithAggregatesInput[];
    OR?: Prisma.ProjectLogScalarWhereWithAggregatesInput[];
    NOT?: Prisma.ProjectLogScalarWhereWithAggregatesInput | Prisma.ProjectLogScalarWhereWithAggregatesInput[];
    id?: Prisma.StringWithAggregatesFilter<"ProjectLog"> | string;
    projectId?: Prisma.StringWithAggregatesFilter<"ProjectLog"> | string;
    fieldStaffId?: Prisma.StringWithAggregatesFilter<"ProjectLog"> | string;
    progressPercent?: Prisma.IntWithAggregatesFilter<"ProjectLog"> | number;
    notes?: Prisma.StringWithAggregatesFilter<"ProjectLog"> | string;
    beforePhotoUrl?: Prisma.StringNullableWithAggregatesFilter<"ProjectLog"> | string | null;
    photoUrl?: Prisma.StringNullableWithAggregatesFilter<"ProjectLog"> | string | null;
    createdAt?: Prisma.DateTimeWithAggregatesFilter<"ProjectLog"> | Date | string;
};
export type ProjectLogCreateInput = {
    id?: string;
    progressPercent: number;
    notes: string;
    beforePhotoUrl?: string | null;
    photoUrl?: string | null;
    createdAt?: Date | string;
    project: Prisma.ProjectCreateNestedOneWithoutLogsInput;
    fieldStaff: Prisma.UserCreateNestedOneWithoutProjectLogsInput;
};
export type ProjectLogUncheckedCreateInput = {
    id?: string;
    projectId: string;
    fieldStaffId: string;
    progressPercent: number;
    notes: string;
    beforePhotoUrl?: string | null;
    photoUrl?: string | null;
    createdAt?: Date | string;
};
export type ProjectLogUpdateInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    progressPercent?: Prisma.IntFieldUpdateOperationsInput | number;
    notes?: Prisma.StringFieldUpdateOperationsInput | string;
    beforePhotoUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    photoUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    project?: Prisma.ProjectUpdateOneRequiredWithoutLogsNestedInput;
    fieldStaff?: Prisma.UserUpdateOneRequiredWithoutProjectLogsNestedInput;
};
export type ProjectLogUncheckedUpdateInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    projectId?: Prisma.StringFieldUpdateOperationsInput | string;
    fieldStaffId?: Prisma.StringFieldUpdateOperationsInput | string;
    progressPercent?: Prisma.IntFieldUpdateOperationsInput | number;
    notes?: Prisma.StringFieldUpdateOperationsInput | string;
    beforePhotoUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    photoUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ProjectLogCreateManyInput = {
    id?: string;
    projectId: string;
    fieldStaffId: string;
    progressPercent: number;
    notes: string;
    beforePhotoUrl?: string | null;
    photoUrl?: string | null;
    createdAt?: Date | string;
};
export type ProjectLogUpdateManyMutationInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    progressPercent?: Prisma.IntFieldUpdateOperationsInput | number;
    notes?: Prisma.StringFieldUpdateOperationsInput | string;
    beforePhotoUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    photoUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ProjectLogUncheckedUpdateManyInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    projectId?: Prisma.StringFieldUpdateOperationsInput | string;
    fieldStaffId?: Prisma.StringFieldUpdateOperationsInput | string;
    progressPercent?: Prisma.IntFieldUpdateOperationsInput | number;
    notes?: Prisma.StringFieldUpdateOperationsInput | string;
    beforePhotoUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    photoUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ProjectLogListRelationFilter = {
    every?: Prisma.ProjectLogWhereInput;
    some?: Prisma.ProjectLogWhereInput;
    none?: Prisma.ProjectLogWhereInput;
};
export type ProjectLogOrderByRelationAggregateInput = {
    _count?: Prisma.SortOrder;
};
export type ProjectLogCountOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    projectId?: Prisma.SortOrder;
    fieldStaffId?: Prisma.SortOrder;
    progressPercent?: Prisma.SortOrder;
    notes?: Prisma.SortOrder;
    beforePhotoUrl?: Prisma.SortOrder;
    photoUrl?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
};
export type ProjectLogAvgOrderByAggregateInput = {
    progressPercent?: Prisma.SortOrder;
};
export type ProjectLogMaxOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    projectId?: Prisma.SortOrder;
    fieldStaffId?: Prisma.SortOrder;
    progressPercent?: Prisma.SortOrder;
    notes?: Prisma.SortOrder;
    beforePhotoUrl?: Prisma.SortOrder;
    photoUrl?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
};
export type ProjectLogMinOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    projectId?: Prisma.SortOrder;
    fieldStaffId?: Prisma.SortOrder;
    progressPercent?: Prisma.SortOrder;
    notes?: Prisma.SortOrder;
    beforePhotoUrl?: Prisma.SortOrder;
    photoUrl?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
};
export type ProjectLogSumOrderByAggregateInput = {
    progressPercent?: Prisma.SortOrder;
};
export type ProjectLogCreateNestedManyWithoutFieldStaffInput = {
    create?: Prisma.XOR<Prisma.ProjectLogCreateWithoutFieldStaffInput, Prisma.ProjectLogUncheckedCreateWithoutFieldStaffInput> | Prisma.ProjectLogCreateWithoutFieldStaffInput[] | Prisma.ProjectLogUncheckedCreateWithoutFieldStaffInput[];
    connectOrCreate?: Prisma.ProjectLogCreateOrConnectWithoutFieldStaffInput | Prisma.ProjectLogCreateOrConnectWithoutFieldStaffInput[];
    createMany?: Prisma.ProjectLogCreateManyFieldStaffInputEnvelope;
    connect?: Prisma.ProjectLogWhereUniqueInput | Prisma.ProjectLogWhereUniqueInput[];
};
export type ProjectLogUncheckedCreateNestedManyWithoutFieldStaffInput = {
    create?: Prisma.XOR<Prisma.ProjectLogCreateWithoutFieldStaffInput, Prisma.ProjectLogUncheckedCreateWithoutFieldStaffInput> | Prisma.ProjectLogCreateWithoutFieldStaffInput[] | Prisma.ProjectLogUncheckedCreateWithoutFieldStaffInput[];
    connectOrCreate?: Prisma.ProjectLogCreateOrConnectWithoutFieldStaffInput | Prisma.ProjectLogCreateOrConnectWithoutFieldStaffInput[];
    createMany?: Prisma.ProjectLogCreateManyFieldStaffInputEnvelope;
    connect?: Prisma.ProjectLogWhereUniqueInput | Prisma.ProjectLogWhereUniqueInput[];
};
export type ProjectLogUpdateManyWithoutFieldStaffNestedInput = {
    create?: Prisma.XOR<Prisma.ProjectLogCreateWithoutFieldStaffInput, Prisma.ProjectLogUncheckedCreateWithoutFieldStaffInput> | Prisma.ProjectLogCreateWithoutFieldStaffInput[] | Prisma.ProjectLogUncheckedCreateWithoutFieldStaffInput[];
    connectOrCreate?: Prisma.ProjectLogCreateOrConnectWithoutFieldStaffInput | Prisma.ProjectLogCreateOrConnectWithoutFieldStaffInput[];
    upsert?: Prisma.ProjectLogUpsertWithWhereUniqueWithoutFieldStaffInput | Prisma.ProjectLogUpsertWithWhereUniqueWithoutFieldStaffInput[];
    createMany?: Prisma.ProjectLogCreateManyFieldStaffInputEnvelope;
    set?: Prisma.ProjectLogWhereUniqueInput | Prisma.ProjectLogWhereUniqueInput[];
    disconnect?: Prisma.ProjectLogWhereUniqueInput | Prisma.ProjectLogWhereUniqueInput[];
    delete?: Prisma.ProjectLogWhereUniqueInput | Prisma.ProjectLogWhereUniqueInput[];
    connect?: Prisma.ProjectLogWhereUniqueInput | Prisma.ProjectLogWhereUniqueInput[];
    update?: Prisma.ProjectLogUpdateWithWhereUniqueWithoutFieldStaffInput | Prisma.ProjectLogUpdateWithWhereUniqueWithoutFieldStaffInput[];
    updateMany?: Prisma.ProjectLogUpdateManyWithWhereWithoutFieldStaffInput | Prisma.ProjectLogUpdateManyWithWhereWithoutFieldStaffInput[];
    deleteMany?: Prisma.ProjectLogScalarWhereInput | Prisma.ProjectLogScalarWhereInput[];
};
export type ProjectLogUncheckedUpdateManyWithoutFieldStaffNestedInput = {
    create?: Prisma.XOR<Prisma.ProjectLogCreateWithoutFieldStaffInput, Prisma.ProjectLogUncheckedCreateWithoutFieldStaffInput> | Prisma.ProjectLogCreateWithoutFieldStaffInput[] | Prisma.ProjectLogUncheckedCreateWithoutFieldStaffInput[];
    connectOrCreate?: Prisma.ProjectLogCreateOrConnectWithoutFieldStaffInput | Prisma.ProjectLogCreateOrConnectWithoutFieldStaffInput[];
    upsert?: Prisma.ProjectLogUpsertWithWhereUniqueWithoutFieldStaffInput | Prisma.ProjectLogUpsertWithWhereUniqueWithoutFieldStaffInput[];
    createMany?: Prisma.ProjectLogCreateManyFieldStaffInputEnvelope;
    set?: Prisma.ProjectLogWhereUniqueInput | Prisma.ProjectLogWhereUniqueInput[];
    disconnect?: Prisma.ProjectLogWhereUniqueInput | Prisma.ProjectLogWhereUniqueInput[];
    delete?: Prisma.ProjectLogWhereUniqueInput | Prisma.ProjectLogWhereUniqueInput[];
    connect?: Prisma.ProjectLogWhereUniqueInput | Prisma.ProjectLogWhereUniqueInput[];
    update?: Prisma.ProjectLogUpdateWithWhereUniqueWithoutFieldStaffInput | Prisma.ProjectLogUpdateWithWhereUniqueWithoutFieldStaffInput[];
    updateMany?: Prisma.ProjectLogUpdateManyWithWhereWithoutFieldStaffInput | Prisma.ProjectLogUpdateManyWithWhereWithoutFieldStaffInput[];
    deleteMany?: Prisma.ProjectLogScalarWhereInput | Prisma.ProjectLogScalarWhereInput[];
};
export type ProjectLogCreateNestedManyWithoutProjectInput = {
    create?: Prisma.XOR<Prisma.ProjectLogCreateWithoutProjectInput, Prisma.ProjectLogUncheckedCreateWithoutProjectInput> | Prisma.ProjectLogCreateWithoutProjectInput[] | Prisma.ProjectLogUncheckedCreateWithoutProjectInput[];
    connectOrCreate?: Prisma.ProjectLogCreateOrConnectWithoutProjectInput | Prisma.ProjectLogCreateOrConnectWithoutProjectInput[];
    createMany?: Prisma.ProjectLogCreateManyProjectInputEnvelope;
    connect?: Prisma.ProjectLogWhereUniqueInput | Prisma.ProjectLogWhereUniqueInput[];
};
export type ProjectLogUncheckedCreateNestedManyWithoutProjectInput = {
    create?: Prisma.XOR<Prisma.ProjectLogCreateWithoutProjectInput, Prisma.ProjectLogUncheckedCreateWithoutProjectInput> | Prisma.ProjectLogCreateWithoutProjectInput[] | Prisma.ProjectLogUncheckedCreateWithoutProjectInput[];
    connectOrCreate?: Prisma.ProjectLogCreateOrConnectWithoutProjectInput | Prisma.ProjectLogCreateOrConnectWithoutProjectInput[];
    createMany?: Prisma.ProjectLogCreateManyProjectInputEnvelope;
    connect?: Prisma.ProjectLogWhereUniqueInput | Prisma.ProjectLogWhereUniqueInput[];
};
export type ProjectLogUpdateManyWithoutProjectNestedInput = {
    create?: Prisma.XOR<Prisma.ProjectLogCreateWithoutProjectInput, Prisma.ProjectLogUncheckedCreateWithoutProjectInput> | Prisma.ProjectLogCreateWithoutProjectInput[] | Prisma.ProjectLogUncheckedCreateWithoutProjectInput[];
    connectOrCreate?: Prisma.ProjectLogCreateOrConnectWithoutProjectInput | Prisma.ProjectLogCreateOrConnectWithoutProjectInput[];
    upsert?: Prisma.ProjectLogUpsertWithWhereUniqueWithoutProjectInput | Prisma.ProjectLogUpsertWithWhereUniqueWithoutProjectInput[];
    createMany?: Prisma.ProjectLogCreateManyProjectInputEnvelope;
    set?: Prisma.ProjectLogWhereUniqueInput | Prisma.ProjectLogWhereUniqueInput[];
    disconnect?: Prisma.ProjectLogWhereUniqueInput | Prisma.ProjectLogWhereUniqueInput[];
    delete?: Prisma.ProjectLogWhereUniqueInput | Prisma.ProjectLogWhereUniqueInput[];
    connect?: Prisma.ProjectLogWhereUniqueInput | Prisma.ProjectLogWhereUniqueInput[];
    update?: Prisma.ProjectLogUpdateWithWhereUniqueWithoutProjectInput | Prisma.ProjectLogUpdateWithWhereUniqueWithoutProjectInput[];
    updateMany?: Prisma.ProjectLogUpdateManyWithWhereWithoutProjectInput | Prisma.ProjectLogUpdateManyWithWhereWithoutProjectInput[];
    deleteMany?: Prisma.ProjectLogScalarWhereInput | Prisma.ProjectLogScalarWhereInput[];
};
export type ProjectLogUncheckedUpdateManyWithoutProjectNestedInput = {
    create?: Prisma.XOR<Prisma.ProjectLogCreateWithoutProjectInput, Prisma.ProjectLogUncheckedCreateWithoutProjectInput> | Prisma.ProjectLogCreateWithoutProjectInput[] | Prisma.ProjectLogUncheckedCreateWithoutProjectInput[];
    connectOrCreate?: Prisma.ProjectLogCreateOrConnectWithoutProjectInput | Prisma.ProjectLogCreateOrConnectWithoutProjectInput[];
    upsert?: Prisma.ProjectLogUpsertWithWhereUniqueWithoutProjectInput | Prisma.ProjectLogUpsertWithWhereUniqueWithoutProjectInput[];
    createMany?: Prisma.ProjectLogCreateManyProjectInputEnvelope;
    set?: Prisma.ProjectLogWhereUniqueInput | Prisma.ProjectLogWhereUniqueInput[];
    disconnect?: Prisma.ProjectLogWhereUniqueInput | Prisma.ProjectLogWhereUniqueInput[];
    delete?: Prisma.ProjectLogWhereUniqueInput | Prisma.ProjectLogWhereUniqueInput[];
    connect?: Prisma.ProjectLogWhereUniqueInput | Prisma.ProjectLogWhereUniqueInput[];
    update?: Prisma.ProjectLogUpdateWithWhereUniqueWithoutProjectInput | Prisma.ProjectLogUpdateWithWhereUniqueWithoutProjectInput[];
    updateMany?: Prisma.ProjectLogUpdateManyWithWhereWithoutProjectInput | Prisma.ProjectLogUpdateManyWithWhereWithoutProjectInput[];
    deleteMany?: Prisma.ProjectLogScalarWhereInput | Prisma.ProjectLogScalarWhereInput[];
};
export type ProjectLogCreateWithoutFieldStaffInput = {
    id?: string;
    progressPercent: number;
    notes: string;
    beforePhotoUrl?: string | null;
    photoUrl?: string | null;
    createdAt?: Date | string;
    project: Prisma.ProjectCreateNestedOneWithoutLogsInput;
};
export type ProjectLogUncheckedCreateWithoutFieldStaffInput = {
    id?: string;
    projectId: string;
    progressPercent: number;
    notes: string;
    beforePhotoUrl?: string | null;
    photoUrl?: string | null;
    createdAt?: Date | string;
};
export type ProjectLogCreateOrConnectWithoutFieldStaffInput = {
    where: Prisma.ProjectLogWhereUniqueInput;
    create: Prisma.XOR<Prisma.ProjectLogCreateWithoutFieldStaffInput, Prisma.ProjectLogUncheckedCreateWithoutFieldStaffInput>;
};
export type ProjectLogCreateManyFieldStaffInputEnvelope = {
    data: Prisma.ProjectLogCreateManyFieldStaffInput | Prisma.ProjectLogCreateManyFieldStaffInput[];
    skipDuplicates?: boolean;
};
export type ProjectLogUpsertWithWhereUniqueWithoutFieldStaffInput = {
    where: Prisma.ProjectLogWhereUniqueInput;
    update: Prisma.XOR<Prisma.ProjectLogUpdateWithoutFieldStaffInput, Prisma.ProjectLogUncheckedUpdateWithoutFieldStaffInput>;
    create: Prisma.XOR<Prisma.ProjectLogCreateWithoutFieldStaffInput, Prisma.ProjectLogUncheckedCreateWithoutFieldStaffInput>;
};
export type ProjectLogUpdateWithWhereUniqueWithoutFieldStaffInput = {
    where: Prisma.ProjectLogWhereUniqueInput;
    data: Prisma.XOR<Prisma.ProjectLogUpdateWithoutFieldStaffInput, Prisma.ProjectLogUncheckedUpdateWithoutFieldStaffInput>;
};
export type ProjectLogUpdateManyWithWhereWithoutFieldStaffInput = {
    where: Prisma.ProjectLogScalarWhereInput;
    data: Prisma.XOR<Prisma.ProjectLogUpdateManyMutationInput, Prisma.ProjectLogUncheckedUpdateManyWithoutFieldStaffInput>;
};
export type ProjectLogScalarWhereInput = {
    AND?: Prisma.ProjectLogScalarWhereInput | Prisma.ProjectLogScalarWhereInput[];
    OR?: Prisma.ProjectLogScalarWhereInput[];
    NOT?: Prisma.ProjectLogScalarWhereInput | Prisma.ProjectLogScalarWhereInput[];
    id?: Prisma.StringFilter<"ProjectLog"> | string;
    projectId?: Prisma.StringFilter<"ProjectLog"> | string;
    fieldStaffId?: Prisma.StringFilter<"ProjectLog"> | string;
    progressPercent?: Prisma.IntFilter<"ProjectLog"> | number;
    notes?: Prisma.StringFilter<"ProjectLog"> | string;
    beforePhotoUrl?: Prisma.StringNullableFilter<"ProjectLog"> | string | null;
    photoUrl?: Prisma.StringNullableFilter<"ProjectLog"> | string | null;
    createdAt?: Prisma.DateTimeFilter<"ProjectLog"> | Date | string;
};
export type ProjectLogCreateWithoutProjectInput = {
    id?: string;
    progressPercent: number;
    notes: string;
    beforePhotoUrl?: string | null;
    photoUrl?: string | null;
    createdAt?: Date | string;
    fieldStaff: Prisma.UserCreateNestedOneWithoutProjectLogsInput;
};
export type ProjectLogUncheckedCreateWithoutProjectInput = {
    id?: string;
    fieldStaffId: string;
    progressPercent: number;
    notes: string;
    beforePhotoUrl?: string | null;
    photoUrl?: string | null;
    createdAt?: Date | string;
};
export type ProjectLogCreateOrConnectWithoutProjectInput = {
    where: Prisma.ProjectLogWhereUniqueInput;
    create: Prisma.XOR<Prisma.ProjectLogCreateWithoutProjectInput, Prisma.ProjectLogUncheckedCreateWithoutProjectInput>;
};
export type ProjectLogCreateManyProjectInputEnvelope = {
    data: Prisma.ProjectLogCreateManyProjectInput | Prisma.ProjectLogCreateManyProjectInput[];
    skipDuplicates?: boolean;
};
export type ProjectLogUpsertWithWhereUniqueWithoutProjectInput = {
    where: Prisma.ProjectLogWhereUniqueInput;
    update: Prisma.XOR<Prisma.ProjectLogUpdateWithoutProjectInput, Prisma.ProjectLogUncheckedUpdateWithoutProjectInput>;
    create: Prisma.XOR<Prisma.ProjectLogCreateWithoutProjectInput, Prisma.ProjectLogUncheckedCreateWithoutProjectInput>;
};
export type ProjectLogUpdateWithWhereUniqueWithoutProjectInput = {
    where: Prisma.ProjectLogWhereUniqueInput;
    data: Prisma.XOR<Prisma.ProjectLogUpdateWithoutProjectInput, Prisma.ProjectLogUncheckedUpdateWithoutProjectInput>;
};
export type ProjectLogUpdateManyWithWhereWithoutProjectInput = {
    where: Prisma.ProjectLogScalarWhereInput;
    data: Prisma.XOR<Prisma.ProjectLogUpdateManyMutationInput, Prisma.ProjectLogUncheckedUpdateManyWithoutProjectInput>;
};
export type ProjectLogCreateManyFieldStaffInput = {
    id?: string;
    projectId: string;
    progressPercent: number;
    notes: string;
    beforePhotoUrl?: string | null;
    photoUrl?: string | null;
    createdAt?: Date | string;
};
export type ProjectLogUpdateWithoutFieldStaffInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    progressPercent?: Prisma.IntFieldUpdateOperationsInput | number;
    notes?: Prisma.StringFieldUpdateOperationsInput | string;
    beforePhotoUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    photoUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    project?: Prisma.ProjectUpdateOneRequiredWithoutLogsNestedInput;
};
export type ProjectLogUncheckedUpdateWithoutFieldStaffInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    projectId?: Prisma.StringFieldUpdateOperationsInput | string;
    progressPercent?: Prisma.IntFieldUpdateOperationsInput | number;
    notes?: Prisma.StringFieldUpdateOperationsInput | string;
    beforePhotoUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    photoUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ProjectLogUncheckedUpdateManyWithoutFieldStaffInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    projectId?: Prisma.StringFieldUpdateOperationsInput | string;
    progressPercent?: Prisma.IntFieldUpdateOperationsInput | number;
    notes?: Prisma.StringFieldUpdateOperationsInput | string;
    beforePhotoUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    photoUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ProjectLogCreateManyProjectInput = {
    id?: string;
    fieldStaffId: string;
    progressPercent: number;
    notes: string;
    beforePhotoUrl?: string | null;
    photoUrl?: string | null;
    createdAt?: Date | string;
};
export type ProjectLogUpdateWithoutProjectInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    progressPercent?: Prisma.IntFieldUpdateOperationsInput | number;
    notes?: Prisma.StringFieldUpdateOperationsInput | string;
    beforePhotoUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    photoUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    fieldStaff?: Prisma.UserUpdateOneRequiredWithoutProjectLogsNestedInput;
};
export type ProjectLogUncheckedUpdateWithoutProjectInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    fieldStaffId?: Prisma.StringFieldUpdateOperationsInput | string;
    progressPercent?: Prisma.IntFieldUpdateOperationsInput | number;
    notes?: Prisma.StringFieldUpdateOperationsInput | string;
    beforePhotoUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    photoUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ProjectLogUncheckedUpdateManyWithoutProjectInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    fieldStaffId?: Prisma.StringFieldUpdateOperationsInput | string;
    progressPercent?: Prisma.IntFieldUpdateOperationsInput | number;
    notes?: Prisma.StringFieldUpdateOperationsInput | string;
    beforePhotoUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    photoUrl?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ProjectLogSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    projectId?: boolean;
    fieldStaffId?: boolean;
    progressPercent?: boolean;
    notes?: boolean;
    beforePhotoUrl?: boolean;
    photoUrl?: boolean;
    createdAt?: boolean;
    project?: boolean | Prisma.ProjectDefaultArgs<ExtArgs>;
    fieldStaff?: boolean | Prisma.UserDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["projectLog"]>;
export type ProjectLogSelectCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    projectId?: boolean;
    fieldStaffId?: boolean;
    progressPercent?: boolean;
    notes?: boolean;
    beforePhotoUrl?: boolean;
    photoUrl?: boolean;
    createdAt?: boolean;
    project?: boolean | Prisma.ProjectDefaultArgs<ExtArgs>;
    fieldStaff?: boolean | Prisma.UserDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["projectLog"]>;
export type ProjectLogSelectUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    projectId?: boolean;
    fieldStaffId?: boolean;
    progressPercent?: boolean;
    notes?: boolean;
    beforePhotoUrl?: boolean;
    photoUrl?: boolean;
    createdAt?: boolean;
    project?: boolean | Prisma.ProjectDefaultArgs<ExtArgs>;
    fieldStaff?: boolean | Prisma.UserDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["projectLog"]>;
export type ProjectLogSelectScalar = {
    id?: boolean;
    projectId?: boolean;
    fieldStaffId?: boolean;
    progressPercent?: boolean;
    notes?: boolean;
    beforePhotoUrl?: boolean;
    photoUrl?: boolean;
    createdAt?: boolean;
};
export type ProjectLogOmit<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetOmit<"id" | "projectId" | "fieldStaffId" | "progressPercent" | "notes" | "beforePhotoUrl" | "photoUrl" | "createdAt", ExtArgs["result"]["projectLog"]>;
export type ProjectLogInclude<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    project?: boolean | Prisma.ProjectDefaultArgs<ExtArgs>;
    fieldStaff?: boolean | Prisma.UserDefaultArgs<ExtArgs>;
};
export type ProjectLogIncludeCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    project?: boolean | Prisma.ProjectDefaultArgs<ExtArgs>;
    fieldStaff?: boolean | Prisma.UserDefaultArgs<ExtArgs>;
};
export type ProjectLogIncludeUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    project?: boolean | Prisma.ProjectDefaultArgs<ExtArgs>;
    fieldStaff?: boolean | Prisma.UserDefaultArgs<ExtArgs>;
};
export type $ProjectLogPayload<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    name: "ProjectLog";
    objects: {
        project: Prisma.$ProjectPayload<ExtArgs>;
        fieldStaff: Prisma.$UserPayload<ExtArgs>;
    };
    scalars: runtime.Types.Extensions.GetPayloadResult<{
        id: string;
        projectId: string;
        fieldStaffId: string;
        progressPercent: number;
        notes: string;
        beforePhotoUrl: string | null;
        photoUrl: string | null;
        createdAt: Date;
    }, ExtArgs["result"]["projectLog"]>;
    composites: {};
};
export type ProjectLogGetPayload<S extends boolean | null | undefined | ProjectLogDefaultArgs> = runtime.Types.Result.GetResult<Prisma.$ProjectLogPayload, S>;
export type ProjectLogCountArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = Omit<ProjectLogFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
    select?: ProjectLogCountAggregateInputType | true;
};
export interface ProjectLogDelegate<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['model']['ProjectLog'];
        meta: {
            name: 'ProjectLog';
        };
    };
    findUnique<T extends ProjectLogFindUniqueArgs>(args: Prisma.SelectSubset<T, ProjectLogFindUniqueArgs<ExtArgs>>): Prisma.Prisma__ProjectLogClient<runtime.Types.Result.GetResult<Prisma.$ProjectLogPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findUniqueOrThrow<T extends ProjectLogFindUniqueOrThrowArgs>(args: Prisma.SelectSubset<T, ProjectLogFindUniqueOrThrowArgs<ExtArgs>>): Prisma.Prisma__ProjectLogClient<runtime.Types.Result.GetResult<Prisma.$ProjectLogPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findFirst<T extends ProjectLogFindFirstArgs>(args?: Prisma.SelectSubset<T, ProjectLogFindFirstArgs<ExtArgs>>): Prisma.Prisma__ProjectLogClient<runtime.Types.Result.GetResult<Prisma.$ProjectLogPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findFirstOrThrow<T extends ProjectLogFindFirstOrThrowArgs>(args?: Prisma.SelectSubset<T, ProjectLogFindFirstOrThrowArgs<ExtArgs>>): Prisma.Prisma__ProjectLogClient<runtime.Types.Result.GetResult<Prisma.$ProjectLogPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findMany<T extends ProjectLogFindManyArgs>(args?: Prisma.SelectSubset<T, ProjectLogFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ProjectLogPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>;
    create<T extends ProjectLogCreateArgs>(args: Prisma.SelectSubset<T, ProjectLogCreateArgs<ExtArgs>>): Prisma.Prisma__ProjectLogClient<runtime.Types.Result.GetResult<Prisma.$ProjectLogPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    createMany<T extends ProjectLogCreateManyArgs>(args?: Prisma.SelectSubset<T, ProjectLogCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    createManyAndReturn<T extends ProjectLogCreateManyAndReturnArgs>(args?: Prisma.SelectSubset<T, ProjectLogCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ProjectLogPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>;
    delete<T extends ProjectLogDeleteArgs>(args: Prisma.SelectSubset<T, ProjectLogDeleteArgs<ExtArgs>>): Prisma.Prisma__ProjectLogClient<runtime.Types.Result.GetResult<Prisma.$ProjectLogPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    update<T extends ProjectLogUpdateArgs>(args: Prisma.SelectSubset<T, ProjectLogUpdateArgs<ExtArgs>>): Prisma.Prisma__ProjectLogClient<runtime.Types.Result.GetResult<Prisma.$ProjectLogPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    deleteMany<T extends ProjectLogDeleteManyArgs>(args?: Prisma.SelectSubset<T, ProjectLogDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateMany<T extends ProjectLogUpdateManyArgs>(args: Prisma.SelectSubset<T, ProjectLogUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateManyAndReturn<T extends ProjectLogUpdateManyAndReturnArgs>(args: Prisma.SelectSubset<T, ProjectLogUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ProjectLogPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>;
    upsert<T extends ProjectLogUpsertArgs>(args: Prisma.SelectSubset<T, ProjectLogUpsertArgs<ExtArgs>>): Prisma.Prisma__ProjectLogClient<runtime.Types.Result.GetResult<Prisma.$ProjectLogPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    count<T extends ProjectLogCountArgs>(args?: Prisma.Subset<T, ProjectLogCountArgs>): Prisma.PrismaPromise<T extends runtime.Types.Utils.Record<'select', any> ? T['select'] extends true ? number : Prisma.GetScalarType<T['select'], ProjectLogCountAggregateOutputType> : number>;
    aggregate<T extends ProjectLogAggregateArgs>(args: Prisma.Subset<T, ProjectLogAggregateArgs>): Prisma.PrismaPromise<GetProjectLogAggregateType<T>>;
    groupBy<T extends ProjectLogGroupByArgs, HasSelectOrTake extends Prisma.Or<Prisma.Extends<'skip', Prisma.Keys<T>>, Prisma.Extends<'take', Prisma.Keys<T>>>, OrderByArg extends Prisma.True extends HasSelectOrTake ? {
        orderBy: ProjectLogGroupByArgs['orderBy'];
    } : {
        orderBy?: ProjectLogGroupByArgs['orderBy'];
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
    }[OrderFields]>(args: Prisma.SubsetIntersection<T, ProjectLogGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetProjectLogGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    readonly fields: ProjectLogFieldRefs;
}
export interface Prisma__ProjectLogClient<T, Null = never, ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    project<T extends Prisma.ProjectDefaultArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.ProjectDefaultArgs<ExtArgs>>): Prisma.Prisma__ProjectClient<runtime.Types.Result.GetResult<Prisma.$ProjectPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>;
    fieldStaff<T extends Prisma.UserDefaultArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.UserDefaultArgs<ExtArgs>>): Prisma.Prisma__UserClient<runtime.Types.Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>;
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): runtime.Types.Utils.JsPromise<TResult1 | TResult2>;
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): runtime.Types.Utils.JsPromise<T | TResult>;
    finally(onfinally?: (() => void) | undefined | null): runtime.Types.Utils.JsPromise<T>;
}
export interface ProjectLogFieldRefs {
    readonly id: Prisma.FieldRef<"ProjectLog", 'String'>;
    readonly projectId: Prisma.FieldRef<"ProjectLog", 'String'>;
    readonly fieldStaffId: Prisma.FieldRef<"ProjectLog", 'String'>;
    readonly progressPercent: Prisma.FieldRef<"ProjectLog", 'Int'>;
    readonly notes: Prisma.FieldRef<"ProjectLog", 'String'>;
    readonly beforePhotoUrl: Prisma.FieldRef<"ProjectLog", 'String'>;
    readonly photoUrl: Prisma.FieldRef<"ProjectLog", 'String'>;
    readonly createdAt: Prisma.FieldRef<"ProjectLog", 'DateTime'>;
}
export type ProjectLogFindUniqueArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProjectLogSelect<ExtArgs> | null;
    omit?: Prisma.ProjectLogOmit<ExtArgs> | null;
    include?: Prisma.ProjectLogInclude<ExtArgs> | null;
    where: Prisma.ProjectLogWhereUniqueInput;
};
export type ProjectLogFindUniqueOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProjectLogSelect<ExtArgs> | null;
    omit?: Prisma.ProjectLogOmit<ExtArgs> | null;
    include?: Prisma.ProjectLogInclude<ExtArgs> | null;
    where: Prisma.ProjectLogWhereUniqueInput;
};
export type ProjectLogFindFirstArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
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
export type ProjectLogFindFirstOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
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
export type ProjectLogFindManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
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
export type ProjectLogCreateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProjectLogSelect<ExtArgs> | null;
    omit?: Prisma.ProjectLogOmit<ExtArgs> | null;
    include?: Prisma.ProjectLogInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.ProjectLogCreateInput, Prisma.ProjectLogUncheckedCreateInput>;
};
export type ProjectLogCreateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.ProjectLogCreateManyInput | Prisma.ProjectLogCreateManyInput[];
    skipDuplicates?: boolean;
};
export type ProjectLogCreateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProjectLogSelectCreateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.ProjectLogOmit<ExtArgs> | null;
    data: Prisma.ProjectLogCreateManyInput | Prisma.ProjectLogCreateManyInput[];
    skipDuplicates?: boolean;
    include?: Prisma.ProjectLogIncludeCreateManyAndReturn<ExtArgs> | null;
};
export type ProjectLogUpdateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProjectLogSelect<ExtArgs> | null;
    omit?: Prisma.ProjectLogOmit<ExtArgs> | null;
    include?: Prisma.ProjectLogInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.ProjectLogUpdateInput, Prisma.ProjectLogUncheckedUpdateInput>;
    where: Prisma.ProjectLogWhereUniqueInput;
};
export type ProjectLogUpdateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.XOR<Prisma.ProjectLogUpdateManyMutationInput, Prisma.ProjectLogUncheckedUpdateManyInput>;
    where?: Prisma.ProjectLogWhereInput;
    limit?: number;
};
export type ProjectLogUpdateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProjectLogSelectUpdateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.ProjectLogOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.ProjectLogUpdateManyMutationInput, Prisma.ProjectLogUncheckedUpdateManyInput>;
    where?: Prisma.ProjectLogWhereInput;
    limit?: number;
    include?: Prisma.ProjectLogIncludeUpdateManyAndReturn<ExtArgs> | null;
};
export type ProjectLogUpsertArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProjectLogSelect<ExtArgs> | null;
    omit?: Prisma.ProjectLogOmit<ExtArgs> | null;
    include?: Prisma.ProjectLogInclude<ExtArgs> | null;
    where: Prisma.ProjectLogWhereUniqueInput;
    create: Prisma.XOR<Prisma.ProjectLogCreateInput, Prisma.ProjectLogUncheckedCreateInput>;
    update: Prisma.XOR<Prisma.ProjectLogUpdateInput, Prisma.ProjectLogUncheckedUpdateInput>;
};
export type ProjectLogDeleteArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProjectLogSelect<ExtArgs> | null;
    omit?: Prisma.ProjectLogOmit<ExtArgs> | null;
    include?: Prisma.ProjectLogInclude<ExtArgs> | null;
    where: Prisma.ProjectLogWhereUniqueInput;
};
export type ProjectLogDeleteManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ProjectLogWhereInput;
    limit?: number;
};
export type ProjectLogDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ProjectLogSelect<ExtArgs> | null;
    omit?: Prisma.ProjectLogOmit<ExtArgs> | null;
    include?: Prisma.ProjectLogInclude<ExtArgs> | null;
};

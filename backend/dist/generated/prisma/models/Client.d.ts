import type * as runtime from "@prisma/client/runtime/client";
import type * as $Enums from "../enums.js";
import type * as Prisma from "../internal/prismaNamespace.js";
export type ClientModel = runtime.Types.Result.DefaultSelection<Prisma.$ClientPayload>;
export type AggregateClient = {
    _count: ClientCountAggregateOutputType | null;
    _min: ClientMinAggregateOutputType | null;
    _max: ClientMaxAggregateOutputType | null;
};
export type ClientMinAggregateOutputType = {
    id: string | null;
    companyName: string | null;
    contactPerson: string | null;
    phone: string | null;
    email: string | null;
    address: string | null;
    type: $Enums.ClientType | null;
    assignedSalesId: string | null;
    createdAt: Date | null;
    updatedAt: Date | null;
};
export type ClientMaxAggregateOutputType = {
    id: string | null;
    companyName: string | null;
    contactPerson: string | null;
    phone: string | null;
    email: string | null;
    address: string | null;
    type: $Enums.ClientType | null;
    assignedSalesId: string | null;
    createdAt: Date | null;
    updatedAt: Date | null;
};
export type ClientCountAggregateOutputType = {
    id: number;
    companyName: number;
    contactPerson: number;
    phone: number;
    email: number;
    address: number;
    type: number;
    assignedSalesId: number;
    createdAt: number;
    updatedAt: number;
    _all: number;
};
export type ClientMinAggregateInputType = {
    id?: true;
    companyName?: true;
    contactPerson?: true;
    phone?: true;
    email?: true;
    address?: true;
    type?: true;
    assignedSalesId?: true;
    createdAt?: true;
    updatedAt?: true;
};
export type ClientMaxAggregateInputType = {
    id?: true;
    companyName?: true;
    contactPerson?: true;
    phone?: true;
    email?: true;
    address?: true;
    type?: true;
    assignedSalesId?: true;
    createdAt?: true;
    updatedAt?: true;
};
export type ClientCountAggregateInputType = {
    id?: true;
    companyName?: true;
    contactPerson?: true;
    phone?: true;
    email?: true;
    address?: true;
    type?: true;
    assignedSalesId?: true;
    createdAt?: true;
    updatedAt?: true;
    _all?: true;
};
export type ClientAggregateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ClientWhereInput;
    orderBy?: Prisma.ClientOrderByWithRelationInput | Prisma.ClientOrderByWithRelationInput[];
    cursor?: Prisma.ClientWhereUniqueInput;
    take?: number;
    skip?: number;
    _count?: true | ClientCountAggregateInputType;
    _min?: ClientMinAggregateInputType;
    _max?: ClientMaxAggregateInputType;
};
export type GetClientAggregateType<T extends ClientAggregateArgs> = {
    [P in keyof T & keyof AggregateClient]: P extends '_count' | 'count' ? T[P] extends true ? number : Prisma.GetScalarType<T[P], AggregateClient[P]> : Prisma.GetScalarType<T[P], AggregateClient[P]>;
};
export type ClientGroupByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ClientWhereInput;
    orderBy?: Prisma.ClientOrderByWithAggregationInput | Prisma.ClientOrderByWithAggregationInput[];
    by: Prisma.ClientScalarFieldEnum[] | Prisma.ClientScalarFieldEnum;
    having?: Prisma.ClientScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: ClientCountAggregateInputType | true;
    _min?: ClientMinAggregateInputType;
    _max?: ClientMaxAggregateInputType;
};
export type ClientGroupByOutputType = {
    id: string;
    companyName: string;
    contactPerson: string;
    phone: string;
    email: string | null;
    address: string | null;
    type: $Enums.ClientType;
    assignedSalesId: string;
    createdAt: Date;
    updatedAt: Date;
    _count: ClientCountAggregateOutputType | null;
    _min: ClientMinAggregateOutputType | null;
    _max: ClientMaxAggregateOutputType | null;
};
export type GetClientGroupByPayload<T extends ClientGroupByArgs> = Prisma.PrismaPromise<Array<Prisma.PickEnumerable<ClientGroupByOutputType, T['by']> & {
    [P in ((keyof T) & (keyof ClientGroupByOutputType))]: P extends '_count' ? T[P] extends boolean ? number : Prisma.GetScalarType<T[P], ClientGroupByOutputType[P]> : Prisma.GetScalarType<T[P], ClientGroupByOutputType[P]>;
}>>;
export type ClientWhereInput = {
    AND?: Prisma.ClientWhereInput | Prisma.ClientWhereInput[];
    OR?: Prisma.ClientWhereInput[];
    NOT?: Prisma.ClientWhereInput | Prisma.ClientWhereInput[];
    id?: Prisma.StringFilter<"Client"> | string;
    companyName?: Prisma.StringFilter<"Client"> | string;
    contactPerson?: Prisma.StringFilter<"Client"> | string;
    phone?: Prisma.StringFilter<"Client"> | string;
    email?: Prisma.StringNullableFilter<"Client"> | string | null;
    address?: Prisma.StringNullableFilter<"Client"> | string | null;
    type?: Prisma.EnumClientTypeFilter<"Client"> | $Enums.ClientType;
    assignedSalesId?: Prisma.StringFilter<"Client"> | string;
    createdAt?: Prisma.DateTimeFilter<"Client"> | Date | string;
    updatedAt?: Prisma.DateTimeFilter<"Client"> | Date | string;
    assignedSales?: Prisma.XOR<Prisma.UserScalarRelationFilter, Prisma.UserWhereInput>;
    quotations?: Prisma.QuotationListRelationFilter;
    contracts?: Prisma.ContractListRelationFilter;
    projects?: Prisma.ProjectListRelationFilter;
};
export type ClientOrderByWithRelationInput = {
    id?: Prisma.SortOrder;
    companyName?: Prisma.SortOrder;
    contactPerson?: Prisma.SortOrder;
    phone?: Prisma.SortOrder;
    email?: Prisma.SortOrderInput | Prisma.SortOrder;
    address?: Prisma.SortOrderInput | Prisma.SortOrder;
    type?: Prisma.SortOrder;
    assignedSalesId?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
    assignedSales?: Prisma.UserOrderByWithRelationInput;
    quotations?: Prisma.QuotationOrderByRelationAggregateInput;
    contracts?: Prisma.ContractOrderByRelationAggregateInput;
    projects?: Prisma.ProjectOrderByRelationAggregateInput;
};
export type ClientWhereUniqueInput = Prisma.AtLeast<{
    id?: string;
    AND?: Prisma.ClientWhereInput | Prisma.ClientWhereInput[];
    OR?: Prisma.ClientWhereInput[];
    NOT?: Prisma.ClientWhereInput | Prisma.ClientWhereInput[];
    companyName?: Prisma.StringFilter<"Client"> | string;
    contactPerson?: Prisma.StringFilter<"Client"> | string;
    phone?: Prisma.StringFilter<"Client"> | string;
    email?: Prisma.StringNullableFilter<"Client"> | string | null;
    address?: Prisma.StringNullableFilter<"Client"> | string | null;
    type?: Prisma.EnumClientTypeFilter<"Client"> | $Enums.ClientType;
    assignedSalesId?: Prisma.StringFilter<"Client"> | string;
    createdAt?: Prisma.DateTimeFilter<"Client"> | Date | string;
    updatedAt?: Prisma.DateTimeFilter<"Client"> | Date | string;
    assignedSales?: Prisma.XOR<Prisma.UserScalarRelationFilter, Prisma.UserWhereInput>;
    quotations?: Prisma.QuotationListRelationFilter;
    contracts?: Prisma.ContractListRelationFilter;
    projects?: Prisma.ProjectListRelationFilter;
}, "id">;
export type ClientOrderByWithAggregationInput = {
    id?: Prisma.SortOrder;
    companyName?: Prisma.SortOrder;
    contactPerson?: Prisma.SortOrder;
    phone?: Prisma.SortOrder;
    email?: Prisma.SortOrderInput | Prisma.SortOrder;
    address?: Prisma.SortOrderInput | Prisma.SortOrder;
    type?: Prisma.SortOrder;
    assignedSalesId?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
    _count?: Prisma.ClientCountOrderByAggregateInput;
    _max?: Prisma.ClientMaxOrderByAggregateInput;
    _min?: Prisma.ClientMinOrderByAggregateInput;
};
export type ClientScalarWhereWithAggregatesInput = {
    AND?: Prisma.ClientScalarWhereWithAggregatesInput | Prisma.ClientScalarWhereWithAggregatesInput[];
    OR?: Prisma.ClientScalarWhereWithAggregatesInput[];
    NOT?: Prisma.ClientScalarWhereWithAggregatesInput | Prisma.ClientScalarWhereWithAggregatesInput[];
    id?: Prisma.StringWithAggregatesFilter<"Client"> | string;
    companyName?: Prisma.StringWithAggregatesFilter<"Client"> | string;
    contactPerson?: Prisma.StringWithAggregatesFilter<"Client"> | string;
    phone?: Prisma.StringWithAggregatesFilter<"Client"> | string;
    email?: Prisma.StringNullableWithAggregatesFilter<"Client"> | string | null;
    address?: Prisma.StringNullableWithAggregatesFilter<"Client"> | string | null;
    type?: Prisma.EnumClientTypeWithAggregatesFilter<"Client"> | $Enums.ClientType;
    assignedSalesId?: Prisma.StringWithAggregatesFilter<"Client"> | string;
    createdAt?: Prisma.DateTimeWithAggregatesFilter<"Client"> | Date | string;
    updatedAt?: Prisma.DateTimeWithAggregatesFilter<"Client"> | Date | string;
};
export type ClientCreateInput = {
    id?: string;
    companyName: string;
    contactPerson: string;
    phone: string;
    email?: string | null;
    address?: string | null;
    type?: $Enums.ClientType;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    assignedSales: Prisma.UserCreateNestedOneWithoutAssignedClientsInput;
    quotations?: Prisma.QuotationCreateNestedManyWithoutClientInput;
    contracts?: Prisma.ContractCreateNestedManyWithoutClientInput;
    projects?: Prisma.ProjectCreateNestedManyWithoutClientInput;
};
export type ClientUncheckedCreateInput = {
    id?: string;
    companyName: string;
    contactPerson: string;
    phone: string;
    email?: string | null;
    address?: string | null;
    type?: $Enums.ClientType;
    assignedSalesId: string;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    quotations?: Prisma.QuotationUncheckedCreateNestedManyWithoutClientInput;
    contracts?: Prisma.ContractUncheckedCreateNestedManyWithoutClientInput;
    projects?: Prisma.ProjectUncheckedCreateNestedManyWithoutClientInput;
};
export type ClientUpdateInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    companyName?: Prisma.StringFieldUpdateOperationsInput | string;
    contactPerson?: Prisma.StringFieldUpdateOperationsInput | string;
    phone?: Prisma.StringFieldUpdateOperationsInput | string;
    email?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    address?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    type?: Prisma.EnumClientTypeFieldUpdateOperationsInput | $Enums.ClientType;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    assignedSales?: Prisma.UserUpdateOneRequiredWithoutAssignedClientsNestedInput;
    quotations?: Prisma.QuotationUpdateManyWithoutClientNestedInput;
    contracts?: Prisma.ContractUpdateManyWithoutClientNestedInput;
    projects?: Prisma.ProjectUpdateManyWithoutClientNestedInput;
};
export type ClientUncheckedUpdateInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    companyName?: Prisma.StringFieldUpdateOperationsInput | string;
    contactPerson?: Prisma.StringFieldUpdateOperationsInput | string;
    phone?: Prisma.StringFieldUpdateOperationsInput | string;
    email?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    address?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    type?: Prisma.EnumClientTypeFieldUpdateOperationsInput | $Enums.ClientType;
    assignedSalesId?: Prisma.StringFieldUpdateOperationsInput | string;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    quotations?: Prisma.QuotationUncheckedUpdateManyWithoutClientNestedInput;
    contracts?: Prisma.ContractUncheckedUpdateManyWithoutClientNestedInput;
    projects?: Prisma.ProjectUncheckedUpdateManyWithoutClientNestedInput;
};
export type ClientCreateManyInput = {
    id?: string;
    companyName: string;
    contactPerson: string;
    phone: string;
    email?: string | null;
    address?: string | null;
    type?: $Enums.ClientType;
    assignedSalesId: string;
    createdAt?: Date | string;
    updatedAt?: Date | string;
};
export type ClientUpdateManyMutationInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    companyName?: Prisma.StringFieldUpdateOperationsInput | string;
    contactPerson?: Prisma.StringFieldUpdateOperationsInput | string;
    phone?: Prisma.StringFieldUpdateOperationsInput | string;
    email?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    address?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    type?: Prisma.EnumClientTypeFieldUpdateOperationsInput | $Enums.ClientType;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ClientUncheckedUpdateManyInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    companyName?: Prisma.StringFieldUpdateOperationsInput | string;
    contactPerson?: Prisma.StringFieldUpdateOperationsInput | string;
    phone?: Prisma.StringFieldUpdateOperationsInput | string;
    email?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    address?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    type?: Prisma.EnumClientTypeFieldUpdateOperationsInput | $Enums.ClientType;
    assignedSalesId?: Prisma.StringFieldUpdateOperationsInput | string;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ClientListRelationFilter = {
    every?: Prisma.ClientWhereInput;
    some?: Prisma.ClientWhereInput;
    none?: Prisma.ClientWhereInput;
};
export type ClientOrderByRelationAggregateInput = {
    _count?: Prisma.SortOrder;
};
export type ClientCountOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    companyName?: Prisma.SortOrder;
    contactPerson?: Prisma.SortOrder;
    phone?: Prisma.SortOrder;
    email?: Prisma.SortOrder;
    address?: Prisma.SortOrder;
    type?: Prisma.SortOrder;
    assignedSalesId?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
};
export type ClientMaxOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    companyName?: Prisma.SortOrder;
    contactPerson?: Prisma.SortOrder;
    phone?: Prisma.SortOrder;
    email?: Prisma.SortOrder;
    address?: Prisma.SortOrder;
    type?: Prisma.SortOrder;
    assignedSalesId?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
};
export type ClientMinOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    companyName?: Prisma.SortOrder;
    contactPerson?: Prisma.SortOrder;
    phone?: Prisma.SortOrder;
    email?: Prisma.SortOrder;
    address?: Prisma.SortOrder;
    type?: Prisma.SortOrder;
    assignedSalesId?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
};
export type ClientScalarRelationFilter = {
    is?: Prisma.ClientWhereInput;
    isNot?: Prisma.ClientWhereInput;
};
export type ClientCreateNestedManyWithoutAssignedSalesInput = {
    create?: Prisma.XOR<Prisma.ClientCreateWithoutAssignedSalesInput, Prisma.ClientUncheckedCreateWithoutAssignedSalesInput> | Prisma.ClientCreateWithoutAssignedSalesInput[] | Prisma.ClientUncheckedCreateWithoutAssignedSalesInput[];
    connectOrCreate?: Prisma.ClientCreateOrConnectWithoutAssignedSalesInput | Prisma.ClientCreateOrConnectWithoutAssignedSalesInput[];
    createMany?: Prisma.ClientCreateManyAssignedSalesInputEnvelope;
    connect?: Prisma.ClientWhereUniqueInput | Prisma.ClientWhereUniqueInput[];
};
export type ClientUncheckedCreateNestedManyWithoutAssignedSalesInput = {
    create?: Prisma.XOR<Prisma.ClientCreateWithoutAssignedSalesInput, Prisma.ClientUncheckedCreateWithoutAssignedSalesInput> | Prisma.ClientCreateWithoutAssignedSalesInput[] | Prisma.ClientUncheckedCreateWithoutAssignedSalesInput[];
    connectOrCreate?: Prisma.ClientCreateOrConnectWithoutAssignedSalesInput | Prisma.ClientCreateOrConnectWithoutAssignedSalesInput[];
    createMany?: Prisma.ClientCreateManyAssignedSalesInputEnvelope;
    connect?: Prisma.ClientWhereUniqueInput | Prisma.ClientWhereUniqueInput[];
};
export type ClientUpdateManyWithoutAssignedSalesNestedInput = {
    create?: Prisma.XOR<Prisma.ClientCreateWithoutAssignedSalesInput, Prisma.ClientUncheckedCreateWithoutAssignedSalesInput> | Prisma.ClientCreateWithoutAssignedSalesInput[] | Prisma.ClientUncheckedCreateWithoutAssignedSalesInput[];
    connectOrCreate?: Prisma.ClientCreateOrConnectWithoutAssignedSalesInput | Prisma.ClientCreateOrConnectWithoutAssignedSalesInput[];
    upsert?: Prisma.ClientUpsertWithWhereUniqueWithoutAssignedSalesInput | Prisma.ClientUpsertWithWhereUniqueWithoutAssignedSalesInput[];
    createMany?: Prisma.ClientCreateManyAssignedSalesInputEnvelope;
    set?: Prisma.ClientWhereUniqueInput | Prisma.ClientWhereUniqueInput[];
    disconnect?: Prisma.ClientWhereUniqueInput | Prisma.ClientWhereUniqueInput[];
    delete?: Prisma.ClientWhereUniqueInput | Prisma.ClientWhereUniqueInput[];
    connect?: Prisma.ClientWhereUniqueInput | Prisma.ClientWhereUniqueInput[];
    update?: Prisma.ClientUpdateWithWhereUniqueWithoutAssignedSalesInput | Prisma.ClientUpdateWithWhereUniqueWithoutAssignedSalesInput[];
    updateMany?: Prisma.ClientUpdateManyWithWhereWithoutAssignedSalesInput | Prisma.ClientUpdateManyWithWhereWithoutAssignedSalesInput[];
    deleteMany?: Prisma.ClientScalarWhereInput | Prisma.ClientScalarWhereInput[];
};
export type ClientUncheckedUpdateManyWithoutAssignedSalesNestedInput = {
    create?: Prisma.XOR<Prisma.ClientCreateWithoutAssignedSalesInput, Prisma.ClientUncheckedCreateWithoutAssignedSalesInput> | Prisma.ClientCreateWithoutAssignedSalesInput[] | Prisma.ClientUncheckedCreateWithoutAssignedSalesInput[];
    connectOrCreate?: Prisma.ClientCreateOrConnectWithoutAssignedSalesInput | Prisma.ClientCreateOrConnectWithoutAssignedSalesInput[];
    upsert?: Prisma.ClientUpsertWithWhereUniqueWithoutAssignedSalesInput | Prisma.ClientUpsertWithWhereUniqueWithoutAssignedSalesInput[];
    createMany?: Prisma.ClientCreateManyAssignedSalesInputEnvelope;
    set?: Prisma.ClientWhereUniqueInput | Prisma.ClientWhereUniqueInput[];
    disconnect?: Prisma.ClientWhereUniqueInput | Prisma.ClientWhereUniqueInput[];
    delete?: Prisma.ClientWhereUniqueInput | Prisma.ClientWhereUniqueInput[];
    connect?: Prisma.ClientWhereUniqueInput | Prisma.ClientWhereUniqueInput[];
    update?: Prisma.ClientUpdateWithWhereUniqueWithoutAssignedSalesInput | Prisma.ClientUpdateWithWhereUniqueWithoutAssignedSalesInput[];
    updateMany?: Prisma.ClientUpdateManyWithWhereWithoutAssignedSalesInput | Prisma.ClientUpdateManyWithWhereWithoutAssignedSalesInput[];
    deleteMany?: Prisma.ClientScalarWhereInput | Prisma.ClientScalarWhereInput[];
};
export type NullableStringFieldUpdateOperationsInput = {
    set?: string | null;
};
export type EnumClientTypeFieldUpdateOperationsInput = {
    set?: $Enums.ClientType;
};
export type ClientCreateNestedOneWithoutQuotationsInput = {
    create?: Prisma.XOR<Prisma.ClientCreateWithoutQuotationsInput, Prisma.ClientUncheckedCreateWithoutQuotationsInput>;
    connectOrCreate?: Prisma.ClientCreateOrConnectWithoutQuotationsInput;
    connect?: Prisma.ClientWhereUniqueInput;
};
export type ClientUpdateOneRequiredWithoutQuotationsNestedInput = {
    create?: Prisma.XOR<Prisma.ClientCreateWithoutQuotationsInput, Prisma.ClientUncheckedCreateWithoutQuotationsInput>;
    connectOrCreate?: Prisma.ClientCreateOrConnectWithoutQuotationsInput;
    upsert?: Prisma.ClientUpsertWithoutQuotationsInput;
    connect?: Prisma.ClientWhereUniqueInput;
    update?: Prisma.XOR<Prisma.XOR<Prisma.ClientUpdateToOneWithWhereWithoutQuotationsInput, Prisma.ClientUpdateWithoutQuotationsInput>, Prisma.ClientUncheckedUpdateWithoutQuotationsInput>;
};
export type ClientCreateNestedOneWithoutContractsInput = {
    create?: Prisma.XOR<Prisma.ClientCreateWithoutContractsInput, Prisma.ClientUncheckedCreateWithoutContractsInput>;
    connectOrCreate?: Prisma.ClientCreateOrConnectWithoutContractsInput;
    connect?: Prisma.ClientWhereUniqueInput;
};
export type ClientUpdateOneRequiredWithoutContractsNestedInput = {
    create?: Prisma.XOR<Prisma.ClientCreateWithoutContractsInput, Prisma.ClientUncheckedCreateWithoutContractsInput>;
    connectOrCreate?: Prisma.ClientCreateOrConnectWithoutContractsInput;
    upsert?: Prisma.ClientUpsertWithoutContractsInput;
    connect?: Prisma.ClientWhereUniqueInput;
    update?: Prisma.XOR<Prisma.XOR<Prisma.ClientUpdateToOneWithWhereWithoutContractsInput, Prisma.ClientUpdateWithoutContractsInput>, Prisma.ClientUncheckedUpdateWithoutContractsInput>;
};
export type ClientCreateNestedOneWithoutProjectsInput = {
    create?: Prisma.XOR<Prisma.ClientCreateWithoutProjectsInput, Prisma.ClientUncheckedCreateWithoutProjectsInput>;
    connectOrCreate?: Prisma.ClientCreateOrConnectWithoutProjectsInput;
    connect?: Prisma.ClientWhereUniqueInput;
};
export type ClientUpdateOneRequiredWithoutProjectsNestedInput = {
    create?: Prisma.XOR<Prisma.ClientCreateWithoutProjectsInput, Prisma.ClientUncheckedCreateWithoutProjectsInput>;
    connectOrCreate?: Prisma.ClientCreateOrConnectWithoutProjectsInput;
    upsert?: Prisma.ClientUpsertWithoutProjectsInput;
    connect?: Prisma.ClientWhereUniqueInput;
    update?: Prisma.XOR<Prisma.XOR<Prisma.ClientUpdateToOneWithWhereWithoutProjectsInput, Prisma.ClientUpdateWithoutProjectsInput>, Prisma.ClientUncheckedUpdateWithoutProjectsInput>;
};
export type ClientCreateWithoutAssignedSalesInput = {
    id?: string;
    companyName: string;
    contactPerson: string;
    phone: string;
    email?: string | null;
    address?: string | null;
    type?: $Enums.ClientType;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    quotations?: Prisma.QuotationCreateNestedManyWithoutClientInput;
    contracts?: Prisma.ContractCreateNestedManyWithoutClientInput;
    projects?: Prisma.ProjectCreateNestedManyWithoutClientInput;
};
export type ClientUncheckedCreateWithoutAssignedSalesInput = {
    id?: string;
    companyName: string;
    contactPerson: string;
    phone: string;
    email?: string | null;
    address?: string | null;
    type?: $Enums.ClientType;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    quotations?: Prisma.QuotationUncheckedCreateNestedManyWithoutClientInput;
    contracts?: Prisma.ContractUncheckedCreateNestedManyWithoutClientInput;
    projects?: Prisma.ProjectUncheckedCreateNestedManyWithoutClientInput;
};
export type ClientCreateOrConnectWithoutAssignedSalesInput = {
    where: Prisma.ClientWhereUniqueInput;
    create: Prisma.XOR<Prisma.ClientCreateWithoutAssignedSalesInput, Prisma.ClientUncheckedCreateWithoutAssignedSalesInput>;
};
export type ClientCreateManyAssignedSalesInputEnvelope = {
    data: Prisma.ClientCreateManyAssignedSalesInput | Prisma.ClientCreateManyAssignedSalesInput[];
    skipDuplicates?: boolean;
};
export type ClientUpsertWithWhereUniqueWithoutAssignedSalesInput = {
    where: Prisma.ClientWhereUniqueInput;
    update: Prisma.XOR<Prisma.ClientUpdateWithoutAssignedSalesInput, Prisma.ClientUncheckedUpdateWithoutAssignedSalesInput>;
    create: Prisma.XOR<Prisma.ClientCreateWithoutAssignedSalesInput, Prisma.ClientUncheckedCreateWithoutAssignedSalesInput>;
};
export type ClientUpdateWithWhereUniqueWithoutAssignedSalesInput = {
    where: Prisma.ClientWhereUniqueInput;
    data: Prisma.XOR<Prisma.ClientUpdateWithoutAssignedSalesInput, Prisma.ClientUncheckedUpdateWithoutAssignedSalesInput>;
};
export type ClientUpdateManyWithWhereWithoutAssignedSalesInput = {
    where: Prisma.ClientScalarWhereInput;
    data: Prisma.XOR<Prisma.ClientUpdateManyMutationInput, Prisma.ClientUncheckedUpdateManyWithoutAssignedSalesInput>;
};
export type ClientScalarWhereInput = {
    AND?: Prisma.ClientScalarWhereInput | Prisma.ClientScalarWhereInput[];
    OR?: Prisma.ClientScalarWhereInput[];
    NOT?: Prisma.ClientScalarWhereInput | Prisma.ClientScalarWhereInput[];
    id?: Prisma.StringFilter<"Client"> | string;
    companyName?: Prisma.StringFilter<"Client"> | string;
    contactPerson?: Prisma.StringFilter<"Client"> | string;
    phone?: Prisma.StringFilter<"Client"> | string;
    email?: Prisma.StringNullableFilter<"Client"> | string | null;
    address?: Prisma.StringNullableFilter<"Client"> | string | null;
    type?: Prisma.EnumClientTypeFilter<"Client"> | $Enums.ClientType;
    assignedSalesId?: Prisma.StringFilter<"Client"> | string;
    createdAt?: Prisma.DateTimeFilter<"Client"> | Date | string;
    updatedAt?: Prisma.DateTimeFilter<"Client"> | Date | string;
};
export type ClientCreateWithoutQuotationsInput = {
    id?: string;
    companyName: string;
    contactPerson: string;
    phone: string;
    email?: string | null;
    address?: string | null;
    type?: $Enums.ClientType;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    assignedSales: Prisma.UserCreateNestedOneWithoutAssignedClientsInput;
    contracts?: Prisma.ContractCreateNestedManyWithoutClientInput;
    projects?: Prisma.ProjectCreateNestedManyWithoutClientInput;
};
export type ClientUncheckedCreateWithoutQuotationsInput = {
    id?: string;
    companyName: string;
    contactPerson: string;
    phone: string;
    email?: string | null;
    address?: string | null;
    type?: $Enums.ClientType;
    assignedSalesId: string;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    contracts?: Prisma.ContractUncheckedCreateNestedManyWithoutClientInput;
    projects?: Prisma.ProjectUncheckedCreateNestedManyWithoutClientInput;
};
export type ClientCreateOrConnectWithoutQuotationsInput = {
    where: Prisma.ClientWhereUniqueInput;
    create: Prisma.XOR<Prisma.ClientCreateWithoutQuotationsInput, Prisma.ClientUncheckedCreateWithoutQuotationsInput>;
};
export type ClientUpsertWithoutQuotationsInput = {
    update: Prisma.XOR<Prisma.ClientUpdateWithoutQuotationsInput, Prisma.ClientUncheckedUpdateWithoutQuotationsInput>;
    create: Prisma.XOR<Prisma.ClientCreateWithoutQuotationsInput, Prisma.ClientUncheckedCreateWithoutQuotationsInput>;
    where?: Prisma.ClientWhereInput;
};
export type ClientUpdateToOneWithWhereWithoutQuotationsInput = {
    where?: Prisma.ClientWhereInput;
    data: Prisma.XOR<Prisma.ClientUpdateWithoutQuotationsInput, Prisma.ClientUncheckedUpdateWithoutQuotationsInput>;
};
export type ClientUpdateWithoutQuotationsInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    companyName?: Prisma.StringFieldUpdateOperationsInput | string;
    contactPerson?: Prisma.StringFieldUpdateOperationsInput | string;
    phone?: Prisma.StringFieldUpdateOperationsInput | string;
    email?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    address?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    type?: Prisma.EnumClientTypeFieldUpdateOperationsInput | $Enums.ClientType;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    assignedSales?: Prisma.UserUpdateOneRequiredWithoutAssignedClientsNestedInput;
    contracts?: Prisma.ContractUpdateManyWithoutClientNestedInput;
    projects?: Prisma.ProjectUpdateManyWithoutClientNestedInput;
};
export type ClientUncheckedUpdateWithoutQuotationsInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    companyName?: Prisma.StringFieldUpdateOperationsInput | string;
    contactPerson?: Prisma.StringFieldUpdateOperationsInput | string;
    phone?: Prisma.StringFieldUpdateOperationsInput | string;
    email?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    address?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    type?: Prisma.EnumClientTypeFieldUpdateOperationsInput | $Enums.ClientType;
    assignedSalesId?: Prisma.StringFieldUpdateOperationsInput | string;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    contracts?: Prisma.ContractUncheckedUpdateManyWithoutClientNestedInput;
    projects?: Prisma.ProjectUncheckedUpdateManyWithoutClientNestedInput;
};
export type ClientCreateWithoutContractsInput = {
    id?: string;
    companyName: string;
    contactPerson: string;
    phone: string;
    email?: string | null;
    address?: string | null;
    type?: $Enums.ClientType;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    assignedSales: Prisma.UserCreateNestedOneWithoutAssignedClientsInput;
    quotations?: Prisma.QuotationCreateNestedManyWithoutClientInput;
    projects?: Prisma.ProjectCreateNestedManyWithoutClientInput;
};
export type ClientUncheckedCreateWithoutContractsInput = {
    id?: string;
    companyName: string;
    contactPerson: string;
    phone: string;
    email?: string | null;
    address?: string | null;
    type?: $Enums.ClientType;
    assignedSalesId: string;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    quotations?: Prisma.QuotationUncheckedCreateNestedManyWithoutClientInput;
    projects?: Prisma.ProjectUncheckedCreateNestedManyWithoutClientInput;
};
export type ClientCreateOrConnectWithoutContractsInput = {
    where: Prisma.ClientWhereUniqueInput;
    create: Prisma.XOR<Prisma.ClientCreateWithoutContractsInput, Prisma.ClientUncheckedCreateWithoutContractsInput>;
};
export type ClientUpsertWithoutContractsInput = {
    update: Prisma.XOR<Prisma.ClientUpdateWithoutContractsInput, Prisma.ClientUncheckedUpdateWithoutContractsInput>;
    create: Prisma.XOR<Prisma.ClientCreateWithoutContractsInput, Prisma.ClientUncheckedCreateWithoutContractsInput>;
    where?: Prisma.ClientWhereInput;
};
export type ClientUpdateToOneWithWhereWithoutContractsInput = {
    where?: Prisma.ClientWhereInput;
    data: Prisma.XOR<Prisma.ClientUpdateWithoutContractsInput, Prisma.ClientUncheckedUpdateWithoutContractsInput>;
};
export type ClientUpdateWithoutContractsInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    companyName?: Prisma.StringFieldUpdateOperationsInput | string;
    contactPerson?: Prisma.StringFieldUpdateOperationsInput | string;
    phone?: Prisma.StringFieldUpdateOperationsInput | string;
    email?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    address?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    type?: Prisma.EnumClientTypeFieldUpdateOperationsInput | $Enums.ClientType;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    assignedSales?: Prisma.UserUpdateOneRequiredWithoutAssignedClientsNestedInput;
    quotations?: Prisma.QuotationUpdateManyWithoutClientNestedInput;
    projects?: Prisma.ProjectUpdateManyWithoutClientNestedInput;
};
export type ClientUncheckedUpdateWithoutContractsInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    companyName?: Prisma.StringFieldUpdateOperationsInput | string;
    contactPerson?: Prisma.StringFieldUpdateOperationsInput | string;
    phone?: Prisma.StringFieldUpdateOperationsInput | string;
    email?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    address?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    type?: Prisma.EnumClientTypeFieldUpdateOperationsInput | $Enums.ClientType;
    assignedSalesId?: Prisma.StringFieldUpdateOperationsInput | string;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    quotations?: Prisma.QuotationUncheckedUpdateManyWithoutClientNestedInput;
    projects?: Prisma.ProjectUncheckedUpdateManyWithoutClientNestedInput;
};
export type ClientCreateWithoutProjectsInput = {
    id?: string;
    companyName: string;
    contactPerson: string;
    phone: string;
    email?: string | null;
    address?: string | null;
    type?: $Enums.ClientType;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    assignedSales: Prisma.UserCreateNestedOneWithoutAssignedClientsInput;
    quotations?: Prisma.QuotationCreateNestedManyWithoutClientInput;
    contracts?: Prisma.ContractCreateNestedManyWithoutClientInput;
};
export type ClientUncheckedCreateWithoutProjectsInput = {
    id?: string;
    companyName: string;
    contactPerson: string;
    phone: string;
    email?: string | null;
    address?: string | null;
    type?: $Enums.ClientType;
    assignedSalesId: string;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    quotations?: Prisma.QuotationUncheckedCreateNestedManyWithoutClientInput;
    contracts?: Prisma.ContractUncheckedCreateNestedManyWithoutClientInput;
};
export type ClientCreateOrConnectWithoutProjectsInput = {
    where: Prisma.ClientWhereUniqueInput;
    create: Prisma.XOR<Prisma.ClientCreateWithoutProjectsInput, Prisma.ClientUncheckedCreateWithoutProjectsInput>;
};
export type ClientUpsertWithoutProjectsInput = {
    update: Prisma.XOR<Prisma.ClientUpdateWithoutProjectsInput, Prisma.ClientUncheckedUpdateWithoutProjectsInput>;
    create: Prisma.XOR<Prisma.ClientCreateWithoutProjectsInput, Prisma.ClientUncheckedCreateWithoutProjectsInput>;
    where?: Prisma.ClientWhereInput;
};
export type ClientUpdateToOneWithWhereWithoutProjectsInput = {
    where?: Prisma.ClientWhereInput;
    data: Prisma.XOR<Prisma.ClientUpdateWithoutProjectsInput, Prisma.ClientUncheckedUpdateWithoutProjectsInput>;
};
export type ClientUpdateWithoutProjectsInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    companyName?: Prisma.StringFieldUpdateOperationsInput | string;
    contactPerson?: Prisma.StringFieldUpdateOperationsInput | string;
    phone?: Prisma.StringFieldUpdateOperationsInput | string;
    email?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    address?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    type?: Prisma.EnumClientTypeFieldUpdateOperationsInput | $Enums.ClientType;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    assignedSales?: Prisma.UserUpdateOneRequiredWithoutAssignedClientsNestedInput;
    quotations?: Prisma.QuotationUpdateManyWithoutClientNestedInput;
    contracts?: Prisma.ContractUpdateManyWithoutClientNestedInput;
};
export type ClientUncheckedUpdateWithoutProjectsInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    companyName?: Prisma.StringFieldUpdateOperationsInput | string;
    contactPerson?: Prisma.StringFieldUpdateOperationsInput | string;
    phone?: Prisma.StringFieldUpdateOperationsInput | string;
    email?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    address?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    type?: Prisma.EnumClientTypeFieldUpdateOperationsInput | $Enums.ClientType;
    assignedSalesId?: Prisma.StringFieldUpdateOperationsInput | string;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    quotations?: Prisma.QuotationUncheckedUpdateManyWithoutClientNestedInput;
    contracts?: Prisma.ContractUncheckedUpdateManyWithoutClientNestedInput;
};
export type ClientCreateManyAssignedSalesInput = {
    id?: string;
    companyName: string;
    contactPerson: string;
    phone: string;
    email?: string | null;
    address?: string | null;
    type?: $Enums.ClientType;
    createdAt?: Date | string;
    updatedAt?: Date | string;
};
export type ClientUpdateWithoutAssignedSalesInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    companyName?: Prisma.StringFieldUpdateOperationsInput | string;
    contactPerson?: Prisma.StringFieldUpdateOperationsInput | string;
    phone?: Prisma.StringFieldUpdateOperationsInput | string;
    email?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    address?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    type?: Prisma.EnumClientTypeFieldUpdateOperationsInput | $Enums.ClientType;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    quotations?: Prisma.QuotationUpdateManyWithoutClientNestedInput;
    contracts?: Prisma.ContractUpdateManyWithoutClientNestedInput;
    projects?: Prisma.ProjectUpdateManyWithoutClientNestedInput;
};
export type ClientUncheckedUpdateWithoutAssignedSalesInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    companyName?: Prisma.StringFieldUpdateOperationsInput | string;
    contactPerson?: Prisma.StringFieldUpdateOperationsInput | string;
    phone?: Prisma.StringFieldUpdateOperationsInput | string;
    email?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    address?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    type?: Prisma.EnumClientTypeFieldUpdateOperationsInput | $Enums.ClientType;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    quotations?: Prisma.QuotationUncheckedUpdateManyWithoutClientNestedInput;
    contracts?: Prisma.ContractUncheckedUpdateManyWithoutClientNestedInput;
    projects?: Prisma.ProjectUncheckedUpdateManyWithoutClientNestedInput;
};
export type ClientUncheckedUpdateManyWithoutAssignedSalesInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    companyName?: Prisma.StringFieldUpdateOperationsInput | string;
    contactPerson?: Prisma.StringFieldUpdateOperationsInput | string;
    phone?: Prisma.StringFieldUpdateOperationsInput | string;
    email?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    address?: Prisma.NullableStringFieldUpdateOperationsInput | string | null;
    type?: Prisma.EnumClientTypeFieldUpdateOperationsInput | $Enums.ClientType;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ClientCountOutputType = {
    quotations: number;
    contracts: number;
    projects: number;
};
export type ClientCountOutputTypeSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    quotations?: boolean | ClientCountOutputTypeCountQuotationsArgs;
    contracts?: boolean | ClientCountOutputTypeCountContractsArgs;
    projects?: boolean | ClientCountOutputTypeCountProjectsArgs;
};
export type ClientCountOutputTypeDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ClientCountOutputTypeSelect<ExtArgs> | null;
};
export type ClientCountOutputTypeCountQuotationsArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.QuotationWhereInput;
};
export type ClientCountOutputTypeCountContractsArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ContractWhereInput;
};
export type ClientCountOutputTypeCountProjectsArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ProjectWhereInput;
};
export type ClientSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    companyName?: boolean;
    contactPerson?: boolean;
    phone?: boolean;
    email?: boolean;
    address?: boolean;
    type?: boolean;
    assignedSalesId?: boolean;
    createdAt?: boolean;
    updatedAt?: boolean;
    assignedSales?: boolean | Prisma.UserDefaultArgs<ExtArgs>;
    quotations?: boolean | Prisma.Client$quotationsArgs<ExtArgs>;
    contracts?: boolean | Prisma.Client$contractsArgs<ExtArgs>;
    projects?: boolean | Prisma.Client$projectsArgs<ExtArgs>;
    _count?: boolean | Prisma.ClientCountOutputTypeDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["client"]>;
export type ClientSelectCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    companyName?: boolean;
    contactPerson?: boolean;
    phone?: boolean;
    email?: boolean;
    address?: boolean;
    type?: boolean;
    assignedSalesId?: boolean;
    createdAt?: boolean;
    updatedAt?: boolean;
    assignedSales?: boolean | Prisma.UserDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["client"]>;
export type ClientSelectUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    companyName?: boolean;
    contactPerson?: boolean;
    phone?: boolean;
    email?: boolean;
    address?: boolean;
    type?: boolean;
    assignedSalesId?: boolean;
    createdAt?: boolean;
    updatedAt?: boolean;
    assignedSales?: boolean | Prisma.UserDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["client"]>;
export type ClientSelectScalar = {
    id?: boolean;
    companyName?: boolean;
    contactPerson?: boolean;
    phone?: boolean;
    email?: boolean;
    address?: boolean;
    type?: boolean;
    assignedSalesId?: boolean;
    createdAt?: boolean;
    updatedAt?: boolean;
};
export type ClientOmit<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetOmit<"id" | "companyName" | "contactPerson" | "phone" | "email" | "address" | "type" | "assignedSalesId" | "createdAt" | "updatedAt", ExtArgs["result"]["client"]>;
export type ClientInclude<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    assignedSales?: boolean | Prisma.UserDefaultArgs<ExtArgs>;
    quotations?: boolean | Prisma.Client$quotationsArgs<ExtArgs>;
    contracts?: boolean | Prisma.Client$contractsArgs<ExtArgs>;
    projects?: boolean | Prisma.Client$projectsArgs<ExtArgs>;
    _count?: boolean | Prisma.ClientCountOutputTypeDefaultArgs<ExtArgs>;
};
export type ClientIncludeCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    assignedSales?: boolean | Prisma.UserDefaultArgs<ExtArgs>;
};
export type ClientIncludeUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    assignedSales?: boolean | Prisma.UserDefaultArgs<ExtArgs>;
};
export type $ClientPayload<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    name: "Client";
    objects: {
        assignedSales: Prisma.$UserPayload<ExtArgs>;
        quotations: Prisma.$QuotationPayload<ExtArgs>[];
        contracts: Prisma.$ContractPayload<ExtArgs>[];
        projects: Prisma.$ProjectPayload<ExtArgs>[];
    };
    scalars: runtime.Types.Extensions.GetPayloadResult<{
        id: string;
        companyName: string;
        contactPerson: string;
        phone: string;
        email: string | null;
        address: string | null;
        type: $Enums.ClientType;
        assignedSalesId: string;
        createdAt: Date;
        updatedAt: Date;
    }, ExtArgs["result"]["client"]>;
    composites: {};
};
export type ClientGetPayload<S extends boolean | null | undefined | ClientDefaultArgs> = runtime.Types.Result.GetResult<Prisma.$ClientPayload, S>;
export type ClientCountArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = Omit<ClientFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
    select?: ClientCountAggregateInputType | true;
};
export interface ClientDelegate<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['model']['Client'];
        meta: {
            name: 'Client';
        };
    };
    findUnique<T extends ClientFindUniqueArgs>(args: Prisma.SelectSubset<T, ClientFindUniqueArgs<ExtArgs>>): Prisma.Prisma__ClientClient<runtime.Types.Result.GetResult<Prisma.$ClientPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findUniqueOrThrow<T extends ClientFindUniqueOrThrowArgs>(args: Prisma.SelectSubset<T, ClientFindUniqueOrThrowArgs<ExtArgs>>): Prisma.Prisma__ClientClient<runtime.Types.Result.GetResult<Prisma.$ClientPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findFirst<T extends ClientFindFirstArgs>(args?: Prisma.SelectSubset<T, ClientFindFirstArgs<ExtArgs>>): Prisma.Prisma__ClientClient<runtime.Types.Result.GetResult<Prisma.$ClientPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    findFirstOrThrow<T extends ClientFindFirstOrThrowArgs>(args?: Prisma.SelectSubset<T, ClientFindFirstOrThrowArgs<ExtArgs>>): Prisma.Prisma__ClientClient<runtime.Types.Result.GetResult<Prisma.$ClientPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    findMany<T extends ClientFindManyArgs>(args?: Prisma.SelectSubset<T, ClientFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ClientPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>;
    create<T extends ClientCreateArgs>(args: Prisma.SelectSubset<T, ClientCreateArgs<ExtArgs>>): Prisma.Prisma__ClientClient<runtime.Types.Result.GetResult<Prisma.$ClientPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    createMany<T extends ClientCreateManyArgs>(args?: Prisma.SelectSubset<T, ClientCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    createManyAndReturn<T extends ClientCreateManyAndReturnArgs>(args?: Prisma.SelectSubset<T, ClientCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ClientPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>;
    delete<T extends ClientDeleteArgs>(args: Prisma.SelectSubset<T, ClientDeleteArgs<ExtArgs>>): Prisma.Prisma__ClientClient<runtime.Types.Result.GetResult<Prisma.$ClientPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    update<T extends ClientUpdateArgs>(args: Prisma.SelectSubset<T, ClientUpdateArgs<ExtArgs>>): Prisma.Prisma__ClientClient<runtime.Types.Result.GetResult<Prisma.$ClientPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    deleteMany<T extends ClientDeleteManyArgs>(args?: Prisma.SelectSubset<T, ClientDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateMany<T extends ClientUpdateManyArgs>(args: Prisma.SelectSubset<T, ClientUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    updateManyAndReturn<T extends ClientUpdateManyAndReturnArgs>(args: Prisma.SelectSubset<T, ClientUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ClientPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>;
    upsert<T extends ClientUpsertArgs>(args: Prisma.SelectSubset<T, ClientUpsertArgs<ExtArgs>>): Prisma.Prisma__ClientClient<runtime.Types.Result.GetResult<Prisma.$ClientPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    count<T extends ClientCountArgs>(args?: Prisma.Subset<T, ClientCountArgs>): Prisma.PrismaPromise<T extends runtime.Types.Utils.Record<'select', any> ? T['select'] extends true ? number : Prisma.GetScalarType<T['select'], ClientCountAggregateOutputType> : number>;
    aggregate<T extends ClientAggregateArgs>(args: Prisma.Subset<T, ClientAggregateArgs>): Prisma.PrismaPromise<GetClientAggregateType<T>>;
    groupBy<T extends ClientGroupByArgs, HasSelectOrTake extends Prisma.Or<Prisma.Extends<'skip', Prisma.Keys<T>>, Prisma.Extends<'take', Prisma.Keys<T>>>, OrderByArg extends Prisma.True extends HasSelectOrTake ? {
        orderBy: ClientGroupByArgs['orderBy'];
    } : {
        orderBy?: ClientGroupByArgs['orderBy'];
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
    }[OrderFields]>(args: Prisma.SubsetIntersection<T, ClientGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetClientGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    readonly fields: ClientFieldRefs;
}
export interface Prisma__ClientClient<T, Null = never, ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    assignedSales<T extends Prisma.UserDefaultArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.UserDefaultArgs<ExtArgs>>): Prisma.Prisma__UserClient<runtime.Types.Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>;
    quotations<T extends Prisma.Client$quotationsArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.Client$quotationsArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$QuotationPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>;
    contracts<T extends Prisma.Client$contractsArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.Client$contractsArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ContractPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>;
    projects<T extends Prisma.Client$projectsArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.Client$projectsArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ProjectPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>;
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): runtime.Types.Utils.JsPromise<TResult1 | TResult2>;
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): runtime.Types.Utils.JsPromise<T | TResult>;
    finally(onfinally?: (() => void) | undefined | null): runtime.Types.Utils.JsPromise<T>;
}
export interface ClientFieldRefs {
    readonly id: Prisma.FieldRef<"Client", 'String'>;
    readonly companyName: Prisma.FieldRef<"Client", 'String'>;
    readonly contactPerson: Prisma.FieldRef<"Client", 'String'>;
    readonly phone: Prisma.FieldRef<"Client", 'String'>;
    readonly email: Prisma.FieldRef<"Client", 'String'>;
    readonly address: Prisma.FieldRef<"Client", 'String'>;
    readonly type: Prisma.FieldRef<"Client", 'ClientType'>;
    readonly assignedSalesId: Prisma.FieldRef<"Client", 'String'>;
    readonly createdAt: Prisma.FieldRef<"Client", 'DateTime'>;
    readonly updatedAt: Prisma.FieldRef<"Client", 'DateTime'>;
}
export type ClientFindUniqueArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ClientSelect<ExtArgs> | null;
    omit?: Prisma.ClientOmit<ExtArgs> | null;
    include?: Prisma.ClientInclude<ExtArgs> | null;
    where: Prisma.ClientWhereUniqueInput;
};
export type ClientFindUniqueOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ClientSelect<ExtArgs> | null;
    omit?: Prisma.ClientOmit<ExtArgs> | null;
    include?: Prisma.ClientInclude<ExtArgs> | null;
    where: Prisma.ClientWhereUniqueInput;
};
export type ClientFindFirstArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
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
export type ClientFindFirstOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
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
export type ClientFindManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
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
export type ClientCreateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ClientSelect<ExtArgs> | null;
    omit?: Prisma.ClientOmit<ExtArgs> | null;
    include?: Prisma.ClientInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.ClientCreateInput, Prisma.ClientUncheckedCreateInput>;
};
export type ClientCreateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.ClientCreateManyInput | Prisma.ClientCreateManyInput[];
    skipDuplicates?: boolean;
};
export type ClientCreateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ClientSelectCreateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.ClientOmit<ExtArgs> | null;
    data: Prisma.ClientCreateManyInput | Prisma.ClientCreateManyInput[];
    skipDuplicates?: boolean;
    include?: Prisma.ClientIncludeCreateManyAndReturn<ExtArgs> | null;
};
export type ClientUpdateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ClientSelect<ExtArgs> | null;
    omit?: Prisma.ClientOmit<ExtArgs> | null;
    include?: Prisma.ClientInclude<ExtArgs> | null;
    data: Prisma.XOR<Prisma.ClientUpdateInput, Prisma.ClientUncheckedUpdateInput>;
    where: Prisma.ClientWhereUniqueInput;
};
export type ClientUpdateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    data: Prisma.XOR<Prisma.ClientUpdateManyMutationInput, Prisma.ClientUncheckedUpdateManyInput>;
    where?: Prisma.ClientWhereInput;
    limit?: number;
};
export type ClientUpdateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ClientSelectUpdateManyAndReturn<ExtArgs> | null;
    omit?: Prisma.ClientOmit<ExtArgs> | null;
    data: Prisma.XOR<Prisma.ClientUpdateManyMutationInput, Prisma.ClientUncheckedUpdateManyInput>;
    where?: Prisma.ClientWhereInput;
    limit?: number;
    include?: Prisma.ClientIncludeUpdateManyAndReturn<ExtArgs> | null;
};
export type ClientUpsertArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ClientSelect<ExtArgs> | null;
    omit?: Prisma.ClientOmit<ExtArgs> | null;
    include?: Prisma.ClientInclude<ExtArgs> | null;
    where: Prisma.ClientWhereUniqueInput;
    create: Prisma.XOR<Prisma.ClientCreateInput, Prisma.ClientUncheckedCreateInput>;
    update: Prisma.XOR<Prisma.ClientUpdateInput, Prisma.ClientUncheckedUpdateInput>;
};
export type ClientDeleteArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ClientSelect<ExtArgs> | null;
    omit?: Prisma.ClientOmit<ExtArgs> | null;
    include?: Prisma.ClientInclude<ExtArgs> | null;
    where: Prisma.ClientWhereUniqueInput;
};
export type ClientDeleteManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ClientWhereInput;
    limit?: number;
};
export type Client$quotationsArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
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
export type Client$contractsArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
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
export type Client$projectsArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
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
export type ClientDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    select?: Prisma.ClientSelect<ExtArgs> | null;
    omit?: Prisma.ClientOmit<ExtArgs> | null;
    include?: Prisma.ClientInclude<ExtArgs> | null;
};

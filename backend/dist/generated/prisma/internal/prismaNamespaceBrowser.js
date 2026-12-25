import * as runtime from "@prisma/client/runtime/index-browser";
export const Decimal = runtime.Decimal;
export const NullTypes = {
    DbNull: runtime.NullTypes.DbNull,
    JsonNull: runtime.NullTypes.JsonNull,
    AnyNull: runtime.NullTypes.AnyNull,
};
export const DbNull = runtime.DbNull;
export const JsonNull = runtime.JsonNull;
export const AnyNull = runtime.AnyNull;
export const ModelName = {
    User: 'User',
    Client: 'Client',
    Quotation: 'Quotation',
    Contract: 'Contract',
    Project: 'Project',
    ProjectLog: 'ProjectLog',
    Expense: 'Expense',
    Invoice: 'Invoice',
    Payment: 'Payment',
    AuditLog: 'AuditLog',
    RefreshToken: 'RefreshToken'
};
export const TransactionIsolationLevel = runtime.makeStrictEnum({
    ReadUncommitted: 'ReadUncommitted',
    ReadCommitted: 'ReadCommitted',
    RepeatableRead: 'RepeatableRead',
    Serializable: 'Serializable'
});
export const UserScalarFieldEnum = {
    id: 'id',
    email: 'email',
    password: 'password',
    fullName: 'fullName',
    role: 'role',
    isActive: 'isActive',
    tokenVersion: 'tokenVersion',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
};
export const ClientScalarFieldEnum = {
    id: 'id',
    companyName: 'companyName',
    contactPerson: 'contactPerson',
    phone: 'phone',
    email: 'email',
    address: 'address',
    type: 'type',
    assignedSalesId: 'assignedSalesId',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
};
export const QuotationScalarFieldEnum = {
    id: 'id',
    quotationCode: 'quotationCode',
    clientId: 'clientId',
    salesId: 'salesId',
    title: 'title',
    scopeOfWork: 'scopeOfWork',
    totalAmount: 'totalAmount',
    status: 'status',
    validUntil: 'validUntil',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
};
export const ContractScalarFieldEnum = {
    id: 'id',
    contractNumber: 'contractNumber',
    quotationId: 'quotationId',
    clientId: 'clientId',
    termsAndCond: 'termsAndCond',
    totalValue: 'totalValue',
    status: 'status',
    approvedById: 'approvedById',
    approvedAt: 'approvedAt',
    signedDocUrl: 'signedDocUrl',
    rejectionReason: 'rejectionReason',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
};
export const ProjectScalarFieldEnum = {
    id: 'id',
    projectCode: 'projectCode',
    clientId: 'clientId',
    contractId: 'contractId',
    fieldLeadId: 'fieldLeadId',
    title: 'title',
    contractValue: 'contractValue',
    estimatedCost: 'estimatedCost',
    progressPercent: 'progressPercent',
    status: 'status',
    locationAddress: 'locationAddress',
    province: 'province',
    city: 'city',
    latitude: 'latitude',
    longitude: 'longitude',
    startDate: 'startDate',
    deadline: 'deadline',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
};
export const ProjectLogScalarFieldEnum = {
    id: 'id',
    projectId: 'projectId',
    fieldStaffId: 'fieldStaffId',
    progressPercent: 'progressPercent',
    notes: 'notes',
    photoUrl: 'photoUrl',
    createdAt: 'createdAt'
};
export const ExpenseScalarFieldEnum = {
    id: 'id',
    projectId: 'projectId',
    submittedById: 'submittedById',
    category: 'category',
    description: 'description',
    amount: 'amount',
    receiptUrl: 'receiptUrl',
    status: 'status',
    approvedById: 'approvedById',
    rejectionReason: 'rejectionReason',
    expenseDate: 'expenseDate',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
};
export const InvoiceScalarFieldEnum = {
    id: 'id',
    invoiceNumber: 'invoiceNumber',
    projectId: 'projectId',
    amount: 'amount',
    dueDate: 'dueDate',
    status: 'status',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
};
export const PaymentScalarFieldEnum = {
    id: 'id',
    invoiceId: 'invoiceId',
    amountPaid: 'amountPaid',
    paymentDate: 'paymentDate',
    method: 'method',
    proofUrl: 'proofUrl',
    verifiedById: 'verifiedById',
    createdAt: 'createdAt'
};
export const AuditLogScalarFieldEnum = {
    id: 'id',
    userId: 'userId',
    entityName: 'entityName',
    entityId: 'entityId',
    action: 'action',
    oldValue: 'oldValue',
    newValue: 'newValue',
    createdAt: 'createdAt'
};
export const RefreshTokenScalarFieldEnum = {
    id: 'id',
    userId: 'userId',
    tokenHash: 'tokenHash',
    familyId: 'familyId',
    expiresAt: 'expiresAt',
    revokedAt: 'revokedAt',
    replacedByTokenId: 'replacedByTokenId',
    userAgent: 'userAgent',
    ipAddress: 'ipAddress',
    createdAt: 'createdAt'
};
export const SortOrder = {
    asc: 'asc',
    desc: 'desc'
};
export const NullableJsonNullValueInput = {
    DbNull: DbNull,
    JsonNull: JsonNull
};
export const QueryMode = {
    default: 'default',
    insensitive: 'insensitive'
};
export const NullsOrder = {
    first: 'first',
    last: 'last'
};
export const JsonNullValueFilter = {
    DbNull: DbNull,
    JsonNull: JsonNull,
    AnyNull: AnyNull
};

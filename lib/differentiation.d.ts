export declare function normalizeText(value?: unknown): string;
export declare function parseCommand(input: string, employees?: Record<string, any>[]): Record<string, any>;
export declare function explainPayslip(employee: Record<string, any>, settings?: Record<string, any>): Record<string, any>;
export declare function payrollChecks(employees?: Record<string, any>[], settings?: Record<string, any>, payslips?: Record<string, any>[], attendance?: Record<string, any>[], period?: string): Record<string, any>;
export declare function parseCsv(text?: string): { headers: string[]; rows: { rowNumber: number; values: Record<string, string> }[] };
export declare function suggestMapping(headers?: string[]): Record<string, string>;
export declare function validateImport(parsed: any, mapping?: Record<string, string>, existingEmployees?: Record<string, any>[]): Record<string, any>;
export declare function extractPolicyRules(text?: string): Record<string, any>;
export declare function morningBrief(db?: Record<string, any>, now?: Date): Record<string, any>[];

/**
 * Application Constants
 */
export declare const PAGINATION: {
    readonly DEFAULT_PAGE: 1;
    readonly DEFAULT_LIMIT: 20;
    readonly MAX_LIMIT: 100;
};
export declare const JWT: {
    readonly ACCESS_TOKEN_COOKIE: "access_token";
    readonly REFRESH_TOKEN_COOKIE: "refresh_token";
};
export declare const SMTP_PRESETS: {
    readonly GMAIL: {
        readonly host: "smtp.gmail.com";
        readonly port: 587;
        readonly encryption: "TLS";
    };
    readonly OUTLOOK: {
        readonly host: "smtp.office365.com";
        readonly port: 587;
        readonly encryption: "TLS";
    };
    readonly ZOHO: {
        readonly host: "smtp.zoho.com";
        readonly port: 465;
        readonly encryption: "SSL";
    };
    readonly OFFICE365: {
        readonly host: "smtp.office365.com";
        readonly port: 587;
        readonly encryption: "TLS";
    };
    readonly CUSTOM: {
        readonly host: "";
        readonly port: 587;
        readonly encryption: "TLS";
    };
};
export declare const CAMPAIGN: {
    readonly MIN_BATCH_SIZE: 1;
    readonly MAX_BATCH_SIZE: 500;
    readonly MIN_DELAY_MS: 100;
    readonly MAX_DELAY_MS: 60000;
    readonly DEFAULT_BATCH_SIZE: 50;
    readonly DEFAULT_DELAY_MS: 1000;
    readonly MAX_RETRY: 3;
};
export declare const FILE: {
    readonly MAX_SIZE: number;
    readonly ALLOWED_IMPORT_TYPES: readonly [".csv", ".xlsx", ".xls"];
    readonly ALLOWED_ATTACHMENT_TYPES: readonly [".pdf", ".jpg", ".jpeg", ".png", ".gif", ".webp", ".docx", ".zip"];
    readonly ALLOWED_AVATAR_TYPES: readonly [".jpg", ".jpeg", ".png", ".webp"];
};
export declare const ACTIVITY: {
    readonly LOGIN: "LOGIN";
    readonly LOGOUT: "LOGOUT";
    readonly REGISTER: "REGISTER";
    readonly CREATE: "CREATE";
    readonly UPDATE: "UPDATE";
    readonly DELETE: "DELETE";
    readonly IMPORT: "IMPORT";
    readonly EXPORT: "EXPORT";
    readonly SEND: "SEND";
    readonly PAUSE: "PAUSE";
    readonly RESUME: "RESUME";
    readonly CANCEL: "CANCEL";
    readonly TEST: "TEST";
};
export declare const ENTITY: {
    readonly USER: "User";
    readonly SMTP: "SmtpAccount";
    readonly CONTACT: "Contact";
    readonly TEMPLATE: "Template";
    readonly CAMPAIGN: "Campaign";
    readonly SETTING: "Setting";
};
export declare const TEMPLATE_VARIABLES: readonly ["{{name}}", "{{firstName}}", "{{lastName}}", "{{email}}", "{{company}}", "{{phone}}", "{{unsubscribeLink}}"];
export declare const RATE_LIMITS: {
    readonly GENERAL: {
        readonly windowMs: number;
        readonly max: 100;
    };
    readonly AUTH: {
        readonly windowMs: number;
        readonly max: 10;
    };
    readonly EMAIL: {
        readonly windowMs: number;
        readonly max: 20;
    };
    readonly UPLOAD: {
        readonly windowMs: number;
        readonly max: 30;
    };
};
//# sourceMappingURL=constants.d.ts.map
/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as admin from "../admin.js";
import type * as crons from "../crons.js";
import type * as http from "../http.js";
import type * as lib_dates_isoDates from "../lib/dates/isoDates.js";
import type * as lib_dates_types from "../lib/dates/types.js";
import type * as lib_errorMessages from "../lib/errorMessages.js";
import type * as lib_errors_errors from "../lib/errors/errors.js";
import type * as lib_errors_types from "../lib/errors/types.js";
import type * as lib_http_responses from "../lib/http/responses.js";
import type * as lib_signing_constants from "../lib/signing/constants.js";
import type * as lib_signing_hmac from "../lib/signing/hmac.js";
import type * as lib_signing_types from "../lib/signing/types.js";
import type * as lib_validators from "../lib/validators.js";
import type * as loans from "../loans.js";
import type * as model_auth_authorization from "../model/auth/authorization.js";
import type * as model_automation_constants from "../model/automation/constants.js";
import type * as model_automation_events from "../model/automation/events.js";
import type * as model_automation_notificationPayload from "../model/automation/notificationPayload.js";
import type * as model_automation_overdueReminders from "../model/automation/overdueReminders.js";
import type * as model_automation_reminderEndpoints from "../model/automation/reminderEndpoints.js";
import type * as model_automation_reminderReportParsing from "../model/automation/reminderReportParsing.js";
import type * as model_automation_requestNotifications from "../model/automation/requestNotifications.js";
import type * as model_automation_signedRequests from "../model/automation/signedRequests.js";
import type * as model_automation_types from "../model/automation/types.js";
import type * as model_automation_validators from "../model/automation/validators.js";
import type * as model_automation_webhookDelivery from "../model/automation/webhookDelivery.js";
import type * as model_loans_conflicts from "../model/loans/conflicts.js";
import type * as model_loans_constants from "../model/loans/constants.js";
import type * as model_loans_loanQueries from "../model/loans/loanQueries.js";
import type * as model_loans_loanRequests from "../model/loans/loanRequests.js";
import type * as model_loans_loanTransitions from "../model/loans/loanTransitions.js";
import type * as model_loans_loanViews from "../model/loans/loanViews.js";
import type * as model_loans_requestDates from "../model/loans/requestDates.js";
import type * as model_loans_stateMachine from "../model/loans/stateMachine.js";
import type * as model_loans_types from "../model/loans/types.js";
import type * as model_loans_validators from "../model/loans/validators.js";
import type * as model_tools_availability from "../model/tools/availability.js";
import type * as model_tools_catalog from "../model/tools/catalog.js";
import type * as model_tools_toolDetails from "../model/tools/toolDetails.js";
import type * as model_tools_toolPhotos from "../model/tools/toolPhotos.js";
import type * as model_tools_toolQueries from "../model/tools/toolQueries.js";
import type * as model_tools_toolRemoval from "../model/tools/toolRemoval.js";
import type * as model_tools_toolViews from "../model/tools/toolViews.js";
import type * as model_tools_types from "../model/tools/types.js";
import type * as model_tools_validators from "../model/tools/validators.js";
import type * as model_users_constants from "../model/users/constants.js";
import type * as model_users_identity from "../model/users/identity.js";
import type * as model_users_types from "../model/users/types.js";
import type * as model_users_userLookup from "../model/users/userLookup.js";
import type * as model_users_users from "../model/users/users.js";
import type * as model_users_validators from "../model/users/validators.js";
import type * as notifications from "../notifications.js";
import type * as reminders from "../reminders.js";
import type * as seed from "../seed.js";
import type * as tools from "../tools.js";
import type * as users from "../users.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  admin: typeof admin;
  crons: typeof crons;
  http: typeof http;
  "lib/dates/isoDates": typeof lib_dates_isoDates;
  "lib/dates/types": typeof lib_dates_types;
  "lib/errorMessages": typeof lib_errorMessages;
  "lib/errors/errors": typeof lib_errors_errors;
  "lib/errors/types": typeof lib_errors_types;
  "lib/http/responses": typeof lib_http_responses;
  "lib/signing/constants": typeof lib_signing_constants;
  "lib/signing/hmac": typeof lib_signing_hmac;
  "lib/signing/types": typeof lib_signing_types;
  "lib/validators": typeof lib_validators;
  loans: typeof loans;
  "model/auth/authorization": typeof model_auth_authorization;
  "model/automation/constants": typeof model_automation_constants;
  "model/automation/events": typeof model_automation_events;
  "model/automation/notificationPayload": typeof model_automation_notificationPayload;
  "model/automation/overdueReminders": typeof model_automation_overdueReminders;
  "model/automation/reminderEndpoints": typeof model_automation_reminderEndpoints;
  "model/automation/reminderReportParsing": typeof model_automation_reminderReportParsing;
  "model/automation/requestNotifications": typeof model_automation_requestNotifications;
  "model/automation/signedRequests": typeof model_automation_signedRequests;
  "model/automation/types": typeof model_automation_types;
  "model/automation/validators": typeof model_automation_validators;
  "model/automation/webhookDelivery": typeof model_automation_webhookDelivery;
  "model/loans/conflicts": typeof model_loans_conflicts;
  "model/loans/constants": typeof model_loans_constants;
  "model/loans/loanQueries": typeof model_loans_loanQueries;
  "model/loans/loanRequests": typeof model_loans_loanRequests;
  "model/loans/loanTransitions": typeof model_loans_loanTransitions;
  "model/loans/loanViews": typeof model_loans_loanViews;
  "model/loans/requestDates": typeof model_loans_requestDates;
  "model/loans/stateMachine": typeof model_loans_stateMachine;
  "model/loans/types": typeof model_loans_types;
  "model/loans/validators": typeof model_loans_validators;
  "model/tools/availability": typeof model_tools_availability;
  "model/tools/catalog": typeof model_tools_catalog;
  "model/tools/toolDetails": typeof model_tools_toolDetails;
  "model/tools/toolPhotos": typeof model_tools_toolPhotos;
  "model/tools/toolQueries": typeof model_tools_toolQueries;
  "model/tools/toolRemoval": typeof model_tools_toolRemoval;
  "model/tools/toolViews": typeof model_tools_toolViews;
  "model/tools/types": typeof model_tools_types;
  "model/tools/validators": typeof model_tools_validators;
  "model/users/constants": typeof model_users_constants;
  "model/users/identity": typeof model_users_identity;
  "model/users/types": typeof model_users_types;
  "model/users/userLookup": typeof model_users_userLookup;
  "model/users/users": typeof model_users_users;
  "model/users/validators": typeof model_users_validators;
  notifications: typeof notifications;
  reminders: typeof reminders;
  seed: typeof seed;
  tools: typeof tools;
  users: typeof users;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};

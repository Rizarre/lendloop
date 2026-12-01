import { v } from "convex/values";
import { internal } from "./_generated/api";
import { internalAction, internalMutation } from "./_generated/server";
import { recordDeliveryAttempt as recordAttempt } from "./model/automation/requestNotifications";
import { deliveryOutcomeValidator, requestNotificationPayloadValidator } from "./model/automation/validators";
import { deliverRequestNotificationPayload } from "./model/automation/webhookDelivery";

// Convex → n8n. Mutations never call the network themselves: they schedule this
// action, which signs and POSTs the payload, then records the outcome (and any
// retry) in a mutation so the event row and the retry are written together.

const deliveryArgs = {
  eventId: v.id("automationEvents"),
  payload: requestNotificationPayloadValidator,
  attempt: v.number(),
};

export const deliverRequestNotification = internalAction({
  args: deliveryArgs,
  handler: async (ctx, args) => {
    const outcome = await deliverRequestNotificationPayload(args.payload, Date.now());
    await ctx.runMutation(internal.notifications.recordDeliveryAttempt, { ...args, outcome });
  },
});

export const recordDeliveryAttempt = internalMutation({
  args: { ...deliveryArgs, outcome: deliveryOutcomeValidator },
  handler: async (ctx, attempt) => {
    await recordAttempt(ctx, attempt, Date.now());
  },
});

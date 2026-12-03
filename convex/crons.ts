import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

// Overdue reminders are scheduled by n8n, as the brief asks. This job is housekeeping
// inside Convex only: it has nothing to send and no reason to leave the backend.
crons.daily("remove unclaimed tool photos", { hourUTC: 3, minuteUTC: 30 }, internal.tools.removeUnclaimedPhotos);

export default crons;

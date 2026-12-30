import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertWaitlistSignupSchema } from "@shared/schema";
import { json, type RequestHandler } from "express";

// Per-process backstop. Apply client-specific limits at the trusted edge.
function signupBudget(): RequestHandler {
  let reset = 0;
  let used = 0;
  return (req, res, next) => {
    const now = Date.now();
    if (now >= reset) {
      reset = now + 60000;
      used = 0;
    }
    if (++used > 120) {
      res.set("Retry-After", String(Math.ceil((reset - now) / 1000)));
      return res.status(429).json({ message: "Please try again later" });
    }
    if (!req.is("application/json")) return res.sendStatus(415);
    next();
  };
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Get waitlist stats
  app.get("/api/waitlist/stats", async (req, res) => {
    try {
      const count = await storage.getWaitlistCount();
      // Show completed milestones only, never an individual position.
      res.json({ count: Math.floor(count / 10) * 10, target: 500 });
    } catch {
      res.status(500).json({ message: "Failed to fetch waitlist stats" });
    }
  });

  // Create waitlist signup
  app.post("/api/waitlist/signup", signupBudget(), json({ limit: "4kb", inflate: false }), async (req, res) => {
    try {
      const result = insertWaitlistSignupSchema.safeParse(req.body);
      
      if (!result.success) {
        return res.status(400).json({ message: "Invalid signup details" });
      }
      await storage.createWaitlistSignup(result.data);
      res.status(200).json({ message: "Signup received" });
    } catch {
      res.status(500).json({ message: "Failed to join waitlist" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

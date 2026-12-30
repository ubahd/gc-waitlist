import type { WaitlistSignup, InsertWaitlistSignup } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getWaitlistCount(): Promise<number>;
  createWaitlistSignup(signup: InsertWaitlistSignup): Promise<WaitlistSignup>;
}

export class MemStorage implements IStorage {
  private waitlistSignups: Map<string, WaitlistSignup>;

  constructor() {
    this.waitlistSignups = new Map();
  }

  async getWaitlistCount(): Promise<number> {
    return this.waitlistSignups.size;
  }

  async createWaitlistSignup(insertSignup: InsertWaitlistSignup): Promise<WaitlistSignup> {
    const key = insertSignup.email.toLowerCase();
    const existing = this.waitlistSignups.get(key);
    if (existing) return existing;
    const id = randomUUID();
    const signup: WaitlistSignup = {
      ...insertSignup,
      id,
      createdAt: new Date(),
    };
    this.waitlistSignups.set(key, signup);
    return signup;
  }

}

export const storage = new MemStorage();

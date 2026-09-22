import { matches, plans, matchList, guaranteeLine, howItWorks, activityFeed } from "../data/matchData";
import { MatchProfile, Plan } from "../types";

class MatchService {
  getAllMatches(): Record<string, MatchProfile> {
    return matches;
  }

  getMatchById(id: string): MatchProfile | null {
    return matches[id] ?? null;
  }

  getPlans(): Plan[] {
    return plans;
  }

  getPlanById(id: string): Plan | null {
    return plans.find((p) => p.id === id) ?? null;
  }

  getGuaranteeLine(): string {
    return guaranteeLine;
  }

  getHowItWorks() {
    return howItWorks;
  }

  getActivityFeed() {
    return activityFeed;
  }
}

export const matchService = new MatchService();

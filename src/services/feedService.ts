import { feedMembers } from "../data/feedData";
import { FeedGender, FeedMember } from "../types";

export function feedGenderFor(userGender?: string): FeedGender {
  if (userGender === "Man") return "women";
  if (userGender === "Woman") return "men";
  return "women";
}

class FeedService {
  getMembersForGender(gender: FeedGender): FeedMember[] {
    return feedMembers.filter((m) => m.gender === gender);
  }

  getMembersForUser(userGender?: string): FeedMember[] {
    const targetGender = feedGenderFor(userGender);
    return this.getMembersForGender(targetGender);
  }
}

export const feedService = new FeedService();

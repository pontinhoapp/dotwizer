import { SEAT_PATH, type SeatResponse } from "@pontinho/protocol";
import { getAccessToken } from "@/shared/api/client";
import { fetchWithTimeout } from "@/shared/api/fetchWithTimeout";
import { SERVER_URL } from "@/shared/config/env";
import { getSignedInUserId } from "@/shared/supabase/session";

export async function fetchActiveSeat(): Promise<SeatResponse | undefined> {
  const userId = await getSignedInUserId();
  if (!userId) {
    return undefined;
  }
  try {
    const headers = { Authorization: `Bearer ${await getAccessToken()}` };
    const response = await fetchWithTimeout(`${SERVER_URL}${SEAT_PATH}`, { headers });
    return response.ok ? await response.json() : undefined;
  } catch {
    return undefined;
  }
}

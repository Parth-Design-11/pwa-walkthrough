import { describe, expect, it } from "vitest";
import {
  apiChannelLabelsToPreferred,
  channelsToManageValue,
  historyToLobConsentDetail,
  mapConsentApiStatus,
  mapCategoryId,
} from "@/services/mappers";
import {
  deriveConsentCounts,
  recomputeEnterprise,
  resolveLobApiStatus,
} from "@/lib/consentLogic";
import type { Enterprise } from "@/services/types";

describe("mapConsentApiStatus", () => {
  it("maps OpenAPI status codes", () => {
    expect(mapConsentApiStatus(0)).toBe("pending");
    expect(mapConsentApiStatus(1)).toBe("active");
    expect(mapConsentApiStatus(2)).toBe("revoked");
    expect(mapConsentApiStatus(null)).toBe("pending");
  });
});

describe("apiChannelLabelsToPreferred", () => {
  it("collapses SMS and Voice into Both", () => {
    expect(apiChannelLabelsToPreferred(["SMS", "Voice"], [])).toEqual(["Both"]);
  });

  it("maps single labels", () => {
    expect(apiChannelLabelsToPreferred(["SMS"], [])).toEqual(["SMS"]);
    expect(apiChannelLabelsToPreferred(["Voice"], [])).toEqual(["Calls"]);
  });
});

describe("channelsToManageValue", () => {
  it("maps UI channels to manage API values", () => {
    expect(channelsToManageValue(["SMS"])).toBe("sms");
    expect(channelsToManageValue(["Calls"])).toBe("voice");
    expect(channelsToManageValue(["Both"])).toBe("both");
  });
});

describe("historyToLobConsentDetail", () => {
  it("sets awaiting opt-in copy for pending LOBs", () => {
    const detail = historyToLobConsentDetail([], "lob-1", { apiStatus: "pending" });
    expect(detail.validTill).toBe("Awaiting your opt-in");
    expect(detail.consentDate).toBe("");
  });

  it("builds lifecycle descriptions from history labels", () => {
    const detail = historyToLobConsentDetail(
      [
        {
          id: "h1",
          consent_id: "c1",
          lob_id: "lob-1",
          pe_id: "ent-1",
          action: "update_status",
          old_label: "Pending",
          new_label: "Active",
          old_value: "0",
          new_value: "1",
          reason_text: undefined,
          created_at: "2026-03-01T10:00:00Z",
        },
      ],
      "lob-1",
      { apiStatus: "active" }
    );
    expect(detail.lifecycle[0]?.description).toContain("Pending");
    expect(detail.lifecycle[0]?.description).toContain("Active");
  });
});

describe("mapCategoryId", () => {
  it("maps known industry ids", () => {
    expect(mapCategoryId(1)).toBe("Banking");
    expect(mapCategoryId(99)).toBe("General");
  });
});

describe("resolveLobApiStatus / recomputeEnterprise", () => {
  const baseEnterprise = (): Enterprise => ({
    id: "ent-1",
    name: "Test Co",
    logo: "",
    industry: "Banking",
    status: "pending",
    statusLabel: "Pending",
    activeConsents: 0,
    revokedConsents: 0,
    tags: [],
    contextInfo: "",
    brands: [
      {
        id: "b1",
        name: "Brand",
        category: "Banking",
        logo: "",
        lobs: [
          {
            id: "l1",
            name: "LOB A",
            consentEnabled: false,
            apiStatus: "pending",
            consentDate: "",
            validTill: "",
            preferredChannels: [],
            availableChannels: ["SMS"],
            perks: [],
            consentId: "c1",
          },
          {
            id: "l2",
            name: "LOB B",
            consentEnabled: true,
            apiStatus: "active",
            consentDate: "Mar 1, 2026",
            validTill: "",
            preferredChannels: ["SMS"],
            availableChannels: ["SMS"],
            perks: [],
            consentId: "c2",
          },
        ],
      },
    ],
  });

  it("derives pending vs approved vs revoked counts", () => {
    const ent = baseEnterprise();
    const counts = deriveConsentCounts([ent]);
    expect(counts).toEqual({ pending: 1, approved: 1, revoked: 0, total: 2 });
  });

  it("recomputes enterprise status from LOB apiStatus", () => {
    const ent = baseEnterprise();
    recomputeEnterprise(ent);
    expect(ent.status).toBe("active");
    expect(ent.activeConsents).toBe(1);
    expect(resolveLobApiStatus(ent.brands[0]!.lobs[0]!)).toBe("pending");
  });
});

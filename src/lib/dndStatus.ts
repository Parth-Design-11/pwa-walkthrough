import type { DndStatusData } from "@/services/openapiTypes";

/** OpenAPI `DndStatusData.dnd_type`: `4=NotInDnd` */
export const DND_TYPE_NOT_IN_DND = 4 as const;

/** OpenAPI `DndStatusData.dnd_status` enum value for `dnd_type` 4 */
export const DND_STATUS_NOT_IN_DND = "NotInDnd" as const;

export type DndStatusLabel = DndStatusData["dnd_status"];

/** Sample payloads aligned with `openapi.yaml` `DndStatusData` (mock / QA only). */
export const DND_STATUS_SAMPLES: Record<DndStatusLabel, DndStatusData> = {
  FullDnd: { msisdn: "9876543210", dnd_type: 1, dnd_status: "FullDnd" },
  Promo: { msisdn: "9876543210", dnd_type: 2, dnd_status: "Promo" },
  PartialDnd: { msisdn: "9876543210", dnd_type: 3, dnd_status: "PartialDnd" },
  NotInDnd: { msisdn: "9876543210", dnd_type: 4, dnd_status: "NotInDnd" },
};

/** True when subscriber is registered as not on DND (`dnd_type` 4 / `dnd_status` NotInDnd). */
export function isNotInDndStatus(dnd: DndStatusData | null | undefined): boolean {
  if (!dnd) return false;
  return dnd.dnd_type === DND_TYPE_NOT_IN_DND && dnd.dnd_status === DND_STATUS_NOT_IN_DND;
}

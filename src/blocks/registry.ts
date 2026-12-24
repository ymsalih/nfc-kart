import { about } from "./about";
import { campaign } from "./campaign";
import { career } from "./career";
import { catalog } from "./catalog";
import { classSchedule } from "./class_schedule";
import { companyInfo } from "./company_info";
import { cv } from "./cv";
import { googleReview } from "./google_review";
import { healthInfo } from "./health_info";
import { iban } from "./iban";
import { lawyerInfo } from "./lawyer_info";
import { leadForm } from "./lead_form";
import { links } from "./links";
import { listingLinks } from "./listing_links";
import { location } from "./location";
import { packages } from "./packages";
import { services } from "./services";
import { social } from "./social";
import { team } from "./team";
import { tradeLicense } from "./trade_license";
import type { AnyBlockDefinition } from "./types";
import { workingHours } from "./working_hours";

/** Yeni blok: src/blocks/<blok>/ klasörü ve buraya bir satır. */
const definitions = [
  campaign,
  listingLinks,
  catalog,
  services,
  classSchedule,
  packages,
  iban,
  leadForm,
  about,
  team,
  workingHours,
  location,
  googleReview,
  social,
  companyInfo,
  tradeLicense,
  lawyerInfo,
  healthInfo,
  links,
  cv,
  career,
] as const;

export type BlockType = (typeof definitions)[number]["type"];
export type BlockRegistry = ReadonlyMap<string, AnyBlockDefinition>;

export function createBlockRegistry(list: readonly AnyBlockDefinition[]): BlockRegistry {
  return new Map(list.map((definition) => [definition.type, definition]));
}

export const blockRegistry = createBlockRegistry(definitions);

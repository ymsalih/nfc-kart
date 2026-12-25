import type { BlockViewProps } from "../types";
import { BlockSection } from "../ui";
import { AccountList, toAccounts } from "./accounts";
import { filledAccounts, type SocialData } from "./schema";

export function SocialView({ data }: BlockViewProps<SocialData>) {
  return (
    <BlockSection title="Sosyal medya">
      <AccountList accounts={toAccounts(filledAccounts(data), data.website)} links={data.links} />
    </BlockSection>
  );
}

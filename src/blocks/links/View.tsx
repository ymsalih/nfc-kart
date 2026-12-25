import { AccountList, toAccounts } from "../social/accounts";
import type { BlockViewProps } from "../types";
import { BlockSection } from "../ui";
import { filledAccounts, type LinksData } from "./schema";

export function LinksView({ data }: BlockViewProps<LinksData>) {
  return (
    <BlockSection title="Bağlantılar">
      <AccountList accounts={toAccounts(filledAccounts(data), data.website)} links={data.links} />
    </BlockSection>
  );
}

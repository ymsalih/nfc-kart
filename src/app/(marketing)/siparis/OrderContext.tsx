"use client";

import { createContext, type ReactNode, useContext, useState } from "react";
import { EMPTY_ORDER, type Order } from "./message";

const Context = createContext<readonly [Order, (order: Order) => void]>([EMPTY_ORDER, () => {}]);

/** Sektör değiştirince yazılanlar silinmesin diye bilgiler sayfaların üstünde durur. Hiçbir yere kaydedilmez. */
export function OrderProvider({ children }: { children: ReactNode }) {
  const state = useState(EMPTY_ORDER);
  return <Context value={state}>{children}</Context>;
}

export const useOrder = () => useContext(Context);

import { describe, expect, it } from "vitest";
import { getOpenStatus, groupDays } from "./hours";
import type { WeekHours } from "./days";

const day = { open: "09:00", close: "18:00" };
const office: WeekHours = { mon: day, tue: day, wed: day, thu: day, fri: day, sat: { open: "10:00", close: "15:00" }, sun: null };
const closed: WeekHours = { mon: null, tue: null, wed: null, thu: null, fri: null, sat: null, sun: null };
// 21.12.2026 Pazartesi. Saatler Türkiye saatidir (+03:00).
const at = (date: string, time: string) => new Date(`2026-12-${date}T${time}:00+03:00`);

describe("getOpenStatus", () => {
  it("mesai içinde açık", () => {
    expect(getOpenStatus(office, at("21", "09:00"))).toEqual({ isOpen: true, closes: "18:00" });
    expect(getOpenStatus(office, at("21", "17:59"))).toEqual({ isOpen: true, closes: "18:00" });
  });
  it("kapanış anında kapalı, sonraki açılışı söyler", () => {
    expect(getOpenStatus(office, at("21", "18:00"))).toEqual({ isOpen: false, opens: { day: "Salı", time: "09:00" } });
    expect(getOpenStatus(office, at("21", "08:59"))).toEqual({ isOpen: false, opens: { day: null, time: "09:00" } });
  });
  it("cumartesi akşamı pazartesiyi gösterir", () => {
    expect(getOpenStatus(office, at("26", "16:00"))).toEqual({ isOpen: false, opens: { day: "Pazartesi", time: "09:00" } });
  });
  it("gece yarısını geçen mesai", () => {
    const bar: WeekHours = { ...closed, fri: { open: "18:00", close: "02:00" } };
    expect(getOpenStatus(bar, at("25", "23:30"))).toEqual({ isOpen: true, closes: "02:00" });
    expect(getOpenStatus(bar, at("26", "01:59"))).toEqual({ isOpen: true, closes: "02:00" });
    expect(getOpenStatus(bar, at("26", "02:00"))).toMatchObject({ isOpen: false });
  });
  it("haftada tek gün açıksa bir sonraki haftayı bulur", () => {
    const weekly: WeekHours = { ...closed, mon: day };
    expect(getOpenStatus(weekly, at("21", "19:00"))).toEqual({ isOpen: false, opens: { day: "Pazartesi", time: "09:00" } });
    expect(getOpenStatus(closed, at("21", "12:00"))).toEqual({ isOpen: false, opens: null });
  });
});

it("groupDays aynı saatleri birleştirir", () => {
  expect(groupDays(office)).toEqual([
    { label: "Pazartesi – Cuma", hours: "09:00 – 18:00" },
    { label: "Cumartesi", hours: "10:00 – 15:00" },
    { label: "Pazar", hours: "Kapalı" },
  ]);
});

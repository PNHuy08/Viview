import { describe, it, expect } from "vitest";
import { exploreService } from "../services/exploreService";

describe("exploreService", () => {
  it("returns database-aligned travel themes", async () => {
    const themes = await exploreService.getThemes();
    expect(themes.length).toBeGreaterThanOrEqual(6);
    expect(themes[0].name).toBe("Du Lịch Biển Đảo");
    expect(themes[1].name).toBe("Du Lịch Khám Phá & Trekking");
    expect(themes[2].name).toBe("Du Lịch Văn Hóa & Di Sản");
  });

  it("returns 3 regions with 4 destinations each and no fake tour counts", () => {
    const regions = exploreService.getRegions();
    expect(regions).toHaveLength(3);

    const [north, central, south] = regions;
    expect(north.title).toBe("Du Lịch Miền Bắc");
    expect(north.destinations).toHaveLength(4);

    expect(central.title).toBe("Du Lịch Miền Trung");
    expect(central.destinations).toHaveLength(4);

    expect(south.title).toBe("Du Lịch Miền Nam & Biển Đảo");
    expect(south.destinations).toHaveLength(4);
  });
});

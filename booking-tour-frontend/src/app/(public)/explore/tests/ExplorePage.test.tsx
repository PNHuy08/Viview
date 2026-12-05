import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import ExplorePage from "../page";

describe("ExplorePage Component", () => {
  it("renders breadcrumb and hero banner", async () => {
    const Component = await ExplorePage();
    render(Component);

    expect(screen.getByText("Khám phá điểm đến")).toBeInTheDocument();
    expect(screen.getByText(/Khám Phá Các Tọa Độ Du Lịch Tuyệt Mỹ/i)).toBeInTheDocument();
    expect(screen.getByText(/CẢM HỨNG BẤT TẬN/i)).toBeInTheDocument();
  });

  it("renders popular themes from database categories", async () => {
    const Component = await ExplorePage();
    render(Component);

    expect(screen.getByText("Chủ Đề Du Lịch Phổ Biến")).toBeInTheDocument();
    expect(screen.getByText("Du Lịch Biển Đảo")).toBeInTheDocument();
    expect(screen.getByText("Du Lịch Khám Phá & Trekking")).toBeInTheDocument();
    expect(screen.getByText("Du Lịch Văn Hóa & Di Sản")).toBeInTheDocument();
  });

  it("renders all 3 regions with real destination descriptions", async () => {
    const Component = await ExplorePage();
    render(Component);

    expect(screen.getByText("Du Lịch Miền Bắc")).toBeInTheDocument();
    expect(screen.getByText("Vịnh Hạ Long")).toBeInTheDocument();
    expect(screen.getByText("Sa Pa – Fansipan")).toBeInTheDocument();

    expect(screen.getByText("Du Lịch Miền Trung")).toBeInTheDocument();
    expect(screen.getByText("Đà Nẵng – Cầu Vàng")).toBeInTheDocument();
    expect(screen.getByText("Phố Cổ Hội An")).toBeInTheDocument();

    expect(screen.getByText("Du Lịch Miền Nam & Biển Đảo")).toBeInTheDocument();
    expect(screen.getByText("Đảo Ngọc Phú Quốc")).toBeInTheDocument();
  });
});
